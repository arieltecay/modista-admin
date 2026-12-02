import { ChatBubbleBottomCenterTextIcon } from '@heroicons/react/24/outline';
import { formatCount, formatLocalDay } from '../../utils/format';
import type { WhatsAppCardProps } from './types';

/** Our delivery counts (from Meta's status webhooks) plus Meta's cost block. */
export const WhatsAppCard = ({ tracking, isLoading, cost }: WhatsAppCardProps) => {
  const rows: Array<[string, number | undefined]> = [
    ['Enviados', tracking?.sent],
    ['Entregados', tracking?.delivered],
    ['Leídos', tracking?.read],
    ['Fallidos', tracking?.failed],
  ];
  const since = tracking?.trackedSince
    ? `Registrados desde el ${formatLocalDay(tracking.trackedSince)}`
    : 'Todavía no hay envíos registrados.';

  return (
    <section aria-labelledby="whatsapp-heading" className="rounded-2xl bg-slate-900 p-5 text-white shadow-sm sm:p-6">
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-white/10 p-2.5 text-indigo-300">
          <ChatBubbleBottomCenterTextIcon aria-hidden="true" className="h-5 w-5" />
        </span>
        <div>
          <h2 id="whatsapp-heading" className="text-lg font-bold">Mensajes de WhatsApp</h2>
          <p className="text-xs text-slate-400">{isLoading ? 'Cargando…' : since}</p>
        </div>
      </div>
      <dl className="mt-6 space-y-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between border-b border-white/10 pb-3 last:border-0">
            <dt className="text-sm text-slate-300">{label}</dt>
            <dd className="text-lg font-bold">{isLoading ? '—' : formatCount(value ?? 0)}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 space-y-3 border-t border-white/10 pt-5">{cost}</div>
    </section>
  );
};
