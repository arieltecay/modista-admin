import type {
  CategoryCost,
  PricingView,
  TemplateRow,
  TemplatesView,
  Unavailable,
  UnavailableReason,
  WhatsAppAnalytics,
} from '../../types';

const API_REASONS: UnavailableReason[] = ['not_configured', 'out_of_window', 'meta_error'];
const INVALID: Unavailable = { available: false, reason: 'invalid' };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const count = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) ? value : 0);

/** `Intl.NumberFormat` throws on a malformed currency code, and that would blank the whole dashboard. */
const isCurrency = (value: unknown): value is string => typeof value === 'string' && /^[A-Za-z]{3}$/.test(value);

const isDate = (value: unknown): value is string => typeof value === 'string' && !Number.isNaN(Date.parse(value));

/** `null` when the report is available; otherwise why it is not. */
const unavailable = (report: Record<string, unknown>): Unavailable | null => {
  if (report.available === true) return null;
  const reason = API_REASONS.find((known) => known === report.reason);
  return reason ? { available: false, reason } : INVALID;
};

const toCategory = (row: unknown): CategoryCost[] =>
  isRecord(row) && typeof row.category === 'string'
    ? [{ category: row.category, volume: count(row.volume), cost: count(row.cost) }]
    : [];

const toTemplate = (row: unknown): TemplateRow[] =>
  isRecord(row) && typeof row.templateId === 'string' && typeof row.name === 'string'
    ? [{
      templateId: row.templateId,
      name: row.name,
      sent: count(row.sent),
      delivered: count(row.delivered),
      read: count(row.read),
      cost: count(row.cost),
    }]
    : [];

const toPricing = (report: unknown): PricingView => {
  if (!isRecord(report)) return INVALID;
  const missing = unavailable(report);
  if (missing) return missing;
  const { since, currency, cost, byCategory } = report;
  if (!isDate(since) || !isCurrency(currency) || typeof cost !== 'number' || !Array.isArray(byCategory)) return INVALID;
  return { available: true, since, currency, cost, byCategory: byCategory.flatMap(toCategory) };
};

const toTemplates = (report: unknown): TemplatesView => {
  if (!isRecord(report)) return INVALID;
  const missing = unavailable(report);
  if (missing) return missing;
  const { since, truncated, items } = report;
  if (!isDate(since) || !Array.isArray(items)) return INVALID;
  return { available: true, since, truncated: truncated === true, items: items.flatMap(toTemplate) };
};

/** Normalizes `/dashboard/whatsapp-meta-analytics`: a malformed part becomes `invalid` instead of breaking the page. */
export const toWhatsAppAnalytics = (data: unknown): WhatsAppAnalytics => ({
  pricing: toPricing(isRecord(data) ? data.pricing : undefined),
  templates: toTemplates(isRecord(data) ? data.templates : undefined),
});

/** Percentage of delivered messages that were read, as WhatsApp Manager computes it; `null` with nothing delivered. */
export const readRate = ({ delivered, read }: { delivered: number; read: number }): number | null =>
  delivered > 0 ? (read / delivered) * 100 : null;
