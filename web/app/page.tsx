'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import ImageUploader from '@/components/ImageUploader';
import ImageStage from '@/components/ImageStage';
import OptimizationControls from '@/components/OptimizationControls';
import ResultsDisplay from '@/components/ResultsDisplay';
import HomeGuide from '@/components/HomeGuide';
import { AdSlot } from '@/components/AdSlot';
import { apiClient } from '@/lib/api';
import { ADSENSE_SLOTS } from '@/lib/adsense';
import { trackEvent, countBucket, savingsBucket, formatLabel } from '@/lib/analytics';
import { takeImage } from '@/lib/handoff';
import {
  describeError,
  describeResult,
  enlargeIgnored,
  formatBytes,
  mimeFormat,
  sizeChange,
  suggestFix,
  type Dimensions,
} from '@/lib/result';
import type { OptimizationOptions, OptimizationResult } from '@/lib/types';

const DEFAULT_OPTIONS: OptimizationOptions = { quality: 80 };

interface Squished {
  result: OptimizationResult;
  url: string;
  /** The settings that made it, which may differ from what the form shows now. */
  options: OptimizationOptions;
  /** Measured from the image itself, once it has loaded. */
  dimensions?: Dimensions;
}

export default function Home() {
  const [image, setImage] = useState<{ file: File; url: string } | null>(null);
  const [dimensions, setDimensions] = useState<Dimensions | null>(null);
  const [options, setOptions] = useState<OptimizationOptions>(DEFAULT_OPTIONS);
  const [squished, setSquished] = useState<Squished | null>(null);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [handoffLost, setHandoffLost] = useState(false);

  const squish = async (file: File, withOptions: OptimizationOptions) => {
    setOptions(withOptions);
    setWorking(true);
    setError('');

    try {
      const blob = await apiClient.optimizeImage(file, withOptions);
      const result = describeResult(file, blob, withOptions);
      if (squished) URL.revokeObjectURL(squished.url);
      setSquished({ result, url: URL.createObjectURL(blob), options: withOptions });

      trackEvent('image_optimized', {
        output_format: formatLabel(result.format),
        batch: countBucket(1),
        savings: savingsBucket(result.originalSize, result.optimizedSize),
      });
    } catch (err) {
      setError(describeError(err));
      console.error('Optimization error:', err);
    } finally {
      setWorking(false);
    }
  };

  const handleImageSelected = (file: File) => {
    setHandoffLost(false);
    setImage({ file, url: URL.createObjectURL(file) });
    squish(file, options);
  };

  // Picks up an image chosen beside a guide.
  useEffect(() => {
    const handedOver = takeImage();
    // It has to wait for mount: the server can't know about it, and squishing it is a request.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (handedOver === 'lost') setHandoffLost(true);
    else if (handedOver) handleImageSelected(handedOver);
    // Only on arrival, as the image is handed over once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const restoreLastResult = () => {
    if (!squished) return;
    setOptions(squished.options);
    setError('');
  };

  const handleReset = () => {
    if (image) URL.revokeObjectURL(image.url);
    if (squished) URL.revokeObjectURL(squished.url);
    setImage(null);
    setDimensions(null);
    setSquished(null);
    setError('');
    setOptions(DEFAULT_OPTIONS);
  };

  const handleDownload = () => {
    if (!squished || !image) return;

    const a = document.createElement('a');
    a.href = squished.url;
    const extension = squished.options.format || image.file.name.split('.').pop() || 'jpg';
    a.download = `${image.file.name.replace(/\.[^/.]+$/, '')}-optimized.${extension}`;
    // Keeps the file name in `download` out of heatmap recordings.
    a.className = 'rr-block';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    trackEvent('image_downloaded', {
      output_format: formatLabel(squished.result.format),
      count: countBucket(1),
    });
  };

  // The upload view and the result view are very different heights.
  const hasImage = image !== null;
  useEffect(() => {
    if (hasImage) window.scrollTo(0, 0);
  }, [hasImage]);

  // Without the drop zone, a stray file drop would make the browser leave the page and lose the result.
  useEffect(() => {
    if (!hasImage) return;
    const blockDrop = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'none';
    };
    window.addEventListener('dragover', blockDrop);
    window.addEventListener('drop', blockDrop);
    return () => {
      window.removeEventListener('dragover', blockDrop);
      window.removeEventListener('drop', blockDrop);
    };
  }, [hasImage]);

  const showResult = squished && !working && !error;
  const changed = squished && JSON.stringify(options) !== JSON.stringify(squished.options);
  const squishedSize = showResult ? squished.dimensions : undefined;
  const newSize =
    dimensions && squishedSize && (squishedSize.width !== dimensions.width || squishedSize.height !== dimensions.height)
      ? squishedSize
      : null;
  const skippedEnlarge =
    dimensions && squishedSize && squished && enlargeIgnored(squished.options, dimensions, squishedSize);
  const announcement = working
    ? 'Squishing your image.'
    : showResult
      ? `Done. ${sizeChange(squished.result.originalSize, squished.result.optimizedSize).label}, now ${formatBytes(squished.result.optimizedSize)}.`
      : '';

  return (
    <div className="wrap pt-8 tab:pt-14">
      <p role="status" className="sr-only">
        {announcement}
      </p>

      {!image ? (
        <div className="grid items-center gap-12 desk:grid-cols-[0.85fr_1.15fr] desk:gap-16">
          <div>
            <h1 className="relative z-0 text-[clamp(2.75rem,5.6vw,4.6rem)] leading-none font-extrabold tracking-[-0.035em]">
              Squish your <span className="highlight text-ink">images.</span>
            </h1>
            <p className="mt-5 max-w-[30ch] text-[19px] text-muted">
              Smaller JPEG, PNG, WebP, GIF and AVIF files, for free. Open source.
            </p>
            <p className="mt-6 flex max-w-[44ch] items-start gap-2.5 text-sm text-muted">
              <ShieldCheck className="mt-0.5 size-[18px] shrink-0" aria-hidden="true" />
              <span>
                Images are deleted once your request finishes. We use cookie-free analytics and heatmaps, and Google shows ads that
                may set cookies.{' '}
                <Link href="/privacy" className="text-link">
                  How we handle images, analytics and ads
                </Link>
              </span>
            </p>
          </div>
          <ImageUploader onImageSelected={handleImageSelected} handoffLost={handoffLost} />
        </div>
      ) : (
        <div className="grid items-start gap-8 desk:grid-cols-[minmax(0,1fr)_360px] desk:gap-10">
          <h1 className="sr-only">Squish your images</h1>
          <div className="min-w-0">
            <ImageStage
              originalUrl={image.url}
              squishedUrl={squished?.url}
              dimensions={dimensions}
              onDimensions={setDimensions}
              squishedDimensions={squished?.dimensions}
              onSquishedDimensions={(size) => setSquished((s) => s && { ...s, dimensions: size })}
              working={working}
              failed={Boolean(error)}
            />
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-sm text-muted">
              <p className="min-w-0 tabular-nums">
                <span className="rr-mask break-all">{image.file.name}</span> · {formatBytes(image.file.size)}
                {dimensions && ` · ${dimensions.width} × ${dimensions.height}`}
                {newSize && `, now ${newSize.width} × ${newSize.height}`}
              </p>
              <button
                type="button"
                onClick={handleReset}
                disabled={working}
                className="text-link font-semibold text-fg disabled:opacity-45"
              >
                Squish another image
              </button>
              {skippedEnlarge && (
                <p className="basis-full">We don&apos;t make images bigger, so this one kept its size.</p>
              )}
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            {error && (
              <div role="alert" className="note bg-bad-bg">
                <strong className="block">We couldn&apos;t squish this one.</strong>
                <span className="rr-mask">{error}</span> Your image and settings are still here, so you can try again.
                {squished && (
                  <>
                    {' '}
                    <button type="button" onClick={restoreLastResult} className="text-link font-semibold">
                      Go back to your last result
                    </button>
                  </>
                )}
              </div>
            )}

            {showResult && (
              <ResultsDisplay
                result={squished.result}
                fix={suggestFix(
                  squished.options,
                  { format: squished.result.format, width: squished.dimensions?.width ?? 0 },
                  dimensions?.width
                )}
                onDownload={handleDownload}
                onApplyFix={(fix) => squish(image.file, fix.options)}
                onKeepOriginal={handleReset}
              />
            )}

            {(working || error) && (
              <div className="action-bar">
                <button
                  type="button"
                  onClick={() => squish(image.file, options)}
                  disabled={working}
                  className="btn btn-primary w-full"
                >
                  {working ? 'Squishing…' : 'Try again'}
                </button>
              </div>
            )}

            {showResult && <h2 className="-mb-2 text-[13px] font-bold text-muted">Change and squish again</h2>}
            <OptimizationControls
              options={options}
              onChange={setOptions}
              disabled={working}
              originalFormat={mimeFormat(image.file.type)}
            />
            {showResult && (
              <button
                type="button"
                onClick={() => squish(image.file, options)}
                disabled={!changed}
                className="btn btn-ink"
              >
                Squish again
              </button>
            )}
          </div>
        </div>
      )}

      <HomeGuide />

      <AdSlot slot={ADSENSE_SLOTS.homepageBottom} className="mx-auto mt-16 max-w-3xl" />
    </div>
  );
}
