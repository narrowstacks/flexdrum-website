# Flexdrum website

Marketing site for [Flexdrum](https://github.com/narrowstacks/flexdrum), open software for
Hasselblad and Imacon Flextight scanners. Static Astro site, bun for packages, deployed on Vercel.

```bash
bun install
bun run dev      # http://localhost:4321
bun run build    # static output in dist/
bun run preview
bun run test
```

## Release data

The version, file sizes and changelog come from the GitHub API at build time
(`src/lib/github-release.ts`), so a new release only needs a rebuild, which the app's release publishing starts on its own (a `[deploy]` commit pushed here). The release files have the
version in their names, so the download buttons point at the newest release's files as of the
build. Before the first release they link to the releases page. If the API can't be reached, the
changelog falls back to `src/data/CHANGELOG.md`, a snapshot of the app repo's changelog. Set
`GITHUB_TOKEN` to raise the API rate limit on shared CI machines, and `SITE_URL` to get absolute
canonical and `og:image` URLs.

See `CLAUDE.md` for deploys, the look, and analytics.
