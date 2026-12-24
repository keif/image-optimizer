'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Blob from './Blob';
import type { Dimensions } from '@/lib/result';

const ZOOM = 3;

interface ImageStageProps {
  originalUrl: string;
  /** Leave empty until there's a result to compare with. */
  squishedUrl?: string;
  dimensions: Dimensions | null;
  onDimensions: (dimensions: Dimensions) => void;
  squishedDimensions?: Dimensions;
  onSquishedDimensions: (dimensions: Dimensions) => void;
  working?: boolean;
  failed?: boolean;
}

/** The image on a checkerboard, with the before/after slider once it's squished. */
export default function ImageStage({
  originalUrl,
  squishedUrl,
  dimensions,
  onDimensions,
  squishedDimensions,
  onSquishedDimensions,
  working,
  failed,
}: ImageStageProps) {
  const [split, setSplit] = useState(50);
  const [zoomed, setZoomed] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);

  const comparing = Boolean(squishedUrl) && !working && !failed;
  // Zoom starts over with each new result, because the scroll position is lost while squishing.
  if (!comparing && zoomed) setZoomed(false);
  const zoom = comparing && zoomed ? ZOOM : 1;

  const toggleZoom = () => {
    // Render first, so there's something to scroll, then bring the slider into view.
    flushSync(() => setZoomed(!zoomed));
    const el = scroller.current;
    el?.scrollTo((el.scrollWidth * split) / 100 - el.clientWidth / 2, (el.scrollHeight - el.clientHeight) / 2);
  };

  if (failed) {
    return (
      <div className="grid aspect-[4/3] place-content-center justify-items-center rounded-panel border bg-panel">
        <Blob mood="flat" className="w-32" />
        <p className="mt-1.5 font-bold">The blob needs a minute.</p>
      </div>
    );
  }

  // A resize can pad the result to a new shape, with the original centred inside it. Fitting
  // both images into the result's shape keeps them lined up.
  const shape = (comparing && squishedDimensions) || dimensions || { width: 4, height: 3 };
  const shapeRatio = shape.width / shape.height;
  // Long screenshots and thin banners are letterboxed, so the labels and handle still fit.
  const ratio = Math.min(Math.max(shapeRatio, 0.5), 3);
  // The letterbox, as padding on each image. Percentages are of the frame's width.
  const padX = Math.max(0, 1 - shapeRatio / ratio) * 50;
  const padY = (Math.max(0, 1 - ratio / shapeRatio) * 50) / ratio;
  const padding = `${padY}% ${padX}%`;
  // Fits the column and 70% of the screen height, without blowing small images up past 320px.
  const frameWidth = `min(100%, ${70 * ratio}vh${dimensions ? `, ${Math.max(dimensions.width, 320)}px` : ''})`;
  const tag = 'pointer-events-none absolute top-3.5 z-10 rounded-lg bg-ink/78 px-2.5 py-1 text-xs font-bold text-cream';

  return (
    <div className="relative mx-auto" style={{ width: frameWidth }}>
      <div
        ref={scroller}
        className={`checkerboard rounded-panel border shadow-quiet ${zoom > 1 ? 'overflow-auto' : 'overflow-hidden'}`}
        style={{ aspectRatio: ratio }}
        // Lets the keyboard scroll around the zoomed image
        {...(zoom > 1 && { tabIndex: 0, role: 'region', 'aria-label': 'Zoomed image' })}
      >
        <div className="relative" style={{ width: `${zoom * 100}%`, aspectRatio: ratio, overflow: 'clip' }}>
          <img
            src={originalUrl}
            alt="Original"
            className="rr-block absolute inset-0 size-full object-contain"
            style={{ padding, clipPath: comparing ? `inset(0 ${100 - split}% 0 0)` : undefined }}
            onLoad={(e) =>
              onDimensions({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })
            }
          />
          {comparing && (
            <>
              <img
                src={squishedUrl}
                alt="Squished"
                className="rr-block absolute inset-0 size-full object-contain"
                style={{ padding, clipPath: `inset(0 0 0 ${split}%)` }}
                onLoad={(e) =>
                  onSquishedDimensions({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })
                }
              />
              <div
                className="absolute inset-y-0 -ml-[1.5px] w-[3px] bg-cream shadow-[0_0_0_1px_rgb(42_47_58/0.25)]"
                style={{ left: `${split}%` }}
              />
              <input
                type="range"
                min={0}
                max={100}
                step={0.5}
                value={split}
                onChange={(e) => setSplit(Number(e.target.value))}
                className="compare-range"
                aria-label="Compare original and squished"
                aria-valuetext={`${Math.round(split)}% original, ${100 - Math.round(split)}% squished`}
              />
            </>
          )}
        </div>
      </div>

      {comparing && (
        <>
          <span className={`${tag} left-3.5`}>Original</span>
          <span className={`${tag} right-3.5`}>Squished</span>
          <button
            type="button"
            className="absolute right-3.5 bottom-3.5 z-10 rounded-lg bg-ink/78 px-2.5 py-1 text-xs font-bold text-cream"
            aria-pressed={zoomed}
            onClick={toggleZoom}
          >
            {zoomed ? 'Zoom out' : 'Zoom in'}
          </button>
        </>
      )}

      {working && (
        <div className="absolute inset-0 grid place-content-center justify-items-center gap-2 rounded-panel bg-[#20242d]/42 font-bold text-cream">
          <Blob mood="squashing" className="w-24" />
          Squishing…
        </div>
      )}
    </div>
  );
}
