import { useState } from 'react';
import type { ConfirmAction } from './types';

/**
 * Keeps the value waiting for confirmation (e.g. the id to delete) for a ConfirmDialog.
 * The action handles its own errors and toasts; the dialog closes once it settles.
 */
export const useConfirmAction = <T>(action: (value: T) => Promise<void> | void): ConfirmAction<T> => {
  const [pending, setPending] = useState<{ value: T } | null>(null);
  const [busy, setBusy] = useState(false);

  const onConfirm = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      await action(pending.value);
    } finally {
      setBusy(false);
      setPending(null);
    }
  };

  return {
    isOpen: pending !== null,
    value: pending ? pending.value : null,
    busy,
    request: value => setPending({ value }),
    onConfirm,
    onClose: () => setPending(null),
  };
};
