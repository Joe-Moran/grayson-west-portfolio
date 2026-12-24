import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const cases = [
  { slug: 'omnifocus-ipad-three-pane', images: 10, videos: 2, diagrams: 2 },
  { slug: 'omnigraffle-7', images: 10, videos: 1, diagrams: 0 },
  { slug: 'indoor-nav', images: 4, videos: 0, diagrams: 3 },
  { slug: 'enterprise-systems', images: 4, videos: 0, diagrams: 3 },
  { slug: 'mobile-degree', images: 1, videos: 0, diagrams: 4 },
];

for (const item of cases) {
  test(`${item.slug} preserves media and uses the approved editorial composition`, async ({ page }, testInfo) => {
    test.setTimeout(60000);
    await page.goto(`/the-work/ux/${item.slug}`, {waitUntil: 'domcontentloaded'});
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('body')).toHaveClass(/case-editorial-page/);
    await expect(page.locator('.editorial-marker')).toHaveText(['01 / Context', '02 / Challenge', '03 / The work', '04 / Results']);
    await expect(page.locator('#context .metadata-group-label')).toHaveText(['Individual contribution', 'Product context']);
    await expect(page.locator('.case-opening .case-role')).toBeVisible();
    await expect(page.locator('.editorial-hero > figure')).toHaveCount(1);
    await expect(page.locator('article img')).toHaveCount(item.images);
    await expect(page.locator('article video')).toHaveCount(item.videos);
    await expect(page.locator('article .approved-diagram svg')).toHaveCount(item.diagrams);
    for (const image of await page.locator('article img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
    for (const video of await page.locator('article video').all()) {
      await expect(video).not.toHaveAttribute('src');
      await expect(video).toHaveAttribute('preload', 'none');
    }
    for (const label of await page.locator('.play-label').all()) {
      expect(await label.evaluate(el => getComputedStyle(el).fontFamily)).toContain('Geist');
      expect(await label.evaluate(el => getComputedStyle(el).boxShadow)).toBe('none');
    }
    if (item.slug === 'omnigraffle-7') await expect(page.locator('iframe[title="What’s New in OmniGraffle 3 for iPad"]')).toHaveAttribute('src', /player.vimeo.com\/video\/271737645/);
    if (['indoor-nav', 'enterprise-systems', 'mobile-degree'].includes(item.slug)) await expect(page.locator('#context blockquote')).toContainText('confidentiality agreements');
    const layout = await page.locator('article').evaluate(article => {
      const rect = (selector: string) => article.querySelector(selector)!.getBoundingClientRect().toJSON();
      const copy = rect('#context .editorial-narrative > p');
      return {hero: rect('.editorial-hero'), opening: rect('.opening-outcomes'), copy, metadata: rect('.case-meta-groups'),
        captions: [...article.querySelectorAll('figcaption')].map(el => { const s = getComputedStyle(el); return {font: s.fontFamily, size: s.fontSize, align: s.textAlign}; }),
        evidence: [...article.querySelectorAll('.editorial-evidence')].map(el => el.getBoundingClientRect().toJSON()),
        markers: [...article.querySelectorAll('.editorial-marker')].map(el => ({label: getComputedStyle(el).color, number: getComputedStyle(el.querySelector('span')!).color})),
      };
    });
    expect(layout.hero.bottom).toBeLessThanOrEqual(layout.opening.top);
    expect(layout.opening.left).toBeCloseTo(layout.copy.left, 0);
    expect(layout.opening.right).toBeCloseTo(layout.copy.right, 0);
    expect(layout.metadata.width).toBeCloseTo(layout.copy.width, 0);
    expect(layout.captions.every(item => item.font.includes('Geist') && item.size === '13px' && item.align === 'center')).toBe(true);
    expect(layout.markers.every(item => item.label === 'rgb(36, 36, 36)' && item.number === 'rgb(190, 63, 45)')).toBe(true);
    for (const evidence of layout.evidence) {
      expect(evidence.left).toBeGreaterThanOrEqual(layout.copy.left - 1);
      expect(evidence.right).toBeLessThanOrEqual(layout.copy.right + 1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (item.slug === 'omnigraffle-7') {
      const bars = await page.locator('.highlight-track span').all();
      const widths = await Promise.all(bars.map(bar => bar.evaluate(el => el.getBoundingClientRect().width)));
      expect(widths[0] / widths[1]).toBeCloseTo(23 / 16, 3);
    }
    if (['indoor-nav', 'mobile-degree'].includes(item.slug)) await expect(page.locator('#results .case-results-highlights')).toHaveCount(0);
    const trigger = page.locator('article button[data-lightbox-src]').first();
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', {name: /^Enlarged image/});
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.locator('img').evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await page.addScriptTag({path: 'node_modules/axe-core/axe.min.js'});
    const violations = await page.evaluate(async () => (await (window as unknown as {axe: typeof import('axe-core')}).axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']}})).violations.map(item => ({id: item.id, targets: item.nodes.map(node => node.target)})));
    expect(violations).toEqual([]);
    await page.addStyleTag({content: 'astro-dev-toolbar { display: none !important; }'});
    await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); });
    const directory = '/tmp/portfolio-editorial-rollout';
    await mkdir(directory, {recursive: true});
    await page.evaluate(() => scrollTo(0, 0));
    await page.screenshot({path: `${directory}/${item.slug}-${testInfo.project.name}-full.png`, fullPage: true});
    await page.screenshot({path: `${directory}/${item.slug}-${testInfo.project.name}-opening.png`});
    for (const section of ['context', 'results']) await page.locator(`#${section}`).screenshot({path: `${directory}/${item.slug}-${testInfo.project.name}-${section}.png`});
  });
}
