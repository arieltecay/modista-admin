import { useCallback, useEffect, useRef, useState } from 'react';
import * as chatService from '../../../../services/chatService';
import { notify } from '../../../../components/shared/Toast';
import { toControl } from './normalize';
import type { ControlMode, ControlStatus, ControlTarget, ConversationControl, ConversationControlState } from './types';

/** Instagram comes in a later phase. */
const canBeTaken = (target: ControlTarget | null): target is ControlTarget => target?.platform === 'whatsapp';

/**
 * Who answers the open conversation: Mila or a person. Answers for a conversation that is no longer open are ignored.
 */
export const useConversationControl = (target: ControlTarget | null): ConversationControlState => {
  const [control, setControl] = useState<ConversationControl | null>(null);
  const [status, setStatus] = useState<ControlStatus>('idle');
  const [saving, setSaving] = useState(false);
  const currentKey = useRef<string | null>(null);
  const latestRequest = useRef(0);
  const savingRef = useRef(false);

  /** Applies an answer only if it is the newest request and its conversation is still open. */
  const run = useCallback(async (request: () => Promise<unknown>, quiet: boolean) => {
    const key = currentKey.current;
    const requestId = ++latestRequest.current;
    const isCurrent = () => requestId === latestRequest.current && currentKey.current === key;
    try {
      const next = toControl(await request());
      if (!isCurrent()) return true;
      if (!next) throw new Error('Respuesta de control inválida');
      setControl(next);
      setStatus('ready');
      return true;
    } catch {
      if (isCurrent() && !quiet) setStatus(previous => (previous === 'ready' ? 'ready' : 'error'));
      return false;
    }
  }, []);

  // Opening a conversation (again) starts from unknown, like its messages do.
  useEffect(() => {
    currentKey.current = canBeTaken(target) ? target.key : null;
    latestRequest.current += 1;
    setControl(null);
    setStatus(canBeTaken(target) ? 'loading' : 'idle');
    if (canBeTaken(target)) run(() => chatService.getControl(target.platform, target.platformId), false);
  }, [run, target]);

  // While a change is saved, a background read could bring the old state and hide the new one.
  const reload = useCallback(() => {
    if (canBeTaken(target) && !savingRef.current) run(() => chatService.getControl(target.platform, target.platformId), true);
  }, [run, target]);

  const setMode = useCallback(async (mode: ControlMode) => {
    if (!canBeTaken(target)) return;
    savingRef.current = true;
    setSaving(true);
    try {
      const saved = await run(() => chatService.setControl(target.platform, target.platformId, mode), true);
      if (!saved) notify.error('No se pudo cambiar quién responde esta conversación');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }, [run, target]);

  return { available: canBeTaken(target), control, status, saving, reload, setMode };
};
