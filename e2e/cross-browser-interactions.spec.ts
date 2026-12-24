import { test, expect } from '@playwright/test';

test('mobile navigation closes with Escape and remains usable after resizing', async ({page})=>{
  for(const route of ['/','/creative','/about','/how-i-think','/the-work/ux/mobile-degree']){
    await page.setViewportSize({width:390,height:844});await page.goto(route);
    const main = page.locator('#main-content');
    const closedTop = (await main.boundingBox())!.y;
    const menu=page.locator('.portfolio-menu');await menu.locator('summary').click();await expect(menu.locator('nav')).toBeVisible();
    expect((await main.boundingBox())!.y).toBeGreaterThan(closedTop + 100);
    const bounds=await menu.locator('nav').boundingBox();expect(bounds!.x).toBeGreaterThanOrEqual(0);expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(391);
    await page.keyboard.press('Escape');await expect(menu.locator('nav')).toBeHidden();await expect(menu.locator('summary')).toBeFocused();
    expect((await main.boundingBox())!.y).toBeCloseTo(closedTop, 0);
    await page.setViewportSize({width:1280,height:900});await expect(page.locator('.portfolio-desktop-nav')).toBeVisible();
    await page.setViewportSize({width:390,height:844});await expect(menu.locator('summary')).toBeVisible();
  }
});

test('long mobile metrics wrap at word boundaries and narrow supporting captions remain readable',async({page})=>{
  await page.goto('/the-work/ux/enterprise-systems');
  for(const width of [320,390,480,481,600,767,768]){
    await page.setViewportSize({width,height:900});
    const lines=await page.locator('.opening-outcomes dt').filter({hasText:'applications'}).evaluate(element=>{
      const node=element.firstChild!,text=node.textContent!,start=text.indexOf('applications');const range=document.createRange();range.setStart(node,start);range.setEnd(node,start+12);return [...range.getClientRects()].filter(r=>r.width>0).length;
    });expect(lines,`applications split at ${width}px`).toBe(1);
  }
  await page.goto('/creative/work/callings-booth-1');await page.locator('[data-ready="true"]').waitFor();
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:900});await page.evaluate(()=>new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    const caption=await page.locator('[data-support-id="graphic-design-callings-booth-3-support"] figcaption').boundingBox();expect(caption!.width).toBeGreaterThanOrEqual(159);
  }
});

test('image enlargement fits narrow viewports and restores focus and scroll',async({page})=>{
  await page.goto('/creative/work/callings-booth-1');await page.locator('[data-ready="true"]').waitFor();
  for(const width of [320,390,768,1280]){
    await page.setViewportSize({width,height:844});const origin=page.locator('[data-image-id="graphic-design-callings-booth-3-support"]');await origin.scrollIntoViewIfNeeded();const scroll=await page.evaluate(()=>scrollY);await origin.click();
    const dialog=page.getByRole('dialog',{name:'Artwork enlargement'});await expect(dialog).toBeVisible();
    for(const control of ['[data-image-close]','[data-image-zoom]','[data-image-prev]','[data-image-next]']){const r=await page.locator(control).boundingBox();expect(r!.x).toBeGreaterThanOrEqual(0);expect(r!.x+r!.width).toBeLessThanOrEqual(width+1);}
    await page.locator('[data-image-zoom]').click();await expect(page.locator('[data-image-zoom]')).toHaveAttribute('aria-pressed','true');await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(origin).toBeFocused();expect(Math.abs(await page.evaluate(()=>scrollY)-scroll)).toBeLessThan(2);
  }
});
