export interface ManualInvoiceTarget {
  id: string;
  name: string;
  courseTitle: string;
  amount: number;
  mode: 'payment' | 'invoice';
}

export interface ManualInvoiceDialogProps {
  target: ManualInvoiceTarget;
  busy: boolean;
  onClose: () => void;
  onConfirm: (amount: number) => void;
}
