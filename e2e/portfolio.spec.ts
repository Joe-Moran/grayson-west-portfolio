import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
});

test('loads the responsive hero and UX card images', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('.hero-image');
  await expect(hero).toHaveAttribute('fetchpriority', 'high');
  await expect(hero).toHaveAttribute('srcset', /640w.*1280w.*1920w.*2560w/);
  await expect.poll(() => hero.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Portfolio of Grayson Gail West/);

  await page.getByRole('region', { name: 'Work areas' }).getByRole('link', { name: /^UX / }).click();
  await expect(page).toHaveURL(/\/ux$/);
  const screenshot = page.locator('.work-card-preview img').first();
  await screenshot.scrollIntoViewIfNeeded();
  await expect(screenshot).toHaveAttribute('width', /^\d+$/);
  await expect(screenshot).toHaveAttribute('height', /^\d+$/);
  await expect.poll(() => screenshot.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});

test('navigates to About from the header', async ({ page, isMobile }) => {
  await page.goto('/ux');

  if (isMobile) {
    const toggle = page.getByRole('button', { name: 'Open navigation menu' });
    await toggle.click();
    const drawer = page.getByRole('dialog', { name: 'Site navigation menu' });
    await expect(drawer).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(drawer).toHaveCount(0);
    await expect(toggle).toBeFocused();

    await toggle.click();
    await drawer.getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await expect(drawer.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
  } else {
    const navigation = page.getByRole('navigation', { name: 'Main site navigation' });
    await navigation.getByRole('link', { name: 'About' }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(navigation.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
    await expect(navigation.getByRole('button', { name: 'Select a page' })).toHaveCount(0);
  }
});

test('loads the gallery enlargement and restores focus on Escape', async ({ page }) => {
  await page.goto('/the-work/photo/hong-kong');
  const thumbnail = page.locator('button[data-lightbox-src]').first();
  await thumbnail.scrollIntoViewIfNeeded();
  await expect.poll(() => thumbnail.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('figure figure')).toHaveCount(0);
  await thumbnail.focus();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: 'Enlarged image' });
  const close = dialog.getByRole('button', { name: 'Close image' });
  await expect(dialog).toBeVisible();
  await expect(close).toBeFocused();
  await expect.poll(() => dialog.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(thumbnail).toBeFocused();
});
