import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Each collection is a folder of Markdown/MDX files that Outstatic saves in
 * outstatic/content/<collection>. The schemas mirror the frontmatter Outstatic writes,
 * plus the custom fields defined in each folder's schema.json.
 *
 * The glob loader uses the frontmatter `slug` as the entry id, so `entry.id` is the
 * URL slug (/docs/<slug>/, /api/<slug>/, …).
 */
const base = {
  title: z.string(),
  status: z.enum(['published', 'draft']),
  description: z.string().default(''),
  publishedAt: z.coerce.date(),
  author: z
    .object({
      name: z.string(),
      picture: z.string().optional(),
    })
    .optional(),
  slug: z.string().optional(),
};

const tags = z.array(z.object({ label: z.string(), value: z.string() })).default([]);

/** Optional Date field. Empty values from the dashboard count as "not set". */
const optionalDate = z.preprocess((value) => (value === '' ? undefined : value), z.coerce.date().optional());

/** Number fields can arrive as strings after a hand edit; empty means "last". */
const order = z.preprocess(
  (value) => (value === '' || value === null ? undefined : value),
  z.coerce.number().default(999),
);

const loader = (collection: string) =>
  glob({ base: `./outstatic/content/${collection}`, pattern: '*.{md,mdx}' });

const docs = defineCollection({
  loader: loader('docs'),
  schema: z.object({
    ...base,
    section: z.string(),
    order,
    seoTitle: z.string().optional(),
    updatedAt: optionalDate,
  }),
});

const guides = defineCollection({
  loader: loader('guides'),
  schema: z.object({
    ...base,
    difficulty: z.string().default('beginner'),
    tags,
    seoTitle: z.string().optional(),
    updatedAt: optionalDate,
  }),
});

const api = defineCollection({
  loader: loader('api'),
  schema: z.object({
    ...base,
    group: z.string(),
    method: z.preprocess(
      (value) => (value === '' ? undefined : value),
      z.enum(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']).optional(),
    ),
    endpoint: z.string().optional(),
    order,
    updatedAt: optionalDate,
  }),
});

const changelog = defineCollection({
  loader: loader('changelog'),
  schema: z.object({
    ...base,
    version: z.string().optional(),
    tags,
  }),
});

const support = defineCollection({
  loader: loader('support'),
  schema: z.object({
    ...base,
    category: z.string(),
    order,
    updatedAt: optionalDate,
  }),
});

export const collections = { docs, guides, api, changelog, support };
