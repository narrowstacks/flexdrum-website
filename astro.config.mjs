// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // No domain yet. Set SITE_URL at build time to get absolute canonical and og:image URLs.
  site: process.env.SITE_URL || undefined,
  // Keep whitespace between inline elements (Astro 7 defaults to 'jsx', which drops it).
  compressHTML: true,
});
