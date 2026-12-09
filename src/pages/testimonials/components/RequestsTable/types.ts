export type RequestsTableStatus = 'sending' | 'sent' | 'failed' | 'bounced' | 'opted_out';

/** One buyer and what happened with their review email. */
export interface RequestsTableRow {
  inscriptionId: string;
  buyerName: string;
  email: string;
  courseTitle: string;
  paymentDate: string | null;
  status: RequestsTableStatus | null;
  sentBy: string | null;
  sentAt: string | null;
  deliveredAt: string | null;
  openedAt: string | null;
  clickedAt: string | null;
  reminderSentAt: string | null;
  reviewedAt: string | null;
}

export interface RequestsTableProps {
  rows: RequestsTableRow[];
  /** False while sending is switched off: every send button is disabled. */
  canSend: boolean;
  onSend: (row: RequestsTableRow) => void;
}
