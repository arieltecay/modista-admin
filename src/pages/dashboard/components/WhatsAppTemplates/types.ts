export interface TemplateStats {
  templateId: string;
  name: string;
  sent: number;
  delivered: number;
  read: number;
  cost: number;
}

export type TemplatesReport =
  | { available: true; since: string; truncated: boolean; items: TemplateStats[] }
  | { available: false; reason: string };

export interface WhatsAppTemplatesProps {
  templates: TemplatesReport | null;
  /** Meta charges in the account's currency; null when the cost report did not say which (cost shows '—'). */
  currency: string | null;
  isLoading: boolean;
  hasError: boolean;
}
