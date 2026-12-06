import { Injectable, signal } from '@angular/core';
import { Messages, en } from './messages';

/** UI text. Components read `m()`; English is the only language. */
@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly m = signal<Messages>(en).asReadonly();
}
