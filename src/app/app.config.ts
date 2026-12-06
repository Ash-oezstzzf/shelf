import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { PreloadAllModules, provideRouter, withComponentInputBinding, withPreloading } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { routes } from './app.routes';
import { IdbPantryRepository, PantryRepository } from './core/pantry-repository';
import { PantryStore } from './core/pantry.store';
import { SettingsService } from './core/settings.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideIonicAngular({ mode: 'md' }),
    provideRouter(routes, withComponentInputBinding(), withPreloading(PreloadAllModules)),
    { provide: PantryRepository, useClass: IdbPantryRepository },
    provideAppInitializer(() => {
      inject(SettingsService);
      return inject(PantryStore).load();
    }),
  ],
};
