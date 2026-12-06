import { TestBed } from '@angular/core/testing';
import { MemoryPantryRepository, PantryRepository } from './pantry-repository';
import { PantryStore, monthlyTotals } from './pantry.store';
import { addDays } from './dates';

describe('PantryStore', () => {
  let store: PantryStore;
  let repo: MemoryPantryRepository;

  beforeEach(async () => {
    repo = new MemoryPantryRepository();
    TestBed.configureTestingModule({ providers: [{ provide: PantryRepository, useValue: repo }] });
    store = TestBed.inject(PantryStore);
    await store.load();
  });

  it('adds items, trims input and sorts by soonest expiry', async () => {
    const today = store.today();
    await store.add({ name: ' Cheese ', quantity: 1, expiry: addDays(today, 10) });
    await store.add({ name: 'Milk', brand: '', quantity: 2, expiry: addDays(today, 1) });
    await store.add({ name: 'Yogurt', quantity: 1, expiry: addDays(today, -2) });
    expect(store.view().map((i) => i.name)).toEqual(['Yogurt', 'Milk', 'Cheese']);
    expect(store.view().map((i) => i.status)).toEqual(['expired', 'soon', 'ok']);
    expect(store.groups().map((g) => g.key)).toEqual(['expired', 'soon', 'ok']);
    expect(store.items().find((i) => i.name === 'Milk')?.brand).toBeUndefined();
    expect(await repo.all('items')).toHaveLength(3);
  });

  it('persists, so a new store loads the same data', async () => {
    await store.add({ name: 'Rice', quantity: 1, expiry: '2027-06-01' });
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: PantryRepository, useValue: repo }] });
    const again = TestBed.inject(PantryStore);
    await again.load();
    expect(again.items().map((i) => i.name)).toEqual(['Rice']);
  });

  it('logs used and wasted, taking part or all of the quantity', async () => {
    const eggs = await store.add({ name: 'Eggs', quantity: 6, expiry: '2027-01-01' });
    await store.consume(eggs.id, 'used', 2);
    expect(store.get(eggs.id)?.quantity).toBe(4);
    await store.consume(eggs.id, 'wasted');
    expect(store.get(eggs.id)).toBeUndefined();
    expect(store.totals()).toEqual({ used: 2, wasted: 4 });
    expect(await repo.all('history')).toHaveLength(2);
    await store.clearHistory();
    expect(store.totals()).toEqual({ used: 0, wasted: 0 });
  });

  it('updates and removes items', async () => {
    const a = await store.add({ name: 'Tea', quantity: 1, expiry: '2027-01-01' });
    await store.update(a.id, { name: 'Green tea', quantity: 3, expiry: '2027-02-01' });
    expect(store.get(a.id)).toMatchObject({ name: 'Green tea', quantity: 3, expiry: '2027-02-01' });
    await store.remove(a.id);
    expect(store.items()).toEqual([]);
  });
});

describe('monthlyTotals', () => {
  it('buckets the last six months, oldest first, across a year boundary', () => {
    const months = monthlyTotals(
      [
        { id: '1', itemName: 'a', outcome: 'used', quantity: 2, date: '2027-02-10' },
        { id: '2', itemName: 'b', outcome: 'wasted', quantity: 1, date: '2026-09-30' },
        { id: '3', itemName: 'c', outcome: 'used', quantity: 1, date: '2026-08-31' },
      ],
      '2027-02-14',
    );
    expect(months.map((m) => m.month)).toEqual(['2026-09', '2026-10', '2026-11', '2026-12', '2027-01', '2027-02']);
    expect(months[0]).toEqual({ month: '2026-09', used: 0, wasted: 1 });
    expect(months[5]).toEqual({ month: '2027-02', used: 2, wasted: 0 });
  });
});
