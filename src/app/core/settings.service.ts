import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';

export type ThemeChoice = 'system' | 'light' | 'dark';
export type LanguageChoice = 'system' | 'en' | 'de';

export interface Settings {
  theme: ThemeChoice;
  language: LanguageChoice;
  reminders: boolean;
  /** Days before expiry to remind, e.g. [3, 1]. */
  reminderDays: number[];
  /** Hour of day (0-23) reminders fire. */
  reminderHour: number;
}

const KEY = 'shelf.settings';
const DEFAULTS: Settings = { theme: 'system', language: 'system', reminders: true, reminderDays: [3, 1], reminderHour: 9 };

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private readonly document = inject(DOCUMENT);
  readonly settings = signal<Settings>(load());
  private readonly systemDark = signal(false);

  constructor() {
    const media = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
    if (media) {
      this.systemDark.set(media.matches);
      media.addEventListener?.('change', (e) => this.systemDark.set(e.matches));
    }
    effect(() => {
      const { theme } = this.settings();
      const dark = theme === 'dark' || (theme === 'system' && this.systemDark());
      this.document.documentElement.classList.toggle('ion-palette-dark', dark);
      this.document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', dark ? 'dark' : 'light');
    });
  }

  update(patch: Partial<Settings>): void {
    this.settings.update((s) => ({ ...s, ...patch }));
    try {
      localStorage.setItem(KEY, JSON.stringify(this.settings()));
    } catch {
      /* storage blocked: settings last for this visit only */
    }
  }
}
