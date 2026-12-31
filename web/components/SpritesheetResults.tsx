import { formatBytes } from '@/lib/result';
import { exportLabel, type DataFile } from '@/lib/sprites';
import type { SheetMetadata } from '@/lib/types';

export interface PackedSheet extends SheetMetadata {
  name: string;
  blob: Blob;
  url: string;
}

/** The packed sheets, on the canvas. Tiny ones are enlarged so you can see them. */
export function SheetPreview({ sheets }: { sheets: PackedSheet[] }) {
  return (
    <div
      className="flex max-h-[70vh] flex-col gap-6 overflow-auto"
      tabIndex={0}
      role="region"
      aria-label={sheets.length > 1 ? 'Packed sheets' : 'Packed sheet'}
    >
      {sheets.map((sheet) => (
        <figure key={sheet.name} className="mx-auto max-w-full">
          <img
            src={sheet.url}
            alt={`Sheet ${sheet.index + 1}, with ${sheet.spriteCount} ${sheet.spriteCount === 1 ? 'sprite' : 'sprites'}`}
            className="rr-block block max-w-full border-2 border-fg"
            style={{ width: sheet.width * Math.max(1, 320 / Math.max(sheet.width, sheet.height)), imageRendering: 'pixelated' }}
          />
          {sheets.length > 1 && (
            <figcaption className="mt-1.5 text-[13px] font-medium text-muted tabular-nums">
              Sheet {sheet.index + 1} · {sheet.width} × {sheet.height} · {Math.round(sheet.efficiency * 100)}% filled ·{' '}
              {sheet.spriteCount} {sheet.spriteCount === 1 ? 'sprite' : 'sprites'}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

const PEEK = 500;

interface FileListProps {
  sheets: PackedSheet[];
  data: DataFile[];
  onDownloadSheet: (sheet: PackedSheet) => void;
  onDownloadData: (file: DataFile) => void;
}

export function FileList({ sheets, data, onDownloadSheet, onDownloadData }: FileListProps) {
  const row = 'flex items-center justify-between gap-4';
  return (
    <section aria-label="Files" className="mt-8">
      <h2 className="text-[22px] font-bold">Your files</h2>
      <ul className="mt-3 divide-y border-y">
        {sheets.map((sheet) => (
          <li key={sheet.name} className={`${row} py-3`}>
            <p className="min-w-0 tabular-nums">
              <span className="font-semibold break-all">{sheet.name}</span>{' '}
              <span className="text-sm text-muted">{formatBytes(sheet.blob.size)}</span>
            </p>
            <button
              type="button"
              onClick={() => onDownloadSheet(sheet)}
              aria-label={`Download ${sheet.name}`}
              className="btn btn-ghost btn-sm shrink-0"
            >
              Download
            </button>
          </li>
        ))}
        {data.map((file) => (
          <li key={file.format} className="py-3">
            <div className={row}>
              <p className="min-w-0">
                <span className="font-semibold break-all">{file.name}</span>{' '}
                <span className="text-sm text-muted">{exportLabel(file.format)}</span>
              </p>
              <button
                type="button"
                onClick={() => onDownloadData(file)}
                aria-label={`Download ${file.name}`}
                className="btn btn-ghost btn-sm shrink-0"
              >
                Download
              </button>
            </div>
            <details className="mt-1 text-sm">
              <summary className="w-fit text-muted">Peek inside</summary>
              <pre className="rr-mask mt-2 max-h-40 overflow-auto rounded-xl bg-panel p-3 text-xs">
                {file.content.slice(0, PEEK)}
                {file.content.length > PEEK && '\n…'}
              </pre>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
