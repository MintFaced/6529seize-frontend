import type { PublicWaveFeedView } from "./PublicWaveFeed";

const PUBLIC_WAVE_PREVIEW_DELAY_MS = 500;

interface OpenPreview {
  readonly feed: PublicWaveFeedView;
  readonly startedAt: number;
}

// React can drop server HTML that has not hydrated yet and render a route
// loader in its place. Only the preview that is on screen is kept, and only
// until its live chat is ready.
let openPreview: OpenPreview | null = null;

const readText = (element: Element | null): string | null => {
  const text = element?.textContent.trim();
  return text === undefined || text === "" ? null : text;
};

/** Reads back what PublicWaveFeed rendered, newest message first. */
function readRenderedFeed(
  section: Element,
  waveId: string
): PublicWaveFeedView | null {
  const items = [...section.querySelectorAll("article")]
    .map((article) => {
      const link = article.querySelector("h3 a");
      const href = link?.getAttribute("href");
      return href
        ? {
            id: href,
            authorLabel: readText(article.querySelector("p")) ?? "",
            title: readText(link),
            excerpt: readText(article.querySelector("h3 + p")),
            href,
          }
        : null;
    })
    .filter((item) => item !== null)
    .reverse();
  const waveName = readText(section.querySelector("h2"));
  return waveName && items.length > 0 ? { waveId, waveName, items } : null;
}

/** How long the preview's reveal animation has run, in milliseconds. */
function readElapsed(section: Element): number {
  const wrapper = section.parentElement;
  const animation =
    wrapper && "getAnimations" in wrapper
      ? wrapper.getAnimations()[0]
      : undefined;
  return typeof animation?.currentTime === "number"
    ? animation.currentTime
    : PUBLIC_WAVE_PREVIEW_DELAY_MS;
}

/** The server's messages for this wave, if they are (or just were) on screen. */
export function getOpenPublicWavePreview(
  waveId: string | null
): PublicWaveFeedView | null {
  if (!waveId || typeof document === "undefined") return null;
  if (openPreview?.feed.waveId === waveId) return openPreview.feed;

  const section = document.querySelector(
    `[data-public-wave-feed="${CSS.escape(waveId)}"]`
  );
  const feed = section && readRenderedFeed(section, waveId);
  if (!feed) return null;
  openPreview = { feed, startedAt: performance.now() - readElapsed(section) };
  return feed;
}

/** The delay left before the messages may show, so a remount never restarts it. */
export function getPublicWavePreviewDelay(waveId: string): number {
  if (openPreview?.feed.waveId !== waveId) return PUBLIC_WAVE_PREVIEW_DELAY_MS;
  const elapsed = performance.now() - openPreview.startedAt;
  return Math.max(0, PUBLIC_WAVE_PREVIEW_DELAY_MS - elapsed);
}

export function closePublicWavePreview(waveId: string): void {
  if (openPreview?.feed.waveId === waveId) openPreview = null;
}
