import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const chat = vi.hoisted(() => ({ getControl: vi.fn(), setControl: vi.fn() }));
vi.mock('../../../../services/chatService', () => chat);

const notify = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('../../../../components/shared/Toast', () => ({ notify }));

import { useConversationControl } from './index';
import type { ControlTarget } from './types';

const whatsapp: ControlTarget = { key: 'whatsapp:549', platform: 'whatsapp', platformId: '549' };
const other: ControlTarget = { key: 'whatsapp:550', platform: 'whatsapp', platformId: '550' };
const instagram: ControlTarget = { key: 'instagram:ig', platform: 'instagram', platformId: 'ig' };
const human = { mode: 'human', resumeAt: '2026-11-29T00:00:00.000Z' };
const bot = { mode: 'bot', resumeAt: null };

describe('useConversationControl', () => {
  beforeEach(() => {
    chat.getControl.mockReset().mockResolvedValue(bot);
    chat.setControl.mockReset();
    notify.error.mockReset();
  });

  it('reads who answers the open WhatsApp conversation', async () => {
    chat.getControl.mockResolvedValue(human);
    const { result } = renderHook(() => useConversationControl(whatsapp));

    expect(result.current.available).toBe(true);
    await waitFor(() => expect(result.current.control).toEqual(human));
    expect(chat.getControl).toHaveBeenCalledWith('whatsapp', '549');
  });

  it('does not ask for Instagram or when no conversation is open', () => {
    const { result, rerender } = renderHook(({ target }) => useConversationControl(target), { initialProps: { target: instagram as ControlTarget | null } });
    expect(result.current.available).toBe(false);
    rerender({ target: null });

    expect(result.current.available).toBe(false);
    expect(result.current.control).toBeNull();
    expect(chat.getControl).not.toHaveBeenCalled();
  });

  it('a background reload does not overwrite a change that is still being saved', async () => {
    let finishPut: (value: unknown) => void = () => undefined;
    chat.setControl.mockReturnValueOnce(new Promise(done => { finishPut = done; }));
    const { result } = renderHook(() => useConversationControl(whatsapp));
    await waitFor(() => expect(result.current.control).toEqual(bot));

    let saving!: Promise<void>;
    act(() => { saving = result.current.setMode('human'); });
    act(() => result.current.reload());
    await act(async () => {
      finishPut(human);
      await saving;
    });

    expect(chat.getControl).toHaveBeenCalledTimes(1);
    expect(result.current.control).toEqual(human);
  });

  it('takes the conversation and gives it back', async () => {
    chat.setControl.mockResolvedValueOnce(human).mockResolvedValueOnce(bot);
    const { result } = renderHook(() => useConversationControl(whatsapp));
    await waitFor(() => expect(result.current.control).toEqual(bot));

    await act(() => result.current.setMode('human'));
    expect(chat.setControl).toHaveBeenLastCalledWith('whatsapp', '549', 'human');
    expect(result.current.control).toEqual(human);

    await act(() => result.current.setMode('bot'));
    expect(chat.setControl).toHaveBeenLastCalledWith('whatsapp', '549', 'bot');
    expect(result.current.control).toEqual(bot);
  });

  it('keeps the last known state and warns when the change fails', async () => {
    chat.setControl.mockRejectedValue(new Error('down'));
    const { result } = renderHook(() => useConversationControl(whatsapp));
    await waitFor(() => expect(result.current.control).toEqual(bot));

    await act(() => result.current.setMode('human'));

    expect(result.current.control).toEqual(bot);
    expect(notify.error).toHaveBeenCalledWith('No se pudo cambiar quién responde esta conversación');
  });

  it('ignores an answer that arrives after switching to another conversation', async () => {
    let finishFirst: (value: unknown) => void = () => undefined;
    chat.getControl.mockReturnValueOnce(new Promise(done => { finishFirst = done; })).mockResolvedValueOnce(bot);
    const { result, rerender } = renderHook(({ target }) => useConversationControl(target), { initialProps: { target: whatsapp } });

    rerender({ target: other });
    await waitFor(() => expect(result.current.control).toEqual(bot));
    await act(async () => finishFirst(human));

    expect(result.current.control).toEqual(bot);
  });

  it('drops malformed answers instead of guessing', async () => {
    chat.getControl.mockResolvedValue({ mode: 'robot' });
    const { result } = renderHook(() => useConversationControl(whatsapp));

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.control).toBeNull();
  });
});
