import { Component, inject, input } from '@angular/core';
import { NutriScore } from '../core/models';
import { I18nService } from '../i18n/i18n.service';

/** A text badge for the Nutri-Score grade (not the official logo). Colours follow the A-E scale, text kept at AA contrast. */
@Component({
  selector: 'app-nutri-score',
  template: `{{ m().facts.nutriScore(grade()) }}`,
  host: { '[class]': "'g-' + grade()" },
  styles: `
    :host {
      display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 0.75rem; font-weight: 700;
      line-height: 1.5; white-space: nowrap; color: #000;
    }
    :host(.g-a) { background: #038141; color: #fff; }
    :host(.g-b) { background: #85bb2f; }
    :host(.g-c) { background: #fecb02; }
    :host(.g-d) { background: #ee8100; }
    :host(.g-e) { background: #e63e11; }
  `,
})
export class NutriScoreComponent {
  readonly grade = input.required<NutriScore>();
  protected readonly m = inject(I18nService).m;
}
