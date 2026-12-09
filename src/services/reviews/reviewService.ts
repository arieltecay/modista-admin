import { apiClient } from '../config/apiClient';
import type {
  ListRequestsParams,
  ListReviewsParams,
  RequestsPage,
  RequestSummary,
  ReviewChanges,
  ReviewsPage,
} from './types';

/** GET /api/reviews/admin — reviews of one status, with the count of each status. */
export const listReviews = ({ courseId, ...params }: ListReviewsParams): Promise<ReviewsPage> =>
  apiClient.get<ReviewsPage, ReviewsPage>('/reviews/admin', { params: { ...params, ...(courseId ? { courseId } : {}) } });

/** PATCH /api/reviews/admin/:id — approve, reject and/or set the public reply. */
export const moderateReview = (id: string, changes: ReviewChanges): Promise<unknown> => apiClient.patch(`/reviews/admin/${id}`, changes);

/** GET /api/review-requests/summary — email funnel and whether sending is on. */
export const getRequestSummary = (): Promise<RequestSummary> => apiClient.get<RequestSummary, RequestSummary>('/review-requests/summary');

/** GET /api/review-requests — people in one state of the review email. */
export const listRequests = ({ courseId, ...params }: ListRequestsParams): Promise<RequestsPage> =>
  apiClient.get<RequestsPage, RequestsPage>('/review-requests', { params: { ...params, ...(courseId ? { courseId } : {}) } });

/** POST /api/review-requests/:inscriptionId/send — send (or resend) the request now. */
export const sendRequestNow = (inscriptionId: string): Promise<unknown> => apiClient.post(`/review-requests/${inscriptionId}/send`);
