import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { apiClient } from '../../services/config/apiClient';
import DashboardPage from './DashboardPage';

vi.mock('../../services/config/apiClient', () => ({ apiClient: { get: vi.fn() } }));

beforeEach(() => {
  vi.mocked(apiClient.get).mockReset();
});

it('loads the sales dashboard without requesting the retired campaign report', async () => {
  const reports = new Map<string, unknown>([
    ['/dashboard/stats', { totalRevenue: 100, totalInscriptions: 2, paidInscriptions: 1 }],
    ['/dashboard/performance', []],
    ['/dashboard/meta-whatsapp', { sent: 3, delivered: 2, read: 1 }],
    ['/funnel/stats', { funnel: [] }],
  ]);
  vi.mocked(apiClient.get).mockImplementation(async (path) => reports.get(path));
  render(<DashboardPage />);

  expect(await screen.findByText('50.0%')).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: /campañas con UTM/i })).not.toBeInTheDocument();
  const requestedPaths = () => vi.mocked(apiClient.get).mock.calls.map(([path]) => path).sort();
  expect(requestedPaths()).toEqual([...reports.keys()].sort());

  vi.mocked(apiClient.get).mockClear();
  await userEvent.click(screen.getByRole('button', { name: 'Actualizar tablero' }));
  expect(requestedPaths()).toEqual([...reports.keys()].sort());
});

it('warns when one report fails and clears the warning once a retry succeeds', async () => {
  const reports = new Map<string, unknown>([
    ['/dashboard/stats', { totalRevenue: 100, totalInscriptions: 2, paidInscriptions: 1 }],
    ['/dashboard/performance', []],
    ['/dashboard/meta-whatsapp', { sent: 3, delivered: 2, read: 1 }],
    ['/funnel/stats', { funnel: [] }],
  ]);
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
