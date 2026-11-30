import { useState, type FormEvent } from 'react';
import type { ManualInvoiceDialogProps } from './types';

const ManualInvoiceDialog = ({ target, busy, onClose, onConfirm }: ManualInvoiceDialogProps) => {
  const [amount, setAmount] = useState(target.mode === 'invoice' ? '' : String(target.amount));
  const numericAmount = Number(amount);
  const valid = amount.trim() !== '' && Number.isFinite(numericAmount) && numericAmount > 0 && Math.abs(numericAmount * 100 - Math.round(numericAmount * 100)) < 0.000001;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (valid) onConfirm(numericAmount);
  };

  return (
    <div role="presentation" className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-4">
      <form role="dialog" aria-modal="true" aria-labelledby="manual-invoice-title" onSubmit={submit} className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 id="manual-invoice-title" className="text-lg font-bold text-gray-900">
          {target.mode === 'payment' ? 'Confirmar transferencia' : 'Emitir factura pendiente'}
        </h2>
        <p className="mt-2 text-sm text-gray-600">{target.name} · {target.courseTitle}</p>
        <label className="mt-5 block text-sm font-semibold text-gray-700" htmlFor="manual-invoice-amount">{target.mode === 'payment' ? 'Importe de esta transferencia ($)' : 'Importe total recibido ($)'}</label>
        <input id="manual-invoice-amount" type="number" min="0.01" step="0.01" required value={amount} onChange={(event) => setAmount(event.target.value)} className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900" />
        <p className="mt-2 text-xs text-gray-500">{target.mode === 'payment' ? 'Se sumará a los pagos anteriores y la factura reflejará el total recibido.' : 'La Factura C se emitirá por este total recibido.'} Verificá la transferencia antes de continuar.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" disabled={busy} onClick={onClose} className="rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold">Cancelar</button>
          <button type="submit" disabled={busy || !valid} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
            {busy ? 'Procesando...' : target.mode === 'payment' ? 'Confirmar pago' : 'Emitir factura'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ManualInvoiceDialog;
