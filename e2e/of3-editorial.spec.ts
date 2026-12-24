import { expect, test } from '@playwright/test';

const reference = '/the-work/ux/omnifocus-3';

test('OmniFocus 3 follows the approved editorial sequence and preserves evidence', async ({ page }) => {
  await page.goto(reference, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('body')).toHaveClass(/case-editorial-page/);
  await expect(page.locator('.case-opening .case-meta-groups')).toHaveCount(0);
  await expect(page.locator('#context .metadata-group-label')).toHaveText(['Individual contribution', 'Product context']);
  await expect(page.locator('#context .case-meta-list dt')).toHaveText(['Role', 'Contribution', 'Team', 'Product', 'Scope', 'Duration']);
  await expect(page.locator('#context .case-meta-list')).toContainText(['Design lead', '8 months']);
  await expect(page.locator('.editorial-marker')).toHaveText(['01 / Context', '02 / Challenge', '03 / The work', '04 / Results']);
  await expect(page.locator('#work h3').first()).toHaveText('Replacing contexts with tags');
  await expect(page.locator('.opening-outcomes .outcome-row dt')).toHaveText(['12%', '17%', '6 weeks']);
  await expect(page.locator('#results .results-number')).toHaveText(['12%', '17%', '4', '6']);
  await expect(page.locator('#results .results-attribution')).toHaveCount(0);
  await expect(page.locator('#results .results-store-value')).toHaveText(['4', '6']);
  await expect(page.locator('.opening-outcomes .outcome-attribution')).toHaveText('OmniFocus 3 release performance. These outcomes reflect the full OmniFocus 3 release across platforms, rather than an individual feature in isolation.');
  await expect(page.locator('.editorial-hero img')).toHaveAttribute('src', /omnifocus-3-ipad/);
  await expect(page.locator('article img')).toHaveCount(6);
  const layout = await page.evaluate(() => {
    const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect().toJSON();
    const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);
    return { width: innerWidth, hero: rect('.editorial-hero'), outcomes: rect('.opening-outcomes'), context: rect('#context'),
      border: style('.portfolio-header').borderBottomWidth, roleBorder: style('.case-role').borderLeftWidth,
      underline: style('.portfolio-desktop-nav [aria-current]').textDecorationLine,
      metricColors: [...document.querySelectorAll('.outcome-row dt')].map(el => getComputedStyle(el).color),
      decisionSize: style('#work h3').fontSize, supportingSize: style('#work h4').fontSize,
      narrativeLefts: [...document.querySelectorAll('#work .editorial-narrative > h3, #work .editorial-narrative > h4, #work .editorial-narrative > p, #work .editorial-evidence, #work .editorial-diagram')].map(el => el.getBoundingClientRect().left) };
  });
  expect(layout.border).toBe('1px');
  expect(layout.roleBorder).toBe('3px');
  expect(layout.underline).toContain('underline');
  expect(layout.hero.top).toBeLessThan(layout.width >= 768 ? 400 : 550);
  expect(layout.hero.bottom).toBeLessThanOrEqual(layout.outcomes.top);
  expect(layout.outcomes.bottom).toBeLessThan(layout.context.top);
  expect(layout.metricColors.every(color => color === 'rgb(190, 63, 45)')).toBe(true);
  expect(layout.decisionSize).toBe('26px');
  expect(layout.supportingSize).toBe('18px');
  expect(Math.max(...layout.narrativeLefts) - Math.min(...layout.narrativeLefts)).toBeLessThan(1);
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' });
  const violations = await page.evaluate(async () => {
    const engine = (window as unknown as {axe: typeof import('axe-core')}).axe;
    return (await engine.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']}})).violations;
  });
  expect(violations.map(item => item.id)).toEqual([]);
});

test('reference grid respects the approved maximum width and responsive margins', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Width sweep runs once.');
  for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({width, height: 1000});
    await page.goto(reference, {waitUntil: 'domcontentloaded'});
    await page.evaluate(() => document.fonts.ready);
    const box = await page.locator('main article').boundingBox();
    expect(box!.width).toBeLessThanOrEqual(1440);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const header = await page.locator('.portfolio-header').boundingBox();
    expect(box!.x).toBeCloseTo(header!.x, 0);
    expect(box!.width).toBeCloseTo(header!.width, 0);
    if (width < 768) expect(box!.x).toBeCloseTo(20, 0);
    if (width >= 1600) expect(box!.width).toBeCloseTo(1440, 0);
  }
});

test('all case studies use the approved shared editorial composition', async ({ page }) => {
  for (const slug of ['omnifocus-ipad-three-pane', 'omnigraffle-7', 'indoor-nav', 'enterprise-systems', 'mobile-degree']) {
    await page.goto(`/the-work/ux/${slug}`, {waitUntil: 'domcontentloaded'});
    await expect(page.locator('body')).toHaveClass(/case-editorial-page/);
    await expect(page.locator('.case-meta')).toHaveCount(0);
    await expect(page.locator('#context .case-meta-groups')).toHaveCount(1);
    expect(await page.locator('.portfolio-header').evaluate(element => getComputedStyle(element).borderBottomWidth)).toBe('1px');
  }
});

