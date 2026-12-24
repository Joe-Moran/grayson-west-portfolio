/* global HTMLElementTagNameMap */
import { justifiedRows } from './justified';
import { getCreativeSession, saveCreativeSession } from './session';
import type { CreativeWork } from './catalogue';
interface Payload { works: CreativeWork[]; categories: {id: string; label: string}[]; introductions: Record<string, string>; }
export function mountCreativePortfolio(root: HTMLElement) {
  const data: Payload = JSON.parse(root.querySelector('[data-creative-data]')!.textContent!);
  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const legacy = new URL(location.href).searchParams.get('work');
  const oldWork = data.works.find(work => work.id === legacy);
  if (oldWork) { location.replace(oldWork.redirect || oldWork.destination); return; }
  const legacyDestinations: Record<string, string> = {
    '#omni-video-production': '/creative/projects/the-omni-group#omni-video-production',
    '#omni-title': '/creative/projects/the-omni-group',
    '#brand-identities': '/creative?category=graphic-design',
    '#posters': '/creative?category=graphic-design',
    '#album-artwork': '/creative?category=graphic-design',
  };
  if (legacyDestinations[location.hash]) { location.replace(legacyDestinations[location.hash]); return; }
  let fragment = location.hash.slice(1);
  try {
    fragment = decodeURIComponent(fragment);
  } catch {
    // Malformed fragments should not prevent the gallery from starting.
  }
  const legacyWork = fragment && data.works.find(work => work.legacyAnchors?.includes(fragment));
  if (legacyWork) { location.replace(legacyWork.groupedInto ? `${legacyWork.redirect}#${legacyWork.id}-support` : legacyWork.destination); return; }
  const gallery = find('[data-gallery]');
  const byId = new Map(data.works.map(work => [work.id, work]));
  const state = getCreativeSession(data.works);
  const save = () => saveCreativeSession(state);
  const initialLimit = () => innerWidth < 768 ? 12 : innerWidth < 1024 ? 18 : 24;
  const categoryFromURL = () => { const value = new URL(location.href).searchParams.get('category'); return data.categories.some(category => category.id === value) ? value! : 'all'; };
  let category = categoryFromURL();
  let sequence: CreativeWork[] = [];
  let visible: CreativeWork[] = [];
  const label = (work: CreativeWork) => data.categories.find(category => category.id === work.category)?.label || work.category;
  const element = <K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string): HTMLElementTagNameMap[K] => {
    const el = document.createElement(tag); if (text) el.textContent = text; if (className) el.className = className; return el;
  };
  const image = (work: CreativeWork) => {
    const img = element('img'); img.src = work.thumbnail; img.alt = work.alt; img.width = work.width; img.height = work.height; img.decoding = 'async'; return img;
  };
  const remember = (id: string, source: 'gallery' | 'complete') => {
    state.scroll = scrollY; state.focus = id;
    state.galleryContext = { url: location.pathname + location.search, category, scroll: scrollY, focus: id };
    state.navigation = { ids: source === 'gallery' ? sequence.map(work => work.id) : state.order, source };
    save();
  };
  function interactive(work: CreativeWork, className: string, source: 'gallery' | 'complete') {
    const anchor = element('a', undefined, className);
    anchor.href = work.destination; anchor.dataset.workId = work.id; anchor.setAttribute('aria-label', work.title);
    anchor.addEventListener('click', () => remember(work.id, source));
    return anchor;
  }
  function renderFeature() {
    const work = byId.get(state.feature)!;
    const anchor = interactive(work, 'creative-feature-link', 'complete');
    const art = element('span', undefined, 'creative-feature-art'); art.append(image(work));
    const copy = element('div'); copy.append(element('p', [label(work), work.subcategory].filter(Boolean).join(' / '), 'creative-label'));
    const title = element('h3', work.title); title.id = 'creative-feature-title'; copy.append(title);
    for (const paragraph of work.description) copy.append(element('p', paragraph, 'creative-feature-description'));
    copy.append(element('span', work.kind === 'video' ? 'Watch the film →' : work.kind === 'music' ? 'Listen to the album →' : 'View the work →', 'creative-feature-navigation'));
    anchor.append(art, copy); find('[data-feature-slot]').replaceChildren(anchor);
  }
  function renderGallery() {
    const active = document.activeElement instanceof HTMLElement ? document.activeElement.closest<HTMLElement>('[data-work-id]')?.dataset.workId : null;
    sequence = state.order.map(id => byId.get(id)!).filter(work => category === 'all' ? work.id !== state.feature : work.category === category || work.secondary.includes(category as CreativeWork['category']));
    state.limits[category] ??= initialLimit(); visible = sequence.slice(0, state.limits[category]);
    const width = gallery.clientWidth, gap = innerWidth < 768 ? 12 : 16;
    const target = innerWidth < 768 ? Math.max(90, width / 2.3) : innerWidth < 1024 ? 170 : 205;
    const fragment = document.createDocumentFragment();
    for (const row of justifiedRows(visible, width, target, gap)) {
      const rowEl = element('div', undefined, 'creative-gallery-row'); rowEl.style.height = `${row.height}px`;
      for (const item of row.items) {
        const work = byId.get(item.id)!;
        const anchor = interactive(work, 'creative-gallery-item', 'gallery');
        anchor.style.width = `${item.aspect * row.height}px`; anchor.style.height = `${row.height}px`;
        const img = image(work); img.loading = 'lazy'; anchor.append(img);
        if (work.kind === 'video' || work.kind === 'music') anchor.append(element('span', work.kind === 'video' ? 'Play video' : 'Listen', 'creative-media-indicator'));
        rowEl.append(anchor);
      }
      fragment.append(rowEl);
    }
    gallery.replaceChildren(fragment);
    find<HTMLButtonElement>('[data-show-more]').hidden = visible.length >= sequence.length;
    find('[data-gallery-status]').textContent = `${visible.length} of ${sequence.length} works`;
    const intro = find('[data-category-intro]'); intro.textContent = data.introductions[category] || ''; intro.hidden = category === 'all';
    root.querySelectorAll<HTMLElement>('[data-category]').forEach(link => { if (link.dataset.category === category) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current'); });
    if (active) gallery.querySelector<HTMLElement>(`[data-work-id="${active}"]`)?.focus({ preventScroll: true });
    save();
  }
  function setCategory(next: string, push = true) {
    category = next;
    if (push) {
      state.limits[category] = initialLimit(); const url = new URL(location.href);
      if (next === 'all') url.searchParams.delete('category'); else url.searchParams.set('category', next);
      history.pushState({}, '', url);
    }
    renderGallery();
  }
  root.querySelectorAll<HTMLAnchorElement>('[data-category]').forEach(link => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); setCategory(link.dataset.category!);
  }));
  find('[data-show-more]').addEventListener('click', () => {
    const previous = visible.length; state.limits[category] += initialLimit(); renderGallery();
    gallery.querySelector<HTMLElement>(`[data-work-id="${sequence[previous]?.id}"]`)?.focus({ preventScroll: true });
  });
  window.addEventListener('popstate', () => setCategory(categoryFromURL(), false));
  let lastWidth = 0;
  let resizeFrame = 0;
  new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      const width = gallery.clientWidth;
      if (Math.abs(width - lastWidth) <= 1) return;
      lastWidth = width;
      renderGallery();
    });
  }).observe(gallery);
  renderFeature(); renderGallery(); save(); root.dataset.ready = 'true';
  const returning = document.referrer && new URL(document.referrer).origin === location.origin && new URL(document.referrer).pathname !== '/creative';
  const restore = () => {
    const context = state.galleryContext;
    if (context && context.url === location.pathname + location.search) requestAnimationFrame(() => requestAnimationFrame(() => {
      window.scrollTo(0, context.scroll); root.querySelector<HTMLElement>(`[data-work-id="${context.focus}"]`)?.focus({ preventScroll: true });
    }));
  };
  if (returning) restore();
  window.addEventListener('pageshow', event => { if (event.persisted) { Object.assign(state, getCreativeSession(data.works)); renderGallery(); restore(); } });
  window.addEventListener('pagehide', () => { state.scroll = scrollY; if (state.galleryContext?.url === location.pathname + location.search) state.galleryContext.scroll = scrollY; save(); });
}
