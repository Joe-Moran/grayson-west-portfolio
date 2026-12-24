import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
const works=JSON.parse(readFileSync(new URL('../src/data/creative-works.json',import.meta.url),'utf8')) as {id:string;collectionId?:string;gallery?:boolean;redirect?:string;groupedInto?:string;destination:string;title:string}[];
const related=works.filter(work=>work.collectionId==='omni-brand-collection'&&work.gallery!==false&&!work.redirect&&!work.groupedInto);

test('Omni gallery contains every associated work once and preserves grouped order on resize',async({page})=>{
  await page.goto('/creative/projects/the-omni-group');await page.locator('[data-omni-gallery][data-ready="true"]').waitFor();
  const links=page.locator('[data-omni-work]');await expect(links).toHaveCount(33);
  const ids=await links.evaluateAll(items=>items.map(item=>(item as HTMLElement).dataset.omniWork));
  expect([...ids].sort()).toEqual(related.map(work=>work.id).sort());expect(new Set(ids).size).toBe(ids.length);
  await expect(page.locator('.omni-group-heading h3')).toHaveText(['01 / Advertising','02 / Identity & Print','03 / Packaging','04 / Apparel','05 / Motion','06 / Audio']);
  for(const work of related){await expect(page.locator(`[data-omni-work="${work.id}"]`)).toHaveAttribute('href',work.destination);}
  await expect(page.locator('iframe')).toHaveCount(0);await expect(page.locator('[data-work-supporting]')).toHaveCount(0);
  await expect(page.locator('#omni-video-production p')).toHaveCount(1);await expect(page.locator('#omni-video-production')).toContainText('hired and led a three-person team');
  for(const width of [320,390,768,900,1023,1024,1440,1920]){
    await page.setViewportSize({width,height:1000});await page.evaluate(()=>new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    expect(await links.evaluateAll(items=>items.map(item=>(item as HTMLElement).dataset.omniWork))).toEqual(ids);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),`${width}px`).toBe(false);
  }
  const video=page.locator('[data-omni-work="video-1159729840"]');await video.click();await expect(page).toHaveURL(/\/creative\/work\/24-brix$/);await expect(page.locator('.work-video')).toHaveAttribute('src',/1159729840/);
});

test('gallery preserves artwork proportions and accessible headings and links',async({page})=>{
  await page.goto('/creative/projects/the-omni-group');await page.locator('[data-omni-gallery][data-ready="true"]').waitFor();
  const image=page.locator('[data-omni-work="graphic-design-omnigraffle-ad"] img');await image.scrollIntoViewIfNeeded();await image.evaluate((img:HTMLImageElement)=>img.decode());
  for(const image of await page.locator('[data-omni-work] img').all()){
    await image.scrollIntoViewIfNeeded();await expect.poll(()=>image.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
  }
  const ratio=await image.evaluate((img:HTMLImageElement)=>({shown:img.getBoundingClientRect().width/img.getBoundingClientRect().height,native:img.naturalWidth/img.naturalHeight}));expect(ratio.shown).toBeCloseTo(ratio.native,2);
  await page.addScriptTag({path:'node_modules/axe-core/axe.min.js'});const violations=await page.evaluate(async()=> (await (window as unknown as {axe:typeof import('axe-core')}).axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(item=>({id:item.id,targets:item.nodes.map(node=>node.target)})));expect(violations).toEqual([]);
});
