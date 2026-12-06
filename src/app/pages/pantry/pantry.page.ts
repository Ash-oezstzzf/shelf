import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonBadge, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem,
  IonItemOption, IonItemOptions, IonItemSliding, IonLabel, IonList, IonRouterLink, IonText, IonTitle, IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, alertCircle, barcodeOutline, calendarOutline, checkmarkCircle, notificationsOutline, time } from 'ionicons/icons';
import { ExpiryStatus, parseIsoDay } from '../../core/dates';
import { Outcome } from '../../core/models';
import { ItemView, PantryStore } from '../../core/pantry.store';
import { SampleDataService } from '../../core/sample-data.service';
import { NutriScoreComponent } from '../../shared/nutri-score.component';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-pantry',
  imports: [
    RouterLink, IonRouterLink, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent, IonList, IonItemSliding, IonItem, IonLabel, IonBadge, IonItemOptions, IonItemOption, IonFab,
    IonFabButton, IonText, NutriScoreComponent,
  ],
  templateUrl: './pantry.page.html',
  styleUrl: './pantry.page.scss',
})
export class PantryPage {
  protected readonly store = inject(PantryStore);
  private readonly samples = inject(SampleDataService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);
  protected readonly m = inject(I18nService).m;

  protected readonly summary = computed(() => {
    const v = this.store.view();
    const { soon, expired } = this.counts();
    return this.m().pantry.summary(v.length, soon, expired);
  });

  protected readonly tiles: { key: ExpiryStatus; icon: string }[] = [
    { key: 'expired', icon: 'alert-circle' },
    { key: 'soon', icon: 'time' },
    { key: 'ok', icon: 'checkmark-circle' },
  ];

  /** Which expiry group the list is narrowed to; null shows everything. */
  protected readonly filter = signal<ExpiryStatus | null>(null);

  protected readonly visibleGroups = computed(() => {
    const f = this.filter();
    return f ? this.store.groups().filter((g) => g.key === f) : this.store.groups();
  });

  protected readonly counts = computed(() => {
    const c = { expired: 0, soon: 0, ok: 0 };
    for (const i of this.store.view()) c[i.status]++;
    return c;
  });

  protected readonly headline = computed(() => {
    const { expired, soon } = this.counts();
    return this.m().pantry.headline(expired, soon);
  });

  protected readonly todayLabel = computed(() =>
    new Intl.DateTimeFormat(this.m().locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(parseIsoDay(this.store.today())),
  );

  constructor() {
    // Clear the filter when its group empties, so the list never looks wrongly empty.
    effect(() => {
      const f = this.filter();
      if (f && this.counts()[f] === 0) this.filter.set(null);
    });
    addIcons({ add, barcodeOutline, alertCircle, time, checkmarkCircle, calendarOutline, notificationsOutline });
  }

  protected toggleFilter(key: ExpiryStatus): void {
    this.filter.update((f) => (f === key ? null : key));
  }

  protected initial(name: string): string {
    return name.trim().charAt(0).toUpperCase() || '?';
  }

  protected label(item: ItemView): string {
    return this.m().expiry(item.days);
  }

  protected badgeColor(item: ItemView): string {
    return item.status === 'expired' ? 'danger' : item.status === 'soon' ? 'warning' : 'success';
  }

  protected icon(item: ItemView): string {
    return item.status === 'expired' ? 'alert-circle' : item.status === 'soon' ? 'time' : 'checkmark-circle';
  }

  protected scan(): void {
    void this.router.navigate(['/item/new'], { queryParams: { scan: 1 } });
  }

  protected async consume(item: ItemView, outcome: Outcome, sliding: IonItemSliding): Promise<void> {
    await sliding.close();
    await this.store.consume(item.id, outcome);
    const toast = await this.toasts.create({
      message: this.m().markedAs(item.name, outcome),
      duration: 2500,
      position: 'top',
    });
    await toast.present();
  }

  protected async addSamples(): Promise<void> {
    await this.samples.load();
  }
}
