'use client';

import { useEffect, useRef, useState } from 'react';
import { ADSENSE_LOAD_TIMEOUT_MS, ADSENSE_PUBLISHER_ID, adsenseLoaded } from '@/lib/adsense';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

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
   *  slot's spacing here, not on a wrapper, so it goes away with a hidden slot. */
  className?: string;
  /** Inline style overrides. A min-height is set by default to reserve space
   *  and prevent CLS while AdSense initializes. */
  style?: React.CSSProperties;
}

/**
 * Renders a Google AdSense ad unit and triggers the push call after mount.
 *
 * Strict Mode mounts effects twice in dev; the `pushed` ref ensures we only
 * push once per slot regardless. The loader script is added globally in
 * app/layout.tsx.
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
  // Hides the slot when the AdSense script never runs (blocked or offline).
  // Unfilled slots are hidden in globals.css instead.
  // ponytail: a script that arrives after the timeout can't fill a hidden slot; fine for blockers.
  const [scriptMissing, setScriptMissing] = useState(false);

  useEffect(() => {
    if (pushed.current) return;
    pushed.current = true;
    try {
      (window.adsbygoogle = window.adsbygoogle ?? []).push({});
    } catch (err) {
      console.error('[AdSlot] adsbygoogle.push failed', err);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!adsenseLoaded(window.adsbygoogle)) setScriptMissing(true);
    }, ADSENSE_LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <ins
      className={`adsbygoogle ${className ?? ''}`.trim()}
      style={{
        display: scriptMissing ? 'none' : 'block',
        minHeight: 280,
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
