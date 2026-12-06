import { test } from '@playwright/test';

// Regenerates the README screenshots: SCREENSHOTS=1 npx playwright test screenshots
test.skip(!process.env['SCREENSHOTS'], 'only when SCREENSHOTS=1');

test('README screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('./tabs/pantry');
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'docs/empty.png' });
  await page.setViewportSize({ width: 965, height: 434 });
  await page.screenshot({ path: 'docs/empty-landscape.png' });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('./tabs/settings');
  await page.getByRole('button', { name: 'Add sample items' }).click();
  await page.getByRole('tab', { name: 'Pantry' }).click();
  await page.waitForTimeout(2500); // let the toast go
  await page.screenshot({ path: 'docs/pantry.png' });
  await page.getByRole('button', { name: /Use soon/ }).first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'docs/pantry-filtered.png' });
  await page.getByRole('button', { name: 'Show all' }).click();

  await page.locator('ion-item').filter({ hasText: 'Greek yogurt' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'docs/edit.png' });
  await page.goBack();

  await page.goto('./item/new?scan=1');
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'docs/scan.png' });

  await page.goto('./tabs/stats');
  await page.getByRole('button', { name: /Wasted/ }).first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'docs/stats-filtered.png' });
  await page.getByRole('button', { name: 'Show both' }).click();
  await page.locator('svg .group').nth(4).hover();
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'docs/stats.png' });

  await page.goto('./tabs/settings');
  await page.getByRole('radio', { name: 'Dark' }).click();
  await page.getByRole('tab', { name: 'Pantry' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'docs/pantry-dark.png' });
  await page.getByRole('tab', { name: 'Stats' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'docs/stats-dark.png' });
  await page.getByRole('tab', { name: 'Pantry' }).click();
  await page.setViewportSize({ width: 965, height: 434 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'docs/pantry-landscape-dark.png' });
  await page.getByRole('tab', { name: 'Settings' }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'docs/settings-landscape-dark.png' });
});

test('German screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('./tabs/settings');
  await page.getByRole('radio', { name: 'Deutsch' }).click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'docs/settings-de.png' });
  await page.getByRole('button', { name: 'Beispielartikel hinzufügen' }).click();
  await page.getByRole('tab', { name: 'Vorrat' }).click();
  await page.waitForTimeout(2500); // let the toast go
  await page.screenshot({ path: 'docs/pantry-de.png' });
  await page.locator('ion-item').filter({ hasText: 'Vollmilch' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'docs/edit-de.png', fullPage: true });
  await page.goBack();
  await page.getByRole('tab', { name: 'Statistik' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'docs/stats-de.png' });
});
