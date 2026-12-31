import type { OptimizationOptions, OptimizationResult } from './types';

/** API request limit (20 MB), less a little room for the multipart form around the file. */
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024 - 4096;

/** What the image tool takes, in the shape react-dropzone wants. */
export const IMAGE_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/gif': ['.gif'],
  'image/avif': ['.avif'],
};

const LABELS: Record<string, string> = { jpeg: 'JPEG', jpg: 'JPEG', png: 'PNG', webp: 'WebP', gif: 'GIF', avif: 'AVIF' };

/** "webp" -> "WebP". Unknown formats are upper-cased. */
export function formatName(format: string): string {
  return LABELS[format.toLowerCase()] ?? format.toUpperCase();
}

const MIME_FORMATS: Record<string, NonNullable<OptimizationOptions['format']>> = {
  'image/jpeg': 'jpeg',
  'image/jpg': 'jpeg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

/** "image/png" -> "png", or undefined for a type we don't take. */
export function mimeFormat(type: string): OptimizationOptions['format'] {
  return MIME_FORMATS[type.toLowerCase()];
}

/** Compares the file that went up with the one that came back. */
export function describeResult(
  original: { size: number; type: string },
  squished: { size: number },
  options: OptimizationOptions
): OptimizationResult {
  const originalFormat = mimeFormat(original.type);
  const format = options.format ?? originalFormat ?? '';
  return {
    originalSize: original.size,
    optimizedSize: squished.size,
    format,
    // The API returns the original file when its own is bigger and no other format was asked for.
    alreadyOptimized: squished.size === original.size && format === (originalFormat ?? ''),
  };
}

/** 1536 -> "1.5 KB". */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 bytes';
  if (bytes < 1024) return `${Math.round(bytes)} bytes`;
  const kb = bytes / 1024;
  if (kb < 10) return `${kb.toFixed(1)} KB`;
  if (Math.round(kb) < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export interface Dimensions {
  width: number;
  height: number;
}

/** True when a resize was asked for but skipped, because the API doesn't make images bigger. */
export function enlargeIgnored(options: OptimizationOptions, original: Dimensions, squished: Dimensions): boolean {
  const unchanged = original.width === squished.width && original.height === squished.height;
  return unchanged && ((options.width ?? 0) > original.width || (options.height ?? 0) > original.height);
}

export interface SizeChange {
  kind: 'smaller' | 'larger' | 'same';
  /** New size as a share of the original. 1 means unchanged. */
  ratio: number;
  /** "77% smaller", "28% larger" or "Same size". */
  label: string;
}

/** Compares the two file sizes, never calling a bigger file an improvement. */
export function sizeChange(originalSize: number, optimizedSize: number): SizeChange {
  if (!(originalSize > 0) || originalSize === optimizedSize) {
    return { kind: 'same', ratio: 1, label: 'Same size' };
  }
  const ratio = optimizedSize / originalSize;
  const kind = ratio < 1 ? 'smaller' : 'larger';
  const pct = Math.round(Math.abs(1 - ratio) * 100);
  return { kind, ratio, label: `${pct < 1 ? 'Under 1' : pct}% ${kind}` };
}

export interface Fix {
  label: string;
  reason: string;
  options: OptimizationOptions;
}

/** One concrete setting to change when the result isn't much smaller, or null when nothing obvious is left. */
export function suggestFix(
  options: OptimizationOptions,
  result: { format: string; width: number },
  originalWidth?: number
): Fix | null {
  const format = formatName(result.format);
  const quality = options.quality ?? 80;
  const usesQuality = ['JPEG', 'WebP', 'AVIF'].includes(format);

  // PNG and GIF ignore quality, so turning lossless off wouldn't make them smaller.
  // `lossless` is a WebP setting that stays set, with no effect, when another format is picked.
  if ((options.losslessMode && usesQuality) || (options.lossless && format === 'WebP')) {
    return {
      label: 'Turn off lossless',
      reason: 'Lossless uses the highest quality, and that takes room.',
      options: { ...options, losslessMode: false, lossless: false },
    };
  }
  // Only when a resize was asked for: an untouched photo with EXIF rotation reports its sideways width.
  if ((options.width || options.height) && originalWidth && result.width > originalWidth) {
    return {
      label: 'Use the original size',
      reason: 'You made the image bigger, so there are more pixels to store.',
      options: { ...options, width: undefined, height: undefined },
    };
  }
  if (usesQuality && quality > 80) {
    return {
      label: 'Try quality 80',
      reason: `Quality ${quality} keeps detail most people can't see.`,
      options: { ...options, quality: 80 },
    };
  }
  if (format !== 'WebP' && format !== 'AVIF') {
    return {
      label: 'Try WebP',
      reason: `WebP files are usually smaller than ${format}.`,
      options: { ...options, format: 'webp' },
    };
  }
  if (quality > 60) {
    return {
      label: 'Try quality 60',
      reason: 'A lower quality trades a little detail for a smaller file.',
      options: { ...options, quality: 60 },
    };
  }
  return null;
}

/** Turns a failed request into a sentence worth reading. */
export function describeError(err: unknown): string {
  // fetch() rejects with TypeError when it can't connect, and .json() with
  // SyntaxError when a proxy answers in HTML.
  if (err instanceof TypeError || err instanceof SyntaxError) return "We couldn't get an answer from the server.";
  if (!(err instanceof Error) || !err.message) return 'Something went wrong on our side.';
  return /[.!?]$/.test(err.message) ? err.message : `${err.message}.`;
}
