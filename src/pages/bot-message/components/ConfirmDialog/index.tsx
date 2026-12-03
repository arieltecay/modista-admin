import GlobalModal from '../../../../components/shared/GlobalModal';
import type { ConfirmDialogProps } from './types';

const toneClasses = {
  danger: 'bg-red-600 hover:bg-red-500',
  primary: 'bg-indigo-600 hover:bg-indigo-700',
};

/** Confirmation dialog, accessible and consistent across the Messages tabs. */
export const ConfirmDialog = ({ isOpen, title, message, confirmLabel, busy, onConfirm, onClose, tone = 'danger' }: ConfirmDialogProps) => (
  <GlobalModal
    isOpen={isOpen}
    onClose={() => !busy && onClose()}
    title={title}
    footer={
      <>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className={`inline-flex w-full justify-center rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 sm:w-auto ${toneClasses[tone]}`}
        >
          {busy ? 'Procesando…' : confirmLabel}
        </button>
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          className="mt-3 disabled:opacity-50 inline-flex w-full justify-center rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-800 ring-1 ring-inset ring-slate-300 hover:bg-slate-50 sm:mt-0 sm:w-auto"
        >
          Cancelar
        </button>
      </>
    }
  >
    <p className="text-sm text-slate-600">{message}</p>
  </GlobalModal>
);
