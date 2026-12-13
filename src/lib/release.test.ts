import { describe, expect, test } from 'bun:test';
import { parseChangelog, parseReleases, platformOf, type GitHubRelease } from './github-release';
import { renderMarkdown } from './markdown';

const asset = (name: string, size = 1000) => ({ name, size, browser_download_url: `https://x/${name}` });

const base: GitHubRelease = {
  tag_name: 'v0.1.0',
  html_url: 'https://github.com/narrowstacks/flexdrum/releases/tag/v0.1.0',
  published_at: '2026-12-20T21:54:10Z',
  draft: false,
  prerelease: false,
  body: 'First release.',
  assets: [
    asset('appcast.xml'),
    asset('flexctl.json'),
    asset('install.sh'),
    asset('Flexdrum-0.1.0-macos.dmg', 60_000_000),
    asset('Flexdrum-0.1.0-windows-x64-setup.exe'),
    asset('Flexdrum-0.1.0-windows-arm64-setup.exe'),
    asset('Flexdrum-0.1.0-linux-x86_64.AppImage'),
    asset('Flexdrum-0.1.0-linux-aarch64.AppImage'),
    asset('flexdrum_0.1.0_amd64.deb'),
    asset('flexdrum_0.1.0_arm64.deb'),
    asset('flexctl-0.1.0-macos.zip'),
  ],
};

describe('platformOf', () => {
  test('knows every file the release workflow publishes, and nothing else', () => {
    expect(platformOf('Flexdrum-1.2.3-macos.dmg')).toBe('macos');
    expect(platformOf('Flexdrum-1.2.3-windows-arm64-setup.exe')).toBe('windows-arm64');
    expect(platformOf('Flexdrum-1.2.3-linux-x86_64.AppImage')).toBe('linux-x86_64-appimage');
    expect(platformOf('flexdrum_1.2.3_arm64.deb')).toBe('linux-arm64-deb');
    expect(platformOf('flexctl-1.2.3-macos.zip')).toBeNull();
    expect(platformOf('appcast-windows.xml')).toBeNull();
  });
});

describe('parseReleases', () => {
  test('strips the v, maps every platform and sorts newest first', () => {
    const releases = parseReleases([base, { ...base, tag_name: 'v0.2.0', published_at: '2027-01-05T00:00:00Z' }]);
    expect(releases.map((r) => r.version)).toEqual(['0.2.0', '0.1.0']);
    const d = releases[1].downloads;
    expect(Object.keys(d).sort()).toEqual(
      ['linux-aarch64-appimage', 'linux-amd64-deb', 'linux-arm64-deb', 'linux-x86_64-appimage', 'macos', 'windows-arm64', 'windows-x64'].sort(),
    );
    expect(d.macos?.url).toBe('https://x/Flexdrum-0.1.0-macos.dmg');
    expect(d.macos?.bytes).toBe(60_000_000);
    expect(releases[1].date).toBe('2026-12-20');
  });

  test('skips drafts and prereleases, and survives junk', () => {
    expect(parseReleases([{ ...base, draft: true }, { ...base, prerelease: true }])).toEqual([]);
    expect(parseReleases({ message: 'rate limited' })).toEqual([]);
  });
});

describe('parseChangelog', () => {
  test('reads versioned sections and drops Unreleased', () => {
    const raw = '# Changelog\n\n## [Unreleased]\n\n- wip\n\n## [0.1.0] - 2026-12-20\n\nFirst release.\n\n- A thing.\n';
    const [only, ...rest] = parseChangelog(raw);
    expect(rest).toEqual([]);
    expect(only.version).toBe('0.1.0');
    expect(only.date).toBe('2026-12-20');
    expect(only.notes).toContain('- A thing.');
    expect(only.downloads).toEqual({});
  });
});

describe('renderMarkdown', () => {
  test('renders paragraphs, wrapped list items and inline code, escaping HTML', () => {
    const html = renderMarkdown('Hello <b>.\n\n- one `a`\n  continued\n- two');
    expect(html).toBe('<p>Hello &lt;b&gt;.</p>\n<ul><li>one <code>a</code> continued</li><li>two</li></ul>');
  });
});
