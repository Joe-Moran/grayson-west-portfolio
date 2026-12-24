import { justifiedRows } from './justified';

export function mountOmniGallery() {
  document.querySelectorAll<HTMLElement>('[data-omni-gallery]').forEach(gallery => {
    const groups = [...gallery.querySelectorAll<HTMLElement>('[data-omni-group]')].map(group => ({group, links: [...group.querySelectorAll<HTMLAnchorElement>('[data-omni-work]')]}));
    const layout = () => {
      const focused = document.activeElement instanceof HTMLElement && gallery.contains(document.activeElement) ? document.activeElement : null;
      for (const {group, links} of groups) {
        const width = group.clientWidth, gap = 16;
        const target = width < 600 ? 170 : width < 1000 ? 220 : 280;
        const items = links.map(link => ({id: link.dataset.omniWork!, aspect: Number(link.dataset.aspect)}));
        const fragment = document.createDocumentFragment();
        const batches = width < 600 ? Array.from({length: Math.ceil(items.length / 2)}, (_, index) => items.slice(index * 2, index * 2 + 2)) : [items];
        for (const batch of batches) {
          let rowTarget = target;
          if (width < 600) {
            rowTarget = batch.length === 2
              ? Math.min(320, (width - gap) / batch.reduce((sum, item) => sum + item.aspect, 0))
              : Math.max(target, Math.min(120, width) / batch[0].aspect);
          }
          for (const row of justifiedRows(batch, width, rowTarget, gap)) {
            const element = document.createElement('div');
            element.className = 'omni-gallery-row';
            for (const item of row.items) {
              const link = links.find(link => link.dataset.omniWork === item.id)!;
              link.style.width = `${item.aspect * row.height}px`;
              element.append(link);
            }
            fragment.append(element);
          }
        }
        group.replaceChildren(fragment);
      }
      gallery.dataset.ready = 'true';
      focused?.focus({preventScroll: true});
    };
    let previousWidth = 0;
    let resizeFrame = 0;
    new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        const width = gallery.clientWidth;
        if (Math.abs(width - previousWidth) <= 1) return;
        previousWidth = width;
        layout();
      });
    }).observe(gallery);
    layout();
  });
}
