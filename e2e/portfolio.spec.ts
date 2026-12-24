import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
});

test('loads the product design homepage and its six real project images', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Making complex software easier to use.');
  await expect(page.locator('.project-card')).toHaveCount(6);
  await expect(page.locator('.project-card').first().getByRole('heading')).toHaveText('OmniFocus Three-Pane Layout ↗');
  for (const image of await page.locator('.project-image img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
    await expect(image).toHaveAttribute('width', /^\d+$/);
    await expect(image).toHaveAttribute('height', /^\d+$/);
  }
  await expect(page.locator('.project-image img').first()).toHaveAttribute('fetchpriority', 'high');
  await page.locator('.project-image').first().click();
  await expect(page).toHaveURL(/\/the-work\/ux\/omnifocus-ipad-three-pane$/);
  await expect(page.locator('.opening-outcomes')).toContainText('17%');
  await expect(page.locator('.opening-outcomes .outcome-attribution')).toContainText('broader OmniFocus 3 for iOS release');
});

test('navigates to About from the redesigned header', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('.portfolio-menu-toggle');
  if (await toggle.isVisible()) {
    if (page.context().browser()?.browserType().name() === 'chromium' && await page.evaluate(() => navigator.maxTouchPoints > 0)) {
      await toggle.locator('.portfolio-menu-icon').tap();
    } else {
      await toggle.click();
    }
    const navigation = page.getByRole('navigation', { name: 'Mobile site navigation' });
    await expect(navigation).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(navigation).toBeHidden();
    await expect(toggle).toBeFocused();
    await toggle.click();
    await navigation.getByRole('link', { name: 'About', exact: true }).click();
  } else {
    await page.getByRole('navigation', { name: 'Main site navigation' }).getByRole('link', { name: 'About', exact: true }).click();
  }
  await expect(page).toHaveURL(/\/about$/);
});

test('loads the gallery enlargement and restores focus on Escape', async ({ page }) => {
  await page.goto('/creative/work/photography-hk18');
  const thumbnail = page.locator('.work-image-button').first();
  await thumbnail.scrollIntoViewIfNeeded();
  await expect.poll(() => thumbnail.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('figure figure')).toHaveCount(0);
  await thumbnail.focus();
  await page.keyboard.press('Enter');

  const dialog = page.locator('[data-work-enlargement]');
  const close = dialog.getByRole('button', { name: 'Close ×' });
  await expect(dialog).toBeVisible();
  await expect(close).toBeFocused();
  await expect.poll(() => dialog.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(thumbnail).toBeFocused();
});

test('reference case media stays user initiated and enlargement returns focus', async ({ page }) => {
  await page.goto('/the-work/ux/omnifocus-ipad-three-pane');
  await expect(page.locator('video')).toHaveCount(2);
  for (const video of await page.locator('video').all()) {
    await expect(video).not.toHaveAttribute('src');
    await expect(video).toHaveAttribute('preload', 'none');
  }
  const enlarge = page.getByRole('button', { name: /^Enlarge: Conceptual diagram/ });
  await enlarge.click();
  const dialog = page.getByRole('dialog', { name: /^Enlarged image/ });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(enlarge).toBeFocused();
});

test('redesign fits each target width and renders local Geist', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Width sweep runs once; interaction tests run on every device.');
  const { mkdir } = await import('node:fs/promises');
  await mkdir('/tmp/portfolio-redesign-previews', { recursive: true });
  for (const width of [320, 375, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
    for (const [name, path] of [['home', '/'], ['three-pane', '/the-work/ux/omnifocus-ipad-three-pane']]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await expect.poll(() => page.evaluate(() => document.fonts.check('17px Geist'))).toBe(true);
      if ([390, 768, 1440].includes(width)) {
        for (const image of await page.locator('main img').all()) {
          await image.scrollIntoViewIfNeeded();
          await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: `/tmp/portfolio-redesign-previews/${name}-${width}-full.png`, fullPage: true });
        await page.screenshot({ path: `/tmp/portfolio-redesign-previews/${name}-${width}.png` });
      }
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.locator('.portfolio-menu-toggle');
  await menu.click();
  await expect(page.getByRole('navigation', { name: 'Mobile site navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#portfolio-mobile-nav')).toBeHidden();
  await expect(menu).toBeFocused();
  const resume = await page.request.get('/documents/grayson-west-resume.pdf');
  expect(resume.status()).toBe(200);
  expect(resume.headers()['content-type']).toContain('application/pdf');
});
