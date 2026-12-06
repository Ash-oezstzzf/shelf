import { Injectable, inject } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { filter, firstValueFrom } from 'rxjs';
import { ShelfNative, ShortcutAction } from './native';

/** Android launcher shortcuts (long-press the app icon): "Scan barcode" and "Add item". */
@Injectable({ providedIn: 'root' })
export class ShortcutsService {
  private readonly router = inject(Router);

  async start(): Promise<void> {
    if (!Capacitor.isNativePlatform()) return;
    // Subscribe before anything async, so the first navigation cannot slip past.
    const firstNavigation = firstValueFrom(this.router.events.pipe(filter((e) => e instanceof NavigationEnd)));
    try {
      await ShelfNative.addListener('shortcut', ({ action }) => this.open(action));
      // Let the first navigation finish, then honour the shortcut the app was opened from.
      await firstNavigation;
      const { action } = await ShelfNative.consumeLaunchShortcut();
      if (action) this.open(action);
    } catch (err) {
      console.warn('Shortcuts unavailable', err);
    }
  }

  private open(action: ShortcutAction): void {
    void this.router.navigate(['/item/new'], { queryParams: action === 'scan' ? { scan: 1 } : {} });
  }
}
