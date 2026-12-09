export interface ReplyFormProps {
  initialValue: string;
  busy: boolean;
  onSave: (text: string) => void;
  onCancel: () => void;
}
