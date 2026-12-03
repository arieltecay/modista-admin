import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useConfirmAction } from '.';

describe('useConfirmAction', () => {
  it('stays closed until something is requested', () => {
    const { result } = renderHook(() => useConfirmAction(vi.fn()));

    expect(result.current.isOpen).toBe(false);
    expect(result.current.busy).toBe(false);
  });

  it('runs the action with the requested value only after confirming, then closes', async () => {
    const action = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useConfirmAction(action));

    act(() => result.current.request('item-1'));
    expect(result.current.isOpen).toBe(true);
    expect(action).not.toHaveBeenCalled();

    await act(() => result.current.onConfirm());

    expect(action).toHaveBeenCalledWith('item-1');
    expect(result.current.isOpen).toBe(false);
    expect(result.current.busy).toBe(false);
  });

  it('closing without confirming does not run the action', () => {
    const action = vi.fn();
    const { result } = renderHook(() => useConfirmAction(action));

    act(() => result.current.request('item-1'));
    act(() => result.current.onClose());

    expect(result.current.isOpen).toBe(false);
    expect(action).not.toHaveBeenCalled();
  });

  it('is busy while the action runs', async () => {
    let finish = () => {};
    const action = vi.fn(() => new Promise<void>(resolve => { finish = resolve; }));
    const { result } = renderHook(() => useConfirmAction(action));

    act(() => result.current.request('item-1'));
    let pending: Promise<void> = Promise.resolve();
    act(() => { pending = result.current.onConfirm(); });
    expect(result.current.busy).toBe(true);

    await act(async () => { finish(); await pending; });
    expect(result.current.busy).toBe(false);
  });
});
