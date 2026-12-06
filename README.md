# Shelf

A pantry and expiry tracker for Android. Scan a barcode or type an item in, set when it expires, and Shelf lists what to use first and reminds you before it goes off. It also keeps a simple record of what you used and what you threw away.

Built with **Ionic 9 + Angular 22** (standalone components, signals, zoneless change detection) and **Capacitor 9**.

**[Try the web demo](https://ash-oezstzzf.github.io/shelf/)** · **[Download the Android APK](https://github.com/Ash-oezstzzf/shelf/releases/latest)**

| Pantry | Add or edit | Stats | Dark theme |
| --- | --- | --- | --- |
| ![Pantry list grouped into expired, use soon and later](docs/pantry.png) | ![Edit form with quick expiry choices](docs/edit.png) | ![Used vs wasted bar chart for the last six months](docs/stats.png) | ![Pantry list in the dark theme](docs/pantry-dark.png) |

## Features

- **Barcode scan** with the camera (ZXing, in the WebView). The product name and brand come from [Open Food Facts](https://world.openfoodfacts.org). No camera? Type the number instead.
- **Nutri-Score and allergens** from Open Food Facts, shown on the item and in the list.
- **Manual add** with quantity and expiry date, plus quick choices (3 days, 1 week, 1 month …).
- **Sorted by what expires first**, grouped into *Expired*, *Use soon* and *Later*.
- **Local reminders** on Android, 3 days and 1 day before expiry by default (configurable).
- **Used vs wasted** stats: totals, waste rate and a six-month chart with a table view.
- **Back up and restore** to a JSON file: Android's own *Save to…* picker on the phone, a download in the browser.
- **Launcher shortcuts**: long-press the app icon for *Scan barcode* or *Add item*.
- **Works offline.** Everything is stored on the device in IndexedDB. No account, no sync, no tracking.
- **Light and dark themes**, following the system or chosen by hand.
- **English and German**, following the device language or chosen in Settings. Switching re-renders at once, no reload; reminders are rescheduled in the new language.
- **Accessible**: WCAG 2.1 AA checked with axe in the end-to-end tests, in both themes.

**Auf Deutsch**

| Vorrat | Statistik | Einstellungen |
| --- | --- | --- |
| ![Pantry list in German](docs/pantry-de.png) | ![Stats in German](docs/stats-de.png) | ![Settings with the language choice](docs/settings-de.png) |

## Case study: the decisions behind it

**The problem.** Food goes off at the back of the cupboard because nobody remembers what is in there or when it expires. Shelf has one job: show what to use first, and nudge you a few days before it is too late.

**One codebase, two targets.** Ionic and Angular build the UI once; Capacitor wraps it as a real Android app, and the same build runs as the [web demo](https://ash-oezstzzf.github.io/shelf/). Platform differences sit behind small services (product lookup, notifications), so pages never ask "am I on Android?".

**Offline first, no account.** Data stays on the phone in IndexedDB (`idb`), behind a `PantryRepository` interface with an in-memory version for tests and private browsing. There is no server to run, pay for or secure, and nothing about what you eat leaves the device. The only network call is the optional barcode lookup.

**Open-source barcode scanning.** Google ML Kit scans faster but is closed source, so Shelf uses ZXing in the WebView instead. When there is no camera or permission is denied, the scanner turns into a field for typing the number, so the feature never dead-ends.

**Being a good API citizen.** Open Food Facts asks apps to identify themselves. Browsers do not let JavaScript set `User-Agent`, so on Android the lookup goes through Capacitor's native HTTP with `Shelf/1.0 (open-source pantry tracker)`. Responses are parsed into a small typed result (`found`, `not-found`, `offline`, `error`), so the UI handles every case explicitly.

**Native where it matters, without extra dependencies.** Launcher shortcuts and saving a backup file are handled by a small Capacitor plugin written for Shelf (`ShelfNativePlugin.java`, about 100 lines) instead of three third-party plugins. Saving uses Android's Storage Access Framework (`ACTION_CREATE_DOCUMENT`), so Shelf needs no storage permission. Restoring reads the file through a normal file input, then validates every field before anything is replaced; broken entries are skipped and a file that is not a Shelf backup is refused.

**Zoneless Angular with signals.** One signal store holds items and history. Grouping, filters, totals and the chart are `computed` values, so there is no manual change detection and no zone.js in the bundle.

**Dates are harder than they look.** Expiry works in calendar days, not timestamps, so "expires tomorrow" stays right across daylight-saving changes. Reminders get stable ids hashed from the item and day, so rescheduling replaces them instead of duplicating them. Android's limit on pending alarms is respected by capping how many are scheduled.

**Two languages, checked by the compiler.** English and German live in one typed catalogue (`src/app/i18n/messages.ts`): German is declared as `Messages`, the type of the English object, so a missing or misspelt key fails the build. Plurals and word order are functions, not string concatenation. Templates read a signal, so switching language needs no reload, and `<html lang>` follows, so screen readers switch voice. German words are long; the overview tiles use `minmax(0, 1fr)` columns so they wrap instead of pushing the layout sideways.

**Accessibility is tested, not hoped for.** Every end-to-end test runs axe against WCAG 2.1 AA in light and dark themes. The filter tiles are real toggle buttons (`aria-pressed`), the chart has a text description, keyboard focus and a table view, and the chart colours were checked for colour-blind separation and contrast.

**Shipping without a store.** CI runs unit tests, the production build and the Playwright tests, then deploys the web demo and builds the APK. A tag creates a GitHub Release with the APK attached. Builds are signed with a shared, public debug key, so a new release installs over the old one and keeps your data.

## How it works

```
src/app/
  core/
    dates.ts                  calendar-day maths (DST-safe), expiry status and labels
    pantry.store.ts           signal store: items, history, grouping, monthly totals
    pantry-repository.ts      IndexedDB (idb) storage, in-memory fallback for tests and private mode
    product-lookup.service.ts Open Food Facts v2 lookup (native HTTP on Android, fetch on the web)
    reminders.ts              plans reminder times and stable notification ids
    backup.ts                 backup file format and validation
    native.ts                 typed bridge to ShelfNativePlugin (shortcuts, Save to…)
    notification.service.ts   schedules them with @capacitor/local-notifications
    settings.service.ts       theme, language and reminder settings
  i18n/                       typed English and German messages, language signal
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

Product data, including Nutri-Score grades and allergens, © Open Food Facts contributors, available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). Barcode reading by [ZXing](https://github.com/zxing-js/library) (Apache-2.0). The Nutri-Score grade is shown as a text label, not the official logo. Shelf itself is MIT licensed.
