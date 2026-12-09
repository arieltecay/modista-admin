import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const service = vi.hoisted(() => ({ getRequestSummary: vi.fn(), listRequests: vi.fn(), sendRequestNow: vi.fn() }));
vi.mock('@/services/reviews/reviewService', () => service);
const toastMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('react-hot-toast', () => ({ default: toastMock, toast: toastMock }));
vi.mock('@/components/shared/GlobalModal', () => import('@/test/mocks/globalModal'));

import RequestsTab from '.';

const summary = (overrides: Record<string, unknown> = {}) => ({
  configured: true,
  eligible: 12,
  sending: 0,
  sent: 30,
  failed: 1,
  bounced: 2,
  optedOut: 1,
  delivered: 29,
  opened: 18,
  clicked: 9,
  reminded: 6,
  reviewed: 5,
  ...overrides,
});
const row = (overrides: Record<string, unknown> = {}) => ({
  inscriptionId: 'i1',
  buyerName: 'Ana Gómez',
  email: 'ana@example.com',
  courseId: 'c1',
  courseTitle: 'Curso Online de Modista',
  paymentDate: '2026-11-20T15:00:00.000Z',
  status: null,
  sentBy: null,
  sentAt: null,
  deliveredAt: null,
  openedAt: null,
  clickedAt: null,
  reminderSentAt: null,
  reviewedAt: null,
  ...overrides,
});

describe('RequestsTab', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    service.getRequestSummary.mockResolvedValue(summary());
    service.listRequests.mockResolvedValue({ items: [row()], total: 1, page: 1, limit: 20 });
    service.sendRequestNow.mockResolvedValue({});
  });

  it('shows the email funnel', async () => {
    render(<RequestsTab />);

    const funnel = await screen.findByRole('region', { name: 'Embudo de pedidos de reseña' });
    for (const [label, value] of [['Para enviar', '12'], ['Enviados', '30'], ['Abiertos', '18'], ['Clics en el link', '9'], ['Reseñas', '5']]) {
      expect(within(within(funnel).getByText(label).closest('article') as HTMLElement).getByText(value)).toBeInTheDocument();
    }
    expect(screen.queryByText(/Los envíos están desactivados/)).not.toBeInTheDocument();
  });

  it('lists who can be asked and sends one by hand after confirming', async () => {
    const user = userEvent.setup();
    render(<RequestsTab />);

    await user.click(await screen.findByRole('button', { name: 'Enviar pedido a Ana Gómez' }));
    const dialog = screen.getByRole('dialog', { name: 'Enviar pedido de reseña' });
    await user.click(within(dialog).getByRole('button', { name: 'Enviar' }));

    expect(service.sendRequestNow).toHaveBeenCalledWith('i1');
    await waitFor(() => expect(toastMock.success).toHaveBeenCalled());
    await waitFor(() => expect(service.listRequests).toHaveBeenCalledTimes(2));
  });

  it('shows why the API refused a manual send', async () => {
    service.sendRequestNow.mockRejectedValue(new Error('No se puede enviar: se dio de baja'));
    const user = userEvent.setup();
    render(<RequestsTab />);

    await user.click(await screen.findByRole('button', { name: 'Enviar pedido a Ana Gómez' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Enviar' }));

    await waitFor(() => expect(toastMock.error).toHaveBeenCalledWith('No se puede enviar: se dio de baja'));
  });

  it('warns and disables sending while it is switched off', async () => {
    service.getRequestSummary.mockResolvedValue(summary({ configured: false }));
    render(<RequestsTab />);

    expect(await screen.findByText(/Los envíos están desactivados/)).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Enviar pedido a Ana Gómez' })).toBeDisabled();
  });

  it('filters by state and shows what happened with each email', async () => {
    service.listRequests.mockResolvedValue({
      items: [row({ status: 'sent', sentAt: '2026-12-01T13:30:00.000Z', openedAt: '2026-12-01T20:00:00.000Z', sentBy: 'admin@example.com' })],
      total: 1,
      page: 1,
      limit: 20,
    });
    const user = userEvent.setup();
    render(<RequestsTab />);
    await screen.findByText('Ana Gómez');

    await user.selectOptions(screen.getByLabelText('Estado'), 'sent');

    await waitFor(() => expect(service.listRequests).toHaveBeenLastCalledWith({ status: 'sent', page: 1, limit: 20 }));
    expect(screen.getByText('Enviado')).toBeInTheDocument();
    expect(screen.getByText('Abrió el mail')).toBeInTheDocument();
    expect(screen.getByText('Envío manual')).toBeInTheDocument();
  });

  it('only offers sending to people who can still receive it', async () => {
    service.listRequests.mockResolvedValue({
      items: [
        row({ inscriptionId: 'a', buyerName: 'Rebotó', status: 'bounced' }),
        row({ inscriptionId: 'b', buyerName: 'Se fue', status: 'opted_out' }),
        row({ inscriptionId: 'c', buyerName: 'Ya opinó', status: 'sent', reviewedAt: '2026-12-02T10:00:00.000Z' }),
        row({ inscriptionId: 'd', buyerName: 'En camino', status: 'sending' }),
        row({ inscriptionId: 'e', buyerName: 'Sin abrir', status: 'sent' }),
      ],
      total: 5,
      page: 1,
      limit: 20,
    });
    render(<RequestsTab />);

    for (const name of ['Rebotó', 'Se fue', 'Ya opinó', 'En camino']) {
      expect(await screen.findByRole('button', { name: `Enviar pedido a ${name}` })).toBeDisabled();
    }
    const resend = screen.getByRole('button', { name: 'Enviar pedido a Sin abrir' });
    expect(resend).toBeEnabled();
    expect(resend).toHaveTextContent('Reenviar');
  });

  it('goes back a page when a send empties the last one', async () => {
    let sent = false;
    service.listRequests.mockImplementation(({ page }: { page: number }) =>
      Promise.resolve(
        page === 1
          ? { items: [row()], total: sent ? 20 : 21, page: 1, limit: 20 }
          : { items: sent ? [] : [row({ inscriptionId: 'i2', buyerName: 'Marta Sosa' })], total: sent ? 20 : 21, page: 2, limit: 20 }
      )
    );
    service.sendRequestNow.mockImplementation(() => {
      sent = true;
      return Promise.resolve({});
    });
    const user = userEvent.setup();
    render(<RequestsTab />);

    await user.click(await screen.findByRole('button', { name: 'Siguientes' }));
    await user.click(await screen.findByRole('button', { name: 'Enviar pedido a Marta Sosa' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Enviar' }));

    await waitFor(() => expect(service.listRequests).toHaveBeenLastCalledWith({ status: 'eligible', page: 1, limit: 20 }));
    expect(await screen.findByText('Ana Gómez')).toBeInTheDocument();
  });
});
