import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function hydrate(page: Page) {
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}

test('landing page selection, cancel and responsive layout', async ({ page }, testInfo) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await hydrate(page);
  await expect(page.getByRole('heading', { name: /Select records, not just labels/ })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('landing-desktop.png'), fullPage: true });
  await page.getByRole('button', { name: 'Choose parts…' }).click();
  const dialog = page.getByRole('dialog', { name: 'Select inventory parts' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('checkbox', { name: 'Select Linear bearing option' }).check();
  await page.screenshot({ path: testInfo.outputPath('real-modal.png') });
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('.demo-output')).toContainText('Linear bearing');
  await page.getByRole('button', { name: 'Linear bearing', exact: true }).click();
  await dialog.getByRole('checkbox', { name: 'Select Drive belt option' }).check();
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.locator('.demo-output')).not.toContainText('Drive belt');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Toggle color theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto('/docs/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goBack();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: testInfo.outputPath('landing-mobile.png'), fullPage: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
});

test('playground remote errors and retry', async ({ page }, testInfo) => {
  await page.goto('/playground/');
  await hydrate(page);
  await page.getByLabel('Data source', { exact: true }).selectOption('remote');
  await page.getByLabel('Records', { exact: true }).selectOption('100');
  await page.getByLabel('Fail first request').check();
  await expect(page.locator('.lab-main')).toContainText('dataSource={dataSource}');
  await page.getByRole('button', { name: 'Choose parts…' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Retry' }).click();
  await dialog.getByRole('checkbox', { name: 'Select Linear bearing option' }).check();
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.locator('.lab-main')).toContainText('onConfirm');
  await page.screenshot({ path: testInfo.outputPath('playground.png'), fullPage: true });
});

test('playground virtual grid only mounts a subset of rows', async ({ page }) => {
  await page.goto('/playground/');
  await hydrate(page);
  await page.getByLabel('Records', { exact: true }).selectOption('10000');
  await page.getByLabel('Virtualization', { exact: true }).check();
  await page.getByRole('button', { name: 'Choose parts…' }).click();
  const grid = page.getByRole('grid');
  await expect(grid).toHaveAttribute('aria-rowcount', '10001');
  expect(await grid.locator('.lookup-select__virtual-row').count()).toBeLessThan(100);
  expect(await grid.locator('.lookup-select__virtual-row').count()).toBeGreaterThan(0);
});

test('documentation and custom native dialog', async ({ page }, testInfo) => {
  await page.goto('/docs/');
  await expect(page.getByRole('heading', { name: 'Introduction', exact: true })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('documentation.png'), fullPage: true });
  await page.goto('/docs/examples/');
  const demo = page.locator('.lookup-demo').filter({ hasText: 'All seven render props are replaced.' });
  await demo.scrollIntoViewIfNeeded();
  const island = demo.locator('xpath=ancestor::astro-island');
  await expect(island).not.toHaveAttribute('ssr', '');
  await demo.getByRole('button', { name: 'Choose inventory parts' }).click();
  const dialog = page.getByRole('dialog', { name: 'Inventory cards' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: /Linear bearing/ }).click();
  await dialog.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(demo.locator('.demo-output')).toContainText('Linear bearing');
});
