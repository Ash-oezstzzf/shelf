import { Component, inject } from '@angular/core';
import { IonIcon, IonLabel, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { barChartOutline, fileTrayFullOutline, settingsOutline } from 'ionicons/icons';
import { I18nService } from '../../i18n/i18n.service';

@Component({
  selector: 'app-tabs',
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="pantry" href="/tabs/pantry">
          <ion-icon name="file-tray-full-outline" aria-hidden="true" />
          <ion-label>{{ m().tabs.pantry }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="stats" href="/tabs/stats">
          <ion-icon name="bar-chart-outline" aria-hidden="true" />
          <ion-label>{{ m().tabs.stats }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="settings" href="/tabs/settings">
          <ion-icon name="settings-outline" aria-hidden="true" />
          <ion-label>{{ m().tabs.settings }}</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
  protected readonly m = inject(I18nService).m;

  constructor() {
    addIcons({ fileTrayFullOutline, barChartOutline, settingsOutline });
  }
}
