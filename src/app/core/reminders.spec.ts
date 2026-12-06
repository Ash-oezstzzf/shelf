import { PantryItem } from './models';
import { hashId, planReminders } from './reminders';

const item = (id: string, expiry: string, quantity = 1): PantryItem => ({ id, name: `Item ${id}`, expiry, quantity, addedAt: '2026-12-01' });

describe('planReminders', () => {
  const now = new Date(2026, 11, 6, 12, 0);

  it('plans reminders 3 days and 1 day before expiry at the chosen hour', () => {
    const plans = planReminders([item('a', '2026-12-12')], [3, 1], 9, now);
    expect(plans.map((p) => p.at)).toEqual([new Date(2026, 11, 9, 9), new Date(2026, 11, 11, 9)]);
    expect(plans[0].title).toBe('Item a expires in 3 days');
    expect(plans[1].title).toBe('Item a expires tomorrow');
  });

  it('skips reminders that would be in the past', () => {
    const plans = planReminders([item('a', '2026-12-08')], [3, 1], 9, now);
    expect(plans).toHaveLength(1);
    expect(plans[0].at).toEqual(new Date(2026, 11, 7, 9));
  });

  it('gives each reminder a stable, distinct, positive id', () => {
    const plans = planReminders([item('a', '2026-12-20'), item('b', '2026-12-20')], [3, 1], 9, now);
    const ids = plans.map((p) => p.id);
    expect(new Set(ids).size).toBe(4);
    expect(ids.every((id) => id > 0 && id <= 0x7fffffff)).toBe(true);
    expect(hashId('a:3')).toBe(hashId('a:3'));
  });

  it('mentions the quantity when there is more than one', () => {
    const [plan] = planReminders([item('a', '2026-12-20', 4)], [1], 9, now);
    expect(plan.body).toBe('4 left in your pantry.');
  });
});
