const BODY = 'M58 10 C86 6 112 24 111 54 C110 82 88 96 58 95 C28 94 8 80 9 52 C10 26 30 13 58 10 Z';
const FLAT = 'M10 92 C12 74 34 66 60 66 C88 66 110 74 112 92 Z';

function BlobShape() {
  return (
    <>
      <path d={BODY} transform="translate(0 5)" className="fill-peach-700" />
      <path d={BODY} className="fill-peach" />
      <rect x="42" y="40" width="10" height="15" rx="5" className="fill-ink" />
      <rect x="64" y="38" width="10" height="15" rx="5" className="fill-ink" />
    </>
  );
}

interface BlobProps {
  className?: string;
  /** 'squashing' while an image is processing, 'flat' when something went wrong. */
  mood?: 'happy' | 'squashing' | 'flat';
}

/** The Squish mascot. Decorative, so it's hidden from screen readers. */
export default function Blob({ className, mood = 'happy' }: BlobProps) {
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      {mood === 'flat' ? (
        <>
          <path d={FLAT} transform="translate(0 4)" className="fill-peach-700" />
          <path d={FLAT} className="fill-peach" />
          <rect x="44" y="74" width="10" height="4" rx="2" className="fill-ink" />
          <rect x="66" y="74" width="10" height="4" rx="2" className="fill-ink" />
        </>
      ) : (
        <g className={mood === 'squashing' ? 'origin-[60px_96px] motion-safe:animate-squash' : undefined}>
          <BlobShape />
        </g>
      )}
    </svg>
  );
}

/**
 * The size meter. The dashed outline is the original file; the blob inside is
 * scaled by the square root of the ratio, so its area (not its width) matches
 * the new file's share of the original. A file that grew overflows the outline;
 * past 15% wider the whole drawing shrinks, so it never covers what's beside it.
 */
export function BlobMeter({ ratio, className }: { ratio: number; className?: string }) {
  const scale = Math.sqrt(Math.max(ratio, 0));
  const fit = Math.min(1, 1.15 / scale);
  const fromBase = (s: number) => `translate(60 96) scale(${s}) translate(-60 -96)`;
  return (
    <svg viewBox="0 -14 120 120" className={`overflow-visible ${className ?? ''}`} aria-hidden="true">
      <line x1="0" y1="101" x2="120" y2="101" strokeWidth="2" strokeLinecap="round" className="stroke-fg" />
      <g transform={fromBase(scale * fit)}>
        <BlobShape />
      </g>
      <path
        d={BODY}
        transform={fromBase(fit)}
        fill="none"
        strokeWidth="2.5"
        strokeDasharray="6 6"
        vectorEffect="non-scaling-stroke"
        className="stroke-mint-700"
      />
    </svg>
  );
}
