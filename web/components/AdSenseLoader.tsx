'use client';

import { useEffect } from 'react';
import { optedOut } from '@fullybakedlabs/analytics/browser';
import { ADSENSE_PUBLISHER_ID } from '@/lib/adsense';

const SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_PUBLISHER_ID}`;

/**
 * Loads the AdSense script after hydration, unless the browser sends Do Not Track or Global
 * Privacy Control. Same signal the Umami loader checks, so both are skipped together.
 */
export default function AdSenseLoader() {
  useEffect(() => {
    if (optedOut() || document.getElementById('adsbygoogle-loader')) return;
    const s = document.createElement('script');
    s.id = 'adsbygoogle-loader';
    s.async = true;
    s.src = SRC;
    s.crossOrigin = 'anonymous';
    document.head.appendChild(s);
  }, []);
  return null;
}
