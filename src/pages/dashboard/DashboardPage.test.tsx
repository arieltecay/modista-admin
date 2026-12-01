import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { apiClient } from '../../services/config/apiClient';
import DashboardPage from './DashboardPage';

vi.mock('../../services/config/apiClient', () => ({ apiClient: { get: vi.fn() } }));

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
