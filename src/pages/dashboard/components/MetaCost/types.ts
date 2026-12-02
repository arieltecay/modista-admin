export interface CostByCategory {
  category: string;
  volume: number;
  cost: number;
}

export type MetaCostPricing =
  | { available: true; since: string; currency: string; cost: number; byCategory: CostByCategory[] }
  | { available: false; reason: string };

export interface NoticeProps {
  text: string;
}

export interface MetaCostProps {
  pricing: MetaCostPricing | null;
  isLoading: boolean;
  hasError: boolean;
}
