import { Injectable, inject } from '@angular/core';
import { addDays } from './dates';
import { HistoryEntry, newId } from './models';
import { PantryRepository } from './pantry-repository';
import { PantryStore } from './pantry.store';

/** Sample items and some history, so the web demo has something to show. */
@Injectable({ providedIn: 'root' })
export class SampleDataService {
  private readonly store = inject(PantryStore);
  private readonly repo = inject(PantryRepository);

  async load(): Promise<void> {
    const today = this.store.today();
    const items = [
      { name: 'Greek yogurt', brand: 'Dairy Farm', quantity: 2, expiry: addDays(today, -1) },
      { name: 'Baby spinach', quantity: 1, expiry: addDays(today, 1) },
      { name: 'Whole milk', brand: 'Valley Fresh', quantity: 1, expiry: addDays(today, 3) },
      { name: 'Cheddar cheese', brand: 'Old Mill', quantity: 1, expiry: addDays(today, 12) },
      { name: 'Wholegrain bread', quantity: 1, expiry: addDays(today, 4) },
      { name: 'Chopped tomatoes', brand: 'Sunny Fields', quantity: 3, expiry: addDays(today, 240) },
      { name: 'Free-range eggs', quantity: 6, expiry: addDays(today, 9) },
    ];
    for (const item of items) await this.store.add(item);

    const outcomes: [string, HistoryEntry['outcome'], number, number][] = [
      ['Milk', 'used', 1, -150], ['Bananas', 'wasted', 2, -140], ['Pasta', 'used', 2, -120], ['Lettuce', 'wasted', 1, -110],
      ['Eggs', 'used', 6, -95], ['Bread', 'used', 1, -80], ['Cream', 'wasted', 1, -70], ['Apples', 'used', 4, -60],
      ['Cheese', 'used', 1, -45], ['Spinach', 'wasted', 1, -38], ['Yogurt', 'used', 3, -25], ['Carrots', 'used', 5, -12],
      ['Berries', 'wasted', 1, -6], ['Milk', 'used', 1, -2],
    ];
    const history: HistoryEntry[] = outcomes.map(([itemName, outcome, quantity, offset]) => ({
      id: newId(), itemName, outcome, quantity, date: addDays(today, offset),
    }));
    for (const h of history) await this.repo.put('history', h);
    this.store.history.update((list) => [...list, ...history].sort((a, b) => a.date.localeCompare(b.date)));
  }
}
