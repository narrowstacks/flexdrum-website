// Release data for narrowstacks/flexdrum, read from the GitHub API at build time.
// Every build picks up the newest release, so nothing here needs editing when a version ships.
//
// The release files carry the version in their names (Flexdrum-0.1.0-macos.dmg), so there is no
// fixed `releases/latest/download/...` URL for them. The build resolves each platform's file from
// the newest release instead, and falls back to the releases page when there is none yet.

export const REPO = 'narrowstacks/flexdrum';
export const REPO_URL = `https://github.com/${REPO}`;
export const RELEASES_URL = `${REPO_URL}/releases`;
export const LATEST_URL = `${RELEASES_URL}/latest`;

/** These two keep fixed names, so they always point at the newest release. */
export const INSTALL_SH_URL = `${RELEASES_URL}/latest/download/install.sh`;
export const INSTALL_PS1_URL = `${RELEASES_URL}/latest/download/install.ps1`;

export type PlatformKey =
  | 'macos'
  | 'windows-x64'
  | 'windows-arm64'
  | 'linux-x86_64-appimage'
  | 'linux-aarch64-appimage'
  | 'linux-amd64-deb'
  | 'linux-arm64-deb';

export interface Download {
  key: PlatformKey;
  name: string;
  url: string;
  bytes: number;
}

export interface Release {
  version: string;
  /** YYYY-MM-DD, or null when unknown. */
  date: string | null;
  /** Release notes as Markdown. */
  notes: string;
  url: string;
  downloads: Partial<Record<PlatformKey, Download>>;
}

interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

export interface GitHubRelease {
  tag_name: string;
  html_url: string;
  published_at: string | null;
  draft: boolean;
  prerelease: boolean;
  body: string | null;
  assets: GitHubAsset[];
}

/** Which platform a release file is for, from the names tools/release/*.sh give them. */
export function platformOf(name: string): PlatformKey | null {
  const n = name.toLowerCase();
  if (/-macos\.dmg$/.test(n)) return 'macos';
  if (/-windows-x64-setup\.exe$/.test(n)) return 'windows-x64';
  if (/-windows-arm64-setup\.exe$/.test(n)) return 'windows-arm64';
  if (/-linux-x86_64\.appimage$/.test(n)) return 'linux-x86_64-appimage';
  if (/-linux-aarch64\.appimage$/.test(n)) return 'linux-aarch64-appimage';
  if (/_amd64\.deb$/.test(n)) return 'linux-amd64-deb';
  if (/_arm64\.deb$/.test(n)) return 'linux-arm64-deb';
  return null;
}

export function toRelease(r: GitHubRelease): Release | null {
  if (r.draft || r.prerelease) return null;
  const version = (r.tag_name ?? '').replace(/^v/, '');
  if (!version) return null;
  const downloads: Release['downloads'] = {};
  for (const a of r.assets ?? []) {
    const key = platformOf(a.name);
    if (key && !downloads[key]) downloads[key] = { key, name: a.name, url: a.browser_download_url, bytes: a.size };
  }
  return {
    version,
    date: r.published_at ? r.published_at.slice(0, 10) : null,
    notes: (r.body ?? '').trim(),
    url: r.html_url,
    downloads,
  };
}

/** Published, non-prerelease releases, newest first. */
export function parseReleases(json: unknown): Release[] {
  if (!Array.isArray(json)) return [];
  return (json as GitHubRelease[])
    .map(toRelease)
    .filter((r): r is Release => r !== null)
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
}

/**
 * Fallback when the API is unreachable: the CHANGELOG.md snapshot in src/data.
 * Sections look like `## [0.1.0] - 2026-11-15`; `[Unreleased]` is skipped.
 */
export function parseChangelog(raw: string): Release[] {
  return raw
    .split(/\n(?=## \[)/)
    .filter((block) => block.startsWith('## ['))
    .map((block) => {
      const [header, ...rest] = block.split('\n');
      const version = header.match(/## \[([^\]]+)\]/)?.[1] ?? '';
      const date = header.match(/(\d{4}-\d{2}-\d{2})/)?.[1] ?? null;
      return {
        version,
        date,
        notes: rest.join('\n').trim(),
        url: `${RELEASES_URL}/tag/v${version}`,
        downloads: {},
      };
    })
    .filter((r) => r.version && r.version !== 'Unreleased' && r.notes);
}

function headers(): Record<string, string> {
  // Optional: a token raises the API rate limit on shared CI machines.
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: 'application/vnd.github+json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

let cached: Promise<Release[] | null> | null = null;

/** All releases from the API, fetched once per build. Null when the API could not be read. */
export function fetchReleases(fetchImpl: typeof fetch = fetch): Promise<Release[] | null> {
  if (fetchImpl !== fetch) return load(fetchImpl);
  cached ??= load(fetchImpl);
  return cached;
}

async function load(fetchImpl: typeof fetch): Promise<Release[] | null> {
  try {
    const res = await fetchImpl(`https://api.github.com/repos/${REPO}/releases?per_page=50`, {
      headers: headers(),
    });
    if (!res.ok) {
      console.warn(`[github-release] HTTP ${res.status}; using the bundled changelog`);
      return null;
    }
    return parseReleases(await res.json());
  } catch (err) {
    console.warn('[github-release] fetch failed; using the bundled changelog:', err instanceof Error ? err.message : err);
    return null;
  }
}

export function formatMB(bytes: number | null | undefined): string | null {
  if (!bytes) return null;
  return `${(bytes / 1_000_000).toFixed(0)} MB`;
}