test('reference images and SVG labels remain complete at their rendered sizes', async ({ page }, testInfo) => {
  await page.goto(reference, {waitUntil: 'domcontentloaded'});
  await page.evaluate(() => document.fonts.ready);
  const frame = page.locator('.editorial-hero .screenshot-frame');
  expect(await frame.evaluate(el => getComputedStyle(el).borderRadius)).toBe('0px');
  expect(await frame.evaluate(el => getComputedStyle(el).padding)).toBe('0px');
  expect(await page.locator('.editorial-hero figcaption').evaluate(el => getComputedStyle(el).fontFamily)).toContain('Geist');
  expect(await page.locator('.editorial-hero figcaption').evaluate(el => getComputedStyle(el).textAlign)).toBe('center');
  const images = page.locator('article img');
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
  const clipped = await page.locator('.editorial-diagram-art svg').evaluateAll(svgs => svgs.flatMap(svg => {
    const box = (svg as SVGSVGElement).viewBox.baseVal;
    return [...svg.querySelectorAll('text')].filter(text => {
      const bounds = text.getBBox();
      return bounds.x < box.x || bounds.y < box.y || bounds.x + bounds.width > box.x + box.width || bounds.y + bounds.height > box.y + box.height;
    }).map(text => text.textContent);
  }));
  expect(clipped).toEqual([]);
  await page.addStyleTag({content: 'astro-dev-toolbar { display: none !important; }'});
  await page.evaluate(() => scrollTo(0, 0));
  const directory = '/Users/graysonwest/.codex/visualizations/2026/12/18/01a28b1a-53d2-7842-871f-640b00a8b3f4/of3-supplement';
  await page.screenshot({path: `${directory}/${testInfo.project.name}-full.png`, fullPage: true});
  await page.screenshot({path: `${directory}/${testInfo.project.name}-opening.png`});
  for (const id of ['context', 'omni-tag-density-refined', 'omni-forecast-integration', 'results']) {
    await page.locator(`#${id}`).screenshot({path: `${directory}/${testInfo.project.name}-${id}.png`});
  }
});


test('Results uses native comparative bars with accurate scales and retained findings', async ({ page }) => {
  await page.goto(reference + '#results', {waitUntil: 'domcontentloaded'});
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('#results svg, #results ul, #results .outcome-index')).toHaveCount(0);
  await expect(page.locator('#results h3')).toHaveText('A stronger release.');
  await expect(page.locator('#results .results-lead p')).toHaveText('OmniFocus 3 exceeded OmniFocus 2’s sales and active-user numbers.');
  await expect(page.locator('#results .results-response-grid p')).toHaveText([
    'Customer feedback was particularly positive around customizable inspectors and the expanded perspectives.',
    'The transition from contexts to tags also received few requests to restore the previous terminology.',
  ]);
  const geometry = await page.locator('#results').evaluate(section => {
    const rect = (el: Element) => el.getBoundingClientRect().toJSON();
    return {
      width: innerWidth, section: rect(section), body: rect(section.querySelector('.results-body')!), comparisons: rect(section.querySelector('.results-comparisons')!),
      groups: [...section.querySelectorAll('.results-group')].map(rect),
      growth: [...section.querySelectorAll('.results-growth-track .results-bar')].map(rect),
      store: [...section.querySelectorAll('.results-store-track .results-bar')].map(rect),
      numbers: [...section.querySelectorAll('.results-number')].map(el => getComputedStyle(el).color),
      bars: [...section.querySelectorAll('.results-bar')].map(el => getComputedStyle(el).backgroundColor),
      growthOffsets: [...section.querySelectorAll('.results-growth-platform')].map(el => el.querySelector('.results-bar')!.getBoundingClientRect().left - el.getBoundingClientRect().left),
    };
  });
  expect(geometry.comparisons.width).toBeCloseTo(geometry.body.width, 0);
  expect(geometry.growth[0].width / geometry.growth[1].width).toBeCloseTo(12 / 17, 3);
  expect(geometry.store[0].width / geometry.store[1].width).toBeCloseTo(4 / 6, 3);
  expect(geometry.growth[0].top).toBeCloseTo(geometry.growth[1].top, 0);
  expect(geometry.growthOffsets[0]).toBeCloseTo(geometry.growthOffsets[1], 0);
  expect(geometry.store[0].left).toBeCloseTo(geometry.store[1].left, 0);
  expect(geometry.numbers).toEqual(['rgb(36, 36, 36)', 'rgb(190, 63, 45)', 'rgb(36, 36, 36)', 'rgb(190, 63, 45)']);
  expect(geometry.bars).toEqual(geometry.numbers);
  if (geometry.width < 1024) expect(geometry.groups[1].top).toBeGreaterThan(geometry.groups[0].bottom);
  else expect(geometry.groups[0].top).toBeCloseTo(geometry.groups[1].top, 0);
});
