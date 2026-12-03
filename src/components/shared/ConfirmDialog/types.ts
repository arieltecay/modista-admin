export interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  busy: boolean;
  onConfirm: () => void;
  onClose: () => void;
  /** Confirm button color: red for destructive actions (default), indigo for starting something. */
  tone?: 'danger' | 'primary';
}
