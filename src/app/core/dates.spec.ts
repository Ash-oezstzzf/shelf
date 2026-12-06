import { addDays, byExpiry, daysUntil, expiryLabel, expiryStatus, toIsoDay } from './dates';
import { PantryItem } from './models';

describe('dates', () => {
  it('counts whole days across month ends and DST changes', () => {
    expect(daysUntil('2026-12-07', '2026-12-06')).toBe(1);
    expect(daysUntil('2026-03-30', '2026-03-28')).toBe(2);
    expect(daysUntil('2026-11-01', '2026-10-24')).toBe(8);
    expect(daysUntil('2026-12-01', '2026-12-06')).toBe(-5);
  });

  it('adds days in local time', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(toIsoDay(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('classifies expiry', () => {
    expect(expiryStatus(-1)).toBe('expired');
    expect(expiryStatus(0)).toBe('soon');
    expect(expiryStatus(3)).toBe('soon');
    expect(expiryStatus(4)).toBe('ok');
  });

  it('writes friendly labels', () => {
    expect(expiryLabel(-3)).toBe('Expired 3 days ago');
    expect(expiryLabel(-1)).toBe('Expired yesterday');
    expect(expiryLabel(0)).toBe('Expires today');
    expect(expiryLabel(1)).toBe('Expires tomorrow');
    expect(expiryLabel(10)).toBe('Expires in 10 days');
  });

  it('sorts soonest expiry first, then by name', () => {
    const item = (name: string, expiry: string) => ({ name, expiry }) as PantryItem;
    const sorted = [item('b', '2026-12-09'), item('c', '2026-12-07'), item('a', '2026-12-09')].sort(byExpiry);
    expect(sorted.map((i) => i.name)).toEqual(['c', 'a', 'b']);
  });
});
