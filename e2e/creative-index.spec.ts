import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { CreativeRecord } from '../src/lib/creative/catalogue';
const records: CreativeRecord[] = JSON.parse(readFileSync(new URL('../src/data/creative-works.json', import.meta.url), 'utf8'));
const ready = async (page: import('@playwright/test').Page) => expect(page.locator('[data-creative-portfolio]')).toHaveAttribute('data-ready','true');
const workReady = async (page: import('@playwright/test').Page) => expect(page.locator('[data-creative-work-page]')).toHaveAttribute('data-ready','true');
const ids = (page: import('@playwright/test').Page) => page.locator('[data-gallery] [data-work-id]').evaluateAll(items=>items.map(item=>(item as HTMLElement).dataset.workId!));
const feature = (page: import('@playwright/test').Page) => page.locator('.creative-feature-link').getAttribute('data-work-id');
const recommendations = (page: import('@playwright/test').Page) => page.locator('[data-recommendation-id]').evaluateAll(items=>items.map(item=>(item as HTMLElement).dataset.recommendationId!));

test('gallery retains stable order, filtering, loading and individual featured work', async ({ page }) => {
  await page.goto('/creative');await ready(page);const initial=await ids(page),selected=await feature(page);
  expect(initial.length).toBe(page.viewportSize()!.width<768?12:page.viewportSize()!.width<1024?18:24);expect(initial).not.toContain(selected);
  const item=records.find(work=>work.id===selected)!;expect(item.description.length).toBeGreaterThan(0);expect(item.featured).toBe(true);
  for(const paragraph of item.description) await expect(page.locator('.creative-feature-link')).toContainText(paragraph);
  await expect(page.locator('.creative-featured > h2')).toHaveText('Featured work');await expect(page.locator('iframe')).toHaveCount(0);
  await page.locator('[data-show-more]').click();const loaded=await ids(page);expect(loaded.slice(0,initial.length)).toEqual(initial);
  await page.reload();await ready(page);expect(await ids(page)).toEqual(loaded);expect(await feature(page)).toBe(selected);
  await page.locator(`[data-category="${item.category}"]`).click();while(await page.locator('[data-show-more]').isVisible())await page.locator('[data-show-more]').click();expect(await ids(page)).toContain(selected);
  await page.locator('[data-category="photography"]').click();await expect(page).toHaveURL(/category=photography/);await expect(page.locator('[data-category-intro]')).toContainText('Photography is my first love artistically.');
  expect((await ids(page)).every(id=>id.startsWith('photography-'))).toBe(true);
  await page.locator('[data-category="sound"]').click();await page.goBack();await expect(page).toHaveURL(/photography/);await page.goForward();await expect(page).toHaveURL(/sound/);
  await page.locator('[data-category="all"]').click();expect(await ids(page)).toEqual(initial);
  const hrefs=await page.locator('[data-gallery] a').evaluateAll(links=>links.map(a=>a.getAttribute('href')));expect(hrefs.every(href=>href?.startsWith('/creative/work/')||href?.startsWith('/creative/projects/'))).toBe(true);
});

test('individual navigation follows the filtered order and returns to the exact gallery context', async ({ page }) => {
  await page.goto('/creative?category=photography');await ready(page);
  if(await page.locator('[data-show-more]').isVisible())await page.locator('[data-show-more]').click();const loaded=await ids(page);
  const index=Math.min(5,loaded.length-2),origin=page.locator(`[data-gallery] [data-work-id="${loaded[index]}"]`);
  await origin.scrollIntoViewIfNeeded();const scroll=await page.evaluate(()=>scrollY);await origin.click();await workReady(page);
  const current=records.find(work=>work.id===loaded[index])!;await expect(page).toHaveURL(new RegExp(current.destination+'$'));await expect(page.locator('main h1')).toHaveText(current.title);
  await expect(page.locator('[data-work-next]')).toHaveAttribute('href',records.find(work=>work.id===loaded[index+1])!.destination);
  await page.locator('[data-work-next]').click();await workReady(page);await page.locator('[data-work-prev]').click();await workReady(page);
  await page.locator('[data-work-return]').click();await ready(page);await expect(page).toHaveURL(/category=photography$/);expect(await ids(page)).toEqual(loaded);
  await expect(page.locator(`[data-gallery] [data-work-id="${loaded[index]}"]`)).toBeFocused();expect(Math.abs(await page.evaluate(()=>scrollY)-scroll)).toBeLessThan(2);
});

test('curated supporting images enlarge in order and restore image focus', async ({ page }) => {
  await page.goto('/creative/work/callings-booth-1');await workReady(page);
  const support=await page.locator('[data-support-id]').evaluateAll(items=>items.map(item=>(item as HTMLElement).dataset.supportId));
  expect(support).toEqual(['graphic-design-callings-booth-2-support','graphic-design-callings-booth-3-support']);
  const origin=page.locator('[data-image-id="graphic-design-callings-booth-1-primary"]');await origin.scrollIntoViewIfNeeded();const scroll=await page.evaluate(()=>scrollY);await origin.click();
  const dialog=page.locator('[data-work-enlargement]');await expect(dialog).toBeVisible();await expect(page.locator('[data-image-close]')).toBeFocused();await expect(page.locator('[data-image-position]')).toHaveText('1 / 3');
  await page.locator('[data-image-next]').click();await expect(page.locator('[data-image-position]')).toHaveText('2 / 3');await expect(page.locator('[data-image-stage] img')).toHaveAttribute('src',/callings-booth-2-large/);
  await page.locator('[data-image-zoom]').click();await expect(page.locator('[data-image-stage]')).toHaveAttribute('data-zoomed','');await page.locator('[data-image-zoom]').click();
  await page.keyboard.press('ArrowRight');await expect(page.locator('[data-image-position]')).toHaveText('3 / 3');await expect(page.locator('[data-image-next]')).toBeDisabled();
  await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(origin).toBeFocused();expect(Math.abs(await page.evaluate(()=>scrollY)-scroll)).toBeLessThan(2);
  await page.goto('/creative/work/omnigraffle-5-software-box');await workReady(page);const full=page.locator('[data-presentation="full"]');await expect(full).toHaveCount(1);
  expect(await full.evaluate(el=>Math.abs(el.getBoundingClientRect().width-el.parentElement!.getBoundingClientRect().width))).toBeLessThan(1);
});

