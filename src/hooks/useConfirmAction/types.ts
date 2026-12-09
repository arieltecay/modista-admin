export interface ConfirmAction<T> {
  /** Whether the confirmation dialog is showing. */
  isOpen: boolean;
  /** The value waiting for confirmation, or null when closed. */
  value: T | null;
  /** True while the confirmed action runs. */
  busy: boolean;
  /** Opens the dialog for this value; nothing runs yet. */
  request: (value: T) => void;
  /** Runs the action with the requested value, then closes the dialog. */
  onConfirm: () => Promise<void>;
  /** Closes the dialog without running the action. */
  onClose: () => void;
}
