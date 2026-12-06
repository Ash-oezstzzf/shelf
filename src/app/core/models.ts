/** An item currently in the pantry. Dates are local calendar days, `YYYY-MM-DD`. */
export interface PantryItem {
  id: string;
  name: string;
  brand?: string;
  barcode?: string;
  quantity: number;
  expiry: string;
  addedAt: string;
  imageUrl?: string;
  /** Nutri-Score grade from Open Food Facts. */
  nutriScore?: NutriScore;
  /** Allergen keys from Open Food Facts, e.g. `milk`, `gluten`. */
  allergens?: string[];
}

export type NutriScore = 'a' | 'b' | 'c' | 'd' | 'e';

export type Outcome = 'used' | 'wasted';

/** One "used" or "wasted" event, kept for the stats page. */
export interface HistoryEntry {
  id: string;
  itemName: string;
  outcome: Outcome;
  quantity: number;
  date: string;
}

export type NewItem = Omit<PantryItem, 'id' | 'addedAt'>;

export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
