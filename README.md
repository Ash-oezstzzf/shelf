# Shelf

A pantry and expiry tracker for Android. Scan a barcode or type an item in, set when it expires, and Shelf lists what to use first and reminds you before it goes off. It also keeps a simple record of what you used and what you threw away.

Built with **Ionic 9 + Angular 22** (standalone components, signals, zoneless change detection) and **Capacitor 9**.

**[Try the web demo](https://ash-oezstzzf.github.io/shelf/)** · **[Download the Android APK](https://github.com/Ash-oezstzzf/shelf/releases/latest)**

| Pantry | Add or edit | Stats | Dark theme |
| --- | --- | --- | --- |
| ![Pantry list grouped into expired, use soon and later](docs/pantry.png) | ![Edit form with quick expiry choices](docs/edit.png) | ![Used vs wasted bar chart for the last six months](docs/stats.png) | ![Pantry list in the dark theme](docs/pantry-dark.png) |

## Features

- **Barcode scan** with the camera (ZXing, in the WebView). The product name and brand come from [Open Food Facts](https://world.openfoodfacts.org). No camera? Type the number instead.
- **Manual add** with quantity and expiry date, plus quick choices (3 days, 1 week, 1 month …).
- **Sorted by what expires first**, grouped into *Expired*, *Use soon* and *Later*.
- **Local reminders** on Android, 3 days and 1 day before expiry by default (configurable).
- **Used vs wasted** stats: totals, waste rate and a six-month chart with a table view.
- **Works offline.** Everything is stored on the device in IndexedDB. No account, no sync, no tracking.
- **Light and dark themes**, following the system or chosen by hand.
- **Accessible**: WCAG 2.1 AA checked with axe in the end-to-end tests, in both themes.

## How it works

```
src/app/
  core/
    dates.ts                  calendar-day maths (DST-safe), expiry status and labels
    pantry.store.ts           signal store: items, history, grouping, monthly totals
    pantry-repository.ts      IndexedDB (idb) storage, in-memory fallback for tests and private mode
    product-lookup.service.ts Open Food Facts v2 lookup (native HTTP on Android, fetch on the web)
    reminders.ts              plans reminder times and stable notification ids
    notification.service.ts   schedules them with @capacitor/local-notifications
    settings.service.ts       theme and reminder settings
  pages/                      pantry, item editor, stats, settings, tabs
  shared/scanner.component.ts camera barcode reader with a typed fallback
```

**Web vs Android.** The same code runs in both. On Android, product lookups go through Capacitor's native HTTP so Shelf can send its own `User-Agent` (`Shelf/1.0 (open-source pantry tracker)`), as Open Food Facts asks. Reminders are real scheduled notifications. In the browser demo, the camera works where the browser allows it, and instead of notifications the list highlights what expires soon.

## Run it

Needs Node 24 or newer.

```sh
npm ci
npm start              # http://localhost:4200
npx ng test            # unit tests (Vitest)
npx ng build && npx playwright test   # end-to-end + axe accessibility tests
```

### Android

Needs JDK 21 or newer and the Android SDK (Android Studio installs it).

```sh
npx ng build
npx cap sync android
cd android && ./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

### Install the APK from a release

1. Download `shelf-vX.Y.Z-debug.apk` from [Releases](https://github.com/Ash-oezstzzf/shelf/releases) on your phone.
2. Open it and allow installing from that source when Android asks.

It is a debug build, signed with the debug key in `android/app/shelf-debug.keystore` (so newer releases install over older ones from v0.1.2 on), and not in the Play Store.

## CI

GitHub Actions runs the unit tests, the production build, and the Playwright + axe tests on every push and pull request. On `main` it deploys the web demo to GitHub Pages and builds the debug APK. Pushing a `v*` tag attaches the APK to a GitHub Release.

## Data and licences

Product data © Open Food Facts contributors, available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Barcode reading by [ZXing](https://github.com/zxing-js/library) (Apache-2.0). Shelf itself is MIT licensed.
