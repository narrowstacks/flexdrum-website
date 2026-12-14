// Phone layout check: serves the built site from dist/ and opens each page as an iPhone-sized
// browser (390x844). It fails if a page scrolls sideways or if the home page shows download
// buttons instead of the send-link card. Run `bun run build` first, then `bun run check:mobile`.
// Needs Playwright's Chromium (`bunx playwright install chromium` once).
import { createServer } from 'node:http';
import { readFile, readdir, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright';

const DIST = new URL('../dist/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };

async function resolve(path) {
  let file = join(DIST, decodeURIComponent(path));
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    return file;
  } catch {
    return extname(file) ? null : `${file}.html`;
  }
}

const server = createServer(async (req, res) => {
  const file = await resolve(new URL(req.url, 'http://x').pathname);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

// Every built page: dist/**/index.html and dist/*.html.
async function pages(dir = DIST, prefix = '/') {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory() && !e.name.startsWith('_')) out.push(...(await pages(join(dir, e.name), `${prefix}${e.name}/`)));
    else if (e.name === 'index.html') out.push(prefix);
    else if (e.name.endsWith('.html')) out.push(`${prefix}${e.name.slice(0, -5)}`);
  }
  return out;
}

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
});
const failures = [];
for (const path of await pages()) {
  const page = await ctx.newPage();
  page.on('pageerror', (e) => failures.push(`${path}: script error: ${e.message}`));
  await page.goto(base + path, { waitUntil: 'load' });
  const wide = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= w) return [];
    return [...document.querySelectorAll('body *')]
      .filter((el) => el.getBoundingClientRect().right > w + 1 && getComputedStyle(el).position !== 'fixed')
      .slice(0, 5)
      .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`);
  });
  if (wide.length) failures.push(`${path}: scrolls sideways at 390px (${wide.join(', ')})`);
  if (path === '/') {
    const ok = await page.evaluate(() => {
      const card = document.querySelector('[data-phone]');
      const shown = [...document.querySelectorAll('.dl__btn')].some((b) => b.offsetParent !== null);
      return card && !card.hidden && !shown;
    });
    if (!ok) failures.push('/: phones should see the send-link card, not download buttons');
  }
  console.log(`checked ${path}`);
  await page.close();
}
await browser.close();
server.close();

if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n${failures.map((f) => `- ${f}`).join('\n')}`);
  process.exit(1);
}
console.log('Phone layout OK');
