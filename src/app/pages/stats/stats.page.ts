import { Component, computed, inject, signal } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { Outcome } from '../../core/models';
import { MonthTotals, PantryStore, monthlyTotals } from '../../core/pantry.store';
import { I18nService } from '../../i18n/i18n.service';

const W = 340;
const H = 200;
const PAD = { top: 16, right: 8, bottom: 28, left: 32 };
const GAP = 2;

export type Period = 3 | 6 | 12;

interface Bar {
  outcome: Outcome;
  d: string;
}

interface BarGroup {
  key: string;
  label: string;
  longLabel: string;
  center: number;
  hitX: number;
  hitW: number;
  bars: Bar[];
  totals: MonthTotals;
}

/** Rounded top corners (4px), square at the baseline. */
function barPath(x: number, y: number, w: number, h: number): string {
  if (h <= 0) return '';
  const r = Math.min(4, h, w / 2);
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

function niceMax(v: number): number {
  if (v <= 4) return 4;
  const step = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * step >= v) return m * step;
  return 10 * step;
}

@Component({
  selector: 'app-stats',
  imports: [IonHeader, IonToolbar, IonTitle, IonContent],
  templateUrl: './stats.page.html',
  styleUrl: './stats.page.scss',
})
export class StatsPage {
  protected readonly store = inject(PantryStore);
  protected readonly m = inject(I18nService).m;
  protected readonly w = W;
  protected readonly h = H;
  protected readonly pad = PAD;
  protected readonly active = signal<string | null>(null);

  protected readonly periods: Period[] = [3, 6, 12];
  protected readonly period = signal<Period>(6);
  /** Show only one outcome; null shows both. */
  protected readonly outcome = signal<Outcome | null>(null);

  protected readonly months = computed(() => monthlyTotals(this.store.history(), this.store.today(), this.period()));

  /** History inside the chosen period, oldest first. */
  private readonly inPeriod = computed(() => {
    const from = this.months()[0].month;
    return this.store.history().filter((h) => h.date.slice(0, 7) >= from);
  });

  protected readonly totals = computed(() => {
    let used = 0;
    let wasted = 0;
    for (const h of this.inPeriod()) {
      if (h.outcome === 'used') used += h.quantity;
      else wasted += h.quantity;
    }
    return { used, wasted };
  });

  protected readonly wasteRate = computed(() => {
    const { used, wasted } = this.totals();
    const all = used + wasted;
    return all ? Math.round((wasted / all) * 100) : null;
  });

  protected readonly series = computed<Outcome[]>(() => {
    const o = this.outcome();
    return o ? [o] : ['used', 'wasted'];
  });

  protected readonly title = computed(() => {
    return this.m().stats.chartTitle(this.outcome(), this.period());
  });

  protected readonly recent = computed(() => {
    const o = this.outcome();
    return this.inPeriod()
      .filter((h) => !o || h.outcome === o)
      .slice(-8)
      .reverse();
  });

  protected readonly chart = computed(() => {
    const months = this.months();
    const series = this.series();
    const max = niceMax(Math.max(0, ...months.flatMap((m) => series.map((s) => m[s]))));
    const plotH = H - PAD.top - PAD.bottom;
    const slot = (W - PAD.left - PAD.right) / months.length;
    const bar = Math.max(4, Math.min(series.length === 1 ? 24 : 14, (slot - 8 - GAP * (series.length - 1)) / series.length));
    const groupW = bar * series.length + GAP * (series.length - 1);
    const scale = (v: number) => (v / max) * plotH;
    const base = H - PAD.bottom;
    const fmt = new Intl.DateTimeFormat(this.m().locale, { month: this.period() === 12 ? 'narrow' : 'short' });
    const fmtLong = new Intl.DateTimeFormat(this.m().locale, { month: 'long', year: 'numeric' });
    const groups: BarGroup[] = months.map((m, i) => {
      const [y, mo] = m.month.split('-').map(Number);
      const date = new Date(y, mo - 1, 1);
      const center = PAD.left + slot * i + slot / 2;
      const x0 = center - groupW / 2;
      return {
        key: m.month,
        label: fmt.format(date),
        longLabel: fmtLong.format(date),
        center,
        hitX: center - slot / 2 + 1,
        hitW: slot - 2,
        bars: series.map((s, j) => ({ outcome: s, d: barPath(x0 + j * (bar + GAP), base - scale(m[s]), bar, scale(m[s])) })),
        totals: m,
      };
    });
    const ticks = [0, max / 2, max].map((v) => ({ v, y: base - scale(v) }));
    return { groups, ticks, base, empty: months.every((m) => series.every((s) => !m[s])) };
  });

  protected readonly activeGroup = computed(() => this.chart().groups.find((g) => g.key === this.active()) ?? null);

  protected toggleOutcome(o: Outcome): void {
    this.outcome.update((cur) => (cur === o ? null : o));
  }

  protected groupLabel(g: BarGroup): string {
    return this.series().map((s) => `${g.totals[s]} ${this.m().outcome[s]}`).join(', ');
  }

  protected tooltipX(g: BarGroup): number {
    return Math.min(Math.max(g.center, 70), W - 70);
  }
}
