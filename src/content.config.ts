/**
 * Content schema. Every editable word and photo on the site lives in a YAML
 * file under src/content/, and Pages CMS (see .pages.yml and EDITING.md) is
 * how editors change them. These schemas check every file at build time, so
 * a missing or broken value stops the build with a message that names the
 * file and field instead of publishing a broken page.
 *
 * Keep the length limits here in step with `maxlength` in .pages.yml.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Where editable photos live, and the prefix Pages CMS writes into content. */
export const UPLOADS = '/src/assets/uploads/';

/** Blank text in a YAML file (empty string or null) counts as "not filled in". */
const blankToUndefined = (value: unknown) =>
  value === null || (typeof value === 'string' && value.trim() === '') ? undefined : value;

/** Required text. */
const req = (max?: number) => {
  const base = z.string({ error: 'This field is required.' }).trim().min(1, 'This field is required.');
  return max ? base.max(max, `Keep this under ${max} characters.`) : base;
};

/** Optional text: blank means "leave it out". */
const opt = (max?: number) =>
  z.preprocess(
    blankToUndefined,
    (max ? z.string().trim().max(max, `Keep this under ${max} characters.`) : z.string().trim()).optional(),
  );

/** A photo picked from the Photos library. The file must exist. */
const photoPath = z
  .string()
  .trim()
  .superRefine((path, ctx) => {
    if (!path.startsWith(UPLOADS)) {
      ctx.addIssue({ code: 'custom', message: `Photos must come from the Photos library (${UPLOADS}). Got "${path}".` });
    } else if (!existsSync(join(process.cwd(), path))) {
      ctx.addIssue({ code: 'custom', message: `Photo not found: "${path}". Upload it to the Photos library or pick another photo.` });
    } else if (!/\.(jpe?g|png|webp)$/i.test(path)) {
      ctx.addIssue({ code: 'custom', message: `Use a JPG, PNG or WebP photo. Got "${path}".` });
    }
  });
const optPhoto = z.preprocess(blankToUndefined, photoPath.optional());

/** A two-colour headline: plain words, then the highlighted words. */
const headline = (max = 40) => z.object({ text: req(max), highlight: opt(max) });

const seo = z.object({ title: req(80), description: req(200) });
const titled = z.object({ title: req(50), body: req(260) });
const problem = z.object({ who: req(20), problem: req(200), answer: req(160) });
const figure = z.object({ value: req(8), label: req(30) });
const pageHero = z.object({ heading: headline(), intro: req(240), button: req(24) });
const form = z.object({
  heading: req(40),
  intro: req(200),
  button: req(24),
  success_title: req(60),
  success_body: req(200),
});

const single = (pattern: string) => glob({ pattern, base: './src/content' });

const site = defineCollection({
  loader: single('site.yml'),
  schema: z.object({
    name: req(60),
    short_name: req(30),
    mission: req(160),
    email: z.email({ error: 'Enter a full email address, like name@example.org.' }),
    ein: req(20),
    founder: req(60),
    form_endpoint: z.preprocess(blankToUndefined, z.url({ error: 'The form address must start with https://' }).optional()),
    donation: z.object({
      provider: opt(40),
      url: z.preprocess(blankToUndefined, z.url({ error: 'The donation link must start with https://' }).optional()),
    }),
    film: z.object({
      youtube_id: z
        .string()
        .trim()
        .regex(/^[A-Za-z0-9_-]{11}$/, 'Use the 11-character video ID from the YouTube link (the part after "v=").'),
      thumbnail: photoPath,
      thumbnail_alt: req(160),
      play_label: req(24),
      length_note: req(40),
      credit: req(60),
    }),
  }),
});

/** Everything on the Home page. Drafts (below) are checked against this too, after merging. */
export const homeSchema = z.object({
    seo,
    hero: z.object({
      line_one: req(24),
      line_two: req(24),
      intro: req(200),
      hospital_button: req(40),
      volunteer_button: req(40),
      photo: photoPath,
      photo_alt: req(160),
      photo_credit: opt(60),
    }),
    film: z.object({ heading: headline(), intro: req(200) }),
    visit: z.object({ heading: req(40), steps: z.array(titled).min(2).max(5) }),
    proof: z.object({
      stats: z.array(figure).min(1).max(4),
      story: z.object({
        song: req(20),
        artist: req(40),
        year: z.number().int().min(1900).max(2100),
        setting: req(50),
        intro: req(300),
        quote: req(180),
      }),
    }),
    problems: z.object({ heading: headline(), items: z.array(problem).length(3, 'There must be exactly three.') }),
    hospitals: z.object({
      heading: headline(),
      intro: req(300),
      included: z.array(req(120)).min(1).max(6),
      button: req(24),
      quote: req(180),
      quote_caption: req(80),
    }),
    volunteers: z.object({ heading: headline(), intro: req(300), button: req(24) }),
    closing: z.object({ heading: req(40), body: req(300), button: req(24) }),
});

