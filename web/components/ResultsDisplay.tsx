import Blob, { BlobMeter } from './Blob';
import type { OptimizationResult } from '@/lib/types';
import { formatBytes, formatName, sizeChange, type Fix } from '@/lib/result';

interface ResultsDisplayProps {
  result: OptimizationResult;
  fix: Fix | null;
  onDownload: () => void;
  onApplyFix: (fix: Fix) => void;
  onKeepOriginal: () => void;
}

export default function ResultsDisplay({ result, fix, onDownload, onApplyFix, onKeepOriginal }: ResultsDisplayProps) {
  const { originalSize, optimizedSize } = result;
  const { kind, ratio, label } = sizeChange(originalSize, optimizedSize);
  const saved = kind === 'smaller';
  const difference = formatBytes(Math.abs(originalSize - optimizedSize));

  return (
    <section aria-label="Result" className="flex flex-col gap-5">
      <div className="grid grid-cols-[132px_1fr] items-end gap-5">
        <BlobMeter ratio={ratio} className="h-[120px] w-[132px]" />
        {/* Above the blob, which overflows its outline when the file grew */}
        <div className="relative tabular-nums">
          <p className="text-4xl leading-none font-extrabold tracking-[-0.03em]">{formatBytes(optimizedSize)}</p>
          <p className="mt-1.5 text-[15px] text-muted">was {formatBytes(originalSize)}</p>
          <p
            className={`mt-2.5 inline-block rounded-lg bg-panel px-2.5 py-0.5 text-sm font-bold ${
              saved ? 'text-good' : kind === 'larger' ? 'text-bad' : ''
            }`}
          >
            {label}
          </p>
        </div>
      </div>

      {saved ? (
        <>
          <div className="action-bar">
            <button type="button" onClick={onDownload} className="btn btn-primary w-full">
              Download {formatName(result.format)}
            </button>
          </div>
          <div className="flex items-center gap-3 text-[15px]">
            <Blob className="w-10 shrink-0" />
            <p>
              Saved you {difference}. Want to buy the blob a snack?{' '}
              <a
                href="https://buymeacoffee.com/keif"
                target="_blank"
                rel="noopener noreferrer"
                data-umami-event="donate_clicked"
                data-umami-event-location="result"
                className="text-link font-semibold"
              >
                Chip in
              </a>
            </p>
          </div>
          {ratio > 0.9 && fix && (
            <div className="note">
              <strong className="block">Want it smaller?</strong>
              {fix.reason}{' '}
              <button type="button" onClick={() => onApplyFix(fix)} className="text-link font-semibold">
                {fix.label}
              </button>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="note">
            <strong className="block">
              {kind === 'larger'
                ? `This one grew by ${difference}.`
                : result.alreadyOptimized
                  ? "This one's already squished."
                  : 'This one came out the same size.'}
            </strong>
            {result.alreadyOptimized && "These settings wouldn't make it smaller, so we left it alone. "}
            {fix?.reason}
          </div>
          <div className="flex gap-2.5">
            <button type="button" onClick={onKeepOriginal} className="btn btn-ghost btn-sm flex-1">
              Keep my original
            </button>
            {fix && (
              <button type="button" onClick={() => onApplyFix(fix)} className="btn btn-ghost btn-sm flex-1">
                {fix.label}
              </button>
            )}
          </div>
          {!result.alreadyOptimized && (
            <button type="button" onClick={onDownload} className="btn btn-ink">
              Download anyway
            </button>
          )}
        </>
      )}
    </section>
  );
}
