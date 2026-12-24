import { expect, test } from '@playwright/test';
const cases = ['omnifocus-ipad-three-pane', 'omnigraffle-7', 'omnifocus-3', 'indoor-nav', 'enterprise-systems', 'mobile-degree'];
const pages = ['/', '/about', '/creative', '/creative/graphic-design', '/creative/photography', '/creative/motion', '/creative/sound', ...cases.map(slug => `/the-work/ux/${slug}`)];

test('all redesigned routes render, fit the viewport, and pass axe', async ({ page }, testInfo) => {
  test.setTimeout(120000);
  for (const path of pages) {
    const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('main h1')).toHaveCount(1);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
    const violations = await page.evaluate(async () => {
      const engine = (window as unknown as { axe: typeof import('axe-core') }).axe;
      const result = await engine.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] } });
      return result.violations.map(item => ({ id: item.id, impact: item.impact, targets: item.nodes.map(node => node.target) }));
    });
    expect(violations, `${testInfo.project.name}: ${path}`).toEqual([]);
  }
});

test('old listing URLs redirect intentionally and all retained entries resolve', async ({ request }) => {
  for (const [oldPath, target] of [['/ux', '/'], ['/the-work', '/'], ['/visual', '/creative?category=graphic-design'], ['/photo', '/creative?category=photography'], ['/sound', '/creative?category=sound']]) {
    const result = await request.get(oldPath, { maxRedirects: 0 });
    expect(result.status()).toBe(301);
    expect(result.headers().location).toBe(target);
  }
  for (const path of ['visual/advertising', 'visual/album-art', 'visual/letterhead', 'visual/logos-graphics', 'visual/packaging', 'visual/posters', 'visual/t-shirts', 'visual/video-motion', 'photo/hong-kong', 'photo/abstract', 'photo/street', 'sound/of--ss-1', 'sound/of--ss-2', 'sound/the-omni-show']) {
    expect((await request.get(`/the-work/${path}`, { maxRedirects: 0 })).status(), path).toBe(301);
    expect((await request.get(`/the-work/${path}`)).status(), path).toBe(200);
  }
});

test('missing pages and the unpublished writing template return the branded 404', async ({ request }) => {
  for (const path of ['/not-a-page', '/the-work/toString', '/creative/work/not-a-work', '/how-i-think/template']) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
    expect(await response.text()).toContain('<h1>Page not found</h1>');
  }
});

test('an invalid legacy fragment leaves the creative gallery usable', async ({ page }) => {
  await page.goto('/creative#%E0%A4%A');
  await expect(page.locator('[data-creative-portfolio]')).toHaveAttribute('data-ready', 'true');
});

test('content reflows at 200% zoom and honors reduced motion', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Zoom and reduced-motion sweep runs once.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/about', '/creative/graphic-design', '/the-work/ux/enterprise-systems']) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await page.locator('body').evaluate(element => { element.style.setProperty('zoom', '2'); });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.getByRole('heading', {level: 1})).toBeVisible();
  }
});

test('all primary pages fit seven widths and produce review previews', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Complete responsive sweep runs once.');
  test.setTimeout(120000);
  const { mkdir } = await import('node:fs/promises');
  await mkdir('/tmp/portfolio-redesign-previews/final', { recursive: true });
  for (const width of [320, 375, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 1000 });
    for (const path of pages) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), { message: `${path} at ${width}` }).toBe(true);
      if ([390, 768, 1440].includes(width)) {
        await page.addStyleTag({ content: 'astro-dev-toolbar { display: none !important; }' });
        await page.evaluate(() => window.scrollTo(0, 0));
        const name = path === '/' ? 'home' : path.split('/').filter(Boolean).join('-');
        await page.screenshot({ path: `/tmp/portfolio-redesign-previews/final/${name}-${width}.png` });
      }
    }
  }
});

test('all three original local recordings play on request', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Native playback smoke check runs once.');
  for (const slug of ['omnifocus-ipad-three-pane', 'omnigraffle-7']) {
    await page.goto(`/the-work/ux/${slug}`, { waitUntil: 'domcontentloaded' });
    const figures = await page.locator('[data-case-video]').all();
    for (const figure of figures) {
      const video = figure.locator('video');
      await expect(video).not.toHaveAttribute('src');
      await figure.getByRole('button').click();
      await expect.poll(() => video.evaluate((element: HTMLVideoElement) => Number.isFinite(element.duration) && element.currentTime > 0 && !element.error), { timeout: 15000 }).toBe(true);
    }
  }
});
