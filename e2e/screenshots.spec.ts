import { test } from '@playwright/test';

// Regenerates the README screenshots: SCREENSHOTS=1 npx playwright test screenshots
test.skip(!process.env['SCREENSHOTS'], 'only when SCREENSHOTS=1');

test('README screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('./tabs/settings');
  await page.getByRole('button', { name: 'Add sample items' }).click();
  await page.getByRole('tab', { name: 'Pantry' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'docs/pantry.png' });

  await page.locator('ion-item').filter({ hasText: 'Whole milk' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'docs/edit.png' });
  await page.goBack();

  await page.goto('./item/new?scan=1');
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'docs/scan.png' });

  await page.goto('./tabs/stats');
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
});
