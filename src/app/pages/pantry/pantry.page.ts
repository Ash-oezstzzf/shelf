import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  IonBadge, IonButton, IonButtons, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem,
  IonItemOption, IonItemOptions, IonItemSliding, IonLabel, IonList, IonRouterLink, IonText, IonTitle, IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, alertCircle, barcodeOutline, calendarOutline, checkmarkCircle, notificationsOutline, time } from 'ionicons/icons';
import { expiryLabel, parseIsoDay } from '../../core/dates';
import { Outcome } from '../../core/models';
import { ItemView, PantryStore } from '../../core/pantry.store';
import { SampleDataService } from '../../core/sample-data.service';

@Component({
  selector: 'app-pantry',
  imports: [
    RouterLink, IonRouterLink, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonIcon, IonContent, IonList, IonItemSliding, IonItem, IonLabel, IonBadge, IonItemOptions, IonItemOption, IonFab,
    IonFabButton, IonText,
  ],
  templateUrl: './pantry.page.html',
  styleUrl: './pantry.page.scss',
})
export class PantryPage {
  protected readonly store = inject(PantryStore);
  private readonly samples = inject(SampleDataService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  protected readonly summary = computed(() => {
    const v = this.store.view();
    const soon = v.filter((i) => i.status === 'soon').length;
    const expired = v.filter((i) => i.status === 'expired').length;
    const parts = [`${v.length} ${v.length === 1 ? 'item' : 'items'}`];
    if (soon) parts.push(`${soon} to use soon`);
    if (expired) parts.push(`${expired} expired`);
    return parts.join(' · ');
  });

  protected readonly counts = computed(() => {
    const c = { expired: 0, soon: 0, ok: 0 };
    for (const i of this.store.view()) c[i.status]++;
    return c;
  });

  protected readonly headline = computed(() => {
    const { expired, soon } = this.counts();
    if (expired && soon) return `${expired} expired, ${soon} to use soon`;
    if (expired) return expired === 1 ? '1 item has expired' : `${expired} items have expired`;
    if (soon) return soon === 1 ? '1 item to use soon' : `${soon} items to use soon`;
    return 'Nothing expires in the next few days';
  });

  protected readonly todayLabel = computed(() =>
    new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long' }).format(parseIsoDay(this.store.today())),
  );

  constructor() {
    addIcons({ add, barcodeOutline, alertCircle, time, checkmarkCircle, calendarOutline, notificationsOutline });
  }

  protected initial(name: string): string {
    return name.trim().charAt(0).toUpperCase() || '?';
  }

  protected label(item: ItemView): string {
    return expiryLabel(item.days);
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
      message: `${item.name} marked as ${outcome}.`,
      duration: 2500,
      position: 'top',
    });
    await toast.present();
  }

  protected async addSamples(): Promise<void> {
    await this.samples.load();
  }
}
