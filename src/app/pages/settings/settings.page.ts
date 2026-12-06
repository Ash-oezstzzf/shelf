import { Component, OnInit, inject, signal } from '@angular/core';
import {
  AlertController, IonButton, IonIcon, IonCheckbox, IonContent, IonHeader, IonItem, IonList,
  IonRadio, IonRadioGroup, IonTitle, IonToggle, IonToolbar, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { colorPaletteOutline, informationCircleOutline, notificationsOutline, serverOutline } from 'ionicons/icons';
import { NotificationService } from '../../core/notification.service';
import { PantryStore } from '../../core/pantry.store';
import { SampleDataService } from '../../core/sample-data.service';
import { SettingsService, ThemeChoice } from '../../core/settings.service';

@Component({
  selector: 'app-settings',
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonRadioGroup, IonRadio, IonToggle, IonCheckbox, IonButton, IonIcon,
  ],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.scss',
})
export class SettingsPage implements OnInit {
  protected readonly settings = inject(SettingsService);
  protected readonly notifications = inject(NotificationService);
  private readonly store = inject(PantryStore);
  private readonly samples = inject(SampleDataService);
  private readonly alerts = inject(AlertController);
  private readonly toasts = inject(ToastController);

  protected readonly dayOptions = [7, 3, 1, 0];
  protected readonly scheduled = signal<number | null>(null);

  constructor() {
    addIcons({ colorPaletteOutline, notificationsOutline, serverOutline, informationCircleOutline });
  }

  ngOnInit(): void {
    void this.notifications.checkPermission();
  }

  protected setTheme(theme: ThemeChoice): void {
    this.settings.update({ theme });
  }

  protected async setReminders(on: boolean): Promise<void> {
    if (on && this.notifications.support === 'native' && (await this.notifications.checkPermission()) !== 'granted') {
      await this.notifications.requestPermission();
    }
    this.settings.update({ reminders: on });
    await this.resync();
  }

  protected async toggleDay(day: number, on: boolean): Promise<void> {
    const days = new Set(this.settings.settings().reminderDays);
    if (on) days.add(day);
    else days.delete(day);
    this.settings.update({ reminderDays: [...days].sort((a, b) => b - a) });
    await this.resync();
  }

  protected dayLabel(day: number): string {
    return day === 0 ? 'On the day' : day === 1 ? '1 day before' : `${day} days before`;
  }

  private async resync(): Promise<void> {
    this.scheduled.set(await this.store.syncReminders());
  }

  protected async addSamples(): Promise<void> {
    await this.samples.load();
    await this.toast('Sample items added.');
  }

  protected async clearHistory(): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Clear used and wasted history?',
      message: 'Your stats start from zero. Items on your shelf stay.',
      buttons: [{ text: 'Cancel', role: 'cancel' }, { text: 'Clear', role: 'destructive' }],
    });
    await alert.present();
    if ((await alert.onDidDismiss()).role !== 'destructive') return;
    await this.store.clearHistory();
    await this.toast('History cleared.');
  }

  private async toast(message: string): Promise<void> {
    const t = await this.toasts.create({ message, duration: 2000, position: 'top' });
    await t.present();
  }
}
