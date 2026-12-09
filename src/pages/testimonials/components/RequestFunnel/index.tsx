import type { RequestFunnelCounts, RequestFunnelProps } from './types';

const STEPS: { key: keyof RequestFunnelCounts; label: string; hint: string }[] = [
  { key: 'eligible', label: 'Para enviar', hint: 'Pagaron hace 7 días o más y todavía no recibieron el mail' },
  { key: 'sent', label: 'Enviados', hint: 'Recibieron el pedido de reseña' },
  { key: 'opened', label: 'Abiertos', hint: 'Aproximado: algunos correos marcan todo como abierto' },
  { key: 'clicked', label: 'Clics en el link', hint: 'Entraron a la página para dejar la reseña' },
  { key: 'reviewed', label: 'Reseñas', hint: 'Dejaron su reseña' },
];

/** Email funnel: to send → sent → opened → clicked → reviewed, plus what went wrong. */
export const RequestFunnel = ({ counts }: RequestFunnelProps) => (
  <section aria-label="Embudo de pedidos de reseña" className="flex flex-col gap-2">
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {STEPS.map((step) => (
        <article key={step.key} title={step.hint} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h3 className="text-xs font-medium text-slate-500">{step.label}</h3>
          <p className="mt-1 text-2xl font-bold text-slate-900">{counts[step.key]}</p>
        </article>
      ))}
    </div>
    <p className="text-xs text-slate-500">
      {`Fallidos: ${counts.failed} · Rebotados: ${counts.bounced} · Se dieron de baja: ${counts.optedOut}`}
    </p>
  </section>
);
