import { useEffect, useRef } from 'react';
import type { PollingOptions } from './types';

export const POLL_INTERVAL_MS = 10_000;

/**
 * Calls `callback` every 10 s while `enabled` and the browser tab is visible; coming back to the tab calls it at once.
 * The latest callback is always used, so passing a new function does not restart the timer.
 */
export const usePolling = (enabled: boolean, callback: () => void, { immediate = false }: PollingOptions = {}) => {
  const latest = useRef(callback);
  latest.current = callback;

  useEffect(() => {
    if (!enabled) return;
    let timer: number | undefined;
    const run = () => latest.current();
    const stop = () => window.clearInterval(timer);
    const start = () => {
      stop();
      timer = window.setInterval(run, POLL_INTERVAL_MS);
    };
    const onVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return stop();
      run();
      start();
    };

    if (immediate) run();
    if (document.visibilityState === 'visible') start();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled, immediate]);
};
