import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const campaigns = vi.hoisted(() => ({
  getCandidates: vi.fn(),
  getCampaigns: vi.fn(),
  getEstimate: vi.fn(),
  recordConsent: vi.fn(),
  revokeConsent: vi.fn(),
  createCampaign: vi.fn(),
  setPaused: vi.fn(),
}));
vi.mock('../campaigns/service', () => campaigns);

const chat = vi.hoisted(() => ({ getTemplates: vi.fn() }));
vi.mock('@/services/chatService', () => chat);

const notify = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('@/components/shared/Toast', () => ({ notify }));

vi.mock('@/components/shared/GlobalModal', () => import('@/test/mocks/globalModal'));

import CampaignsTab from './CampaignsTab';

const candidate = {
  _id: 'ins-1',
  nombre: 'Romina',
  apellido: 'Chiminazzo',
  celular: '5491100000000',
  courseTitle: 'Camisas',
  fechaInscripcion: '2026-12-01T00:00:00.000Z',
  whatsappCampaignConsentAt: '2026-12-02T00:00:00.000Z',
  contactPermission: true,
};
const template = { id: 'tpl-1', name: 'recordatorio_inscripcion_v1', language: 'es_AR', status: 'APPROVED', category: 'MARKETING', components: [] };

const renderLoaded = async () => {
  const user = userEvent.setup();
  render(<CampaignsTab />);
  await screen.findByText('Romina Chiminazzo');
  return user;
};

const dialog = () => screen.getByRole('dialog');

describe('CampaignsTab confirmations', () => {
  const nativeConfirm = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('confirm', nativeConfirm);
    nativeConfirm.mockReset().mockReturnValue(true);
    campaigns.getCandidates.mockReset().mockResolvedValue({ rows: [candidate], total: 1, page: 1 });
    campaigns.getCampaigns.mockReset().mockResolvedValue([]);
    campaigns.getEstimate.mockReset().mockResolvedValue({ available: true, amount: 37.68, currency: 'ARS', basedOn: 10 });
    campaigns.revokeConsent.mockReset().mockResolvedValue(undefined);
    campaigns.createCampaign.mockReset().mockResolvedValue({});
    chat.getTemplates.mockReset().mockResolvedValue([template]);
    notify.success.mockReset();
    notify.error.mockReset();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('asks in an in-page dialog before removing a permission, not with the browser confirm', async () => {
    const user = await renderLoaded();

    await user.click(screen.getByRole('button', { name: /Permiso registrado · retirar/ }));

    expect(nativeConfirm).not.toHaveBeenCalled();
    expect(campaigns.revokeConsent).not.toHaveBeenCalled();
    await user.click(within(dialog()).getByRole('button', { name: 'Retirar permiso' }));
    expect(campaigns.revokeConsent).toHaveBeenCalledWith('ins-1');
  });

  it('cancelling the permission dialog keeps the permission', async () => {
    const user = await renderLoaded();

    await user.click(screen.getByRole('button', { name: /Permiso registrado · retirar/ }));
    await user.click(within(dialog()).getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(campaigns.revokeConsent).not.toHaveBeenCalled();
  });

  it('asks in an in-page dialog with the cost before starting a campaign', async () => {
    const user = await renderLoaded();

    await user.click(screen.getByLabelText('Seleccionar a Romina Chiminazzo'));
    await user.selectOptions(await screen.findByLabelText('Plantilla'), 'tpl-1');
    await user.click(await screen.findByLabelText(/Revisé el costo aproximado/));
    await user.click(screen.getByRole('button', { name: 'Iniciar campaña' }));

    expect(nativeConfirm).not.toHaveBeenCalled();
    expect(campaigns.createCampaign).not.toHaveBeenCalled();
    expect(within(dialog()).getByText(/1 persona con la plantilla recordatorio_inscripcion_v1/)).toBeInTheDocument();
    await user.click(within(dialog()).getByRole('button', { name: 'Iniciar campaña' }));
    expect(campaigns.createCampaign).toHaveBeenCalledWith(['ins-1'], 'recordatorio_inscripcion_v1', 'es_AR');
  });
});
