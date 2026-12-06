import { addDays, parseIsoDay } from './dates';
import { en } from '../i18n/messages';
import { PantryItem } from './models';

export type ReminderText = (name: string, daysBefore: number, quantity: number) => { title: string; body: string };

export interface PlannedReminder {
  /** Stable positive 31-bit id (Android notification ids are ints). */
  id: number;
  at: Date;
  title: string;
  body: string;
}

/** Stable hash of a string into a positive 31-bit int. */
export function hashId(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 1) || 1;
}

/** Works out which reminders to schedule: `daysBefore` each item's expiry at `hour`, only those still in the future. */
export function planReminders(items: PantryItem[], daysBefore: number[], hour: number, now: Date, text: ReminderText = en.reminder): PlannedReminder[] {
  const plans: PlannedReminder[] = [];
  for (const item of items) {
    for (const before of [...new Set(daysBefore)]) {
      const at = parseIsoDay(addDays(item.expiry, -before));
      at.setHours(hour, 0, 0, 0);
      if (at.getTime() <= now.getTime()) continue;
      plans.push({ id: hashId(`${item.id}:${before}`), at, ...text(item.name, before, item.quantity) });
    }
  }
  return plans.sort((a, b) => a.at.getTime() - b.at.getTime());
}
