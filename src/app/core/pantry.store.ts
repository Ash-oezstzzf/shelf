import { DOCUMENT, Injectable, computed, inject, signal } from '@angular/core';
import { byExpiry, daysUntil, expiryStatus, ExpiryStatus, toIsoDay } from './dates';
import { HistoryEntry, NewItem, Outcome, PantryItem, newId } from './models';
import { NotificationService } from './notification.service';
import { PantryRepository } from './pantry-repository';
import { I18nService } from '../i18n/i18n.service';
import { SettingsService } from './settings.service';

export interface ItemView extends PantryItem {
  days: number;
  status: ExpiryStatus;
}

export interface MonthTotals {
  /** `YYYY-MM` */
  month: string;
  used: number;
  wasted: number;
}

/** Last `count` months ending with the month of `today`, oldest first. Exported for tests. */
export function monthlyTotals(history: HistoryEntry[], today: string, count = 6): MonthTotals[] {
  const [y, m] = today.split('-').map(Number);
  const months: MonthTotals[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    months.push({ month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, used: 0, wasted: 0 });
  }
  const byMonth = new Map(months.map((t) => [t.month, t]));
  for (const h of history) {
    const t = byMonth.get(h.date.slice(0, 7));
    if (t) t[h.outcome] += h.quantity;
  }
  return months;
}

@Injectable({ providedIn: 'root' })
export class PantryStore {
  private readonly repo = inject(PantryRepository);
  private readonly notifications = inject(NotificationService);
  private readonly settingsService = inject(SettingsService);
  private readonly i18n = inject(I18nService);

  readonly items = signal<PantryItem[]>([]);
  readonly history = signal<HistoryEntry[]>([]);
  readonly loaded = signal(false);
  /** Re-read when the app comes back to the foreground, so "today" rolls over. */
  readonly today = signal(toIsoDay(new Date()));

  readonly view = computed<ItemView[]>(() => {
    const today = this.today();
    return [...this.items()].sort(byExpiry).map((item) => {
      const days = daysUntil(item.expiry, today);
      return { ...item, days, status: expiryStatus(days) };
    });
  });

  readonly groups = computed(() => {
    const v = this.view();
    return [
      { key: 'expired' as const, items: v.filter((i) => i.status === 'expired') },
      { key: 'soon' as const, items: v.filter((i) => i.status === 'soon') },
      { key: 'ok' as const, items: v.filter((i) => i.status === 'ok') },
    ].filter((g) => g.items.length > 0);
  });

  readonly totals = computed(() => {
    let used = 0;
    let wasted = 0;
    for (const h of this.history()) {
      if (h.outcome === 'used') used += h.quantity;
      else wasted += h.quantity;
    }
    return { used, wasted };
  });

  readonly months = computed(() => monthlyTotals(this.history(), this.today()));

  constructor() {
    inject(DOCUMENT).addEventListener('visibilitychange', () => this.today.set(toIsoDay(new Date())));
  }

  async load(): Promise<void> {
    const [items, history] = await Promise.all([this.repo.all<PantryItem>('items'), this.repo.all<HistoryEntry>('history')]);
    this.items.set(items);
    this.history.set(history.sort((a, b) => a.date.localeCompare(b.date)));
    this.loaded.set(true);
    void this.syncReminders();
  }

  get(id: string): PantryItem | undefined {
    return this.items().find((i) => i.id === id);
  }

  async add(input: NewItem): Promise<PantryItem> {
    const item: PantryItem = { ...clean(input), id: newId(), addedAt: this.today() };
    await this.repo.put('items', item);
    this.items.update((list) => [...list, item]);
    void this.syncReminders();
    return item;
  }

  async update(id: string, input: NewItem): Promise<void> {
    const current = this.get(id);
    if (!current) return;
    const item: PantryItem = { ...current, ...clean(input) };
    await this.repo.put('items', item);
    this.items.update((list) => list.map((i) => (i.id === id ? item : i)));
    void this.syncReminders();
  }

  async remove(id: string): Promise<void> {
    await this.repo.delete('items', id);
    this.items.update((list) => list.filter((i) => i.id !== id));
    void this.syncReminders();
  }

  /** Logs `quantity` of an item as used or wasted and takes it off the shelf. */
  async consume(id: string, outcome: Outcome, quantity?: number): Promise<void> {
    const item = this.get(id);
    if (!item) return;
    const qty = Math.min(Math.max(1, quantity ?? item.quantity), item.quantity);
    const entry: HistoryEntry = { id: newId(), itemName: item.name, outcome, quantity: qty, date: this.today() };
    await this.repo.put('history', entry);
    this.history.update((h) => [...h, entry]);
    if (qty >= item.quantity) {
      await this.remove(id);
    } else {
      const rest = { ...item, quantity: item.quantity - qty };
      await this.repo.put('items', rest);
      this.items.update((list) => list.map((i) => (i.id === id ? rest : i)));
    }
  }

  async clearHistory(): Promise<void> {
    await this.repo.clear('history');
    this.history.set([]);
  }

  /** Replaces all items and history, e.g. from a backup. */
  async replaceAll(items: PantryItem[], history: HistoryEntry[]): Promise<void> {
    await Promise.all([this.repo.clear('items'), this.repo.clear('history')]);
    for (const item of items) await this.repo.put('items', item);
    for (const entry of history) await this.repo.put('history', entry);
    this.items.set([...items]);
    this.history.set([...history].sort((a, b) => a.date.localeCompare(b.date)));
    void this.syncReminders();
  }

  syncReminders(): Promise<number> {
    const s = this.settingsService.settings();
    return this.notifications.sync(this.items(), s.reminders, s.reminderDays, s.reminderHour, this.i18n.m().reminder);
  }
}

function clean(input: NewItem): NewItem {
  return {
    name: input.name.trim(),
    brand: input.brand?.trim() || undefined,
    barcode: input.barcode?.trim() || undefined,
    quantity: Math.max(1, Math.round(input.quantity)),
    expiry: input.expiry,
    imageUrl: input.imageUrl || undefined,
    nutriScore: input.nutriScore || undefined,
    allergens: input.allergens?.length ? [...input.allergens] : undefined,
  };
}
