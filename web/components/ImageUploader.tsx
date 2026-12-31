'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ErrorCode, useDropzone } from 'react-dropzone';
import Blob from './Blob';
import { IMAGE_TYPES, MAX_UPLOAD_BYTES } from '@/lib/result';

const CHIPS = [
  { label: 'AVIF', color: 'bg-mint text-ink' },
  { label: 'WebP', color: 'bg-panel' },
  { label: 'JPEG', color: 'bg-peach text-ink' },
  { label: 'PNG', color: 'bg-panel' },
  { label: 'GIF', color: 'bg-panel' },
];

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  /** An image chosen beside a guide didn't survive the trip here. */
  handoffLost?: boolean;
}

export default function ImageUploader({ onImageSelected, handoffLost = false }: ImageUploaderProps) {
  const [sampleFailed, setSampleFailed] = useState(false);
  const sampleRequest = useRef<AbortController | null>(null);

  // Choosing an image unmounts the drop zone. A sample still loading then must
  // not replace that choice.
  useEffect(() => () => sampleRequest.current?.abort(), []);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) onImageSelected(acceptedFiles[0]);
    },
    [onImageSelected]
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: IMAGE_TYPES,
    maxFiles: 1,
    maxSize: MAX_UPLOAD_BYTES,
    // The button inside handles the keyboard, so the zone isn't a second tab stop.
    noKeyboard: true,
  });

  // Surplus files from a multi-file drop are ignored on purpose (the first
  // valid file is used), so only wrong-type and too-big rejections are reported.
  const rejected = (code: string) =>
    fileRejections.filter(({ errors }) => errors.some((e) => e.code === code)).map(({ file }) => file.name);
  const unsupported = rejected(ErrorCode.FileInvalidType);
  const tooBig = rejected(ErrorCode.FileTooLarge).filter((name) => !unsupported.includes(name));

  const loadSample = async () => {
    setSampleFailed(false);
    sampleRequest.current?.abort();
    const request = (sampleRequest.current = new AbortController());
    try {
      const response = await fetch('/images/sample.jpg', { signal: request.signal });
      if (!response.ok) throw new Error(`Sample photo: HTTP ${response.status}`);
      const photo = await response.blob();
      if (request.signal.aborted) return;
      onImageSelected(new File([photo], 'grand-prismatic.jpg', { type: 'image/jpeg' }));
    } catch (err) {
      if (request.signal.aborted) return;
      console.error('Could not load the sample photo:', err);
      setSampleFailed(true);
    }
  };

  return (
    <div>
      <div
        {...getRootProps()}
        className={`relative cursor-pointer rounded-zone border-[3px] border-dashed border-mint-700 px-5 pt-10 pb-9 text-center shadow-signature transition-transform duration-300 ease-squish motion-reduce:transition-none tab:px-8 tab:pt-14 tab:pb-10 ${
          isDragActive ? 'bg-panel' : 'bg-raised tab:-rotate-[1.2deg] tab:hover:rotate-0'
        }`}
      >
        <input {...getInputProps()} aria-label="Choose an image" />
        <Blob className="absolute -bottom-3 -left-2.5 w-[72px] rotate-6 tab:-bottom-3.5 tab:-left-[26px] tab:w-[104px]" />
        <h2 className="text-2xl font-extrabold">{isDragActive ? 'Let go to squish it' : 'Drop an image here'}</h2>
        <p className="mt-1 mb-5 text-[15px] text-muted">or choose one from your computer, up to 20 MB</p>
        {/* The click bubbles to the drop zone, which opens the file picker. */}
        <button type="button" className="btn btn-ink">
          Choose an image
        </button>
        <ul className="mt-5 flex flex-wrap justify-center gap-2" aria-label="Supported formats">
          {CHIPS.map(({ label, color }) => (
            <li key={label} className={`rounded-full px-[11px] py-[5px] text-xs font-bold ${color}`}>
              {label}
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="text-link mt-4 text-sm font-semibold"
          onClick={(e) => {
            e.stopPropagation();
            loadSample();
          }}
        >
          or try a sample photo
        </button>
      </div>

      {(unsupported.length > 0 || tooBig.length > 0 || sampleFailed || handoffLost) && (
        <div role="alert" className="note mt-6 space-y-2 bg-bad-bg">
          {unsupported.length > 0 && (
            <p>
              <strong className="block">We can&apos;t squish that kind of file.</strong>
              <span className="rr-mask break-all">{unsupported.join(', ')}</span> won&apos;t work here. Try a JPEG, PNG, WebP, GIF or
              AVIF.
            </p>
          )}
          {tooBig.length > 0 && (
            <p>
              <strong className="block">That one&apos;s over 20 MB.</strong>
              <span className="rr-mask break-all">{tooBig.join(', ')}</span> is too big to upload. Try a smaller copy.
            </p>
          )}
          {handoffLost && (
            <p>
              <strong className="block">Your image didn&apos;t make it here.</strong>
              The page had to reload on the way. Choose the image again.
            </p>
          )}
          {sampleFailed && (
            <p>
              <strong className="block">The sample photo didn&apos;t load.</strong>
              Try again, or choose an image of your own.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
