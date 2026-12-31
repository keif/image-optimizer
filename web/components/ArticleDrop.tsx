'use client';

import { useRouter } from 'next/navigation';
import { useDropzone } from 'react-dropzone';
import { trackEvent } from '@/lib/analytics';
import { handOffImage } from '@/lib/handoff';
import { IMAGE_TYPES, MAX_UPLOAD_BYTES } from '@/lib/result';

/** The small drop target beside a guide. Opens the image tool with the chosen file. */
export default function ArticleDrop({ article }: { article: string }) {
  const router = useRouter();
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDropAccepted: ([file]) => {
      handOffImage(file);
      trackEvent('article_tool_clicked', { article });
      router.push('/');
    },
    accept: IMAGE_TYPES,
    multiple: false,
    maxSize: MAX_UPLOAD_BYTES,
    // The button inside handles the keyboard, so the zone isn't a second tab stop.
    noKeyboard: true,
  });

  return (
    <div
      {...getRootProps()}
      className={`cursor-pointer rounded-panel border-2 border-dashed border-mint-700 p-5 text-center ${isDragActive ? 'bg-panel' : 'bg-raised'}`}
    >
      <input {...getInputProps()} aria-label="Choose an image to squish" />
      <p className="font-extrabold">{isDragActive ? 'Let go to squish it' : 'Got one to squish?'}</p>
      <p className="mb-3 text-sm text-muted">Drop an image here</p>
      {/* The click bubbles to the drop target, which opens the file picker. */}
      <button type="button" className="btn btn-ink btn-sm">
        Choose an image
      </button>
      {fileRejections.length > 0 && (
        <p role="alert" className="mt-3 text-sm text-bad">
          Try one JPEG, PNG, WebP, GIF or AVIF, up to 20 MB.
        </p>
      )}
    </div>
  );
}
