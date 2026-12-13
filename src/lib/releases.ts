import changelogSnapshot from '../data/CHANGELOG.md?raw';
import { fetchReleases, parseChangelog, type Release } from './github-release';

export interface ReleaseData {
  releases: Release[];
  /** The newest published release with files to download, or null before the first one. */
  latest: Release | null;
  /** False when the API failed and the notes come from the bundled CHANGELOG.md snapshot. */
  live: boolean;
}

export async function getReleaseData(): Promise<ReleaseData> {
  const fromApi = await fetchReleases();
  if (fromApi === null) {
    // The snapshot has notes but no files, so it never stands in for a download.
    return { releases: parseChangelog(changelogSnapshot), latest: null, live: false };
  }
  const latest = fromApi.find((r) => Object.keys(r.downloads).length > 0) ?? null;
  return { releases: fromApi, latest, live: true };
}
