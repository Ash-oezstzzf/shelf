import { Component, computed, inject, signal } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';
import { MonthTotals, PantryStore } from '../../core/pantry.store';

const W = 340;
const H = 200;
const PAD = { top: 16, right: 8, bottom: 28, left: 32 };
const BAR = 14;
const GAP = 2;

interface BarGroup {
  key: string;
  label: string;
  longLabel: string;
  x: number;
  used: { y: number; h: number };
  wasted: { y: number; h: number };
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
  protected readonly w = W;
  protected readonly h = H;
  protected readonly pad = PAD;
  protected readonly bar = BAR;
  protected readonly barPath = barPath;
  protected readonly active = signal<string | null>(null);

  protected readonly wasteRate = computed(() => {
    const { used, wasted } = this.store.totals();
    const all = used + wasted;
    return all ? Math.round((wasted / all) * 100) : null;
  });

  protected readonly chart = computed(() => {
    const months = this.store.months();
    const max = niceMax(Math.max(0, ...months.flatMap((m) => [m.used, m.wasted])));
    const plotH = H - PAD.top - PAD.bottom;
    const slot = (W - PAD.left - PAD.right) / months.length;
    const scale = (v: number) => (v / max) * plotH;
    const base = H - PAD.bottom;
    const fmt = new Intl.DateTimeFormat('en', { month: 'short' });
    const fmtLong = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' });
    const groups: BarGroup[] = months.map((m, i) => {
      const [y, mo] = m.month.split('-').map(Number);
      const date = new Date(y, mo - 1, 1);
      const x = PAD.left + slot * i + slot / 2 - BAR - GAP / 2;
      return {
        key: m.month,
        label: fmt.format(date),
        longLabel: fmtLong.format(date),
        x,
        used: { y: base - scale(m.used), h: scale(m.used) },
        wasted: { y: base - scale(m.wasted), h: scale(m.wasted) },
        totals: m,
      };
    });
    const ticks = [0, max / 2, max].map((v) => ({ v, y: base - scale(v) }));
    return { groups, ticks, base, slot, empty: months.every((m) => !m.used && !m.wasted) };
  });

  protected readonly activeGroup = computed(() => this.chart().groups.find((g) => g.key === this.active()) ?? null);

  protected tooltipX(g: BarGroup): number {
    return Math.min(Math.max(g.x + BAR + GAP / 2, 70), W - 70);
  }
}
