'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ErrorCode, useDropzone, type FileRejection } from 'react-dropzone';
import Blob from '@/components/Blob';
import { ImportFiles, SpriteDropZone, SpriteGrid, type Picture } from '@/components/SpritePicker';
import SpritesheetControls from '@/components/SpritesheetControls';
import { FileList, SheetPreview, type PackedSheet } from '@/components/SpritesheetResults';
import { optimizeSpritesheet, packSprites } from '@/lib/api';
import { trackEvent } from '@/lib/analytics';
import { formatBytes, sizeChange } from '@/lib/result';
import {
  dataFiles,
  DEFAULT_FORMATS,
  DEFAULT_PACKING,
  describePackError,
  exportLabel,
  filled,
  isTooBig,
  MAX_SPRITES,
  missingLaterSheets,
  repeatedNames,
  sheetFileName,
  suggestSheetFix,
  uploadSize,
  type DataFile,
  type SpriteMode,
} from '@/lib/sprites';
import type { PackingOptions, PackingResult } from '@/lib/types';

const IMAGES = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
  'image/gif': ['.gif'],
};
const XML = { 'text/xml': ['.xml'], 'application/xml': ['.xml'] };

interface Packed {
  result: PackingResult;
  sheets: PackedSheet[];
  data: DataFile[];
  /** The settings that made it, which may differ from what the form shows now. */
  options: PackingOptions;
  deduplicate: boolean;
}

const picture = (file: File): Picture => ({ file, url: URL.createObjectURL(file) });
const isXml = (file: File) => file.name.toLowerCase().endsWith('.xml');
const count = (n: number, thing: string) => `${n} ${thing}${n === 1 ? '' : 's'}`;

function toSheets(result: PackingResult): PackedSheet[] {
  return result.sheets.map((base64, i) => {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const blob = new window.Blob([bytes], { type: 'image/png' });
    return { ...result.metadata[i], name: sheetFileName(i), blob, url: URL.createObjectURL(blob) };
  });
}

