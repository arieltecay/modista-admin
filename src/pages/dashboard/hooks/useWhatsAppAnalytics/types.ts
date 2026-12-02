import type { WhatsAppAnalytics } from '../../types';

export interface WhatsAppAnalyticsState {
  analytics: WhatsAppAnalytics | null;
  isLoading: boolean;
  hasError: boolean;
  refresh: () => void;
}
