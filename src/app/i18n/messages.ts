import { Outcome } from '../core/models';

/** English is the source; German must provide every key (enforced by the `Messages` type). */
export const en = {
  locale: 'en',
  outcome: { used: 'used', wasted: 'wasted' } as Record<Outcome, string>,
  groups: { expired: 'Expired', soon: 'Use soon', ok: 'Later' },
  expiry(days: number): string {
    if (days < -1) return `Expired ${-days} days ago`;
    if (days === -1) return 'Expired yesterday';
    if (days === 0) return 'Expires today';
    if (days === 1) return 'Expires tomorrow';
    return `Expires in ${days} days`;
  },
  markedAs: (name: string, outcome: Outcome) => `${name} marked as ${en.outcome[outcome]}.`,
  common: { cancel: 'Cancel', back: 'Back', used: 'Used', wasted: 'Wasted', item: 'Item' },
  facts: {
    title: 'From Open Food Facts',
    nutriScore: (grade: string) => `Nutri-Score ${grade.toUpperCase()}`,
    contains: 'Contains',
  },
  /** The 14 EU allergens as Open Food Facts names them; others show their own name. */
  allergens: {
    gluten: 'Gluten', crustaceans: 'Crustaceans', eggs: 'Eggs', fish: 'Fish', peanuts: 'Peanuts', soybeans: 'Soy',
    milk: 'Milk', nuts: 'Nuts', celery: 'Celery', mustard: 'Mustard', 'sesame-seeds': 'Sesame',
    'sulphur-dioxide-and-sulphites': 'Sulphites', lupin: 'Lupin', molluscs: 'Molluscs',
  } as Record<string, string>,
  backup: {
    note: 'Save a copy of your pantry and history to a file, for example before you change phones.',
    save: 'Back up to a file',
    restore: 'Restore from a file',
    saved: 'Backup saved.',
    failed: 'The backup could not be saved.',
    invalid: 'This file is not a Shelf backup.',
    restoreHeader: 'Replace what is on this device?',
    restoreMessage: (items: number, history: number) =>
      `The backup has ${items} ${items === 1 ? 'item' : 'items'} and ${history} used or wasted ${history === 1 ? 'entry' : 'entries'}. What is on this device now will be removed.`,
    replace: 'Replace',
    restored: 'Backup restored.',
  },
  tabs: { pantry: 'Pantry', stats: 'Stats', settings: 'Settings' },
  pantry: {
    title: 'Pantry',
    scanAria: 'Scan a barcode to add an item',
    emptyTitle: 'Your shelf is empty',
    emptyLead: 'Keep track of what you bought and use it before it goes off.',
    steps: [
      ['Scan or type', 'what you bought. Names come from Open Food Facts.'],
      ['Set the expiry date', 'with one tap, from 3 days to 6 months.'],
      ['Get reminded', 'before it expires, and see what you saved.'],
    ] as [string, string][],
    addItem: 'Add an item',
    scanBarcode: 'Scan a barcode',
    trySamples: 'Try with sample items',
    filterGroup: 'Filter by expiry',
    filterWhat: { expired: 'expired items', soon: 'items to use soon', ok: 'items for later' },
    showingOnly: (what: string) => `Showing only ${what}.`,
    showAll: 'Show all',
    tapHint: 'Tap a count to show only those items.',
    qty: (n: number) => `Qty ${n}`,
    swipeHint: 'Swipe an item left to mark it used or wasted, or open it for all options.',
    headline(expired: number, soon: number): string {
      if (expired && soon) return `${expired} expired, ${soon} to use soon`;
      if (expired) return expired === 1 ? '1 item has expired' : `${expired} items have expired`;
      if (soon) return soon === 1 ? '1 item to use soon' : `${soon} items to use soon`;
      return 'Nothing expires in the next few days';
    },
    summary(total: number, soon: number, expired: number): string {
      const parts = [`${total} ${total === 1 ? 'item' : 'items'}`];
      if (soon) parts.push(`${soon} to use soon`);
      if (expired) parts.push(`${expired} expired`);
      return parts.join(' · ');
    },
  },
  stats: {
    title: 'Stats',
    filters: 'Filters',
    period: 'Period',
    months: (n: number) => `${n} months`,
    showGroup: 'Show used or wasted',
    wasteRate: 'Waste rate',
    showingOnly: (o: Outcome) => `Showing only ${en.outcome[o]} items.`,
    showBoth: 'Show both',
    tapHint: 'Tap Used or Wasted to show only those.',
    chartTitle(o: Outcome | null, months: number): string {
      const what = o === 'used' ? 'Used' : o === 'wasted' ? 'Wasted' : 'Used vs wasted';
      return `${what}, last ${months} months`;
    },
    subtitle: 'Items counted by quantity.',
    legend: 'Legend',
    empty: 'Nothing to show for this period yet. Mark items as used or wasted from your pantry and they show up here.',
    chartDesc: 'Grouped bar chart. The table below lists the same numbers.',
    showTable: 'Show as table',
    tableCaption: 'Used and wasted items per month',
    month: 'Month',
    recent: 'Recent',
  },
  settings: {
    title: 'Settings',
    language: 'Language',
    languages: { system: 'Match my device', en: 'English', de: 'Deutsch' },
    theme: 'Theme',
    themes: { system: 'Match my device', light: 'Light', dark: 'Dark' },
    reminders: 'Expiry reminders',
    remindToggle: 'Remind me before things expire',
    whenGroup: 'When to remind me',
    dayLabel: (d: number) => (d === 0 ? 'On the day' : d === 1 ? '1 day before' : `${d} days before`),
    arriveAt: 'Reminders arrive at 9:00.',
    blocked: "Notifications are blocked for Shelf. Allow them in your phone's app settings.",
    scheduled: (n: number) => `${n} reminders scheduled.`,
    webOnly: 'Reminders are sent by the Android app. In the browser, items that expire soon are highlighted at the top of your pantry instead.',
    data: 'Data',
    dataNote: 'Everything stays on this device. There is no account and nothing is uploaded.',
    addSamples: 'Add sample items',
    clearHistory: 'Clear history',
    samplesAdded: 'Sample items added.',
    clearHeader: 'Clear used and wasted history?',
    clearMessage: 'Your stats start from zero. Items on your shelf stay.',
    clear: 'Clear',
    historyCleared: 'History cleared.',
    about: 'About',
    aboutOpen: 'Shelf is open source. Product names come from',
    aboutLicence: 'open data under the Open Database License.',
    aboutZxing: 'Barcode reading uses ZXing.',
  },
  editor: {
    add: 'Add item',
    edit: 'Edit item',
    scanBarcode: 'Scan barcode',
    name: 'Name',
    brand: 'Brand (optional)',
    barcode: 'Barcode (optional)',
    lookUp: 'Look up',
    quantity: 'Quantity',
    less: 'One less',
    more: 'One more',
    expiryDate: 'Expiry date',
    expiresIn: 'Expires in',
    quick: ['3 days', '1 week', '2 weeks', '1 month', '6 months'],
    save: 'Save changes',
    addToShelf: 'Add to shelf',
    finished: 'Finished with it?',
    markUsed: 'Mark used',
    markWasted: 'Mark wasted',
    deleteNoCount: 'Delete without counting',
    scanTitle: 'Scan a barcode',
    closeScanner: 'Close scanner',
    errors: {
      expiryRequired: 'Choose an expiry date.',
      required: 'This is required.',
      barcode: 'A barcode has 8 to 14 digits.',
      range: 'Enter a number from 1 to 999.',
      tooLong: 'That is too long.',
      other: 'Check this field.',
    },
    lookingUp: 'Looking up the product…',
    found: (name: string) => `Found “${name}”. Check the details and set the expiry date.`,
    notFound: 'This product is not in Open Food Facts yet. Type the name yourself.',
    offline: 'You are offline, so the product name could not be looked up. Type it yourself.',
    lookupError: 'The product lookup did not work just now. Type the name yourself.',
    saved: 'Changes saved.',
    added: (name: string) => `${name} added to your shelf.`,
    deleteHeader: 'Delete this item?',
    deleteMessage: 'It will not count as used or wasted.',
    delete: 'Delete',
    deleted: 'Item deleted.',
  },
  scanner: {
    preview: 'Camera preview',
    starting: 'Starting the camera…',
    scanning: 'Point the camera at the barcode.',
    deniedStrong: 'Camera access was refused.',
    denied: 'You can allow it in your settings, or type the number below.',
    unavailable: 'No camera available here. Type the number under the barcode instead.',
    label: 'Barcode number',
    note: '8 to 14 digits, as printed under the bars.',
    use: 'Use this number',
    invalid: 'Enter 8 to 14 digits.',
  },
  reminder(name: string, before: number, quantity: number): { title: string; body: string } {
    const when = before === 0 ? 'today' : before === 1 ? 'tomorrow' : `in ${before} days`;
    return {
      title: `${name} expires ${when}`,
      body: quantity > 1 ? `${quantity} left in your pantry.` : 'Use it before it goes to waste.',
    };
  },
  samples: {
    items: ['Greek yogurt', 'Baby spinach', 'Whole milk', 'Cheddar cheese', 'Wholegrain bread', 'Chopped tomatoes', 'Free-range eggs'],
    history: ['Milk', 'Bananas', 'Pasta', 'Lettuce', 'Eggs', 'Bread', 'Cream', 'Apples', 'Cheese', 'Spinach', 'Yogurt', 'Carrots', 'Berries', 'Milk'],
  },
};

