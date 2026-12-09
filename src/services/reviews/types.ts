export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export type ReviewFlag = 'profanity' | 'link' | 'contact';

/** A review as the moderator sees it (`GET /api/reviews/admin`). */
export interface AdminReview {
  id: string;
  rating: number;
  comment: string;
  displayName: string;
  avatarId: string;
  courseId: string;
  courseTitle: string;
  buyerName: string;
  email: string;
  status: ReviewStatus;
  flags: ReviewFlag[];
  createdAt: string;
  adminReply: string | null;
  moderatedBy: string | null;
  moderatedAt: string | null;
}

export interface ListReviewsParams {
  status: ReviewStatus;
  page: number;
  limit: number;
  courseId?: string;
}

export interface ReviewsPage {
  items: AdminReview[];
  total: number;
  counts: Record<ReviewStatus, number>;
  page: number;
  limit: number;
}

/** `adminReply: null` removes the public reply. */
export interface ReviewChanges {
  status?: Exclude<ReviewStatus, 'pending'>;
  adminReply?: string | null;
}

export type RequestStatus = 'sending' | 'sent' | 'failed' | 'bounced' | 'opted_out';
export type RequestListStatus = 'eligible' | RequestStatus | 'reviewed';

export interface RequestSummary {
  /** Brevo configured: the manual send works (the daily cron also needs its own switch). */
  configured: boolean;
  eligible: number;
  sending: number;
  sent: number;
  failed: number;
  bounced: number;
  optedOut: number;
  delivered: number;
  opened: number;
  clicked: number;
  reminded: number;
  reviewed: number;
}

export interface RequestRow {
  inscriptionId: string;
  buyerName: string;
  email: string;
  courseId: string;
  courseTitle: string;
  paymentDate: string | null;
  status: RequestStatus | null;
  sentBy: string | null;
  sentAt: string | null;
  deliveredAt: string | null;
  openedAt: string | null;
  clickedAt: string | null;
  reminderSentAt: string | null;
  reviewedAt: string | null;
}

export interface ListRequestsParams {
  status: RequestListStatus;
  page: number;
  limit: number;
  courseId?: string;
}

export interface RequestsPage {
  items: RequestRow[];
  total: number;
  page: number;
  limit: number;
}
