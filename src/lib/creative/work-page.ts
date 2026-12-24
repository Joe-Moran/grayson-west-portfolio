import type { CreativeAsset, CreativeWork } from './catalogue';
import { getCreativeSession, recommendationIds, saveCreativeSession } from './session';
import { justifiedRows } from './justified';
interface Payload { work: CreativeWork; works: CreativeWork[]; images: CreativeAsset[]; }
export function mountCreativeWorkPage(root: HTMLElement) {
  const { work, works, images }: Payload = JSON.parse(root.querySelector('[data-work-data]')!.textContent!);
  const fragment = decodeURIComponent(location.hash.slice(1));
  const legacyWork = fragment && works.find(item => item.legacyAnchors?.includes(fragment));
  if (legacyWork && legacyWork.id !== work.id) { const destination = legacyWork.groupedInto ? `${legacyWork.redirect}#${legacyWork.id}-support` : legacyWork.destination; if (destination !== location.pathname + location.hash) { location.replace(destination); return; } }
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const state = getCreativeSession(works);
  const byId = new Map(works.map(item => [item.id, item]));
  const save = () => saveCreativeSession(state);
  const returnURL = state.galleryContext?.url || '/creative';
  root.querySelectorAll<HTMLAnchorElement>('[data-work-return], [data-discovery-return]').forEach(link => { link.href = returnURL; });
  const from = document.referrer ? new URL(document.referrer) : null;
  const reload = performance.getEntriesByType('navigation').some(entry => (entry as PerformanceNavigationTiming).type === 'reload');
  const internalArrival = from?.origin === location.origin && (from.pathname === '/creative' || works.some(item => item.destination === from.pathname));
  if (!state.navigation || !state.navigation.ids.includes(work.id) || (!internalArrival && !reload)) state.navigation = { ids: state.order, source: 'complete' };
  const navigation = state.navigation;
  const sequence = navigation.ids.map(id => byId.get(id)).filter((item): item is CreativeWork => Boolean(item));
  const index = sequence.findIndex(item => item.id === work.id);
  for (const [selector, item] of [['[data-work-prev]', sequence[index - 1]], ['[data-work-next]', sequence[index + 1]]] as const) {
    const link = find<HTMLAnchorElement>(selector);
    if (item) { link.href = item.destination; link.addEventListener('click', () => { state.navigation = navigation; save(); }); }
    else { link.removeAttribute('href'); link.setAttribute('aria-disabled', 'true'); link.tabIndex = -1; }
  }
  const recommendations = recommendationIds(state, work.id, works).map(id => byId.get(id)!);
  const discovery = find('[data-work-discovery]');
  const recommendationLinks = recommendations.map(item => {
    const link = document.createElement('a'); link.className = 'work-recommendation'; link.href = item.destination; link.dataset.recommendationId = item.id; link.setAttribute('aria-label', item.title);
    const image = document.createElement('img'); image.src = item.thumbnail; image.width = item.width; image.height = item.height; image.alt = item.alt; image.loading = 'lazy'; image.decoding = 'async';
    const label = document.createElement('span'); label.textContent = {'graphic-design':'Graphic Design',photography:'Photography',motion:'Motion & Video',sound:'Sound & Music'}[item.category];
    link.append(image,label); link.addEventListener('click', () => { state.navigation = {ids:state.order,source:'complete'}; save(); }); return link;
  });
  function layoutRecommendations() {
    const width = discovery.clientWidth, gap = 16;
    const target = innerWidth >= 1024 ? Math.min(210, (width - gap * (recommendations.length - 1)) / recommendations.reduce((sum,item) => sum + item.aspect, 0)) : innerWidth < 768 ? width / 2.7 : 180;
    const fragment = document.createDocumentFragment();
    for (const row of justifiedRows(recommendations,width,target,gap)) {
      const rowElement = document.createElement('div'); rowElement.className='work-discover-row';
      for (const item of row.items) { const link = recommendationLinks[recommendations.findIndex(work=>work.id===item.id)]; link.style.width=`${item.aspect*row.height}px`; rowElement.append(link); }
      fragment.append(rowElement);
    }
    discovery.replaceChildren(fragment);
  }
  const supporting = root.querySelector<HTMLElement>('[data-work-supporting]');
  const supportingFigures = supporting ? [...supporting.querySelectorAll<HTMLElement>('[data-support-id]')] : [];
  function layoutSupporting() {
    if (!supporting) return;
    const width = supporting.clientWidth, gap=16, target=innerWidth<768 ? Math.max(130,width/2.2) : 320;
    const fragment=document.createDocumentFragment(); let pending: HTMLElement[]=[];
    const flush=()=>{
      for(const row of justifiedRows(pending.map(figure=>({id:figure.dataset.supportId!,aspect:Number(figure.dataset.aspect)})),width,target,gap)){
        const rowElement=document.createElement('div');rowElement.className='work-support-row';
        for(const item of row.items){const figure=pending.find(figure=>figure.dataset.supportId===item.id)!;figure.style.width=`${item.aspect*row.height}px`;rowElement.append(figure)}
        fragment.append(rowElement);
      }
      pending=[];
    };
    for(const figure of supportingFigures){
      if(figure.dataset.presentation==='full'){flush();const row=document.createElement('div');row.className='work-support-row';figure.style.width='100%';row.append(figure);fragment.append(row)}
      else if(figure.querySelector('figcaption') && Number(figure.dataset.aspect)*target<Math.min(160,width)){
        // A tall, narrow asset needs enough width for its caption to remain readable.
        flush();const row=document.createElement('div');row.className='work-support-row';figure.style.width=`${Math.min(160,width)}px`;row.append(figure);fragment.append(row);
      }
      else pending.push(figure);
    }
    flush();supporting.replaceChildren(fragment);
  }
  let lastWidth=0;
  let resizeFrame = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      const width = discovery.clientWidth;
      if (Math.abs(width - lastWidth) <= 1) return;
      lastWidth = width;
      layoutSupporting();
      layoutRecommendations();
    });
  }).observe(discovery);
  layoutSupporting();layoutRecommendations();save();root.dataset.ready='true';

  const dialog=find<HTMLDialogElement>('[data-work-enlargement]'),stage=find('[data-image-stage]');
  let imageIndex=0,origin:HTMLElement|null=null,scroll=0,overflow='';
  const zoomButton=find<HTMLButtonElement>('[data-image-zoom]');
  function showImage(index:number){
    imageIndex=index;const image=images[index];stage.replaceChildren();delete stage.dataset.zoomed;zoomButton.textContent='Zoom in';zoomButton.setAttribute('aria-pressed','false');
    const img=document.createElement('img');img.src=image.full;img.alt=image.alt;img.decoding='async';stage.append(img);
    find('[data-image-position]').textContent=`${index+1} / ${images.length}`;
    find<HTMLButtonElement>('[data-image-prev]').disabled=index===0;find<HTMLButtonElement>('[data-image-next]').disabled=index===images.length-1;
  }
  root.querySelectorAll<HTMLElement>('[data-image-id]').forEach(button=>button.addEventListener('click',()=>{
    const index=images.findIndex(image=>image.id===button.dataset.imageId);if(index<0)return;
    origin=button;scroll=scrollY;overflow=document.body.style.overflow;showImage(index);document.body.style.overflow='hidden';dialog.showModal();find('[data-image-close]').focus();
  }));
  const close=()=>{if(!dialog.open)return;stage.replaceChildren();dialog.close();document.body.style.overflow=overflow;window.scrollTo(0,scroll);origin?.focus({preventScroll:true})};
  find('[data-image-close]').addEventListener('click',close);
  dialog.addEventListener('cancel',event=>{event.preventDefault();close()});
  const step=(direction:number)=>{const next=imageIndex+direction;if(next>=0&&next<images.length)showImage(next)};
  for(const [selector,direction] of [['[data-image-prev]',-1],['[data-image-next]',1]] as const){
    const button=find<HTMLButtonElement>(selector);button.addEventListener('click',()=>{step(direction);(button.disabled?find('[data-image-close]'):button).focus({preventScroll:true})});
  }
  zoomButton.addEventListener('click',()=>{zoomButton.focus({preventScroll:true});const zoomed=stage.hasAttribute('data-zoomed');stage.toggleAttribute('data-zoomed',!zoomed);zoomButton.setAttribute('aria-pressed',String(!zoomed));zoomButton.textContent=zoomed?'Zoom in':'Fit artwork'});
  // Safari does not focus buttons/images on every pointer click. Keep arrows
  // available whenever this modal is open, even if that click clears focus.
  document.addEventListener('keydown',event=>{if(!dialog.open||stage.hasAttribute('data-zoomed')||event.ctrlKey||event.metaKey||event.altKey)return;if(event.key==='ArrowLeft'){event.preventDefault();step(-1)}if(event.key==='ArrowRight'){event.preventDefault();step(1)}});
  let x=0,y=0;stage.addEventListener('touchstart',event=>{x=event.changedTouches[0].clientX;y=event.changedTouches[0].clientY},{passive:true});stage.addEventListener('touchend',event=>{if(stage.hasAttribute('data-zoomed'))return;const dx=event.changedTouches[0].clientX-x,dy=event.changedTouches[0].clientY-y;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)step(dx<0?1:-1)},{passive:true});
  const frames=[...root.querySelectorAll<HTMLIFrameElement>('.work-video, .work-music')];
  window.addEventListener('pagehide',()=>{close();for(const frame of frames){frame.dataset.mediaSource=frame.src;frame.src='about:blank'}save()});
  window.addEventListener('pageshow',event=>{if(event.persisted){Object.assign(state,getCreativeSession(works));state.navigation=navigation;for(const frame of frames)if(frame.dataset.mediaSource)frame.src=frame.dataset.mediaSource}});
}
