import { Outcome } from '../core/models';

/** All UI text in one place. */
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