export type Messages = typeof en;

export const de: Messages = {
  locale: 'de',
  outcome: { used: 'verbraucht', wasted: 'weggeworfen' },
  groups: { expired: 'Abgelaufen', soon: 'Bald verbrauchen', ok: 'Später' },
  expiry(days: number): string {
    if (days < -1) return `Seit ${-days} Tagen abgelaufen`;
    if (days === -1) return 'Seit gestern abgelaufen';
    if (days === 0) return 'Läuft heute ab';
    if (days === 1) return 'Läuft morgen ab';
    return `Läuft in ${days} Tagen ab`;
  },
  markedAs: (name, outcome) => `${name} als ${de.outcome[outcome]} markiert.`,
  common: { cancel: 'Abbrechen', back: 'Zurück', used: 'Verbraucht', wasted: 'Weggeworfen', item: 'Artikel' },
  facts: {
    title: 'Von Open Food Facts',
    nutriScore: (grade) => `Nutri-Score ${grade.toUpperCase()}`,
    contains: 'Enthält',
  },
  allergens: {
    gluten: 'Gluten', crustaceans: 'Krebstiere', eggs: 'Eier', fish: 'Fisch', peanuts: 'Erdnüsse', soybeans: 'Soja',
    milk: 'Milch', nuts: 'Schalenfrüchte', celery: 'Sellerie', mustard: 'Senf', 'sesame-seeds': 'Sesam',
    'sulphur-dioxide-and-sulphites': 'Sulfite', lupin: 'Lupinen', molluscs: 'Weichtiere',
  },
  backup: {
    note: 'Speichere eine Kopie von Vorrat und Verlauf in einer Datei, zum Beispiel bevor du das Handy wechselst.',
    save: 'In Datei sichern',
    restore: 'Aus Datei wiederherstellen',
    saved: 'Sicherung gespeichert.',
    failed: 'Die Sicherung konnte nicht gespeichert werden.',
    invalid: 'Diese Datei ist keine Shelf-Sicherung.',
    restoreHeader: 'Alles auf diesem Gerät ersetzen?',
    restoreMessage: (items, history) =>
      `Die Sicherung enthält ${items} Artikel und ${history} ${history === 1 ? 'Eintrag' : 'Einträge'} zu Verbrauchtem oder Weggeworfenem. Was jetzt auf diesem Gerät ist, wird entfernt.`,
    replace: 'Ersetzen',
    restored: 'Sicherung wiederhergestellt.',
  },
  tabs: { pantry: 'Vorrat', stats: 'Statistik', settings: 'Einstellungen' },
  pantry: {
    title: 'Vorrat',
    scanAria: 'Barcode scannen, um einen Artikel hinzuzufügen',
    emptyTitle: 'Dein Regal ist leer',
    emptyLead: 'Behalte im Blick, was du gekauft hast, und verbrauche es, bevor es schlecht wird.',
    steps: [
      ['Scannen oder eintippen,', 'was du gekauft hast. Namen kommen von Open Food Facts.'],
      ['Ablaufdatum setzen', 'mit einem Tipp, von 3 Tagen bis 6 Monaten.'],
      ['Erinnert werden,', 'bevor es abläuft, und sehen, was du gerettet hast.'],
    ],
    addItem: 'Artikel hinzufügen',
    scanBarcode: 'Barcode scannen',
    trySamples: 'Mit Beispielartikeln ausprobieren',
    filterGroup: 'Nach Ablauf filtern',
    filterWhat: { expired: 'abgelaufene Artikel', soon: 'bald zu verbrauchende Artikel', ok: 'Artikel für später' },
    showingOnly: (what) => `Nur ${what} werden angezeigt.`,
    showAll: 'Alle zeigen',
    tapHint: 'Tippe auf eine Zahl, um nur diese Artikel zu sehen.',
    qty: (n) => `Menge ${n}`,
    swipeHint: 'Wische einen Artikel nach links, um ihn als verbraucht oder weggeworfen zu markieren, oder öffne ihn für alle Optionen.',
    headline(expired, soon) {
      if (expired && soon) return `${expired} abgelaufen, ${soon} bald verbrauchen`;
      if (expired) return expired === 1 ? '1 Artikel ist abgelaufen' : `${expired} Artikel sind abgelaufen`;
      if (soon) return soon === 1 ? '1 Artikel bald verbrauchen' : `${soon} Artikel bald verbrauchen`;
      return 'In den nächsten Tagen läuft nichts ab';
    },
    summary(total, soon, expired) {
      const parts = [`${total} Artikel`];
      if (soon) parts.push(`${soon} bald verbrauchen`);
      if (expired) parts.push(`${expired} abgelaufen`);
      return parts.join(' · ');
    },
  },
  stats: {
    title: 'Statistik',
    filters: 'Filter',
    period: 'Zeitraum',
    months: (n) => `${n} Monate`,
    showGroup: 'Verbraucht oder weggeworfen zeigen',
    wasteRate: 'Wegwerfquote',
    showingOnly: (o) => `Nur ${de.outcome[o]}e Artikel werden angezeigt.`,
    showBoth: 'Beides zeigen',
    tapHint: 'Tippe auf Verbraucht oder Weggeworfen, um nur diese zu sehen.',
    chartTitle(o, months) {
      const what = o === 'used' ? 'Verbraucht' : o === 'wasted' ? 'Weggeworfen' : 'Verbraucht und weggeworfen';
      return `${what}, letzte ${months} Monate`;
    },
    subtitle: 'Artikel nach Menge gezählt.',
    legend: 'Legende',
    empty: 'Für diesen Zeitraum gibt es noch nichts. Markiere Artikel in deinem Vorrat als verbraucht oder weggeworfen, dann erscheinen sie hier.',
    chartDesc: 'Gruppiertes Balkendiagramm. Die Tabelle darunter enthält dieselben Zahlen.',
    showTable: 'Als Tabelle zeigen',
    tableCaption: 'Verbrauchte und weggeworfene Artikel pro Monat',
    month: 'Monat',
    recent: 'Zuletzt',
  },
  settings: {
    title: 'Einstellungen',
    language: 'Sprache',
    languages: { system: 'Wie mein Gerät', en: 'English', de: 'Deutsch' },
    theme: 'Design',
    themes: { system: 'Wie mein Gerät', light: 'Hell', dark: 'Dunkel' },
    reminders: 'Ablauf-Erinnerungen',
    remindToggle: 'Erinnere mich, bevor etwas abläuft',
    whenGroup: 'Wann erinnern',
    dayLabel: (d) => (d === 0 ? 'Am selben Tag' : d === 1 ? '1 Tag vorher' : `${d} Tage vorher`),
    arriveAt: 'Erinnerungen kommen um 9:00 Uhr.',
    blocked: 'Benachrichtigungen für Shelf sind blockiert. Erlaube sie in den App-Einstellungen deines Handys.',
    scheduled: (n) => `${n} Erinnerungen geplant.`,
    webOnly: 'Erinnerungen verschickt die Android-App. Im Browser stehen bald ablaufende Artikel stattdessen oben in deinem Vorrat.',
    data: 'Daten',
    dataNote: 'Alles bleibt auf diesem Gerät. Es gibt kein Konto und nichts wird hochgeladen.',
    addSamples: 'Beispielartikel hinzufügen',
    clearHistory: 'Verlauf löschen',
    samplesAdded: 'Beispielartikel hinzugefügt.',
    clearHeader: 'Verlauf von Verbrauchtem und Weggeworfenem löschen?',
    clearMessage: 'Deine Statistik beginnt bei null. Die Artikel im Regal bleiben.',
    clear: 'Löschen',
    historyCleared: 'Verlauf gelöscht.',
    about: 'Über Shelf',
    aboutOpen: 'Shelf ist Open Source. Produktnamen kommen von',
    aboutLicence: 'offene Daten unter der Open Database License.',
    aboutZxing: 'Barcodes werden mit ZXing gelesen.',
  },
  editor: {
    add: 'Artikel hinzufügen',
    edit: 'Artikel bearbeiten',
    scanBarcode: 'Barcode scannen',
    name: 'Name',
    brand: 'Marke (optional)',
    barcode: 'Barcode (optional)',
    lookUp: 'Nachschlagen',
    quantity: 'Menge',
    less: 'Eins weniger',
    more: 'Eins mehr',
    expiryDate: 'Ablaufdatum',
    expiresIn: 'Läuft ab in',
    quick: ['3 Tagen', '1 Woche', '2 Wochen', '1 Monat', '6 Monaten'],
    save: 'Änderungen speichern',
    addToShelf: 'Ins Regal legen',
    finished: 'Fertig damit?',
    markUsed: 'Verbraucht',
    markWasted: 'Weggeworfen',
    deleteNoCount: 'Löschen, ohne zu zählen',
    scanTitle: 'Barcode scannen',
    closeScanner: 'Scanner schließen',
    errors: {
      expiryRequired: 'Wähle ein Ablaufdatum.',
      required: 'Dieses Feld ist erforderlich.',
      barcode: 'Ein Barcode hat 8 bis 14 Ziffern.',
      range: 'Gib eine Zahl von 1 bis 999 ein.',
      tooLong: 'Das ist zu lang.',
      other: 'Prüfe dieses Feld.',
    },
    lookingUp: 'Produkt wird gesucht…',
    found: (name) => `„${name}“ gefunden. Prüfe die Angaben und setze das Ablaufdatum.`,
    notFound: 'Dieses Produkt ist noch nicht in Open Food Facts. Gib den Namen selbst ein.',
    offline: 'Du bist offline, deshalb konnte der Produktname nicht gesucht werden. Gib ihn selbst ein.',
    lookupError: 'Die Produktsuche hat gerade nicht geklappt. Gib den Namen selbst ein.',
    saved: 'Änderungen gespeichert.',
    added: (name) => `${name} ins Regal gelegt.`,
    deleteHeader: 'Diesen Artikel löschen?',
    deleteMessage: 'Er zählt weder als verbraucht noch als weggeworfen.',
    delete: 'Löschen',
    deleted: 'Artikel gelöscht.',
  },
  scanner: {
    preview: 'Kameravorschau',
    starting: 'Kamera wird gestartet…',
    scanning: 'Richte die Kamera auf den Barcode.',
    deniedStrong: 'Der Kamerazugriff wurde verweigert.',
    denied: 'Du kannst ihn in den Einstellungen erlauben oder die Nummer unten eintippen.',
    unavailable: 'Hier ist keine Kamera verfügbar. Tippe stattdessen die Nummer unter dem Barcode ein.',
    label: 'Barcode-Nummer',
    note: '8 bis 14 Ziffern, wie unter den Strichen gedruckt.',
    use: 'Diese Nummer verwenden',
    invalid: 'Gib 8 bis 14 Ziffern ein.',
  },
  reminder(name, before, quantity) {
    const when = before === 0 ? 'heute' : before === 1 ? 'morgen' : `in ${before} Tagen`;
    return {
      title: `${name} läuft ${when} ab`,
      body: quantity > 1 ? `Noch ${quantity} in deinem Vorrat.` : 'Verbrauche es, bevor es weggeworfen werden muss.',
    };
  },
  samples: {
    items: ['Griechischer Joghurt', 'Babyspinat', 'Vollmilch', 'Cheddar', 'Vollkornbrot', 'Gehackte Tomaten', 'Freilandeier'],
    history: ['Milch', 'Bananen', 'Nudeln', 'Salat', 'Eier', 'Brot', 'Sahne', 'Äpfel', 'Käse', 'Spinat', 'Joghurt', 'Karotten', 'Beeren', 'Milch'],
  },
};
