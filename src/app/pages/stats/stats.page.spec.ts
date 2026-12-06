import { TestBed } from '@angular/core/testing';
import { MemoryPantryRepository, PantryRepository } from '../../core/pantry-repository';
import { PantryStore } from '../../core/pantry.store';
import { StatsPage } from './stats.page';

describe('StatsPage', () => {
  it('shows totals, waste rate, a bar per series and a table', async () => {
    TestBed.configureTestingModule({ imports: [StatsPage], providers: [{ provide: PantryRepository, useClass: MemoryPantryRepository }] });
    const store = TestBed.inject(PantryStore);
    const today = store.today();
    store.history.set([
      { id: '1', itemName: 'Milk', outcome: 'used', quantity: 3, date: today },
      { id: '2', itemName: 'Bread', outcome: 'wasted', quantity: 1, date: today },
    ]);
    const fixture = TestBed.createComponent(StatsPage);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect([...el.querySelectorAll('.tile-value')].map((t) => t.textContent?.trim())).toEqual(['3', '1', '25%']);
    expect(el.querySelectorAll('svg .group')).toHaveLength(6);
    expect(el.querySelector('svg .group:last-of-type')?.getAttribute('aria-label')).toMatch(/3 used, 1 wasted$/);
    expect(el.querySelectorAll('tbody tr')).toHaveLength(6);
  });
});
