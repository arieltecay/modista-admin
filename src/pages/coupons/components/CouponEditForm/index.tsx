import { useState } from 'react';
import { updateCoupon } from '@/services/coupons/couponService';
import { formatDate, toEndOfDayIso, toStartOfDayIso } from '../../utils/format';
import type { CouponEditFormProps } from './types';

const INPUT = 'w-full rounded-md border border-gray-300 px-3 py-2 text-sm';
const asInputDay = (iso: string): string => formatDate(iso).split('/').reverse().join('-');

export const CouponEditForm = ({ id, startsAt, endsAt, maxUses, usedCount, onSaved, onCancel }: CouponEditFormProps) => {
  const originalStart = asInputDay(startsAt);
  const originalEnd = asInputDay(endsAt);
  const originalLimit = maxUses === null ? '' : String(maxUses);
  const [start, setStart] = useState(originalStart);
  const [end, setEnd] = useState(originalEnd);
  const [limit, setLimit] = useState(originalLimit);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    if (!start || !end || end < start) return setError('La fecha de fin debe ser igual o posterior a la de inicio');
    if (limit.trim() !== '' && (!/^\d+$/.test(limit.trim()) || Number(limit) < 1 || Number(limit) > 10000)) {
      return setError('El máximo de usos debe ser un entero entre 1 y 10.000');
    }
    if (limit.trim() !== '' && Number(limit) < usedCount) return setError(`El máximo no puede ser menor a los ${usedCount} usos pagos`);

    const changes = {
      ...(start !== originalStart ? { startsAt: toStartOfDayIso(start) } : {}),
      ...(end !== originalEnd ? { endsAt: toEndOfDayIso(end) } : {}),
      ...(limit !== originalLimit ? { maxUses: limit.trim() === '' ? null : Number(limit) } : {}),
    };
    if (Object.keys(changes).length === 0) return setError('No hay cambios para guardar');

    setSubmitting(true);
    try {
      await updateCoupon(id, changes);
      onSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo actualizar el cupón');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-4 rounded-lg border border-indigo-100 bg-white p-4 shadow-sm" aria-label="Editar cupón">
      <h2 className="text-lg font-semibold text-slate-900">Editar vigencia y usos</h2>
      <p className="text-sm text-gray-600">Ya tiene {usedCount} usos pagos. Vaciar el máximo deja el cupón sin límite.</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label className="space-y-1 text-sm font-medium text-gray-700">Desde
          <input type="date" value={start} onChange={(event) => setStart(event.target.value)} className={INPUT} disabled={submitting} />
        </label>
        <label className="space-y-1 text-sm font-medium text-gray-700">Hasta
          <input type="date" value={end} onChange={(event) => setEnd(event.target.value)} className={INPUT} disabled={submitting} />
        </label>
        <label className="space-y-1 text-sm font-medium text-gray-700">Máximo de usos (opcional)
          <input type="number" min={1} max={10000} step={1} value={limit} onChange={(event) => setLimit(event.target.value)} className={INPUT} disabled={submitting} />
        </label>
      </div>
      <p className="text-sm text-gray-600">La fecha “Hasta” incluye el día completo, hasta las 23:59:59 de Argentina.</p>
      {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancel} disabled={submitting} className="rounded-md border px-4 py-2 text-sm font-medium disabled:opacity-50">Cancelar</button>
        <button type="submit" disabled={submitting} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {submitting ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  );
};

export default CouponEditForm;
