import { describe, expect, test } from 'bun:test';
import { parseHelpFile } from './help-frontmatter';
import { rewriteHelpHref } from './help-links.mjs';

describe('help front matter', () => {
  test('reads single-line values, colons included', () => {
    const { data, body } = parseHelpFile(
      '---\ntitle: Welcome guide\ndescription: The first steps: connection, firmware\nelements:\norder: 2\n---\nText\n',
    );
    expect(data).toEqual({ title: 'Welcome guide', description: 'The first steps: connection, firmware', order: '2' });
    expect(body).toBe('Text\n');
  });

  test('a file without front matter keeps all its text', () => {
    expect(parseHelpFile('# flexctl\n\nText')).toEqual({ data: {}, body: '# flexctl\n\nText' });
  });
});

describe('help links', () => {
  const ids = new Set(['welcome', 'firmware']);
  test('help:<id> goes to /docs/<id>', () => {
    expect(rewriteHelpHref('help:firmware', ids)).toBe('/docs/firmware');
    expect(rewriteHelpHref('help:firmware#steps', ids)).toBe('/docs/firmware#steps');
  });
  test('a .md link to a guide goes to /docs, others to GitHub', () => {
    expect(rewriteHelpHref('welcome.md', ids)).toBe('/docs/welcome');
    expect(rewriteHelpHref('cli-examples.md', ids)).toBe('https://github.com/narrowstacks/flexdrum/blob/main/docs/cli-examples.md');
    expect(rewriteHelpHref('https://example.com/a.md', ids)).toBe('https://example.com/a.md');
  });
});
