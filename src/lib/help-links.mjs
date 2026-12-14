// Rehype plugin for the guides: `help:<id>` and `<id>.md` links go to /docs/<id>. A relative .md
// link to a file that isn't a guide goes to that file in the app repo's docs/ on GitHub.
import { readdirSync } from 'node:fs';

const HELP_DIR = new URL('../content/help/', import.meta.url);
const DOCS_ON_GITHUB = 'https://github.com/narrowstacks/flexdrum/blob/main/docs/';

export function rewriteHelpHref(href, ids) {
  const help = href.match(/^help:([\w-]+)(#.*)?$/);
  if (help) return `/docs/${help[1]}${help[2] ?? ''}`;
  const md = href.match(/^(?:\.\/)?([\w-]+)\.md(#.*)?$/);
  if (md) return ids.has(md[1]) ? `/docs/${md[1]}${md[2] ?? ''}` : `${DOCS_ON_GITHUB}${md[1]}.md${md[2] ?? ''}`;
  return href;
}

export default function helpLinks() {
  return (tree, file) => {
    if (!String(file?.path ?? file?.history?.[0] ?? '').includes('/content/help/')) return;
    const ids = new Set(readdirSync(HELP_DIR).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)));
    const walk = (node) => {
      if (node.type === 'element' && node.tagName === 'a' && typeof node.properties?.href === 'string') {
        node.properties.href = rewriteHelpHref(node.properties.href, ids);
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
