import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { apiClient } from '../../services/config/apiClient';
import DashboardPage from './DashboardPage';

vi.mock('../../services/config/apiClient', () => ({ apiClient: { get: vi.fn() } }));

const META_ANALYTICS = {
  pricing: {
    available: true,
    since: '2026-11-01T00:00:00.000Z',
    currency: 'ARS',
    volume: 225,
    cost: 1959.35,
    byCategory: [
      { category: 'UTILITY', volume: 52, cost: 1959.35 },
      { category: 'SERVICE', volume: 173, cost: 0 },
    ],
    byType: [],
  },
  templates: {
    available: true,
    since: '2026-11-01T00:00:00.000Z',
    truncated: false,
    items: [{ templateId: '1', name: 'inscripcion_pago_utilidad', sent: 52, delivered: 52, read: 41, clicked: 0, cost: 1959.36 }],
  },
};

// Noon UTC is 2/12 in every time zone from UTC-11 to UTC+11.
const OWN_TRACKING = { sent: 7, delivered: 6, read: 5, failed: 4, trackedSince: '2026-12-02T12:00:00.000Z' };

const dashboardReports = (overrides: Record<string, unknown> = {}) => new Map<string, unknown>(Object.entries({
  '/dashboard/stats': { totalRevenue: 100, totalInscriptions: 2, paidInscriptions: 1 },
  '/dashboard/performance': [],
  '/dashboard/meta-whatsapp': OWN_TRACKING,
  '/dashboard/whatsapp-meta-analytics': META_ANALYTICS,
  '/funnel/stats': { funnel: [] },
  ...overrides,
}));

beforeEach(() => {
  vi.mocked(apiClient.get).mockReset();
});

it('loads the sales dashboard without requesting the retired campaign report', async () => {
  const reports = dashboardReports();
  vi.mocked(apiClient.get).mockImplementation(async (path) => reports.get(path));
  render(<DashboardPage />);

  expect(await screen.findByText('50.0%')).toBeInTheDocument();
  expect(await screen.findByText('inscripcion_pago_utilidad')).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /campañas con UTM/i })).not.toBeInTheDocument();
  const requestedPaths = () => vi.mocked(apiClient.get).mock.calls.map(([path]) => path).sort();
  expect(requestedPaths()).toEqual([...reports.keys()].sort());

  vi.mocked(apiClient.get).mockClear();
  await userEvent.click(screen.getByRole('button', { name: 'Actualizar tablero' }));
  expect(requestedPaths()).toEqual([...reports.keys()].sort());
});

it('warns when one report fails and clears the warning once a retry succeeds', async () => {
  const reports = dashboardReports();
  vi.mocked(apiClient.get).mockImplementation(async (path) => {
    if (path === '/funnel/stats') throw new Error('funnel down');
    return reports.get(path);
  });
  render(<DashboardPage />);

  expect(await screen.findByRole('alert')).toBeInTheDocument();
  expect(screen.getByText('50.0%')).toBeInTheDocument();

  vi.mocked(apiClient.get).mockImplementation(async (path) => reports.get(path));
  await userEvent.click(screen.getByRole('button', { name: 'Actualizar tablero' }));
  await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
});

it('shows each template with its read rate and cost, and what Meta charged by category', async () => {
  vi.mocked(apiClient.get).mockImplementation(async (path) => dashboardReports().get(path));
  render(<DashboardPage />);

  const templates = await screen.findByRole('region', { name: 'Plantillas de WhatsApp' });
  const row = await within(templates).findByRole('row', { name: /inscripcion_pago_utilidad/ });
  expect(within(row).getAllByRole('cell').map((cell) => cell.textContent)).toEqual([
    'inscripcion_pago_utilidad', '52', '52', '41', '78.8%', expect.stringMatching(/1\.959,36/),
  ]);

  const card = screen.getByRole('region', { name: 'Mensajes de WhatsApp' });
  const value = (label: string) => within(card).getByText(label).nextSibling?.textContent;
  expect(['Enviados', 'Entregados', 'Leídos', 'Fallidos'].map(value)).toEqual(['7', '6', '5', '4']);
  expect(within(card).getByText(/Registrados desde el 2\/12\/2026/)).toBeInTheDocument();
  expect(value('Costo en Meta')).toMatch(/^\$\s1\.959,35$/);
  expect(value('Utilidad')).toMatch(/^52 · \$\s1\.959,35$/);
  expect(value('Servicio')).toMatch(/^173 · \$\s0,00$/);
});

it('says why Meta data is missing without hiding the rest of the dashboard', async () => {
  vi.mocked(apiClient.get).mockImplementation(async (path) => dashboardReports({
    '/dashboard/meta-whatsapp': { ...OWN_TRACKING, trackedSince: null },
    '/dashboard/whatsapp-meta-analytics': {
      pricing: { available: false, reason: 'meta_error', metaCode: 100 },
      templates: { available: false, reason: 'out_of_window' },
    },
  }).get(path));
  render(<DashboardPage />);

  const templates = await screen.findByRole('region', { name: 'Plantillas de WhatsApp' });
  expect(await within(templates).findByText(/Meta guarda 90 días/)).toBeInTheDocument();
  const card = screen.getByRole('region', { name: 'Mensajes de WhatsApp' });
  expect(within(card).getByText(/Meta no respondió/)).toBeInTheDocument();
  expect(within(card).getByText(/Todavía no hay envíos registrados/)).toBeInTheDocument();
  expect(screen.getByText('50.0%')).toBeInTheDocument();
});

