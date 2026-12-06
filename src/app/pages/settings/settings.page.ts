import { Component, DOCUMENT, ElementRef, OnInit, inject, signal, viewChild } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import {
  AlertController, IonButton, IonIcon, IonCheckbox, IonContent, IonHeader, IonItem, IonList,
  IonRadio, IonRadioGroup, IonTitle, IonToggle, IonToolbar, ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { colorPaletteOutline, informationCircleOutline, languageOutline, notificationsOutline, serverOutline } from 'ionicons/icons';
import { backupFileName, makeBackup, parseBackup } from '../../core/backup';
import { ShelfNative } from '../../core/native';
import { NotificationService } from '../../core/notification.service';
import { PantryStore } from '../../core/pantry.store';
import { SampleDataService } from '../../core/sample-data.service';
import { LanguageChoice, SettingsService, ThemeChoice } from '../../core/settings.service';
import { I18nService } from '../../i18n/i18n.service';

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
  protected readonly m = inject(I18nService).m;
  protected readonly languages: LanguageChoice[] = ['system', 'en', 'de'];
  protected readonly themes: ThemeChoice[] = ['system', 'light', 'dark'];

  protected readonly dayOptions = [7, 3, 1, 0];
  protected readonly scheduled = signal<number | null>(null);
  private readonly document = inject(DOCUMENT);
  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('restoreFile');

  constructor() {
    addIcons({ languageOutline, colorPaletteOutline, notificationsOutline, serverOutline, informationCircleOutline });
  }

  ngOnInit(): void {
    void this.notifications.checkPermission();
  }

  protected setTheme(theme: ThemeChoice): void {
    this.settings.update({ theme });
  }

  protected async setLanguage(language: LanguageChoice): Promise<void> {
    this.settings.update({ language });
    // Pending reminders were written in the old language.
    await this.resync();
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

  private async resync(): Promise<void> {
    this.scheduled.set(await this.store.syncReminders());
  }

  protected async addSamples(): Promise<void> {
    await this.samples.load();
    await this.toast(this.m().settings.samplesAdded);
  }

  protected async clearHistory(): Promise<void> {
    const alert = await this.alerts.create({
      header: this.m().settings.clearHeader,
      message: this.m().settings.clearMessage,
      buttons: [{ text: this.m().common.cancel, role: 'cancel' }, { text: this.m().settings.clear, role: 'destructive' }],
    });
    await alert.present();
    if ((await alert.onDidDismiss()).role !== 'destructive') return;
    await this.store.clearHistory();
    await this.toast(this.m().settings.historyCleared);
  }

  protected async saveBackup(): Promise<void> {
    const data = JSON.stringify(makeBackup(this.store.items(), this.store.history()), null, 2);
    const name = backupFileName(this.store.today());
    if (Capacitor.isNativePlatform()) {
      try {
        const { saved } = await ShelfNative.saveTextFile({ name, data });
        if (saved) await this.toast(this.m().backup.saved);
      } catch {
        await this.toast(this.m().backup.failed);
      }
      return;
    }
    const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    const a = this.document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  protected chooseBackup(): void {
    this.fileInput().nativeElement.click();
  }

  protected async restoreBackup(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const parsed = file.size > 5_000_000 ? ({ ok: false } as const) : parseBackup(await file.text());
    if (!parsed.ok) {
      await this.toast(this.m().backup.invalid);
      return;
    }
    const { items, history } = parsed.backup;
    const alert = await this.alerts.create({
      header: this.m().backup.restoreHeader,
      message: this.m().backup.restoreMessage(items.length, history.length),
      buttons: [{ text: this.m().common.cancel, role: 'cancel' }, { text: this.m().backup.replace, role: 'destructive' }],
    });
    await alert.present();
    if ((await alert.onDidDismiss()).role !== 'destructive') return;
    await this.store.replaceAll(items, history);
    await this.toast(this.m().backup.restored);
  }

  private async toast(message: string): Promise<void> {
    const t = await this.toasts.create({ message, duration: 2000, position: 'top' });
    await t.present();
  }
}
