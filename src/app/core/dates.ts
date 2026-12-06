import { PantryItem } from './models';

const DAY_MS = 86_400_000;

/** Local calendar day as `YYYY-MM-DD`. */
export function toIsoDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Parses `YYYY-MM-DD` as a local date (midnight). */
export function parseIsoDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(day: string, days: number): string {
  const date = parseIsoDay(day);
  date.setDate(date.getDate() + days);
  return toIsoDay(date);
}

/** Whole calendar days from `today` until `expiry`; negative when expired. DST-safe. */
export function daysUntil(expiry: string, today: string): number {
  const a = parseIsoDay(today);
  const b = parseIsoDay(expiry);
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / DAY_MS);
}

export type ExpiryStatus = 'expired' | 'soon' | 'ok';

/** "Soon" means today up to `soonDays` days ahead. */
export function expiryStatus(days: number, soonDays = 3): ExpiryStatus {
  if (days < 0) return 'expired';
  if (days <= soonDays) return 'soon';
  return 'ok';
}

export function expiryLabel(days: number): string {
  if (days < -1) return `Expired ${-days} days ago`;
  if (days === -1) return 'Expired yesterday';
  if (days === 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  return `Expires in ${days} days`;
}

/** Soonest expiry first; ties by name. */
export function byExpiry(a: PantryItem, b: PantryItem): number {
  return a.expiry.localeCompare(b.expiry) || a.name.localeCompare(b.name);
}
