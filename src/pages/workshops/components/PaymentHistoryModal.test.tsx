import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { deleteThroughDialog, stubNativeConfirm } from '@/test/confirmDeletion';

const inscriptionService = vi.hoisted(() => ({ addPayment: vi.fn(), deletePayment: vi.fn() }));
vi.mock('@/services/inscriptions/inscriptionService', () => inscriptionService);
vi.mock('@/components/shared/GlobalModal', () => import('@/test/mocks/globalModal'));

import PaymentHistoryModal from './PaymentHistoryModal';

const today = new Date().toISOString();
const inscription = {
  _id: 'i1', nombre: 'Ana', apellido: 'Pérez', email: 'ana@example.com', celular: '1', paymentStatus: 'partial' as const,
  coursePrice: 1000, depositAmount: 0, totalPaid: 500, isReserved: true, fechaInscripcion: today, turnoId: 't1', courseTitle: 'Taller',
  paymentHistory: [{ _id: 'p1', amount: 500, date: today, paymentMethod: 'TRANSFERENCIA' }],
};

describe('PaymentHistoryModal delete', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks in the panel dialog before deleting a payment', async () => {
    const nativeConfirm = stubNativeConfirm();
    inscriptionService.deletePayment.mockResolvedValue(undefined);
    const onSuccess = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<PaymentHistoryModal isOpen onClose={vi.fn()} inscription={inscription} onSuccess={onSuccess} />);

    await deleteThroughDialog(user, /Eliminar pago de/, 'Eliminar pago', inscriptionService.deletePayment, nativeConfirm);

    expect(inscriptionService.deletePayment).toHaveBeenCalledWith('i1', 'p1');
    expect(onSuccess).toHaveBeenCalled();
  });
});
