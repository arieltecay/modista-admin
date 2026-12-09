import { useCallback, useEffect, useState } from 'react';
import { listReviews } from '@/services/reviews/reviewService';
import type { ReviewCardStatus } from '../../components/ReviewCard/types';
import type { ReviewsLoadState } from './types';

export const PAGE_SIZE = 20;

const lastPageFor = (total: number) => Math.max(1, Math.ceil(total / PAGE_SIZE));

/** One page of reviews in a state; `reload` fetches it again after an action or an error. */
export const useReviews = (status: ReviewCardStatus) => {
  const [page, setPage] = useState(1);
  const [state, setState] = useState<ReviewsLoadState>({ status: 'loading' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    listReviews({ status, page, limit: PAGE_SIZE })
      .then((result) => {
        if (cancelled) return;
        const lastPage = lastPageFor(result.total);
        // Moderating the only item of the last page leaves it empty: show the new last page instead.
        if (result.items.length === 0 && page > lastPage) setPage(lastPage);
        else setState({ status: 'ready', items: result.items, total: result.total, counts: result.counts });
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ status: 'error', message: error instanceof Error ? error.message : 'Error al cargar las reseñas.' });
      });
    return () => {
      cancelled = true;
    };
  }, [status, page, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { state, page, setPage, reload };
};
