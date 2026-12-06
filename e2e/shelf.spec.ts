import AxeBuilder from '@axe-core/playwright';
import { Page, expect, test } from '@playwright/test';

const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function axe(page: Page) {
  // Ionic renders the leaving page hidden for a moment; scan once transitions settle.
  await page.waitForTimeout(400);
  const results = await new AxeBuilder({ page }).withTags(WCAG).exclude('.ion-page-hidden').analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

test('starts empty, adds an item by hand and lists it', async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveURL(/\/tabs\/pantry$/);
  await expect(page.getByRole('heading', { name: 'Your shelf is empty' })).toBeVisible();
  await axe(page);

  await page.getByRole('link', { name: 'Add an item' }).first().click();
  await expect(page.getByRole('heading', { name: 'Add item', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Add to shelf' }).click();
  await expect(page.getByText('This is required.')).toBeVisible();
  await axe(page);

  await page.getByLabel('Name').fill('Oat milk');
  await page.getByRole('button', { name: '3 days' }).click();
  await expect(page.getByText('Expires in 3 days')).toBeVisible();
  await page.getByRole('button', { name: 'One more' }).click();
  await page.getByRole('button', { name: 'Add to shelf' }).click();

  await expect(page).toHaveURL(/\/tabs\/pantry$/);
  const row = page.locator('ion-item').filter({ hasText: 'Oat milk' });
  await expect(row).toContainText('Qty 2');
  await expect(row).toContainText('Expires in 3 days');
  await expect(page.getByRole('heading', { name: /Use soon/ })).toBeVisible();

  await page.reload();
  await expect(page.locator('ion-item').filter({ hasText: 'Oat milk' })).toBeVisible();
});

test('scanning by number looks the product up on Open Food Facts', async ({ page }) => {
  await page.route('https://world.openfoodfacts.org/api/v2/product/**', (route) =>
    route.fulfill({
      json: { status: 1, product: { product_name: 'Hazelnut spread', brands: 'Acme, Other', nutriscore_grade: 'e', allergens_tags: ['en:nuts', 'en:milk'] } },
    }),
  );
  await page.goto('./item/new?scan=1');
  await expect(page.getByRole('heading', { name: 'Scan a barcode' })).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: /camera/i })).toBeVisible();
  await axe(page);
  await page.getByLabel('Barcode number').fill('3017624010701');
  await page.getByRole('button', { name: 'Use this number' }).click();
  await expect(page.getByLabel('Name')).toHaveValue('Hazelnut spread');
  await expect(page.getByLabel('Brand (optional)')).toHaveValue('Acme');
  await expect(page.getByRole('status').filter({ hasText: 'Found' })).toBeVisible();
  await expect(page.getByText('Nutri-Score E')).toBeVisible();
  await expect(page.getByText('Contains: Nuts, Milk')).toBeVisible();
  await axe(page);
  await page.getByRole('button', { name: 'Add to shelf' }).click();
  await expect(page.locator('ion-item').filter({ hasText: 'Hazelnut spread' }).getByText('Nutri-Score E')).toBeVisible();
});

