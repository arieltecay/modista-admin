import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { sendRequestNow } from '@/services/reviews/reviewService';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { useConfirmAction } from '@/hooks/useConfirmAction';
import { ListPager } from '../../components/ListPager';
import { RequestFunnel } from '../../components/RequestFunnel';
import { RequestsTable } from '../../components/RequestsTable';
import type { RequestsTableRow } from '../../components/RequestsTable/types';
import type { RequestsFilter } from './types';
import { PAGE_SIZE, useRequests } from './useRequests';

const FILTERS: { id: RequestsFilter; label: string }[] = [
  { id: 'eligible', label: 'Para enviar' },
  { id: 'sent', label: 'Enviados' },
  { id: 'sending', label: 'Enviándose' },
  { id: 'failed', label: 'Con error' },
  { id: 'bounced', label: 'Rebotados' },
  { id: 'opted_out', label: 'Dados de baja' },
  { id: 'reviewed', label: 'Con reseña' },
];

/** "Envíos de mails": funnel of the review email and manual sends. */
const RequestsTab = () => {
  const [filter, setFilter] = useState<RequestsFilter>('eligible');
  const { state, page, setPage, reload } = useRequests(filter);

  const confirm = useConfirmAction(async (row: RequestsTableRow) => {
    try {
      await sendRequestNow(row.inscriptionId);
      toast.success(`Pedido enviado a ${row.buyerName}`);
      reload();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'No se pudo enviar.');
    }
  });

  return (
    <section className="flex flex-col gap-4">
      {state.status === 'ready' && !state.summary.configured && (
        <p role="status" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          Los envíos están desactivados: falta configurar Brevo o activar REVIEW_REQUESTS_ENABLED en la API.
        </p>
      )}
      {state.status === 'ready' && <RequestFunnel counts={state.summary} />}

      <label className="flex items-center gap-2 text-sm text-slate-700">
        Estado
        <select
          value={filter}
          onChange={(event) => {
            setFilter(event.target.value as RequestsFilter);
            setPage(1);
          }}
          className="rounded-lg border-slate-300 text-sm"
        >
          {FILTERS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      {state.status === 'loading' && <p className="text-sm text-slate-500">Cargando envíos…</p>}
      {state.status === 'error' && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <p>{state.message}</p>
          <button type="button" onClick={reload} className="mt-2 font-semibold underline">
            Reintentar
          </button>
        </div>
      )}
      {state.status === 'ready' && state.rows.length === 0 && <p className="text-sm text-slate-500">No hay personas en este estado.</p>}
      {state.status === 'ready' && state.rows.length > 0 && (
        <RequestsTable
          rows={state.rows}
          canSend={state.summary.configured}
          onSend={confirm.request}
        />
      )}
      {state.status === 'ready' && <ListPager page={page} total={state.total} pageSize={PAGE_SIZE} onChange={setPage} />}

      <ConfirmDialog
        isOpen={confirm.isOpen}
        busy={confirm.busy}
        tone="primary"
        title="Enviar pedido de reseña"
        message={confirm.value ? `Se le va a mandar a ${confirm.value.buyerName} (${confirm.value.email}) el mail para reseñar "${confirm.value.courseTitle}".` : ''}
        confirmLabel="Enviar"
        onConfirm={confirm.onConfirm}
        onClose={confirm.onClose}
      />
    </section>
  );
};

export default RequestsTab;
