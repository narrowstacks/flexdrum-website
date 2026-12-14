// Front matter of a help topic: `---`, then one `key: value` a line (split on the first colon,
// both sides trimmed, no quoting), then `---`. A file without it (the copied cli.md) has no data.
export function parseHelpFile(text: string): { data: Record<string, string>; body: string } {
  const src = text.replace(/\r\n/g, '\n');
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { data: {}, body: src };
  const data: Record<string, string> = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 1) continue;
    const value = line.slice(i + 1).trim();
    if (value) data[line.slice(0, i).trim()] = value;
  }
  return { data, body: src.slice(m[0].length) };
}
