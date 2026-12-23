import { createBrowserAnalytics } from '@fullybakedlabs/analytics/browser';
import { isEnabled, normalizeHost, scriptTag, type AnalyticsConfig, type EventData } from '@fullybakedlabs/analytics';

export type { EventData };

/**
 * Analytics (Umami, self-hosted) via @fullybakedlabs/analytics.
 *
 * Tracking is fully off unless this is a production build AND both
 * NEXT_PUBLIC_UMAMI_HOST and NEXT_PUBLIC_UMAMI_WEBSITE_ID are set at build
 * time. When off, or when the browser sends Do Not Track or Global Privacy
 * Control, no script is loaded and no requests are made.
 *
 * Privacy rules: event data never carries filenames, image contents, API keys
 * or anything personal. Counts and percentages are bucketed.
 *
 * Heatmaps come from Umami's recorder.js (rrweb), which the shared package
 * doesn't cover, so it stays here and only applies when provider is 'umami'.
 * It masks every input itself and doesn't inline images. Mark anything else
 * personal, such as file names, with the `rr-mask` class (text replaced) or
 * `rr-block` (element dropped).
 *
 * Next only inlines literal `process.env.NEXT_PUBLIC_*` reads, so the config
 * is built here, in one place, with literal reads.
 */
export const analyticsConfig: AnalyticsConfig = {
  provider: 'umami',
  host: process.env.NEXT_PUBLIC_UMAMI_HOST ?? '',
  websiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? '',
  // Tracker file name on the Umami host (optional, default script.js, Umami's own default).
  scriptName: process.env.NEXT_PUBLIC_UMAMI_SCRIPT_NAME ?? '',
  // Only production hosts are counted; dev, staging and the standalone binary never are.
  domains: ['sosquishy.io'],
  // Query strings and #fragments stay out of recorded URLs.
  excludeSearch: true,
  excludeHash: true,
  enabled: process.env.NODE_ENV === 'production',
};

export const ANALYTICS_ENABLED = isEnabled(analyticsConfig);

/** The tracker script (src + attrs), or null when tracking is off. Loaded by loadAnalytics(). */
export const analyticsScript = scriptTag(analyticsConfig);

/** Heatmap recorder served by the same Umami instance. Null unless Umami is on. */
export const recorderConfig =
  analyticsScript && analyticsConfig.provider === 'umami'
    ? {
        src: `${normalizeHost(analyticsConfig.host)}/recorder.js`,
        websiteId: String(analyticsScript.attrs['data-website-id']),
        domain: analyticsConfig.domains?.[0] ?? '',
      }
    : null;

const analytics = createBrowserAnalytics(analyticsConfig);

/** Injects the tracker once. A no-op when tracking is off or the browser opts out. */
export const loadAnalytics = analytics.load;

/** Sends a custom event. A no-op when tracking is off or the script hasn't loaded. Never throws. */
export const trackEvent = analytics.track;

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
