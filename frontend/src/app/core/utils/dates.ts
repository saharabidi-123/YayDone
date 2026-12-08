// Petites fonctions de dates, en heure LOCALE du navigateur.

/** Date au format "AAAA-MM-JJ" (heure locale). */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Aujourd'hui au format "AAAA-MM-JJ". */
export const todayKey = (): string => toDateKey(new Date());

/** Convertit "AAAA-MM-JJ" en Date locale à minuit. */
export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Nombre de jours entre deux dates "AAAA-MM-JJ" (b - a). */
export function daysBetween(a: string, b: string): number {
  const ms = fromDateKey(b).getTime() - fromDateKey(a).getTime();
  return Math.round(ms / 86_400_000);
}

/** Jour (heure locale) d'un horodatage ISO renvoyé par l'API, ex. completedAt. */
export const dayOf = (iso: string): string => toDateKey(new Date(iso));
