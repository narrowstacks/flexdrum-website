// Reads the guides: sections in sections.txt order, topics sorted by `order` then title.
import { getCollection, type CollectionEntry } from 'astro:content';
import sectionsTxt from '../content/help/sections.txt?raw';

export type Topic = CollectionEntry<'help'>;
export interface Section {
  id: string;
  title: string;
  topics: Topic[];
}

/** `id = Title` per line; blank lines and `#` comments are skipped. */
export function parseSections(text: string): { id: string; title: string }[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => {
      const i = l.indexOf('=');
      return { id: l.slice(0, i).trim(), title: l.slice(i + 1).trim() };
    });
}

/** A file without a section (such as the copied cli.md) belongs to flexctl. */
export const sectionOf = (t: Topic) => t.data.section || 'flexctl';

/** Title from front matter, else the file's first `#` heading, else its id. */
export function titleOf(t: Topic): string {
  if (t.data.title) return t.data.title;
  const h = t.body?.match(/^#\s+(.+)$/m)?.[1];
  return h ? h.replace(/`/g, '') : t.id;
}

export function platformsOf(t: Topic): string[] {
  const names: Record<string, string> = { macos: 'macOS', windows: 'Windows', linux: 'Linux' };
  return (t.data.platforms ?? '')
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => names[p] ?? p);
}

export async function getSections(): Promise<Section[]> {
  const topics = await getCollection('help');
  const listed = parseSections(sectionsTxt);
  const known = new Set(listed.map((s) => s.id));
  const extra = [...new Set(topics.map(sectionOf))].filter((id) => !known.has(id));
  return [...listed, ...extra.map((id) => ({ id, title: id }))]
    .map((s) => ({
      ...s,
      topics: topics
        .filter((t) => sectionOf(t) === s.id)
        .sort((a, b) => (a.data.order ?? 999) - (b.data.order ?? 999) || titleOf(a).localeCompare(titleOf(b))),
    }))
    .filter((s) => s.topics.length > 0);
}

/** Plain text of a topic for the search index: no code blocks, links or markup. */
export function plainText(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
