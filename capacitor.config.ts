import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.github.ashoezstzzf.shelf',
  appName: 'Shelf',
  webDir: 'dist/shelf/browser',
  android: {
    // Debug builds only; no Play Store release.
    webContentsDebuggingEnabled: true,
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_shelf',
      iconColor: '#7c3aed',
    },
  },
};

export default config;
