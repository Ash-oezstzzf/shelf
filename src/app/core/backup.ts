import { HistoryEntry, NutriScore, PantryItem } from './models';

export interface Backup {
  app: 'shelf';
  version: 1;
  exportedAt: string;
  items: PantryItem[];
  history: HistoryEntry[];
}

export type ParsedBackup = { ok: true; backup: Backup } | { ok: false };

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const str = (v: unknown, max = 200): v is string => typeof v === 'string' && v.length > 0 && v.length <= max;
const optStr = (v: unknown, max = 500) => v === undefined || (typeof v === 'string' && v.length <= max);
const qty = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1 && (v as number) <= 999;

export function makeBackup(items: PantryItem[], history: HistoryEntry[], now = new Date()): Backup {
  return { app: 'shelf', version: 1, exportedAt: now.toISOString(), items, history };
}

export function backupFileName(today: string): string {
  return `shelf-backup-${today}.json`;
}

function toItem(v: unknown): PantryItem | null {
  const o = v as Record<string, unknown>;
  if (!o || typeof o !== 'object') return null;
  if (!str(o['id']) || !str(o['name'], 80) || !qty(o['quantity']) || !str(o['expiry']) || !DAY.test(o['expiry'] as string)) return null;
  if (!optStr(o['brand'], 60) || !optStr(o['barcode'], 14) || !optStr(o['imageUrl'])) return null;
  const grade = o['nutriScore'];
  const allergens = Array.isArray(o['allergens']) ? (o['allergens'] as unknown[]).filter((a): a is string => str(a, 60)) : [];
  return {
    id: o['id'] as string,
    name: o['name'] as string,
    brand: (o['brand'] as string) || undefined,
    barcode: (o['barcode'] as string) || undefined,
    quantity: o['quantity'] as number,
    expiry: o['expiry'] as string,
    addedAt: typeof o['addedAt'] === 'string' && DAY.test(o['addedAt']) ? o['addedAt'] : (o['expiry'] as string),
    imageUrl: typeof o['imageUrl'] === 'string' && /^https:\/\//.test(o['imageUrl']) ? o['imageUrl'] : undefined,
    nutriScore: typeof grade === 'string' && /^[a-e]$/.test(grade) ? (grade as NutriScore) : undefined,
    allergens: allergens.length ? allergens : undefined,
  };
}

function toEntry(v: unknown): HistoryEntry | null {
  const o = v as Record<string, unknown>;
  if (!o || typeof o !== 'object') return null;
  if (!str(o['id']) || !str(o['itemName'], 80) || !qty(o['quantity']) || !str(o['date']) || !DAY.test(o['date'] as string)) return null;
  if (o['outcome'] !== 'used' && o['outcome'] !== 'wasted') return null;
  return { id: o['id'] as string, itemName: o['itemName'] as string, outcome: o['outcome'], quantity: o['quantity'] as number, date: o['date'] as string };
}

/** Reads a backup file. Anything that is not a Shelf backup is refused; single broken entries are skipped. */
export function parseBackup(text: string): ParsedBackup {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false };
  }
  const o = data as Record<string, unknown>;
  if (!o || o['app'] !== 'shelf' || o['version'] !== 1 || !Array.isArray(o['items']) || !Array.isArray(o['history'])) return { ok: false };
  const items = (o['items'] as unknown[]).map(toItem).filter((i): i is PantryItem => !!i);
  const history = (o['history'] as unknown[]).map(toEntry).filter((h): h is HistoryEntry => !!h);
  const exportedAt = typeof o['exportedAt'] === 'string' ? o['exportedAt'] : '';
  return { ok: true, backup: { app: 'shelf', version: 1, exportedAt, items, history } };
}
