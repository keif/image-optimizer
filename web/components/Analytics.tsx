'use client';

import { useEffect } from 'react';
import { optedOut } from '@fullybakedlabs/analytics/browser';
import { loadAnalytics, recorderConfig } from '@/lib/analytics';

/**
 * Loads the Umami tracker and its heatmap recorder after hydration. Both are skipped when
 * tracking is off or the browser sends Do Not Track or Global Privacy Control. recorder.js reads
 * only data-website-id, so the opt-out and domain checks script.js does are repeated here.
 */
export default function Analytics() {
  useEffect(() => {
    loadAnalytics();
    const rec = recorderConfig;
    if (!rec || optedOut() || location.hostname !== rec.domain) return;
    if (Array.from(document.scripts).some((el) => el.getAttribute('src') === rec.src)) return;
    const s = document.createElement('script');
    s.src = rec.src;
    s.defer = true;
    s.setAttribute('data-website-id', rec.websiteId);
    document.head.appendChild(s);
  }, []);
  return null;
}
