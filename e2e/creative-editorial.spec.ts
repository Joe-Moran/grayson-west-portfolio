import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import type { CreativeRecord } from '../src/lib/creative/catalogue';
const records: CreativeRecord[]=JSON.parse(readFileSync(new URL('../src/data/creative-works.json',import.meta.url),'utf8'));
const canonical=records.filter(work=>!work.redirect&&!work.groupedInto);
const retained=['omni-brand-collection','graphic-design-omni-macworld-booth','graphic-design-omni-nail-gun-1','graphic-design-omni-stock-certificate'];
const replacements=canonical.filter(work=>work.category!=='photography'&&!retained.includes(work.id));

test('all approved individual introductions render as separate exact paragraphs',async({page})=>{
  test.setTimeout(180000);expect(replacements).toHaveLength(52);
  await page.route(/https:\/\/(player\.vimeo\.com|bandcamp\.com)\//,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Media layout</title>'}));
  for(const work of replacements){
    const response=await page.goto(work.destination);expect(response?.status(),work.id).toBe(200);
    await expect(page.locator('#work-title')).toHaveText(work.title);
    const paragraphs=await page.locator('.work-copy > p').evaluateAll((items,count)=>items.slice(0,count).map(item=>item.textContent),work.description.length);
    expect(paragraphs,work.id).toEqual(work.description);
  }
});

test('all photographs omit empty description containers while retaining their existing titles',async({page})=>{
  const photos=canonical.filter(work=>work.category==='photography');expect(photos).toHaveLength(24);
  for(const work of photos){
    await page.goto(work.destination);await expect(page.locator('#work-title')).toHaveText(work.title);await expect(page.locator('.work-copy')).toHaveCount(0);
    await expect(page.locator('.work-primary-art img')).toHaveAttribute('alt',work.alt);
    expect(work.description).toEqual([]);
    expect(await page.locator('.work-primary').evaluate(element=>element.scrollWidth>element.clientWidth+1)).toBe(false);
  }
});

test('only the excluded work redirects and it is absent from portfolio discovery',async({page,request})=>{
  const excluded=records.find(work=>work.id==='graphic-design-discoastal-lotus-fist')!;expect(canonical).toHaveLength(80);
  const response=await request.get(excluded.destination,{maxRedirects:0});expect(response.status()).toBe(301);expect(response.headers().location).toBe('/creative?category=graphic-design');
  for(const category of ['all','graphic-design','photography','motion','sound']){
    await page.goto('/creative'+(category==='all'?'':'?category='+category));await page.locator('[data-creative-portfolio][data-ready="true"]').waitFor();
    while(await page.locator('[data-show-more]').isVisible())await page.locator('[data-show-more]').click();
    await expect(page.locator('[data-work-id="graphic-design-discoastal-lotus-fist"]')).toHaveCount(0);await expect(page.locator(`a[href="${excluded.destination}"]`)).toHaveCount(0);
  }
  await page.goto('/creative/work/empathy');await page.locator('[data-ready="true"]').waitFor();await expect(page.locator('[data-recommendation-id="graphic-design-discoastal-lotus-fist"]')).toHaveCount(0);
  const state=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('creative-portfolio-session-v1')!));expect(state.order).not.toContain(excluded.id);expect(state.feature).not.toBe(excluded.id);
});
