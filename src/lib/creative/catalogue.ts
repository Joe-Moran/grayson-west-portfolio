import type { ImageMetadata } from 'astro';
import raw from '../../data/creative-works.json';
import { creativeAssets } from '../creative-assets';
export type Category = 'graphic-design' | 'photography' | 'motion' | 'sound';
export interface SupportingAssetRecord {
  id: string; thumbnail: string; full?: string; alt: string; caption?: string;
  presentation?: 'full' | 'row'; kind?: 'image' | 'video'; embed?: string; aspect?: number;
}
export interface CreativeRecord {
  id: string; slug: string; destination: string; title: string; subtitle?: string; category: Category; secondary: Category[];
  kind: 'image' | 'video' | 'music' | 'project'; thumbnail?: string | null; full?: string;
  alt: string; caption?: string; description: string[]; collection: string; collectionId?: string | null;
  embed?: string; mediaLink?: string; aspect?: number; featured?: boolean; gallery?: boolean; source?: string;
  remoteThumbnail?: string; thumbnailWidth?: number; thumbnailHeight?: number;
  supporting?: SupportingAssetRecord[]; composition?: 'split' | 'artwork-first';
  metadata?: {label: string; value: string}[]; subcategory?: string;
  legacyAnchors?: string[]; groupedInto?: string; redirect?: string; narrative?: 'omni-brand' | 'omni-show'; legacyProject?: string;
}
export interface CreativeAsset extends Omit<SupportingAssetRecord, 'thumbnail' | 'full'> {
  thumbnail: string; full: string; width: number; height: number; aspect: number;
}
export interface CreativeWork extends Omit<CreativeRecord, 'thumbnail' | 'full' | 'supporting' | 'composition'> {
  thumbnail: string; full: string; width: number; height: number; aspect: number; mediaAspect?: number;
  supporting: CreativeAsset[]; composition: 'split' | 'artwork-first';
}
const assets: Record<string, ImageMetadata> = creativeAssets;
const resolveAsset = (item: SupportingAssetRecord): CreativeAsset => {
  const thumbnail = assets[item.thumbnail];
  const full = item.full ? assets[item.full] : thumbnail;
  return { ...item, thumbnail: thumbnail.src, full: full.src, width: thumbnail.width, height: thumbnail.height, aspect: item.aspect || thumbnail.width / thumbnail.height };
};
export const creativeWorks: CreativeWork[] = (raw as CreativeRecord[]).map(work => {
  const thumbnail = work.thumbnail ? assets[work.thumbnail] : undefined;
  const full = work.full ? assets[work.full] : thumbnail;
  const width = thumbnail?.width || work.thumbnailWidth || 1600;
  const height = thumbnail?.height || work.thumbnailHeight || Math.round(width / (work.aspect || 16 / 9));
  const aspect = width / height;
  return { ...work, thumbnail: thumbnail?.src || work.remoteThumbnail || '', full: full?.src || '', width, height, aspect, mediaAspect: work.aspect,
    supporting: (work.supporting || []).map(resolveAsset),
    composition: work.composition || (work.kind === 'video' || aspect > 1.2 ? 'artwork-first' : 'split'),
  };
});
export const individualWorks = creativeWorks.filter(work => !work.redirect && !work.groupedInto);
export const workById = (id: string) => creativeWorks.find(work => work.id === id);
export const categories = [
  { id: 'all', label: 'All work' },
  { id: 'graphic-design', label: 'Graphic Design' },
  { id: 'photography', label: 'Photography' },
  { id: 'motion', label: 'Motion & Video' },
  { id: 'sound', label: 'Sound & Music' },
];
export const introductions: Record<string, string> = {
  'graphic-design': 'A selection of my graphic design work across advertising, brand identity, illustration, packaging, print, and music. Much of this work reflects my love of typography, illustration, and bold graphic composition.',
  photography: "Photography is my first love artistically. I love to tell stories, to make photographs that urge the viewer to consider what they're seeing, and to see the abstract in the ordinary.",
  motion: "The first time I edited a video, it felt natural to me. I love taking seemingly unrelated, abstract footage and combining it with found footage to tell a story. I'm especially intrigued by the relationship between moving images and music, and the abstract stories you can tell by bringing them together.",
  sound: "For me, making music is a more emotive form of expression. The stories I'm trying to tell through music and sound are ones I hope people connect with instinctively.",
};
