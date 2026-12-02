import { formatCount, formatMetaCost, formatMetaDay } from '../../utils/format';
import { META_REQUEST_FAILED, metaUnavailableMessage } from '../../utils/metaUnavailable';
import type { MetaCostProps, NoticeProps } from './types';

const CATEGORY_LABELS: Record<string, string> = {
  UTILITY: 'Utilidad',
  SERVICE: 'Servicio',
  MARKETING: 'Marketing',
  AUTHENTICATION: 'Autenticación',
  AUTHENTICATION_INTERNATIONAL: 'Autenticación internacional',
};

const Notice = ({ text }: NoticeProps) => <p className="text-xs leading-relaxed text-slate-400">{text}</p>;

/** What Meta charged in the period, by category (messages · cost). */
export const MetaCost = ({ pricing, isLoading, hasError }: MetaCostProps) => {
  if (hasError) return <Notice text={META_REQUEST_FAILED} />;
  if (!pricing) return isLoading ? <Notice text="Consultando costos a Meta…" /> : null;
  if (!pricing.available) return <Notice text={metaUnavailableMessage(pricing.reason, '1 año de costos')} />;

  return (
    <>
      <dl className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-sm font-semibold text-slate-200">Costo en Meta</dt>
          <dd className="shrink-0 text-lg font-bold">{formatMetaCost(pricing.cost, pricing.currency)}</dd>
        </div>
        {pricing.byCategory.map(({ category, volume, cost }) => (
          <div key={category} className="flex items-center justify-between gap-3 text-sm">
            <dt className="min-w-0 text-slate-400 [overflow-wrap:anywhere]">{CATEGORY_LABELS[category] ?? category}</dt>
            <dd className="shrink-0 whitespace-nowrap text-right text-slate-300">
              {formatCount(volume)} <span className="text-slate-500">· {formatMetaCost(cost, pricing.currency)}</span>
            </dd>
          </div>
        ))}
      </dl>
      <Notice text={`Mensajes y costo según Meta, desde el ${formatMetaDay(pricing.since)}.`} />
    </>
  );
};
