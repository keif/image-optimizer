/**
 * AdSense configuration.
 *
 * Slot IDs are 10-digit identifiers assigned by Google when you create an ad
 * unit in the AdSense dashboard (https://www.google.com/adsense → Ads → By ad
 * unit). Each entry below maps to one ad unit created there.
 */
export const ADSENSE_PUBLISHER_ID = 'ca-pub-2266405283226544' as const;

export const ADSENSE_SLOTS = {
  /** Below the optimizer tool on the homepage. Display, format=auto. */
  homepageBottom: '2425124990',
  /** Mid-content inside each article page. In-article, format=fluid. */
  articleMidContent: '3469623678',
} as const;

/** How long a slot keeps its reserved height waiting for the AdSense script. */
export const ADSENSE_LOAD_TIMEOUT_MS = 5000;

/**
 * True once adsbygoogle.js has run. Until then `window.adsbygoogle` is the
 * plain array our slots push into; the script replaces it with an object that
 * has `loaded: true`. Blockers stop the script, so the flag never appears.
 */
export function adsenseLoaded(queue: unknown): boolean {
  return typeof queue === 'object' && queue !== null && (queue as { loaded?: unknown }).loaded === true;
}
