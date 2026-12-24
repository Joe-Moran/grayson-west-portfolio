export interface GallerySize { id: string; aspect: number; }
export interface GalleryRow { items: GallerySize[]; height: number; complete: boolean; }
/** Greedy rows use native ratios, with a left-aligned final row and bounded heights. */
export function justifiedRows(items: GallerySize[], width: number, target: number, gap: number): GalleryRow[] {
  if (width <= 0) return [];
  const rows: GalleryRow[] = [];
  let pending: GallerySize[] = [];
  let sum = 0;
  const emit = (complete: boolean) => {
    if (!pending.length) return;
    const fit = (width - gap * (pending.length - 1)) / sum;
    const height = Math.min(fit, complete ? target * 1.45 : target);
    rows.push({ items: pending, height, complete: complete && height === fit });
    pending = []; sum = 0;
  };
  for (const item of items) {
    const aspect = Math.max(0.1, item.aspect);
    if (pending.length) {
      const current = (width - gap * (pending.length - 1)) / sum;
      const next = (width - gap * pending.length) / (sum + aspect);
      if (current <= target * 1.45 && Math.abs(current - target) < Math.abs(next - target)) emit(true);
    }
    pending.push({ ...item, aspect }); sum += aspect;
    if ((width - gap * (pending.length - 1)) / sum <= target) emit(true);
  }
  emit(false);
  return rows;
}
