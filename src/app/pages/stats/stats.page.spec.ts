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
    (el.querySelector('button.tile.wasted') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(el.querySelector('#chart-title')?.textContent).toContain('Wasted, last 6 months');
    expect(el.querySelectorAll('svg path.used')).toHaveLength(0);
    (el.querySelector('button.tile.wasted') as HTMLButtonElement).click();
    const twelve = [...el.querySelectorAll('button.seg')].find((b) => b.textContent?.includes('12')) as HTMLButtonElement;
    twelve.click();
    await fixture.whenStable();
    expect(el.querySelectorAll('svg .group')).toHaveLength(12);
    expect(el.querySelector('svg .group:last-of-type')?.getAttribute('aria-label')).toMatch(/3 used, 1 wasted$/);
    expect(el.querySelectorAll('tbody tr')).toHaveLength(12);
  });
});
