import Image from 'next/image';
import type { ReactNode } from 'react';

interface ArticleFigureProps {
  /** Path under /public, e.g. /images/articles/format-comparison.webp */
  src: string;
  alt: string;
  /** Intrinsic size of the file; used to reserve space and avoid layout shift. */
  width: number;
  height: number;
  caption: ReactNode;
  /** Scale up with hard pixel edges (for pixel art) instead of smoothing. */
  pixelated?: boolean;
}

/**
 * Figure for article pages. Files in /public/images/articles are already
 * encoded on purpose (several show compression artifacts at exact quality
 * settings), so they are served as-is rather than re-encoded by next/image.
 */
export function ArticleFigure({ src, alt, width, height, caption, pixelated = false }: ArticleFigureProps) {
  return (
    <figure className="not-prose my-8">
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        unoptimized
        className="w-full h-auto rounded-xl border border-gray-200 dark:border-gray-700"
        style={pixelated ? { imageRendering: 'pixelated' } : undefined}
      />
      <figcaption className="mt-3 text-sm text-gray-600 dark:text-gray-400">{caption}</figcaption>
    </figure>
  );
}
