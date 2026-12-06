import { Injectable } from '@angular/core';
import { Capacitor, CapacitorHttp } from '@capacitor/core';
import { NutriScore } from './models';

export interface ProductInfo {
  barcode: string;
  name: string;
  brand?: string;
  imageUrl?: string;
  nutriScore?: NutriScore;
  allergens?: string[];
}

export type LookupResult =
  | { kind: 'found'; product: ProductInfo }
  | { kind: 'not-found' }
  | { kind: 'offline' }
  | { kind: 'error' };

/** Generic app id for Open Food Facts, as their API asks. No personal details. */
export const USER_AGENT = 'Shelf/1.0 (open-source pantry tracker)';
const FIELDS = 'product_name,product_name_en,product_name_de,generic_name,brands,image_small_url,nutriscore_grade,allergens_tags';

export function isValidBarcode(code: string): boolean {
  return /^\d{8,14}$/.test(code);
}

interface OffResponse {
  status?: number;
  product?: {
    product_name?: string;
    product_name_en?: string;
    product_name_de?: string;
    generic_name?: string;
    brands?: string;
    image_small_url?: string;
    nutriscore_grade?: string;
    allergens_tags?: string[];
  };
}

/** `en:milk` -> `milk`; tags in other languages keep their name without the prefix. */
function allergenKeys(tags: unknown): string[] | undefined {
  if (!Array.isArray(tags)) return undefined;
  const keys = [...new Set(tags.filter((t): t is string => typeof t === 'string').map((t) => t.replace(/^[a-z]{2}:/, '').trim()).filter(Boolean))];
  return keys.length ? keys : undefined;
}

/** Turns an Open Food Facts v2 response into what the app needs. Exported for tests. */
export function parseOffResponse(barcode: string, body: OffResponse, lang: 'en' | 'de' = 'en'): LookupResult {
  const p = body.product;
  const local = lang === 'de' ? p?.product_name_de : p?.product_name_en;
  const name = (local || p?.product_name_en || p?.product_name || p?.generic_name || '').trim();
  if (body.status !== 1 || !p || !name) return { kind: 'not-found' };
  const brand = p.brands?.split(',')[0]?.trim() || undefined;
  const grade = p.nutriscore_grade?.toLowerCase();
  const nutriScore = grade && /^[a-e]$/.test(grade) ? (grade as NutriScore) : undefined;
  return {
    kind: 'found',
    product: { barcode, name, brand, imageUrl: p.image_small_url || undefined, nutriScore, allergens: allergenKeys(p.allergens_tags) },
  };
}

/** Product names from Open Food Facts (open data, ODbL). */
@Injectable({ providedIn: 'root' })
export class ProductLookupService {
  async lookup(barcode: string, lang: 'en' | 'de' = 'en'): Promise<LookupResult> {
    if (!isValidBarcode(barcode)) return { kind: 'not-found' };
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return { kind: 'offline' };
    const url = `https://world.openfoodfacts.org/api/v2/product/${barcode}.json?fields=${FIELDS}`;
    try {
      let status: number;
      let body: OffResponse;
      if (Capacitor.isNativePlatform()) {
        // Native HTTP can send a real User-Agent; browsers forbid setting it.
        const res = await CapacitorHttp.get({ url, headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' }, connectTimeout: 8000, readTimeout: 8000 });
        status = res.status;
        body = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
      } else {
        const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
        status = res.status;
        body = res.status === 404 ? {} : await res.json();
      }
      if (status === 404) return { kind: 'not-found' };
      if (status >= 400) return { kind: 'error' };
      return parseOffResponse(barcode, body, lang);
    } catch {
      return typeof navigator !== 'undefined' && navigator.onLine === false ? { kind: 'offline' } : { kind: 'error' };
    }
  }
}
