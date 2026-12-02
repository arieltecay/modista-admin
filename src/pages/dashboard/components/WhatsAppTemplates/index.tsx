import { formatCount, formatMetaCost, formatMetaDay } from '../../utils/format';
import { META_REQUEST_FAILED, metaUnavailableMessage } from '../../utils/metaUnavailable';
import { readRate } from '../../utils/whatsAppAnalytics';
import type { TemplateStats, WhatsAppTemplatesProps } from './types';

const COLUMNS = ['Plantilla', 'Enviados', 'Entregados', 'Leídos', 'Lectura', 'Costo'];

const cellsOf = (item: TemplateStats, currency: string | null): string[] => {
  const rate = readRate(item);
  return [
    item.name,
    formatCount(item.sent),
    formatCount(item.delivered),
    formatCount(item.read),
    rate === null ? '—' : `${rate.toFixed(1)}%`,
    currency ? formatMetaCost(item.cost, currency) : '—',
  ];
};

const statusText = ({ templates, isLoading, hasError }: WhatsAppTemplatesProps): string | null => {
  if (hasError) return META_REQUEST_FAILED;
  if (!templates) return isLoading ? 'Consultando a Meta… puede tardar unos segundos.' : null;
  if (!templates.available) return metaUnavailableMessage(templates.reason, '90 días de plantillas');
  return templates.items.length === 0 ? 'No se enviaron plantillas en este período.' : null;
};

/** Per-template results straight from Meta: messages the business started (payment notices, campaigns). */
export const WhatsAppTemplates = (props: WhatsAppTemplatesProps) => {
  const { templates, currency } = props;
  const status = statusText(props);
  const report = templates?.available ? templates : null;

  return (
    <section aria-labelledby="templates-heading" className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-5 sm:p-6">
        <h2 id="templates-heading" className="text-lg font-bold text-slate-900">Plantillas de WhatsApp</h2>
        <p className="mt-1 text-sm text-slate-500">
          Mensajes que inicia Modista (avisos de pago, campañas). Lectura = leídos ÷ entregados.
          {report && ` Datos de Meta desde el ${formatMetaDay(report.since)}.`}
        </p>
        {report && props.isLoading && (
          <p role="status" className="mt-2 text-sm text-slate-500">Actualizando datos de Meta…</p>
        )}
        {report?.truncated && (
          <p role="status" className="mt-2 text-sm text-amber-700">Meta tardó en responder: puede faltar alguna plantilla.</p>
        )}
      </div>
      {status || !report ? (
        <p className="p-6 text-sm text-slate-400">{status}</p>
      ) : (
        <div className="relative overflow-x-auto">
          <table role="table" className="stacked-table w-full text-left md:min-w-[640px]">
            <thead role="rowgroup">
              <tr role="row" className="bg-slate-50">
                {COLUMNS.map((column, index) => (
                  <th key={column} role="columnheader" scope="col" className={`px-5 py-3 text-xs font-bold uppercase tracking-wide text-slate-500 ${index > 0 ? 'text-right' : ''}`}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup" className="divide-y divide-slate-100">
              {report.items.map((item) => (
                <tr role="row" key={item.templateId}>
                  {cellsOf(item, currency).map((value, index) => (
                    <td key={COLUMNS[index]} role="cell" data-label={COLUMNS[index]} className={index === 0 ? 'px-5 py-4 text-sm font-semibold text-slate-800 [overflow-wrap:anywhere]' : 'px-5 py-4 text-right text-sm text-slate-600'}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
