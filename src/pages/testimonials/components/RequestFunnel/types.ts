/** Totals of the review email, as the funnel shows them. */
export interface RequestFunnelCounts {
  eligible: number;
  sent: number;
  opened: number;
  clicked: number;
  reviewed: number;
  failed: number;
  bounced: number;
  optedOut: number;
}

export interface RequestFunnelProps {
  counts: RequestFunnelCounts;
}
