'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { trackEvent, type EventData } from '@/lib/analytics';

type TrackedLinkProps = ComponentProps<typeof Link> & {
  /** Event name, e.g. article_tool_clicked. */
  event: string;
  /** Event properties. No personal data. */
  eventData?: EventData;
};

/**
 * A next/link that sends an analytics event on click while keeping client-side
 * navigation. Safe to render from server components.
 */
export default function TrackedLink({ event, eventData, onClick, ...props }: TrackedLinkProps) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        trackEvent(event, eventData);
        onClick?.(e);
      }}
    />
  );
}
