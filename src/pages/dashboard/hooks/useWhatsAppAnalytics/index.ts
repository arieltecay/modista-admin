import { useCallback, useEffect, useRef, useState } from 'react';
import { getDashboardData } from '../../../../services/dashboard/dashboardService';
import { toRangeParams } from '../../utils/range';
import { toWhatsAppAnalytics } from '../../utils/whatsAppAnalytics';
import type { WhatsAppAnalytics } from '../../types';
import type { WhatsAppAnalyticsState } from './types';

/** Typing a year in a date field yields a valid date per digit: wait for the range to settle before asking Meta. */
export const RANGE_SETTLE_MS = 400;

/** Meta's report takes seconds (template pages): it loads on its own so the sales figures do not wait for it. */
export const useWhatsAppAnalytics = (startDate: string, endDate: string): WhatsAppAnalyticsState => {
  const [analytics, setAnalytics] = useState<WhatsAppAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const currentRequestId = requestId.current + 1;
    requestId.current = currentRequestId;
    setIsLoading(true);
    setHasError(false);
    const result = await getDashboardData<unknown>('/dashboard/whatsapp-meta-analytics', toRangeParams(startDate, endDate))
      .then(toWhatsAppAnalytics, () => null);
    if (currentRequestId !== requestId.current) return;
    setAnalytics(result);
    setHasError(result === null);
    setIsLoading(false);
  }, [startDate, endDate]);

  useEffect(() => {
    // A new range discards the old figures; a refresh keeps them while Meta answers.
    setAnalytics(null);
    setHasError(false);
    setIsLoading(true);
    const timer = setTimeout(() => void load(), RANGE_SETTLE_MS);
    return () => {
      clearTimeout(timer);
      requestId.current += 1;
    };
  }, [load]);

  /** Each report costs Meta several seconds of API calls: no second one while one is running. */
  const refresh = useCallback(() => {
    if (!isLoading) void load();
  }, [isLoading, load]);

  return { analytics, isLoading, hasError, refresh };
};
