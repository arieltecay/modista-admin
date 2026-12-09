import type { RequestFunnelCounts } from '../../components/RequestFunnel/types';
import type { RequestsTableRow } from '../../components/RequestsTable/types';

export type RequestsFilter = 'eligible' | 'sending' | 'sent' | 'failed' | 'bounced' | 'opted_out' | 'reviewed';

/** Funnel totals plus whether Brevo is configured and sending is on. */
export interface RequestsSummary extends RequestFunnelCounts {
  configured: boolean;
}

export type RequestsLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; summary: RequestsSummary; rows: RequestsTableRow[]; total: number };
