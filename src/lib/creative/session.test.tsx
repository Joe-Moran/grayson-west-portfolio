import { beforeEach, describe, expect, it } from 'vitest';
import { getCreativeSession, recommendationIds, saveCreativeSession, sessionKey } from './session';
import type { CreativeWork } from './catalogue';
const works = [
  {id:'a',category:'graphic-design',featured:true},
  {id:'b',category:'photography',featured:false},
  {id:'c',category:'motion',featured:true},
  {id:'d',category:'sound',featured:true},
  {id:'e',category:'graphic-design',featured:false},
  {id:'f',category:'photography',featured:false},
].map(work=>({...work,description:['Existing description'],thumbnail:'/art.webp',destination:'/creative/work/'+work.id})) as CreativeWork[];
beforeEach(()=>sessionStorage.clear());
describe('creative session',()=>{
  it('removes narrative-only entries from cached discovery without removing their page data',()=>{
    const all=[...works,{...works[0],id:'brand',gallery:false,featured:true}];
    sessionStorage.setItem(sessionKey,JSON.stringify({order:['brand','b','a'],feature:'brand',navigation:{ids:['b','brand','a'],source:'complete'},recommendations:{a:['brand','b','c','d']}}));
    const state=getCreativeSession(all);
    expect(state.order).not.toContain('brand');expect(state.feature).not.toBe('brand');expect(state.navigation?.ids).toEqual(['b','a']);
    expect(recommendationIds(state,'a',all)).not.toContain('brand');expect(all.find(work=>work.id==='brand')).toBeDefined();
  });
  it('preserves complete ordering, feature, gallery context, and independent work context',()=>{
    const first=getCreativeSession(works);first.galleryContext={url:'/creative?category=photography',category:'photography',scroll:870,focus:'b'};first.navigation={ids:['b','f'],source:'gallery'};saveCreativeSession(first);
    const next=getCreativeSession(works);expect(next.order).toEqual(first.order);expect(next.feature).toBe(first.feature);expect(next.galleryContext).toEqual(first.galleryContext);
    next.navigation={ids:next.order,source:'complete'};saveCreativeSession(next);expect(getCreativeSession(works).galleryContext).toEqual(first.galleryContext);
  });
  it('maintains four distinct, mixed recommendations per work without recommending itself',()=>{
    const state=getCreativeSession(works);const ids=recommendationIds(state,'a',works);expect(ids).toHaveLength(4);expect(new Set(ids).size).toBe(4);expect(ids).not.toContain('a');expect(new Set(ids.map(id=>works.find(work=>work.id===id)!.category)).size).toBeGreaterThan(1);saveCreativeSession(state);
    const restored=getCreativeSession(works);expect(recommendationIds(restored,'a',works)).toEqual(ids);recommendationIds(restored,'b',works);expect(recommendationIds(restored,'a',works)).toEqual(ids);
  });
  it('migrates grouped aliases without duplicating the surviving work',()=>{
    sessionStorage.setItem(sessionKey,JSON.stringify({order:['old-a','a','b'],feature:'old-a',limits:{}}));
    const all=[...works,{id:'old-a',groupedInto:'a',redirect:'/creative/work/a'} as CreativeWork];const state=getCreativeSession(all);expect(state.order.slice(0,2)).toEqual(['a','b']);expect(state.order.filter(id=>id==='a')).toHaveLength(1);expect(state.order).not.toContain('old-a');expect(works.some(work=>work.id===state.feature&&work.featured)).toBe(true);
  });
});
