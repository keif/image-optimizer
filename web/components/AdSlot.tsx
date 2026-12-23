'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { optedOut } from '@fullybakedlabs/analytics/browser';
import { ADSENSE_LOAD_TIMEOUT_MS, ADSENSE_PUBLISHER_ID, adsenseLoaded } from '@/lib/adsense';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const noSubscription = () => () => {};

type AdFormat = 'auto' | 'fluid' | 'rectangle' | 'horizontal' | 'vertical';

interface AdSlotProps {
  /** 10-digit slot ID from the AdSense dashboard. */
  slot: string;
  /** AdSense ad format. Defaults to 'fluid' when layout='in-article'
   *  (required by AdSense for in-article units) and 'auto' otherwise. */
  format?: AdFormat;
  /** Whether to allow full-width responsive sizing. Defaults to true. */
  responsive?: boolean;
  /** AdSense layout hint. Use 'in-article' for prose-flow ads. */
  layout?: 'in-article';
  /** Extra classes applied alongside the required `adsbygoogle` class. Put the
   *  slot's spacing here, not on a wrapper, so it collapses with the slot. */
  className?: string;
  /** Inline style overrides. A min-height is set by default to reserve space
   *  and prevent CLS while AdSense initializes. */
  style?: React.CSSProperties;
}

/**
 * Renders a Google AdSense ad unit and triggers the push call after mount.
 *
 * Strict Mode mounts effects twice in dev; the `pushed` ref ensures we only
 * push once per slot regardless. The loader script is added globally by
 * AdSenseLoader. Under Do Not Track or Global Privacy Control the script never
 * loads, so the slot removes itself after hydration.
 */
export function AdSlot({
  slot,
  format,
  responsive = true,
  layout,
  className,
  style,
}: AdSlotProps) {
  // AdSense in-article units require data-ad-format='fluid' paired with
  // data-ad-layout='in-article'. Auto-pick the right format when caller
  // didn't specify one.
  const effectiveFormat: AdFormat = format ?? (layout === 'in-article' ? 'fluid' : 'auto');
  const pushed = useRef(false);
  // Shrinks the slot to nothing when the AdSense script hasn't run in time
  // (blocked, offline, or slow). It stays in the layout so a late script can
  // still fill it. Unfilled slots are hidden in globals.css instead.
  const [scriptMissing, setScriptMissing] = useState(false);
  // False during SSR and hydration, then the browser's real answer. The signal
  // can't change while the page is open, so there's nothing to subscribe to.
  const skipped = useSyncExternalStore(noSubscription, optedOut, () => false);

  useEffect(() => {
    if (optedOut() || pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle ?? []).push({});
    } catch (err) {
      console.error('[AdSlot] adsbygoogle.push failed', err);
    }
  }, []);

  useEffect(() => {
    if (optedOut()) return;
    let loader: HTMLElement | null = null;
    const restore = () => setScriptMissing(false);
    const timer = setTimeout(() => {
      if (adsenseLoaded(window.adsbygoogle)) return;
      setScriptMissing(true);
      // Looked up here: Next injects the loader after hydration.
      loader = document.getElementById('adsbygoogle-loader');
      loader?.addEventListener('load', restore, { once: true });
    }, ADSENSE_LOAD_TIMEOUT_MS);
    return () => {
      clearTimeout(timer);
      loader?.removeEventListener('load', restore);
    };
  }, []);

  if (skipped) return null;

  return (
    <ins
      className={`adsbygoogle ${className ?? ''}`.trim()}
      style={{
        display: 'block',
        // Inline margin: 0 overrides spacing passed in className.
        ...(scriptMissing ? { minHeight: 0, margin: 0 } : { minHeight: 280 }),
        // In-article units are centered in their container per Google's
        // recommended snippet for that format.
        ...(layout === 'in-article' ? { textAlign: 'center' } : null),
        ...style,
      }}
      data-ad-client={ADSENSE_PUBLISHER_ID}
      data-ad-slot={slot}
      data-ad-format={effectiveFormat}
      data-ad-layout={layout}
      data-full-width-responsive={responsive ? 'true' : 'false'}
    />
  );
}