function save(url: string, name: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

const saveSheet = (sheet: PackedSheet) => save(sheet.url, sheet.name);

function saveData(file: DataFile) {
  const url = URL.createObjectURL(new window.Blob([file.content], { type: file.mimeType || 'text/plain' }));
  save(url, file.name);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Waits, because "Download N files" saves the sheets one after another. */
const freeSheets = (sheets: PackedSheet[] = []) =>
  setTimeout(() => sheets.forEach((s) => URL.revokeObjectURL(s.url)), 10_000);

export default function SpritesheetPage() {
  const [mode, setMode] = useState<SpriteMode>('pack');
  const [sprites, setSprites] = useState<Picture[]>([]);
  const [sheet, setSheet] = useState<Picture | null>(null);
  const [xml, setXml] = useState<File | null>(null);
  const [options, setOptions] = useState<PackingOptions>(DEFAULT_PACKING);
  const [deduplicate, setDeduplicate] = useState(true);
  const [packed, setPacked] = useState<Packed | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState('');
  const [rejected, setRejected] = useState<string[]>([]);

  const importing = mode === 'import';
  const empty = importing ? !sheet && !xml : sprites.length === 0;
  const files = importing ? [sheet?.file, xml].filter((f) => f != null) : sprites.map((s) => s.file);
  const tooBig = isTooBig(files);
  const tooMany = files.length > MAX_SPRITES;
  const repeated = importing ? [] : repeatedNames(files);

  const clearPacked = () => {
    setPacked(null);
    setDownloaded(false);
    setError('');
  };

  const onDrop = (accepted: File[], rejections: FileRejection[]) => {
    setRejected(
      rejections.filter(({ errors }) => errors.some((e) => e.code === ErrorCode.FileInvalidType)).map(({ file }) => file.name)
    );
    if (accepted.length === 0) return;

    clearPacked();
    if (!importing) {
      const added = accepted.map(picture);
      setSprites((current) => [...current, ...added]);
      return;
    }
    const newSheet = accepted.find((f) => !isXml(f));
    const newXml = accepted.find(isXml);
    if (newSheet) {
      if (sheet) URL.revokeObjectURL(sheet.url);
      setSheet(picture(newSheet));
    }
    if (newXml) setXml(newXml);
  };

  // The whole canvas takes drops, so more sprites can be added at any point.
  const { getRootProps, getInputProps, open, isDragActive, isProcessing: reading } = useDropzone({
    onDrop,
    disabled: working,
    accept: importing ? { ...IMAGES, ...XML } : IMAGES,
    noClick: true,
    noKeyboard: true,
  });

  // A dropped folder can take a while to read. Packing waits for it, or the sheet would miss those files.
  const ready =
    !reading &&
    (importing ? Boolean(sheet && xml) : !empty) &&
    !tooBig &&
    !tooMany &&
    options.outputFormats.length > 0;
  // Opening the file picker clears `reading`, so that waits too.
  const choose = () => {
    if (!reading) open();
  };

  const run = async (withOptions: PackingOptions = options) => {
    setOptions(withOptions);
    setWorking(true);
    setError('');
    setRejected([]);
    window.scrollTo(0, 0);

    try {
      const result =
        importing && sheet && xml
          ? await optimizeSpritesheet(sheet.file, xml, { ...withOptions, deduplicate })
          : await packSprites(files, withOptions);
      const sheets = toSheets(result);
      setPacked({ result, sheets, data: dataFiles(result.outputFiles), options: withOptions, deduplicate });
      setDownloaded(false);
      trackEvent('spritesheet_packed', { mode: withOptions.packingMode });
    } catch (err) {
      setError(describePackError(err));
      console.error('Packing error:', err);
    } finally {
      setWorking(false);
    }
  };

  const changeMode = (next: SpriteMode) => {
    if (next === mode) return;
    clearPacked();
    setRejected([]);
    setMode(next);
    // Leave the formats alone if they've been changed
    if (options.outputFormats.join() === DEFAULT_FORMATS[mode].join()) {
      setOptions({ ...options, outputFormats: DEFAULT_FORMATS[next] });
    }
  };

  const removeSprite = (url: string) => {
    URL.revokeObjectURL(url);
    setSprites(sprites.filter((s) => s.url !== url));
    setError('');
  };

  const startOver = () => {
    clearPacked();
    setRejected([]);
    if (importing) {
      if (sheet) URL.revokeObjectURL(sheet.url);
      setSheet(null);
      setXml(null);
    } else {
      sprites.forEach((s) => URL.revokeObjectURL(s.url));
      setSprites([]);
    }
  };

  const download = (kind: 'all' | 'sheet' | 'format', saves: (() => void)[]) => {
    trackEvent('spritesheet_downloaded', { kind });
    // Browsers drop downloads that start at the same moment
    saves.forEach((fn, i) => setTimeout(fn, i * 150));
    setDownloaded(true);
  };

  // Frees each result's sheets when another replaces it, or when you leave the page.
  useEffect(() => () => void freeSheets(packed?.sheets), [packed]);

  // The empty view has a headline, so the page jumps when it goes.
  useEffect(() => {
    if (!empty) window.scrollTo(0, 0);
  }, [empty]);

  const spriteCount = packed ? packed.result.totalSprites : sprites.length;
  const duplicates = packed?.result.duplicatesRemoved;
  const fileCount = packed ? packed.sheets.length + packed.data.length : 0;
  const changed =
    packed && (JSON.stringify(options) !== JSON.stringify(packed.options) || (importing && deduplicate !== packed.deduplicate));
  const newSize = packed ? packed.sheets.reduce((sum, s) => sum + s.blob.size, 0) : 0;
  // Loose sprites have no old sheet to compare with
  const change = packed && importing && sheet ? sizeChange(sheet.file.size, newSize) : null;
  const grew = change?.kind === 'larger';
  const fix = packed && grew ? suggestSheetFix(options) : null;
  const partial = packed ? missingLaterSheets(packed.data.map((f) => f.format), packed.sheets.length) : [];

  const fill = packed ? `${Math.round(filled(packed.sheets) * 100)}% filled` : '';
  const sheetFact = packed
    ? packed.sheets.length === 1
      ? `${packed.sheets[0].width} × ${packed.sheets[0].height}`
      : `${packed.sheets.length} sheets`
    : '';
  const facts = packed
    ? [sheetFact, fill, count(fileCount, 'file')]
    : empty
      ? []
      : [importing ? count(files.length, 'file') : count(sprites.length, 'sprite'), `${formatBytes(uploadSize(files))} of 20 MB`];

  const announcement = working
    ? 'Packing your sprites.'
    : packed && !error
      ? `Done. ${count(spriteCount, 'sprite')} on ${count(packed.sheets.length, 'sheet')}, ${fill}.${change ? ` ${change.label}.` : ''}`
      : '';

  const downloadAll = () =>
    packed &&
    download('all', [...packed.sheets.map((s) => () => saveSheet(s)), ...packed.data.map((f) => () => saveData(f))]);

  return (
    <div className="wrap pt-8 tab:pt-12">
      <p role="status" className="sr-only">
        {announcement}
      </p>

      {empty ? (
        <header className="mb-9">
          <h1 className="relative z-0 text-[clamp(2.1rem,4vw,3.1rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">
            Pack your <span className="highlight text-ink">sprites.</span>
          </h1>
          <p className="mt-4 max-w-[58ch] text-[19px] text-muted">
            Turn loose images into one sheet, with the coordinates your engine needs. Or fix up a sheet you already have.
          </p>
          <p className="mt-3 text-sm text-muted">
            Images are deleted once your request finishes.{' '}
            <Link href="/privacy" className="text-link">
              How we handle images, analytics and ads
            </Link>
            . New to this?{' '}
            <Link href="/articles/what-are-sprite-sheets" className="text-link">
              What are sprite sheets?
            </Link>
          </p>
        </header>
      ) : (
        <h1 className="sr-only">Pack your sprites</h1>
      )}

      <div className="grid items-start gap-8 desk:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          {error && (
            <div role="alert" className="note mb-5 flex items-center gap-4 bg-bad-bg">
              <Blob mood="flat" className="-mt-6 w-14 shrink-0" />
              <p className="min-w-0">
                <strong className="block">{importing ? "We couldn't fix up that sheet." : "We couldn't pack these."}</strong>
                <span className="rr-mask break-words">{error}</span> Your files and settings are still here
                {packed && ', and so is your last sheet'}.
              </p>
            </div>
          )}

          <div
            {...getRootProps()}
            className={`checkerboard rounded-panel border p-[18px] ${isDragActive ? 'outline-3 outline-offset-3 outline-mint-700' : ''}`}
          >
            <input {...getInputProps()} aria-label={importing ? 'Choose a sheet and its XML' : 'Choose sprites'} />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div role="group" aria-label="What to do" className="flex flex-wrap gap-1.5">
                {(['pack', 'import'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    className="toggle"
                    aria-pressed={mode === m}
                    disabled={working}
                    onClick={() => changeMode(m)}
                  >
                    {m === 'pack' ? 'Pack sprites' : 'Fix up a sheet'}
                  </button>
                ))}
              </div>
              {spriteCount > 0 && (packed || !importing) && (
                <p className="text-sm text-muted tabular-nums">
                  {count(spriteCount, 'sprite')}
                  {duplicates !== undefined &&
                    packed?.deduplicate &&
                    ` · ${duplicates > 0 ? `${count(duplicates, 'duplicate')} removed` : 'no duplicates found'}`}
                </p>
              )}
            </div>

            {working ? (
              <div className="grid min-h-[320px] place-content-center justify-items-center gap-2 font-bold">
                <Blob mood="squashing" className="w-24" />
                Packing…
              </div>
            ) : packed ? (
              <SheetPreview sheets={packed.sheets} />
            ) : empty ? (
              <SpriteDropZone mode={mode} dragging={isDragActive} onOpen={choose} />
            ) : importing ? (
              <ImportFiles sheet={sheet} xml={xml} onOpen={choose} />
            ) : (
              <SpriteGrid sprites={sprites} onRemove={removeSprite} />
            )}
          </div>

          {!empty && !working && (
            <div className="mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-1 text-sm">
              {packed ? (
                <button type="button" onClick={clearPacked} className="text-link font-semibold">
                  {importing ? 'Change files' : 'Change sprites'}
                </button>
              ) : (
                !importing && (
                  <button type="button" onClick={choose} className="text-link font-semibold">
                    Add more sprites
                  </button>
                )
              )}
              <button type="button" onClick={startOver} className="text-link font-semibold">
                Start over
              </button>
            </div>
          )}

          {rejected.length > 0 && (
            <div role="alert" className="note mt-5 bg-bad-bg">
              <strong className="block">We left out {count(rejected.length, 'file')}.</strong>
              <span className="rr-mask break-all">{rejected.slice(0, 5).join(', ')}</span>
              {rejected.length > 5 && ` and ${rejected.length - 5} more`} won&apos;t work here. Use PNG, WebP, JPEG or GIF
              {importing && ', plus the XML'}.
            </div>
          )}
          {repeated.length > 0 && (
            <div role="status" className="note mt-5">
              <strong className="block">Some sprites share a name.</strong>
              <span className="rr-mask break-all">{repeated.slice(0, 5).join(', ')}</span>
              {repeated.length > 5 && ` and ${repeated.length - 5} more`}: exports find sprites by name, so these can get mixed
              up. Rename them first, or remove the extras.
            </div>
          )}
          {tooMany && (
            <div role="alert" className="note mt-5 bg-bad-bg">
              <strong className="block">That&apos;s more than 1,000 sprites.</strong>
              We can pack 1,000 at a time. Remove {files.length - MAX_SPRITES}, or pack them in batches.
            </div>
          )}
          {tooBig && (
            <div role="alert" className="note mt-5 bg-bad-bg">
              <strong className="block">That&apos;s over 20 MB.</strong>
              {importing ? 'The sheet and its XML are' : 'Together these sprites are'} {formatBytes(uploadSize(files))}, and we
              can take 20 MB at a time. {importing ? 'Try a smaller sheet.' : 'Remove a few, or pack them in batches.'}
            </div>
          )}

          {packed && !working && (
            <>
              {partial.length > 0 && (
                <div className="note mt-5">
                  <strong className="block">Some exports only cover the first sheet.</strong>
                  {partial.map(exportLabel).join(', ')} can describe one sheet at a time. Raise the max size to fit everything
                  on one, or use JSON, CSS, XML or CSV.
                </div>
              )}
              {packed.result.resizedSprites && packed.result.resizedSprites.length > 0 && (
                <div className="note mt-5">
                  <strong className="block">We shrank {count(packed.result.resizedSprites.length, 'giant sprite')}.</strong>
                  <ul className="tabular-nums">
                    {packed.result.resizedSprites.map((s, i) => (
                      <li key={i}>
                        <span className="rr-mask break-all">{s.spriteName}</span>: {s.originalWidth} × {s.originalHeight} to{' '}
                        {s.newWidth} × {s.newHeight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <FileList
                sheets={packed.sheets}
                data={packed.data}
                onDownloadSheet={(s) => download('sheet', [() => saveSheet(s)])}
                onDownloadData={(f) => download('format', [() => saveData(f)])}
              />
            </>
          )}
        </div>

        <aside aria-label="Packing settings" className="min-w-0 rounded-panel bg-panel px-5 pt-5">
          <SpritesheetControls
            mode={mode}
            options={options}
            onChange={setOptions}
            deduplicate={deduplicate}
            onDeduplicateChange={setDeduplicate}
            disabled={working}
          />

          <div className="-mx-5 flex flex-col gap-2.5 rounded-b-panel border-t bg-panel px-5 pt-4 pb-5 tab:sticky tab:bottom-0 tab:z-10">
            {facts.length > 0 && (
              <p className="flex justify-between gap-3 text-sm text-muted tabular-nums">
                {facts.map((fact) => (
                  <span key={fact}>{fact}</span>
                ))}
              </p>
            )}

            {change && !working && !error && (
              <p className="text-[15px]">
                <strong className={grew ? 'text-bad' : change.kind === 'smaller' ? 'text-good' : ''}>{change.label}</strong>{' '}
                <span className="text-muted tabular-nums">
                  {formatBytes(sheet?.file.size ?? 0)} to {formatBytes(newSize)}
                </span>
              </p>
            )}

            {packed && !working && !error ? (
              <>
                {grew ? (
                  <>
                    <div className="flex gap-2.5">
                      <button type="button" onClick={startOver} className="btn btn-ghost btn-sm flex-1">
                        Keep my original
                      </button>
                      {fix && (
                        <button type="button" onClick={() => run(fix.options)} disabled={reading} className="btn btn-ghost btn-sm flex-1">
                          {fix.label}
                        </button>
                      )}
                    </div>
                    <button type="button" onClick={downloadAll} className="btn btn-ink">
                      Download anyway
                    </button>
                  </>
                ) : (
                  <div className="action-bar">
                    <button type="button" onClick={downloadAll} className="btn btn-primary w-full">
                      Download {count(fileCount, 'file')}
                    </button>
                  </div>
                )}
                {(!grew || changed) && (
                  <button type="button" onClick={() => run()} disabled={!changed || !ready} className="btn btn-ghost btn-sm">
                    Pack again
                  </button>
                )}
                {downloaded && !grew && (
                  <p className="flex items-center gap-3 text-[15px]">
                    <Blob className="w-10 shrink-0" />
                    <span>
                      Want to buy the blob a snack?{' '}
                      <a
                        href="https://buymeacoffee.com/keif"
                        target="_blank"
                        rel="noopener noreferrer"
                        data-umami-event="donate_clicked"
                        data-umami-event-location="spritesheet"
                        className="text-link font-semibold"
                      >
                        Chip in
                      </a>
                    </span>
                  </p>
                )}
              </>
            ) : (
              <div className={empty ? undefined : 'action-bar'}>
                <button type="button" onClick={() => run()} disabled={!ready || working} className="btn btn-primary w-full">
                  {working
                    ? 'Packing…'
                    : reading
                      ? 'Adding files…'
                      : error
                        ? 'Try again'
                        : importing
                          ? 'Fix up this sheet'
                          : sprites.length > 0
                            ? `Pack ${count(sprites.length, 'sprite')}`
                            : 'Pack sprites'}
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
