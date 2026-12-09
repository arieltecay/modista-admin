import { formatDay } from '../../utils/format';
import type { RequestsTableProps, RequestsTableRow, RequestsTableStatus } from './types';

const STATUS_LABELS: Record<RequestsTableStatus, string> = {
  sending: 'Enviando',
  sent: 'Enviado',
  failed: 'Falló el envío',
  bounced: 'Rebotó',
  opted_out: 'Se dio de baja',
};

const EVENTS: { key: keyof RequestsTableRow; label: string }[] = [
  { key: 'deliveredAt', label: 'Entregado' },
  { key: 'openedAt', label: 'Abrió el mail' },
  { key: 'clickedAt', label: 'Hizo clic' },
  { key: 'reminderSentAt', label: 'Recordatorio enviado' },
  { key: 'reviewedAt', label: 'Dejó su reseña' },
];

/** The API refuses these anyway; disabling them avoids a pointless confirm. */
const BLOCKED: (RequestsTableStatus | null)[] = ['sending', 'bounced', 'opted_out'];
const isBlocked = (row: RequestsTableRow) => BLOCKED.includes(row.status) || row.reviewedAt !== null;

/** Buyers in the chosen state, with the email history and a manual send button. */
export const RequestsTable = ({ rows, canSend, onSend }: RequestsTableProps) => (
  <div className="relative overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
    <table className="stacked-table min-w-full divide-y divide-slate-200 text-sm">
      <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
        <tr>
          <th className="px-4 py-3">Persona</th>
          <th className="px-4 py-3">Curso</th>
          <th className="px-4 py-3">Mail</th>
          <th className="px-4 py-3">
            <span className="sr-only">Acciones</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-slate-100">
        {rows.map((row) => (
          <tr key={row.inscriptionId}>
            <td data-label="Persona" className="px-4 py-3">
              <p className="font-medium text-slate-900">{row.buyerName}</p>
              <p className="text-xs text-slate-500">{row.email}</p>
            </td>
            <td data-label="Curso" className="px-4 py-3">
              <p className="text-slate-800">{row.courseTitle}</p>
              {row.paymentDate && <p className="text-xs text-slate-500">{`Pagó el ${formatDay(row.paymentDate)}`}</p>}
            </td>
            <td data-label="Mail" className="px-4 py-3">
              <p className="font-medium text-slate-800">{row.status ? STATUS_LABELS[row.status] : 'Sin enviar'}</p>
              {row.sentAt && <p className="text-xs text-slate-500">{formatDay(row.sentAt)}</p>}
              <ul className="mt-1 flex flex-wrap gap-1">
                {row.sentBy && <li className="rounded bg-amber-50 px-1.5 py-0.5 text-xs text-amber-800">Envío manual</li>}
                {EVENTS.filter((event) => row[event.key]).map((event) => (
                  <li key={event.key} className="rounded bg-emerald-50 px-1.5 py-0.5 text-xs text-emerald-800">
                    {event.label}
                  </li>
                ))}
              </ul>
            </td>
            <td data-label="Acciones" className="px-4 py-3 text-right">
              <button
                type="button"
                aria-label={`Enviar pedido a ${row.buyerName}`}
                disabled={!canSend || isBlocked(row)}
                onClick={() => onSend(row)}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
              >
                {row.status ? 'Reenviar' : 'Enviar'}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
