export interface FunnelStep {
  step: string;
  uniqueSessions: number;
}

export interface FunnelStats {
  funnel: FunnelStep[];
}

export interface GeneralStats {
  totalRevenue: number;
  totalInscriptions: number;
  paidInscriptions: number;
}

export interface CoursePerformance {
  _id: string;
  courseTitle: string;
  totalInscribed: number;
  paidInscribed: number;
}

/** Our own record of sent messages (from Meta's status webhooks); `trackedSince` is null until the first one. */
export interface WhatsAppStats {
  sent: number;
  delivered: number;
  read: number;
  failed: number;
  trackedSince: string | null;
}

/** `invalid`: the API answered with a shape this panel does not know. */
export type UnavailableReason = 'not_configured' | 'out_of_window' | 'meta_error' | 'invalid';

export interface Unavailable {
  available: false;
  reason: UnavailableReason;
}

export interface CategoryCost {
  category: string;
  volume: number;
  cost: number;
}

/** What Meta charged; `since` is where Meta's data really starts (it keeps 1 year). */
export type PricingView =
  | { available: true; since: string; currency: string; cost: number; byCategory: CategoryCost[] }
  | Unavailable;

export interface TemplateRow {
  templateId: string;
  name: string;
  sent: number;
  delivered: number;
  read: number;
  cost: number;
}

/** Meta keeps 90 days of templates; `truncated`: Meta was cut short and a template may be missing. */
export type TemplatesView =
  | { available: true; since: string; truncated: boolean; items: TemplateRow[] }
  | Unavailable;

export interface WhatsAppAnalytics {
  pricing: PricingView;
  templates: TemplatesView;
}

export interface DashboardData {
  stats: GeneralStats | null;
  performance: CoursePerformance[];
  whatsAppStats: WhatsAppStats | null;
  funnelStats: FunnelStats | null;
  isLoading: boolean;
  isRefreshing: boolean;
  hasLoadError: boolean;
  refresh: () => void;
}
