import { Injectable, inject } from '@angular/core';
import { addDays } from './dates';
import { HistoryEntry, NewItem, newId } from './models';
import { PantryRepository } from './pantry-repository';
import { I18nService } from '../i18n/i18n.service';
import { PantryStore } from './pantry.store';

/** Sample items and some history, so the web demo has something to show. */
@Injectable({ providedIn: 'root' })
export class SampleDataService {
  private readonly store = inject(PantryStore);
  private readonly repo = inject(PantryRepository);
  private readonly i18n = inject(I18nService);

  async load(): Promise<void> {
    const today = this.store.today();
    const names = this.i18n.m().samples;
    const n = names.items;
    const items: NewItem[] = [
      { name: n[0], brand: 'Dairy Farm', quantity: 2, expiry: addDays(today, -1), nutriScore: 'b', allergens: ['milk'] },
      { name: n[1], quantity: 1, expiry: addDays(today, 1), nutriScore: 'a' },
      { name: n[2], brand: 'Valley Fresh', quantity: 1, expiry: addDays(today, 3) },
      { name: n[3], brand: 'Old Mill', quantity: 1, expiry: addDays(today, 12), nutriScore: 'd', allergens: ['milk'] },
      { name: n[4], quantity: 1, expiry: addDays(today, 4), nutriScore: 'a', allergens: ['gluten'] },
      { name: n[5], brand: 'Sunny Fields', quantity: 3, expiry: addDays(today, 240) },
      { name: n[6], quantity: 6, expiry: addDays(today, 9) },
    ];
    for (const item of items) await this.store.add(item);

    // Outcome, quantity and day offset; names come from the message catalogue, in the same order.
    const outcomes: [HistoryEntry['outcome'], number, number][] = [
      ['used', 1, -150], ['wasted', 2, -140], ['used', 2, -120], ['wasted', 1, -110],
      ['used', 6, -95], ['used', 1, -80], ['wasted', 1, -70], ['used', 4, -60],
      ['used', 1, -45], ['wasted', 1, -38], ['used', 3, -25], ['used', 5, -12],
      ['wasted', 1, -6], ['used', 1, -2],
    ];
    const history: HistoryEntry[] = outcomes.map(([outcome, quantity, offset], i) => ({
      id: newId(), itemName: names.history[i], outcome, quantity, date: addDays(today, offset),
    }));
    for (const h of history) await this.repo.put('history', h);
    this.store.history.update((list) => [...list, ...history].sort((a, b) => a.date.localeCompare(b.date)));
  }
}