const home = defineCollection({
  loader: single('pages/home.yml'),
  schema: homeSchema,
});

/**
 * Homepage drafts: alternative versions of the Home page, each published at
 * /drafts/<file-name>/ and kept out of search. Every Home page field is
 * optional here: anything left blank uses the live Home page's value. The
 * merged result is checked against `homeSchema` when the draft page is built
 * (see src/pages/drafts/[slug].astro).
 */
const homeDrafts = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/home-drafts' }),
  schema: z.looseObject({
    name: req(60),
    notes: opt(300),
  }),
});

const hospitals = defineCollection({
  loader: single('pages/hospitals.yml'),
  schema: z.object({
    seo,
    hero: pageHero,
    solves: z.object({ heading: headline(), items: z.array(problem).length(3, 'There must be exactly three.') }),
    included: z.object({ heading: headline(), items: z.array(titled).min(1).max(6) }),
    timeline: z.object({ heading: headline(), steps: z.array(titled).min(3).max(5) }),
    white_label: z.object({ heading: headline(), intro: req(300), body: opt(300) }),
    results: z.object({
      year_heading: req(60),
      year_figures: z.array(figure).min(1).max(4),
      note: opt(120),
      history: z.array(z.object({ year: req(8), text: req(160) })).min(1).max(6),
      partners_heading: req(40),
    }),
    faq: z.object({ heading: headline() }),
    inquiry: form,
  }),
});

const volunteer = defineCollection({
  loader: single('pages/volunteer.yml'),
  schema: z.object({
    seo,
    hero: pageHero,
    shift: z.object({ heading: headline(), intro: req(240), after: opt(400) }),
    training: z.object({ heading: headline(), intro: req(240), topics: z.array(titled).min(1).max(6) }),
    who: z.object({ heading: headline(), items: z.array(titled).min(1).max(5) }),
    stories: z.object({ heading: headline() }),
    where: z.object({
      heading: headline(),
      intro: req(400),
      note: opt(120),
      body: opt(300),
      link_label: req(60),
    }),
    signup: form,
  }),
});

const donate = defineCollection({
  loader: single('pages/donate.yml'),
  schema: z.object({
    seo,
    hero: pageHero,
    funds: z.object({ heading: headline(), items: z.array(titled).min(1).max(5) }),
    story: z.object({ intro: req(300) }),
    give: z.object({ heading: req(40), intro: req(200) }),
    giving_soon: z.object({ heading: req(60), body: req(200), button: req(24) }),
  }),
});

const about = defineCollection({
  loader: single('pages/about.yml'),
  schema: z.object({
    seo,
    hero: z.object({ heading: headline(), intro: req(240) }),
    story: z.object({
      heading: headline(),
      intro: req(400),
      paragraphs: z.array(req(800)).max(8).default([]),
      note: opt(120),
    }),
    visit: z.object({ heading: headline() }),
    problems: z.object({ heading: headline() }),
    hospitals: z.object({ heading: headline(), intro: req(400) }),
    closing: z.object({ heading: req(40), body: req(300), button: req(24) }),
  }),
});

const stories = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/stories' }),
  schema: z
    .object({
      first_name: opt(30),
      role: req(50),
      place: req(40),
      year: z.number().int().min(2000).max(2100),
      quote: req(180),
      story: opt(500),
      photo: optPhoto,
      photo_alt: opt(160),
      show_on_home: z.boolean().default(false),
      visible: z.boolean().default(true),
      order: z.number().default(10),
    })
    .superRefine((story, ctx) => {
      if (story.photo && !story.photo_alt) {
        ctx.addIssue({ code: 'custom', path: ['photo_alt'], message: 'Describe the photo for people who cannot see it.' });
      }
    }),
});

const partners = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/partners' }),
  schema: z.object({
    name: req(80),
    city: req(60),
    logo: optPhoto,
    logo_alt: opt(120),
    visible: z.boolean().default(true),
    order: z.number().default(10),
  }),
});

const faqs = defineCollection({
  loader: glob({ pattern: '*.yml', base: './src/content/faqs' }),
  schema: z.object({
    question: req(100),
    answer: req(600),
    order: z.number().default(10),
    visible: z.boolean().default(true),
  }),
});

export const collections = { site, home, homeDrafts, hospitals, volunteer, donate, about, stories, partners, faqs };