it('warns that the template list may be incomplete when Meta was cut short', async () => {
  vi.mocked(apiClient.get).mockImplementation(async (path) => dashboardReports({
    '/dashboard/whatsapp-meta-analytics': { ...META_ANALYTICS, templates: { ...META_ANALYTICS.templates, truncated: true } },
  }).get(path));
  render(<DashboardPage />);

  const templates = await screen.findByRole('region', { name: 'Plantillas de WhatsApp' });
  expect(await within(templates).findByText(/puede faltar alguna plantilla/)).toBeInTheDocument();
});

it('does not wait for the slow Meta report to show the sales figures', async () => {
  vi.mocked(apiClient.get).mockImplementation(async (path) => (
    path === '/dashboard/whatsapp-meta-analytics' ? new Promise(() => {}) : dashboardReports().get(path)
  ));
  render(<DashboardPage />);

  expect(await screen.findByText('50.0%')).toBeInTheDocument();
  const templates = screen.getByRole('region', { name: 'Plantillas de WhatsApp' });
  expect(within(templates).getByText(/Consultando a Meta/)).toBeInTheDocument();
});

it('keeps the sales figures and explains it when the Meta report fails', async () => {
  vi.mocked(apiClient.get).mockImplementation(async (path) => {
    if (path === '/dashboard/whatsapp-meta-analytics') throw new Error('timeout');
    return dashboardReports().get(path);
  });
  render(<DashboardPage />);

  const templates = await screen.findByRole('region', { name: 'Plantillas de WhatsApp' });
  expect(await within(templates).findByText(/No se pudieron consultar los datos de Meta/)).toBeInTheDocument();
  expect(screen.getByText('50.0%')).toBeInTheDocument();
});

const deferred = () => {
  let resolve: (value: unknown) => void = () => {};
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
};

const metaCalls = () => vi.mocked(apiClient.get).mock.calls.filter(([path]) => path === '/dashboard/whatsapp-meta-analytics');

const withTemplate = (name: string) => ({
  ...META_ANALYTICS,
  templates: { ...META_ANALYTICS.templates, items: [{ ...META_ANALYTICS.templates.items[0], templateId: name, name }] },
});

it('refreshes the Meta report too, keeping the templates on screen and never asking twice at once', async () => {
  const pending = deferred();
  vi.mocked(apiClient.get).mockImplementation(async (path) => dashboardReports().get(path));
  render(<DashboardPage />);
  const templates = await screen.findByRole('region', { name: 'Plantillas de WhatsApp' });
  await within(templates).findByText('inscripcion_pago_utilidad');

  vi.mocked(apiClient.get).mockClear();
  vi.mocked(apiClient.get).mockImplementation(async (path) => (
    path === '/dashboard/whatsapp-meta-analytics' ? pending.promise : dashboardReports().get(path)
  ));
  const refresh = screen.getByRole('button', { name: 'Actualizar tablero' });
  await userEvent.click(refresh);
  await waitFor(() => expect(refresh).toBeEnabled());
  expect(within(templates).getByText('inscripcion_pago_utilidad')).toBeInTheDocument();
  expect(within(templates).getByRole('status')).toHaveTextContent('Actualizando datos de Meta…');

  await userEvent.click(refresh);
  expect(metaCalls()).toHaveLength(1);
  pending.resolve(withTemplate('recordatorio_pago'));
  expect(await within(templates).findByText('recordatorio_pago')).toBeInTheDocument();
});

it('shows only the new range when an older, slower Meta answer arrives late', async () => {
  const [first, second] = [deferred(), deferred()];
  const pendingMeta = [first.promise, second.promise];
  vi.mocked(apiClient.get).mockImplementation(async (path) => (
    path === '/dashboard/whatsapp-meta-analytics' ? pendingMeta.shift() : dashboardReports().get(path)
  ));
  render(<DashboardPage />);
  await waitFor(() => expect(metaCalls()).toHaveLength(1));

  const start = screen.getByLabelText('Desde');
  await userEvent.clear(start);
  await userEvent.type(start, '2026-11-15');
  await waitFor(() => expect(metaCalls()).toHaveLength(2), { timeout: 2000 });

  second.resolve(withTemplate('rango_nuevo'));
  const templates = screen.getByRole('region', { name: 'Plantillas de WhatsApp' });
  expect(await within(templates).findByText('rango_nuevo')).toBeInTheDocument();
  first.resolve(withTemplate('rango_viejo'));
  await new Promise((done) => setTimeout(done, 0));
  expect(within(templates).queryByText('rango_viejo')).not.toBeInTheDocument();
});
