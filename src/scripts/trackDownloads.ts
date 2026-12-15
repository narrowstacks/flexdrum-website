// Counts clicks on download links with Vercel Web Analytics, as a "Download" event (and clicks on
// the source links, as "GitHub"; /privacy lists every event). The links go
// straight to the DMG on GitHub, so the click is the only signal there is. Each link says where it
// is (`data-track-from`) and, on the changelog, which version (`data-track-version`). Delegated
// from the document, so it covers every link on every page.
import { track } from '@vercel/analytics';

document.addEventListener('click', (event) => {
  const el = (event.target as Element | null)?.closest<HTMLElement>('[data-track]');
  if (!el?.dataset.track) return;
  const props: Record<string, string> = {};
  if (el.dataset.trackFrom) props.from = el.dataset.trackFrom;
  if (el.dataset.trackVersion) props.version = el.dataset.trackVersion;
  track(el.dataset.track, props);
});
