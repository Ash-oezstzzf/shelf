import { TestBed } from '@angular/core/testing';
import { backupFileName, makeBackup, parseBackup } from './backup';
import { HistoryEntry, PantryItem } from './models';
import { MemoryPantryRepository, PantryRepository } from './pantry-repository';
import { PantryStore } from './pantry.store';

const item: PantryItem = {
  id: 'i1', name: 'Muesli', brand: 'Oat Co', quantity: 2, expiry: '2027-01-10', addedAt: '2026-12-01',
  nutriScore: 'b', allergens: ['gluten', 'nuts'],
};
const entry: HistoryEntry = { id: 'h1', itemName: 'Milk', outcome: 'used', quantity: 1, date: '2026-11-20' };

describe('backup', () => {
  it('round-trips items and history', () => {
    const text = JSON.stringify(makeBackup([item], [entry], new Date('2026-12-06T10:00:00Z')));
    const parsed = parseBackup(text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.backup.items).toEqual([item]);
    expect(parsed.backup.history).toEqual([entry]);
    expect(parsed.backup.exportedAt).toBe('2026-12-06T10:00:00.000Z');
  });

  it('refuses files that are not Shelf backups', () => {
    expect(parseBackup('not json').ok).toBe(false);
    expect(parseBackup('{"items":[],"history":[]}').ok).toBe(false);
    expect(parseBackup('{"app":"shelf","version":2,"items":[],"history":[]}').ok).toBe(false);
    expect(parseBackup('[]').ok).toBe(false);
  });

  it('skips broken entries and drops unsafe values', () => {
    const text = JSON.stringify({
      app: 'shelf', version: 1, exportedAt: 'x',
      items: [item, { id: 'bad', name: '', quantity: 1, expiry: '2027-01-01' }, { ...item, id: 'i2', imageUrl: 'javascript:alert(1)', nutriScore: 'z' }],
      history: [entry, { ...entry, id: 'h2', outcome: 'eaten' }, { ...entry, id: 'h3', quantity: 0 }],
    });
    const parsed = parseBackup(text);
    if (!parsed.ok) throw new Error('expected ok');
    expect(parsed.backup.items.map((i) => i.id)).toEqual(['i1', 'i2']);
    expect(parsed.backup.items[1].imageUrl).toBeUndefined();
    expect(parsed.backup.items[1].nutriScore).toBeUndefined();
    expect(parsed.backup.history.map((h) => h.id)).toEqual(['h1']);
  });

  it('names the file by day', () => {
    expect(backupFileName('2026-12-06')).toBe('shelf-backup-2026-12-06.json');
  });

  it('restores into the store, replacing what was there', async () => {
    const repo = new MemoryPantryRepository();
    TestBed.configureTestingModule({ providers: [{ provide: PantryRepository, useValue: repo }] });
    const store = TestBed.inject(PantryStore);
    await store.load();
    await store.add({ name: 'Old', quantity: 1, expiry: '2027-01-01' });
    await store.replaceAll([item], [entry]);
    expect(store.items().map((i) => i.name)).toEqual(['Muesli']);
    expect(store.history()).toEqual([entry]);
    expect((await repo.all<PantryItem>('items')).map((i) => i.name)).toEqual(['Muesli']);
    expect(await repo.all('history')).toHaveLength(1);
  });
});
