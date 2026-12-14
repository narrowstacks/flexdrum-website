// The guides under /docs. Their Markdown comes from the app repo's docs/help/ (the single source
// for the app's help and the site), copied to src/content/help/ by the app's Website workflow.
// Front matter there is single-line `key: value` with no YAML quoting (a value can hold a colon),
// so this loader parses it itself rather than with the glob loader's YAML parser.
import { readdir, readFile } from 'node:fs/promises';
import { defineCollection, z } from 'astro:content';
import { parseHelpFile } from './lib/help-frontmatter';

const DIR = new URL('./content/help/', import.meta.url);

const help = defineCollection({
  loader: {
    name: 'help',
    async load({ store, parseData, renderMarkdown, generateDigest, config }) {
      store.clear();
      const files = (await readdir(DIR)).filter((f) => f.endsWith('.md'));
      for (const file of files) {
        const fileURL = new URL(file, DIR);
        const contents = await readFile(fileURL, 'utf-8');
        const { data, body } = parseHelpFile(contents);
        const id = file.slice(0, -3);
        const rendered = await renderMarkdown(body, { fileURL });
        store.set({
          id,
          data: await parseData({ id, data }),
          body,
          filePath: fileURL.pathname.slice(new URL(config.root).pathname.length),
          digest: generateDigest(contents),
          rendered,
          assetImports: rendered.metadata?.imagePaths,
        });
      }
    },
  },
  schema: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      section: z.string().optional(),
      order: z.coerce.number().optional(),
      platforms: z.string().optional(),
      elements: z.string().optional(),
    })
    .passthrough(),
});

export const collections = { help };