test('backs up to a file and restores it', async ({ page }) => {
  await page.goto('./tabs/settings');
  await page.getByRole('button', { name: 'Add sample items' }).click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Back up to a file' }).click()]);
  expect(download.suggestedFilename()).toMatch(/^shelf-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const file = await download.path();

  // Change things, then restore: the backup's seven items come back, the extra copies go.
  await page.getByRole('button', { name: 'Add sample items' }).click();
  await page.getByRole('tab', { name: 'Pantry' }).click();
  await expect(page.locator('ion-item-sliding')).toHaveCount(14);
  await page.getByRole('tab', { name: 'Settings' }).click();
  await page.locator('input[type=file]').setInputFiles(file);
  await expect(page.getByText('The backup has 7 items and 14 used or wasted entries.')).toBeVisible();
  await page.getByRole('button', { name: 'Replace' }).click();
  await expect(page.getByText('Backup restored.')).toBeVisible();
  await page.getByRole('tab', { name: 'Pantry' }).click();
  await expect(page.locator('ion-item-sliding')).toHaveCount(7);

  await page.getByRole('tab', { name: 'Settings' }).click();
  await page.locator('input[type=file]').setInputFiles({ name: 'notes.json', mimeType: 'application/json', buffer: Buffer.from('{"hello":1}') });
  await expect(page.getByText('This file is not a Shelf backup.')).toBeVisible();
});

test('marks items used or wasted and shows them in the stats', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Try with sample items' }).click();
  await expect(page.getByRole('heading', { name: /Expired/ })).toBeVisible();
  await axe(page);

  await page.locator('ion-item').filter({ hasText: 'Baby spinach' }).click();
  await expect(page.getByRole('heading', { name: 'Edit item', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Mark wasted' }).click();
  await expect(page.locator('ion-item').filter({ hasText: 'Baby spinach' })).toHaveCount(0);

  await page.getByRole('tab', { name: 'Stats' }).click();
  await expect(page.getByRole('heading', { name: 'Used vs wasted, last 6 months' })).toBeVisible();
  await expect(page.locator('svg .group')).toHaveCount(6);
  await page.getByText('Show as table').click();
  await expect(page.getByRole('table')).toBeVisible();
  await axe(page);
});

test('dark theme and settings are accessible', async ({ page }) => {
  await page.goto('./tabs/settings');
  await expect(page.getByText('Reminders are sent by the Android app.')).toBeVisible();
  await axe(page);
  await page.getByRole('radio', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveClass(/ion-palette-dark/);
  await axe(page);
  await page.getByRole('button', { name: 'Add sample items' }).click();
  await page.getByRole('tab', { name: 'Pantry' }).click();
  await expect(page.getByRole('heading', { name: /Later/ })).toBeVisible();
  await axe(page);
  await page.getByRole('tab', { name: 'Stats' }).click();
  await expect(page.locator('svg .group')).toHaveCount(6);
  await axe(page);
});

test('the overview counts filter the list', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Try with sample items' }).click();
  const filters = page.getByRole('group', { name: 'Filter by expiry' });
  const soon = filters.getByRole('button', { name: /Use soon/ });
  await soon.click();
  await expect(soon).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: /Use soon \(2\)/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Expired \(/ })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /Later \(/ })).toHaveCount(0);
  await axe(page);

  await filters.getByRole('button', { name: /Later/ }).click();
  await expect(page.getByRole('heading', { name: /Later \(4\)/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Use soon \(/ })).toHaveCount(0);

  await page.getByRole('button', { name: 'Show all' }).click();
  await expect(page.getByRole('heading', { name: /Expired \(1\)/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Later \(4\)/ })).toBeVisible();

  await filters.getByRole('button', { name: /Expired/ }).click();
  await filters.getByRole('button', { name: /Expired/ }).click();
  await expect(filters.getByRole('button', { name: /Expired/ })).toHaveAttribute('aria-pressed', 'false');
});

test('stats filter by period and by used or wasted', async ({ page }) => {
  await page.goto('./tabs/settings');
  await page.getByRole('button', { name: 'Add sample items' }).click();
  await page.getByRole('tab', { name: 'Stats' }).click();
  await expect(page.getByRole('heading', { name: 'Used vs wasted, last 6 months' })).toBeVisible();

  await page.getByRole('group', { name: 'Period' }).getByRole('button', { name: '3 months' }).click();
  await expect(page.getByRole('heading', { name: 'Used vs wasted, last 3 months' })).toBeVisible();
  await expect(page.locator('svg .group')).toHaveCount(3);

  const wasted = page.getByRole('group', { name: 'Show used or wasted' }).getByRole('button', { name: /Wasted/ });
  await wasted.click();
  await expect(wasted).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'Wasted, last 3 months' })).toBeVisible();
  await expect(page.locator('svg path.used')).toHaveCount(0);
  await expect(page.locator('.recent li').filter({ hasText: 'used ·' })).toHaveCount(0);
  await axe(page);

  await page.getByRole('group', { name: 'Period' }).getByRole('button', { name: '12 months' }).click();
  await expect(page.locator('svg .group')).toHaveCount(12);
  await page.getByRole('button', { name: 'Show both' }).click();
  await expect(page.getByRole('heading', { name: 'Used vs wasted, last 12 months' })).toBeVisible();
});

test('switches to German and back without a reload', async ({ page }) => {
  await page.goto('./tabs/settings');
  await page.getByRole('radio', { name: 'Deutsch' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.getByRole('heading', { name: 'Einstellungen' })).toBeVisible();
  await axe(page);
  await page.getByRole('button', { name: 'Beispielartikel hinzufügen' }).click();
  await page.getByRole('tab', { name: 'Vorrat' }).click();
  await expect(page.getByRole('heading', { name: /Später/ })).toBeVisible();
  await expect(page.getByText('Griechischer Joghurt')).toBeVisible();
  await expect(page.getByText('Seit gestern abgelaufen')).toBeVisible();
  await axe(page);
  await page.getByRole('tab', { name: 'Statistik' }).click();
  await expect(page.getByRole('heading', { name: 'Verbraucht und weggeworfen, letzte 6 Monate' })).toBeVisible();
  await axe(page);

  // The choice is remembered across visits.
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Statistik' })).toBeVisible();
  await page.getByRole('tab', { name: 'Einstellungen' }).click();
  await page.getByRole('radio', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
});
