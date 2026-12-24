import { expect, test } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const assets = [
  { slug: 'omnifocus-ipad-three-pane', id: 'omni-adaptive-pane-framework', name: 'omnifocus-adaptive-pane-framework', viewBox: '40 208 1360 590', group: 'omnifocus-three-pane', heading: 'Establishing a flexible three-pane layout', following: 'video' },
  { slug: 'omnifocus-ipad-three-pane', id: 'omni-temporary-pinned-panes', name: 'omnifocus-temporary-pinned-panes', viewBox: '40 244 1360 578', group: 'omnifocus-three-pane', heading: 'Letting people pin panes in place', following: 'video' },
  { slug: 'omnifocus-3', id: 'omni-tag-density-refined', name: 'omnifocus-tag-density-refined', group: 'omnifocus-3', heading: 'Replacing contexts with tags', following: 'heading' },
  { slug: 'omnifocus-3', id: 'omni-forecast-integration', name: 'omnifocus-forecast-integration', group: 'omnifocus-3', heading: 'Bringing tasks and calendar events into one timeline', following: 'screenshot' },
];

for (const asset of assets) {
  const canEnlarge = asset.group !== 'omnifocus-3' && !asset.viewBox;
  test(`${asset.name} renders at its approved placement`, async ({ page, request }, testInfo) => {
    await page.goto(`/the-work/ux/${asset.slug}#${asset.id}`, { waitUntil: 'domcontentloaded' });
    await page.evaluate(() => document.fonts.ready);
    const figure = page.locator(`#${asset.id}`);
    await expect(figure).toHaveCount(1);
    await figure.scrollIntoViewIfNeeded();
    const svg = figure.locator('svg');
    await expect(svg).toBeVisible();
    const viewBox = asset.viewBox ?? (asset.id === 'omni-tag-density-refined' ? '96 230 1280 526' : '48 266 1008 518');
    await expect(svg).toHaveAttribute('viewBox', viewBox);
    expect(await svg.locator('text').first().evaluate(element => getComputedStyle(element).fontFamily)).toContain('Geist');
    expect(await page.evaluate(() => document.fonts.check('17px Geist'))).toBe(true);
    const geometry = await svg.boundingBox();
    expect(geometry).not.toBeNull();
    expect(geometry!.height).toBeGreaterThan(100);
    expect(geometry!.width / geometry!.height).toBeCloseTo(Number(viewBox.split(' ')[2]) / Number(viewBox.split(' ')[3]), 2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const context = await figure.evaluate(element => {
      const preceding = [...document.querySelectorAll('main h3')].filter(heading => !!(heading.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING));
      const evidence = element.closest('.editorial-evidence') || element;
      const next = evidence.nextElementSibling;
      return { heading: preceding.at(-1)?.textContent, nextHeading: next?.tagName, nextVideo: !!next?.querySelector('video'), nextImage: !!next?.querySelector('img'), previousImage: !!evidence.previousElementSibling?.querySelector('img') };
    });
    expect(context.heading).toBe(asset.heading);
    if (asset.following === 'video') expect(context.nextVideo).toBe(true);
    if (asset.following === 'heading') { expect(context.previousImage).toBe(true); expect(context.nextHeading).toBe('H3'); }
    if (asset.following === 'screenshot') expect(context.nextImage).toBe(true);
    if (!canEnlarge) await expect(figure.locator('figcaption')).toHaveCount(0);
    else await expect(figure.locator('figcaption')).not.toBeEmpty();
    await page.addStyleTag({ content: 'astro-dev-toolbar { display: none !important; }' });
    await mkdir('/tmp/omni-integration-verification', { recursive: true });
    await figure.screenshot({ path: `/tmp/omni-integration-verification/${asset.name}-${testInfo.project.name}.png` });
    const trigger = figure.getByRole('button');
    if (!canEnlarge) {
      await expect(trigger).toHaveCount(0);
      return;
    }
    const fallback = await trigger.getAttribute('data-lightbox-src');
    expect(fallback).toBeTruthy();
    const response = await request.get(fallback!);
    expect(response.status()).toBe(200);
    const expected = await readFile(`src/assets/redesign/${asset.group}/${asset.name}.png`);
    expect(createHash('sha256').update(await response.body()).digest('hex')).toBe(createHash('sha256').update(expected).digest('hex'));
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: /^Enlarged image/ });
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.locator('img').evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });
}
