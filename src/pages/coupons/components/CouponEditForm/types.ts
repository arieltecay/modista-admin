export interface CouponEditFormProps {
  id: string;
  startsAt: string;
  endsAt: string;
  maxUses: number | null;
  usedCount: number;
  onSaved: () => void;
  onCancel: () => void;
}
