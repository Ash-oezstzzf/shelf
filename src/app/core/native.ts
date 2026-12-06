import { PluginListenerHandle, registerPlugin } from '@capacitor/core';

export type ShortcutAction = 'scan' | 'add';

/** Shelf's own small Android plugin (android/app/src/main/java/.../ShelfNativePlugin.java). */
export interface ShelfNativePlugin {
  /** The launcher shortcut the app was started from, once; null afterwards or when started normally. */
  consumeLaunchShortcut(): Promise<{ action: ShortcutAction | null }>;
  /** A launcher shortcut used while the app was already running. */
  addListener(event: 'shortcut', listener: (e: { action: ShortcutAction }) => void): Promise<PluginListenerHandle>;
  /** Asks where to save, with Android's own file picker, then writes the text there. */
  saveTextFile(options: { name: string; data: string }): Promise<{ saved: boolean }>;
}

export const ShelfNative = registerPlugin<ShelfNativePlugin>('ShelfNative');
