# Flexdrum website

Static Astro site for Flexdrum, open software for Hasselblad and Imacon Flextight scanners. Built
with bun: `bun run dev`, `bun run build`, `bun run test`. The app itself lives in
narrowstacks/flexdrum. Same stack and layout as narrowstacks/deep-field-website.

## Phones

The site must work fully on a phone, though the app can't be installed there. Phones and tablets see a
"Share link / Copy link" card instead of download buttons. Before a PR, run `bun run build` and
`bun run check:mobile` (390x844, needs Playwright's Chromium once: `bunx playwright install chromium`);
it fails on any page that scrolls sideways.

## Release data

The version, file sizes and changelog come from the app's GitHub releases at build time
(`src/lib/github-release.ts`, falling back to `src/data/CHANGELOG.md` for notes if the API fails).
Release files carry the version in their names (`Flexdrum-<v>-macos.dmg`,
`Flexdrum-<v>-windows-<arch>-setup.exe`, `Flexdrum-<v>-linux-<arch>.AppImage`,
`flexdrum_<v>_<arch>.deb`), so download buttons link to the files of the newest release the build
saw, and a new release needs a rebuild. Before the first release they say "Not released yet" and link
to the releases page. `install.sh` and `install.ps1` keep fixed names, so their
`releases/latest/download/` links always work.

## Deploys

Vercel builds a commit only when its subject carries the marker for its environment: `[deploy]`
for production on `main`, `[preview]` for branches (`scripts/should-deploy.sh`). A merge needs
`[deploy]` when it changes `src/`, `public/`, `astro.config.mjs`, `package.json`, `bun.lock`,
`bunfig.toml`, `vercel.json` or `tsconfig.json`. Publishing an app release ships a rebuild
by itself: the app's Website workflow (`.github/workflows/website.yml` in narrowstacks/flexdrum)
pushes `chore: ship Flexdrum <v> [deploy]` here, which also copies the release's `CHANGELOG.md`
to `src/data/CHANGELOG.md`. If that workflow fails, push an empty `chore: ship [deploy]` commit by
hand.

## Look

- The colors are the app's Dark theme with its default Amber accent. The motifs come from the app
  itself: the scan line (the icon, the hero, the section rules) and corner brackets.
- No nostalgic film props: no film strips, sprocket holes, contact-sheet layouts, light leaks or
  instant-photo frames.
- App screenshots in `public/img/app-*.webp` come from the app's offscreen UI harness
  (`tools/ui-test.sh` in the app repo, `shot` command) at 1440x900, resized to 1600x1000.
- Effects are hand-written CSS and small scripts with no libraries. Pause them off screen and
  respect `prefers-reduced-motion`.

## Analytics and privacy

Vercel Web Analytics counts visits; clicks on any element with `data-track` send an event
(`src/scripts/trackDownloads.ts`), with `data-track-from` and `data-track-version` as properties.
Give every new download link those attributes. `/privacy` promises this is all the tracking, so
update it with any change.

## Writing

Plain, factual copy for users, not marketing copy: say what the app does, without hype or slogans. Section headings are short and plain (Scanning, Network scanning). Run a de-AI pass on new copy. Be honest about hardware
status (only the 848 is tested). Never use the em dash character anywhere.
