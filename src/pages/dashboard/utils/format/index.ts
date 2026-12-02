/** Whole pesos for sales figures. */
export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(amount || 0);

/** Meta's costs keep cents: one template message costs a few pesos. */
export const formatMetaCost = (amount: number, currency: string): string =>
  new Intl.NumberFormat('es-AR', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);

export const formatCount = (value: number): string => value.toLocaleString('es-AR');

/** Meta's `since` is a UTC day boundary: formatting it in Argentina would show the day before. */
export const formatMetaDay = (iso: string): string => new Date(iso).toLocaleDateString('es-AR', { timeZone: 'UTC' });

export const formatLocalDay = (iso: string): string => new Date(iso).toLocaleDateString('es-AR');
