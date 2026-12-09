import type { ReviewCardItem, ReviewCardStatus } from '../../components/ReviewCard/types';

/** A review as this tab receives it from the API. */
export interface ReviewsTabItem extends ReviewCardItem {
  avatarId: string;
  courseId: string;
}

export type ReviewsLoadState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; items: ReviewsTabItem[]; total: number; counts: Record<ReviewCardStatus, number> };
