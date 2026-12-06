import { Injectable, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { PantryItem } from './models';
import { ReminderText, planReminders } from './reminders';

export type ReminderSupport = 'native' | 'web-only';
export type PermissionState = 'granted' | 'denied' | 'prompt' | 'unknown';

/** Android caps pending alarms per app; stay well below it. */
const MAX_SCHEDULED = 200;

/**
 * Local expiry reminders. On Android they are real scheduled notifications.
 * On the web demo there is nothing to schedule, so the list highlights items instead.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly support: ReminderSupport = Capacitor.isNativePlatform() ? 'native' : 'web-only';
  readonly permission = signal<PermissionState>('unknown');

  async checkPermission(): Promise<PermissionState> {
    if (this.support !== 'native') return 'unknown';
    const { display } = await LocalNotifications.checkPermissions();
    const state = display === 'granted' ? 'granted' : display === 'denied' ? 'denied' : 'prompt';
    this.permission.set(state);
    return state;
  }

  async requestPermission(): Promise<PermissionState> {
    if (this.support !== 'native') return 'unknown';
    const { display } = await LocalNotifications.requestPermissions();
    const state = display === 'granted' ? 'granted' : 'denied';
    this.permission.set(state);
    return state;
  }

  /** Replaces every pending reminder with a fresh plan for `items`. */
  async sync(items: PantryItem[], enabled: boolean, daysBefore: number[], hour: number, text?: ReminderText): Promise<number> {
    if (this.support !== 'native') return 0;
    try {
      const pending = await LocalNotifications.getPending();
      if (pending.notifications.length) {
        await LocalNotifications.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
      }
      if (!enabled || (await this.checkPermission()) !== 'granted') return 0;
      const plans = planReminders(items, daysBefore, hour, new Date(), text).slice(0, MAX_SCHEDULED);
      if (plans.length) {
        await LocalNotifications.schedule({
          notifications: plans.map((p) => ({
            id: p.id,
            title: p.title,
            body: p.body,
            schedule: { at: p.at, allowWhileIdle: true },
          })),
        });
      }
      return plans.length;
    } catch (err) {
      console.warn('Could not schedule reminders', err);
      return 0;
    }
  }
}
