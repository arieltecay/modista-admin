import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POLL_INTERVAL_MS, usePolling } from './index';

const setVisibility = (state: DocumentVisibilityState) => {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state });
  document.dispatchEvent(new Event('visibilitychange'));
};

describe('usePolling', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setVisibility('visible');
  });
  afterEach(() => vi.useRealTimers());

  it('runs every 10 s while enabled, and right away only when asked', () => {
    const callback = vi.fn();
    renderHook(() => usePolling(true, callback, { immediate: true }));
    expect(callback).toHaveBeenCalledTimes(1);

    act(() => { vi.advanceTimersByTime(POLL_INTERVAL_MS * 2); });
    expect(callback).toHaveBeenCalledTimes(3);
  });

  it('waits for the first interval when not immediate', () => {
    const callback = vi.fn();
    renderHook(() => usePolling(true, callback));
    expect(callback).not.toHaveBeenCalled();

    act(() => { vi.advanceTimersByTime(POLL_INTERVAL_MS); });
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('stops while disabled or while the browser tab is hidden, and catches up when it comes back', () => {
    const callback = vi.fn();
    const { rerender } = renderHook(({ enabled }) => usePolling(enabled, callback), { initialProps: { enabled: false } });
    act(() => { vi.advanceTimersByTime(POLL_INTERVAL_MS * 3); });
    expect(callback).not.toHaveBeenCalled();

    rerender({ enabled: true });
    act(() => setVisibility('hidden'));
    act(() => { vi.advanceTimersByTime(POLL_INTERVAL_MS * 3); });
    expect(callback).not.toHaveBeenCalled();

    act(() => setVisibility('visible'));
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it('always calls the latest callback without restarting the timer', () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(({ callback }) => usePolling(true, callback), { initialProps: { callback: first } });

    act(() => { vi.advanceTimersByTime(POLL_INTERVAL_MS / 2); });
    rerender({ callback: second });
    act(() => { vi.advanceTimersByTime(POLL_INTERVAL_MS / 2); });

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });
});
