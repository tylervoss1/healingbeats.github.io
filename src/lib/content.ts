/**
 * Helpers for reading the editable content in src/content/.
 * The schemas live in src/content.config.ts.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';

type SingleFile = 'site' | 'home' | 'hospitals' | 'volunteer' | 'donate' | 'about';

/** The data of a one-file collection, such as the Home page. */
export async function getSingle<C extends SingleFile>(collection: C): Promise<CollectionEntry<C>['data']> {
  const [entry] = await getCollection(collection);
  if (!entry) throw new Error(`The content file for "${collection}" is missing from src/content/.`);
  return entry.data;
}

/** Photos uploaded through Pages CMS, so Astro can resize and compress them. */
const uploads = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/uploads/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true },
);

/** Turn a path saved by Pages CMS ("/src/assets/uploads/photo.jpg") into an image Astro can optimise. */
export function photo(path: string): ImageMetadata {
  const found = uploads[path];
  if (!found) throw new Error(`Photo not found: "${path}". Upload it to the Photos library or pick another photo.`);
  return found.default;
}

const byOrder = <T extends { data: { order: number }; id: string }>(a: T, b: T) =>
  a.data.order - b.data.order || a.id.localeCompare(b.id);

/** Volunteer stories that are switched on, in their sort order. */
export async function getStories() {
  return (await getCollection('stories', ({ data }) => data.visible)).sort(byOrder).map((entry) => entry.data);
}

/** Questions for the For Hospitals page that are switched on, in their sort order. */
export async function getFaqs() {
  return (await getCollection('faqs', ({ data }) => data.visible)).sort(byOrder).map((entry) => entry.data);
}

/** Partner hospitals that are switched on, in their sort order. */
export async function getPartners() {
  return (await getCollection('partners', ({ data }) => data.visible)).sort(byOrder).map((entry) => entry.data);
}

export type Story = CollectionEntry<'stories'>['data'];

/** "Maya, Undergraduate volunteer, Wisconsin, 2025", or without the name when it's blank. */
export const storyByline = (story: Story) =>
  [story.first_name, story.role, story.place, String(story.year)].filter(Boolean).join(', ');

export type HomeData = CollectionEntry<'home'>['data'];

const isBlank = (value: unknown) =>
  value === undefined ||
  value === null ||
  (typeof value === 'string' && value.trim() === '') ||
  (Array.isArray(value) && value.length === 0);

/**
 * Lay a homepage draft over the live Home page. Blank values in the draft
 * (empty text, empty lists, untouched sections) keep the live value. A list
 * that is filled in replaces the live list as a whole.
 */
export function mergeDraft(base: unknown, draft: unknown): unknown {
  if (isBlank(draft)) return base;
  if (Array.isArray(draft) || typeof draft !== 'object' || draft === null) return draft;
  if (typeof base !== 'object' || base === null || Array.isArray(base)) return draft;
  // A two-colour headline is one unit: a new headline with a blank highlight
  // means "no highlight", not "keep the old highlighted words".
  const d = draft as Record<string, unknown>;
  if ('text' in d && Object.keys(d).every((key) => key === 'text' || key === 'highlight')) {
    return isBlank(d.text) ? base : { text: d.text, ...(isBlank(d.highlight) ? {} : { highlight: d.highlight }) };
  }
  const merged: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(draft as Record<string, unknown>)) {
    merged[key] = mergeDraft((base as Record<string, unknown>)[key], value);
  }
  return merged;
}
