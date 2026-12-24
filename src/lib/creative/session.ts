import type { CreativeWork } from './catalogue';
export const sessionKey = 'creative-portfolio-session-v1';
export interface GalleryContext { url: string; category: string; scroll: number; focus: string; }
export interface WorkNavigation { ids: string[]; source: 'gallery' | 'complete'; }
export interface CreativeSession {
  order: string[]; feature: string; limits: Record<string, number>; scroll: number; focus: string;
  galleryContext?: GalleryContext; navigation?: WorkNavigation; recommendations: Record<string, string[]>;
}
export const shuffled = <T>(items: T[]): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [result[i], result[j]] = [result[j], result[i]]; }
  return result;
};
export function saveCreativeSession(state: CreativeSession) {
  try { sessionStorage.setItem(sessionKey, JSON.stringify(state)); } catch { /* This visit works without persistent storage. */ }
}
export function getCreativeSession(works: CreativeWork[]): CreativeSession {
  let cached: Partial<CreativeSession> = {};
  try { cached = JSON.parse(sessionStorage.getItem(sessionKey) || '{}'); } catch { /* Private contexts may disable storage. */ }
  const entries = works.filter(work => work.gallery !== false && !work.redirect && !work.groupedInto);
  const ids = new Set(entries.map(work => work.id));
  const eligible = entries.filter(work => work.featured && work.description.length && work.thumbnail && work.destination);
  const prior = Array.isArray(cached.order) ? cached.order.map(id => works.find(work => work.id === id)?.groupedInto || id).filter(id => ids.has(id)) : shuffled([...ids]);
  const order = [...new Set(prior)];
  for (const id of ids) if (!order.includes(id)) order.push(id);
  const feature = eligible.some(work => work.id === cached.feature) ? cached.feature! : eligible[Math.floor(Math.random() * eligible.length)]?.id || entries[0].id;
  return { order, feature, limits: cached.limits || {}, scroll: cached.scroll || 0, focus: cached.focus || '', galleryContext: cached.galleryContext,
    navigation: cached.navigation ? { ...cached.navigation, ids: cached.navigation.ids.filter(id => ids.has(id)) } : undefined, recommendations: cached.recommendations || {} };
}
export function recommendationIds(state: CreativeSession, currentId: string, works: CreativeWork[]) {
  const choices = works.filter(work => work.id !== currentId && work.gallery !== false && !work.redirect && !work.groupedInto);
  const valid = new Set(choices.map(work => work.id));
  const stored = state.recommendations[currentId];
  if (stored?.length && stored.every(id => valid.has(id))) return stored;
  const mixed: string[] = [];
  const categories = shuffled([...new Set(choices.map(work => work.category))]);
  for (const category of categories.slice(0, 3)) {
    const categoryWorks = choices.filter(work => work.category === category);
    mixed.push(shuffled(categoryWorks)[0].id);
  }
  for (const work of shuffled(choices)) if (mixed.length < 4 && !mixed.includes(work.id)) mixed.push(work.id);
  state.recommendations[currentId] = mixed;
  return mixed;
}
