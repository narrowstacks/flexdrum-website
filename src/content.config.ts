// The guides under /docs. Their Markdown comes from the app repo's docs/help/ (the single source
// for the app's help and the site), copied to src/content/help/ by the app's Website workflow.
// Front matter is single-line `key: value`; platforms and elements are comma lists.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const help = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/help' }),
  schema: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      section: z.string().optional(),
      order: z.coerce.number().optional(),
      platforms: z.string().nullish(),
      elements: z.unknown().optional(),
    })
    .passthrough(),
});

export const collections = { help };
