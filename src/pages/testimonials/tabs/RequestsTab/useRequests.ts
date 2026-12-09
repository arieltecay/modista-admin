import { useCallback, useEffect, useState } from 'react';
import { getRequestSummary, listRequests } from '@/services/reviews/reviewService';
import type { RequestsFilter, RequestsLoadState } from './types';

export const PAGE_SIZE = 20;

const lastPageFor = (total: number) => Math.max(1, Math.ceil(total / PAGE_SIZE));

/** Funnel and one page of buyers in a state; `reload` fetches both again after a send or an error. */
export const useRequests = (status: RequestsFilter) => {
  const [page, setPage] = useState(1);
  const [state, setState] = useState<RequestsLoadState>({ status: 'loading' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    Promise.all([getRequestSummary(), listRequests({ status, page, limit: PAGE_SIZE })])
      .then(([summary, list]) => {
        if (cancelled) return;
        const lastPage = lastPageFor(list.total);
        // A send moves the row to another state; if that empties the last page, show the new last page.
        if (list.items.length === 0 && page > lastPage) setPage(lastPage);
        else setState({ status: 'ready', summary, rows: list.items, total: list.total });
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ status: 'error', message: error instanceof Error ? error.message : 'Error al cargar los envíos.' });
      });
    return () => {
      cancelled = true;
    };
  }, [status, page, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  return { state, page, setPage, reload };
};
