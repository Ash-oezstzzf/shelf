import { DOCUMENT, Injectable, computed, effect, inject, signal } from '@angular/core';
import { SettingsService } from '../core/settings.service';
import { Messages, de, en } from './messages';

export type Lang = 'en' | 'de';

/** Picks German when the device prefers it, English otherwise. */
export function detectLang(languages: readonly string[] | undefined): Lang {
  return languages?.[0]?.toLowerCase().startsWith('de') ? 'de' : 'en';
}

/** English and German UI text. Templates read `m()`, so a switch re-renders at once, no reload. */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private readonly settings = inject(SettingsService);
  private readonly document = inject(DOCUMENT);
  private readonly deviceLang = signal<Lang>(detectLang(this.document.defaultView?.navigator?.languages));

  readonly lang = computed<Lang>(() => {
    const choice = this.settings.settings().language;
    return choice === 'system' ? this.deviceLang() : choice;
  });
  readonly m = computed<Messages>(() => (this.lang() === 'de' ? de : en));

  constructor() {
    effect(() => this.document.documentElement.setAttribute('lang', this.lang()));
  }
}
