import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ManualInvoiceDialog from './index';

const target = { id: 'one', name: 'Ana Paz', courseTitle: 'Curso', amount: 100, mode: 'payment' as const };

describe('ManualInvoiceDialog', () => {
  it('asks the admin to confirm the transfer amount', () => {
    const confirm = vi.fn();
    render(<ManualInvoiceDialog target={target} busy={false} onClose={vi.fn()} onConfirm={confirm} />);
    fireEvent.change(screen.getByLabelText('Importe de esta transferencia ($)'), { target: { value: '80.29' } });
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar pago' }));
    expect(confirm).toHaveBeenCalledWith(80.29);
  });

  it('requires an explicit total for an older payment', () => {
    const confirm = vi.fn();
    render(<ManualInvoiceDialog target={{ ...target, mode: 'invoice' }} busy={false} onClose={vi.fn()} onConfirm={confirm} />);
    expect(screen.getByRole('button', { name: 'Emitir factura' })).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Importe total recibido ($)'), { target: { value: '18500' } });
    fireEvent.click(screen.getByRole('button', { name: 'Emitir factura' }));
    expect(confirm).toHaveBeenCalledWith(18500);
  });
});