test('recommendations are distinct, cross-discipline, stable and use complete fallback navigation', async ({ page }) => {
  await page.goto('/creative/work/empathy');await workReady(page);const initial=await recommendations(page);
  expect(new Set(initial).size).toBe(4);expect(initial).not.toContain('graphic-design-empathy');expect(new Set(initial.map(id=>records.find(item=>item.id===id)!.category)).size).toBeGreaterThan(1);
  await page.reload();await workReady(page);expect(await recommendations(page)).toEqual(initial);
  await page.locator('[data-recommendation-id]').first().click();await workReady(page);const second=await recommendations(page);expect(second).not.toEqual(initial);
  await page.goBack();await workReady(page);expect(await recommendations(page)).toEqual(initial);await page.locator('[data-recommendation-id]').first().click();await workReady(page);expect(await recommendations(page)).toEqual(second);
  const state=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('creative-portfolio-session-v1')!));expect(state.navigation.source).toBe('complete');
});

test('video and music live on their individual pages and retain original sources', async ({ page }) => {
  await page.route(/https:\/\/(player\.vimeo\.com|bandcamp\.com)\//,route=>route.fulfill({contentType:'text/html',body:'<button>Play</button>'}));
  await page.goto('/creative');await ready(page);await expect(page.locator('iframe')).toHaveCount(0);
  await page.goto('/creative/work/24-brix');await workReady(page);await expect(page.locator('.work-video')).toHaveAttribute('src',/player.vimeo.com\/video\/1159729840/);await expect(page.locator('.work-video')).not.toHaveAttribute('src',/autoplay=1/);
  await page.goto('/creative/work/organic-forms-sonic-shapes-vol-1');await workReady(page);await expect(page.locator('.work-music')).toHaveAttribute('src',/bandcamp.com\/EmbeddedPlayer\/album=3854196186/);await expect(page.locator('.work-primary')).toHaveClass(/split/);
  await page.locator('[data-work-return]').click();await ready(page);await expect(page.locator('iframe')).toHaveCount(0);
});

test('permanent routes, grouped aliases and legacy collections resolve without duplicate canonicals', async ({ page }) => {
  for(const [from,to] of [['/creative/work/og-box-insert','/creative/work/omnigraffle-5-software-box'],['/the-work/sound/of--ss-1','/creative/work/organic-forms-sonic-shapes-vol-1'],['/the-work/visual/posters','/creative?category=graphic-design'],['/creative/photography','/creative?category=photography']]){
    await page.goto(from);await expect(page).toHaveURL(new URL(to, page.url()).href);
  }
  await page.goto('/creative/projects/the-omni-group');await workReady(page);await expect(page.locator('main h1')).toHaveText('The Omni Group');await expect(page.locator('.work-copy')).toContainText('It was the creative high point for me at the company.');await expect(page.locator('iframe')).toHaveCount(0);await expect(page.locator('[data-omni-work]')).toHaveCount(33);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href','https://graysongwest.com/creative/projects/the-omni-group');await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',/^https:\/\//);
});

test('featured choice varies between sessions and remains a described individual work', async ({ browser }) => {
  const choices: (string | null)[]=[];
  for(const random of [0.01,0.99]){const context=await browser.newContext();await context.addInitScript(value=>{Math.random=()=>value},random);const page=await context.newPage();await page.goto('/creative');await ready(page);const selected=await feature(page);choices.push(selected);await page.reload();await ready(page);expect(await feature(page)).toBe(selected);await context.close()}
  expect(choices[0]).not.toBe(choices[1]);
});

test('adaptive pages preserve proportions, support responsive layouts and pass accessibility', async ({ page },testInfo) => {
  for(const [slug,variant] of [['empathy','split'],['photography-hk4','artwork-first'],['discoastal-logo','split']]){
    await page.goto('/creative/work/'+slug);await workReady(page);await expect(page.locator('.work-primary')).toHaveClass(new RegExp(variant));
    const img=page.locator('.work-primary-art img');await img.evaluate((i:HTMLImageElement)=>i.decode());const sizes=await img.evaluate((i:HTMLImageElement)=>{const r=i.getBoundingClientRect();return {ratio:r.width/r.height,native:i.naturalWidth/i.naturalHeight,overflow:document.documentElement.scrollWidth>innerWidth}});expect(sizes.ratio).toBeCloseTo(sizes.native,2);expect(sizes.overflow).toBe(false);
    await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});const violations=await page.evaluate(async()=> (await (window as unknown as {axe:typeof import('axe-core')}).axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})));expect(violations).toEqual([]);
  }
  await page.addStyleTag({content:'astro-dev-toolbar{display:none!important}'});await page.screenshot({path:`/tmp/creative-individual-${testInfo.project.name}.png`,fullPage:true});
  await page.locator('.work-primary-art button').click();await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});const modal=await page.evaluate(async()=> (await (window as unknown as {axe:typeof import('axe-core')}).axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>v.id));expect(modal).toEqual([]);
});
