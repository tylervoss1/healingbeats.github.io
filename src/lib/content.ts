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
