import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { deleteThroughDialog, stubNativeConfirm } from '@/test/confirmDeletion';

const tariffService = vi.hoisted(() => ({ getAllTariffsMeta: vi.fn(), deleteTariff: vi.fn(), duplicateTariff: vi.fn() }));
vi.mock('@/services/tariff/tariffService', () => ({ tariffService }));
vi.mock('@/components/shared/GlobalModal', () => import('@/test/mocks/globalModal'));

import TariffListPage from './TariffListPage';

describe('TariffListPage delete', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks in the panel dialog before deleting a tariff', async () => {
    const nativeConfirm = stubNativeConfirm();
    tariffService.getAllTariffsMeta.mockResolvedValue([{ _id: 't1', type: 'workshop', title: 'Tarifario Diciembre', status: 'active', periodIdentifier: '2026-12', startDate: '2026-12-01' }]);
    tariffService.deleteTariff.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<MemoryRouter><TariffListPage /></MemoryRouter>);

    await deleteThroughDialog(user, 'Eliminar Tarifario Diciembre', 'Eliminar tarifario', tariffService.deleteTariff, nativeConfirm);

    expect(tariffService.deleteTariff).toHaveBeenCalledWith('t1');
  });
});
