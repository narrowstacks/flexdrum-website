// The search index for the guides: one entry per guide, fetched by DocsSearch on first use.
import type { APIRoute } from 'astro';
import { getSections, plainText, titleOf } from '../../lib/help';

export const GET: APIRoute = async () => {
  const sections = await getSections();
  const entries = sections.flatMap((s) =>
    s.topics.map((t) => ({
      id: t.id,
      title: titleOf(t),
      section: s.title,
      description: t.data.description ?? '',
      headings: [...(t.body ?? '').matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1].replace(/`/g, '')),
      text: plainText(t.body ?? '').slice(0, 6000),
    })),
  );
  return new Response(JSON.stringify(entries), { headers: { 'content-type': 'application/json' } });
};
