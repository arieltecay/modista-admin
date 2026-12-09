export type ReviewCardStatus = 'pending' | 'approved' | 'rejected';
export type ReviewCardFlag = 'profanity' | 'link' | 'contact';

/** What the card shows; the tab maps it from the API. */
export interface ReviewCardItem {
  id: string;
  rating: number;
  comment: string;
  displayName: string;
  courseTitle: string;
  buyerName: string;
  email: string;
  status: ReviewCardStatus;
  flags: ReviewCardFlag[];
  createdAt: string;
  adminReply: string | null;
}

export interface ReviewCardProps {
  review: ReviewCardItem;
  busy: boolean;
  /** Already copied to Testimonios in this session. */
  featured: boolean;
  onApprove: () => void;
  onReject: () => void;
  /** Resolves `true` when saved; the form stays open (with the text) otherwise. */
  onSaveReply: (text: string) => Promise<boolean>;
  onRemoveReply: () => void;
  onFeature: () => void;
}
