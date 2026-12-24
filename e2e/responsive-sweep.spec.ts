import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync } from 'node:fs';

test('homepage introduction aligns when stacked throughout resizing', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const widths = [...new Set([...Array.from({ length: 41 }, (_, i) => 320 + i * 32), 767, 768, 1023, 1024, 1100, 1101])].sort((a,b)=>a-b);
  for (const width of [...widths, ...widths.toReversed()]) {
    await page.setViewportSize({width,height:1000});
    const positions = await page.evaluate(() => {
      const title=document.querySelector('#home-title')!.getBoundingClientRect();
      const lead=document.querySelector('.home-lead')!.getBoundingClientRect();
      return {titleLeft:title.left,leadLeft:lead.left,titleBottom:title.bottom,leadTop:lead.top,overflow:document.documentElement.scrollWidth>innerWidth+1};
    });
    expect(positions.overflow, `Homepage overflow at ${width}px`).toBe(false);
    if(width<=1100){expect(Math.abs(positions.titleLeft-positions.leadLeft),`Stacked introduction alignment at ${width}px`).toBeLessThan(1);expect(positions.leadTop).toBeGreaterThanOrEqual(positions.titleBottom);}
  }
});

test('public page layouts stay within the viewport across breakpoint boundaries', async ({ page }, testInfo) => {
  test.setTimeout(240000);
  const works=JSON.parse(readFileSync(new URL('../src/data/creative-works.json',import.meta.url),'utf8')) as {destination:string;redirect?:string;groupedInto?:string}[];
  const essays=readdirSync(new URL('../src/content/writing/',import.meta.url)).filter(name=>name.endsWith('.md')&&!name.toLowerCase().startsWith('template')).map(name=>'/how-i-think/'+name.replace(/\.md$/,'').toLowerCase().replace(/ /g,'-'));
  const routes=['/','/about','/creative','/creative?category=graphic-design','/creative?category=photography','/creative?category=motion','/creative?category=sound','/how-i-think',...essays,...['omnifocus-ipad-three-pane','omnigraffle-7','omnifocus-3','indoor-nav','enterprise-systems','mobile-degree'].map(slug=>'/the-work/ux/'+slug),...works.filter(work=>!work.redirect&&!work.groupedInto).map(work=>work.destination)];
  // External players are covered separately; keep this geometry check independent of their availability.
  await page.route(/https:\/\/(player\.vimeo\.com|bandcamp\.com)\//,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Media layout placeholder</title>'}));
  const failures: unknown[]=[];
  const widths=[320,390,767,768,900,1023,1024,1100,1101,1280,1440,1920];
  for(const route of routes){
    const response=await page.goto(route,{waitUntil:'domcontentloaded'});
    if(response?.status()!==200){failures.push({route,status:response?.status()});continue;}
    await page.evaluate(()=>document.fonts.ready);
    if (route.startsWith('/creative')) {
      await page.locator(':is([data-creative-portfolio], [data-creative-work-page])[data-ready="true"]').waitFor();
      if (route === '/creative/projects/the-omni-group') {
        await page.locator('[data-omni-gallery][data-ready="true"]').waitFor();
      }
    }
    for(const width of widths){
      await page.setViewportSize({width,height:1000});
      // Gallery rows are recalculated by ResizeObserver; measure after it has settled.
      await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      const geometry=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth+1,scrollWidth:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('main h1,main h2,main h3,main p,main figure,main img,main iframe')].filter(element=>{const r=element.getBoundingClientRect();return r.width>0&&(r.right>innerWidth+1||r.left< -1)}).slice(0,8).map(element=>({tag:element.tagName,class:element.className,text:element.textContent?.slice(0,70)}))}));
      if(geometry.overflow||geometry.offenders.length)failures.push({route,width,...geometry});
    }
  }
  await testInfo.attach('responsive-sweep.json',{body:JSON.stringify({routes:routes.length,widths,checks:routes.length*widths.length,failures},null,2),contentType:'application/json'});
  expect(failures).toEqual([]);
});

test('case-study dividers, metrics, and metadata share the body-copy right edge',async({page})=>{
  test.setTimeout(90000);
  const slugs=['omnifocus-ipad-three-pane','omnigraffle-7','omnifocus-3','indoor-nav','enterprise-systems','mobile-degree'];
  await page.route(/https:\/\/player\.vimeo\.com\//,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Media layout</title>'}));
  for(const slug of slugs){
    await page.goto('/the-work/ux/'+slug,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);
    let lastTabletLeft: number | undefined;
    for(const width of [320,390,767,768,900,1023,1024,1300,1440,1920]){
      await page.setViewportSize({width,height:1000});
      await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      const geometry=await page.evaluate(()=>{
        const rect=(selector:string)=>document.querySelector(selector)!.getBoundingClientRect().toJSON();
        const article=document.querySelector('.case-editorial')!;
        return {article:article.getBoundingClientRect().toJSON(),copy:rect('#context .editorial-narrative > p'),opening:rect('.opening-outcomes'),metadata:rect('.case-meta-groups'),
          gap:parseFloat(getComputedStyle(article).getPropertyValue('--case-column-gap')),
          sections:[...document.querySelectorAll('.editorial-section')].map(section=>{const r=section.getBoundingClientRect(),s=getComputedStyle(section,'::before'),body=section.querySelector('.editorial-narrative, .results-body')!.getBoundingClientRect();return{id:section.id,ruleRight:r.left+parseFloat(s.width),bodyRight:body.right,lineWeight:s.borderTopWidth,lineColor:s.borderTopColor}}),
          overflow:document.documentElement.scrollWidth>innerWidth+1};
      });
      expect(geometry.overflow,`${slug} ${width}px`).toBe(false);
      for(const box of [geometry.opening,geometry.metadata]){expect(Math.abs(box.left-geometry.copy.left)).toBeLessThan(1);expect(Math.abs(box.right-geometry.copy.right)).toBeLessThan(1);}
      for(const section of geometry.sections){expect(Math.abs(section.ruleRight-geometry.copy.right),`${slug}/${section.id} divider at ${width}px`).toBeLessThan(1);expect(Math.abs(section.bodyRight-geometry.copy.right)).toBeLessThan(1);expect(section.lineWeight).toBe('1px');expect(section.lineColor).toBe('rgb(206, 205, 199)');}
      if(width>=768)expect((geometry.copy.left-geometry.article.left)/(geometry.article.width+geometry.gap),`${slug} gutter at ${width}px`).toBeCloseTo(1/6,3);
      if(width===1023)lastTabletLeft=geometry.copy.left;
      if(width===1024)expect(Math.abs(geometry.copy.left-lastTabletLeft!)).toBeLessThan(3);
    }
  }
});
