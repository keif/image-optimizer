/**
 * Umami analytics (self-hosted).
 *
 * Tracking is fully off unless this is a production build AND both
 * NEXT_PUBLIC_UMAMI_HOST and NEXT_PUBLIC_UMAMI_WEBSITE_ID are set at build
 * time. When off, no script tag is rendered and no requests are made.
 *
 * Privacy rules: event data never carries filenames, image contents, API keys
 * or anything personal. Counts and percentages are bucketed.
 *
 * Heatmaps come from Umami's recorder.js (rrweb). It masks every input itself
 * and doesn't inline images. Mark anything else personal, such as file names,
 * with the `rr-mask` class (text replaced) or `rr-block` (element dropped).
 */

/** Base URL of the Umami instance, without a trailing slash. */
export const UMAMI_HOST = (process.env.NEXT_PUBLIC_UMAMI_HOST ?? '').replace(/\/+$/, '');
export const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? '';
/** Tracker file name on the Umami host (optional NEXT_PUBLIC_UMAMI_SCRIPT_NAME, default script.js, Umami's own default). */
export const UMAMI_SCRIPT_NAME = process.env.NEXT_PUBLIC_UMAMI_SCRIPT_NAME?.trim() || 'script.js';

/** Heatmap recorder served by the same Umami instance. */
export const UMAMI_RECORDER_SRC = `${UMAMI_HOST}/recorder.js`;

/** Only production hosts are counted; dev, staging and the standalone binary never are. */
export const UMAMI_DOMAINS = 'sosquishy.io';

export const UMAMI_ENABLED =
  process.env.NODE_ENV === 'production' && UMAMI_HOST !== '' && UMAMI_WEBSITE_ID !== '';

export type EventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track: (name: string, data?: EventData) => void };
  }
}

/** Sends a custom event. A no-op when tracking is off or the script hasn't loaded. */
export function trackEvent(name: string, data?: EventData): void {
  if (!UMAMI_ENABLED || typeof window === 'undefined') return;
  try {
    window.umami?.track(name, data);
  } catch {
    // Analytics must never break the app.
  }
}

/** Buckets a count so no single value points at one person: 1, 2-5, 6-20, 21+. */
export function countBucket(n: number): string {
  if (n <= 1) return '1';
  if (n <= 5) return '2-5';
  if (n <= 20) return '6-20';
  return '21+';
}

/** Buckets the size reduction: under_25, 25-50, 50-75, over_75 (percent). */
export function savingsBucket(originalSize: number, optimizedSize: number): string {
  if (!originalSize || originalSize <= 0) return 'under_25';
  const pct = ((originalSize - optimizedSize) / originalSize) * 100;
  if (pct < 25) return 'under_25';
  if (pct < 50) return '25-50';
  if (pct < 75) return '50-75';
  return 'over_75';
}

const KNOWN_FORMATS = ['jpeg', 'png', 'webp', 'gif', 'avif'];

/** Normalizes an output format to a short known label. */
export function formatLabel(format: string | undefined): string {
  const f = (format ?? '').toLowerCase().replace('jpg', 'jpeg');
  return KNOWN_FORMATS.includes(f) ? f : 'other';
}
