import { beforeEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), patch: vi.fn() }));
vi.mock('../config/apiClient', () => ({ apiClient: api }));

import { getRequestSummary, listRequests, listReviews, moderateReview, sendRequestNow } from './reviewService';

describe('reviewService', () => {
  beforeEach(() => {
    api.get.mockReset().mockResolvedValue({});
    api.post.mockReset().mockResolvedValue({});
    api.patch.mockReset().mockResolvedValue({});
  });

  it('lists reviews of one status, sending the course only when set', async () => {
    await listReviews({ status: 'pending', page: 2, limit: 20 });
    await listReviews({ status: 'approved', page: 1, limit: 20, courseId: 'c1' });

    expect(api.get).toHaveBeenNthCalledWith(1, '/reviews/admin', { params: { status: 'pending', page: 2, limit: 20 } });
    expect(api.get).toHaveBeenNthCalledWith(2, '/reviews/admin', { params: { status: 'approved', page: 1, limit: 20, courseId: 'c1' } });
  });

  it('moderates with only the given changes', async () => {
    await moderateReview('r1', { status: 'approved' });
    await moderateReview('r1', { adminReply: null });

    expect(api.patch).toHaveBeenNthCalledWith(1, '/reviews/admin/r1', { status: 'approved' });
    expect(api.patch).toHaveBeenNthCalledWith(2, '/reviews/admin/r1', { adminReply: null });
  });

  it('reads the email funnel and the people in a state', async () => {
    await getRequestSummary();
    await listRequests({ status: 'eligible', page: 1, limit: 20 });

    expect(api.get).toHaveBeenNthCalledWith(1, '/review-requests/summary');
    expect(api.get).toHaveBeenNthCalledWith(2, '/review-requests', { params: { status: 'eligible', page: 1, limit: 20 } });
  });

  it('sends a request to one inscription', async () => {
    await sendRequestNow('i1');

    expect(api.post).toHaveBeenCalledWith('/review-requests/i1/send');
  });
});
