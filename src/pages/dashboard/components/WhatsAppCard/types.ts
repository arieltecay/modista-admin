import type { ReactNode } from 'react';

/** Our own record of sent messages; `trackedSince` is null until the first one. */
export interface OwnTracking {
  sent: number;
  delivered: number;
  read: number;
  failed: number;
  trackedSince: string | null;
}

export interface WhatsAppCardProps {
  tracking: OwnTracking | null;
  isLoading: boolean;
  /** Meta's cost block, rendered below our own counts. */
  cost: ReactNode;
}
