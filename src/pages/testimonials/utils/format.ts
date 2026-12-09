const DATE = new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Argentina/Buenos_Aires' });

/** "08/12/2026" in Argentina; empty for a missing date. */
export const formatDay = (iso: string | null): string => (iso ? DATE.format(new Date(iso)) : '');
