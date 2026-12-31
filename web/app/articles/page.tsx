import type { Metadata } from 'next';
import Link from 'next/link';
import { ARTICLES, formatDate } from '@/lib/articles';

export const metadata: Metadata = {
  title: 'Image and Sprite Sheet Guides - Squish',
  description:
    'Guides to image formats, compression, page speed and sprite sheets, with real file sizes and side-by-side crops.',
};

const QUICK_WINS = [
  'Resize images to the size they are shown at.',
  'Pick the format to suit the picture: WebP or AVIF for photos, PNG or SVG for sharp edges.',
  'Compress before you upload to your site.',
  'Lazy-load images further down the page, but never the main one at the top.',
  'Use srcset so phones get smaller files.',
];

export default function ArticlesPage() {
  return (
    <div className="wrap py-10 tab:py-14">
      <h1 className="text-[clamp(2.1rem,4vw,3.1rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">Guides</h1>
      <p className="mt-4 max-w-[52ch] text-[19px] text-muted">
        How to make images smaller without making them worse, and when to pack them into one sheet.
      </p>

      <ul className="mt-10 grid gap-5 tab:grid-cols-2">
        {ARTICLES.map(({ slug, title, excerpt, date, readTime, category }) => (
          <li
            key={slug}
            className="relative flex flex-col rounded-panel border bg-raised p-6 has-[a:hover]:border-line-strong"
          >
            <p className="text-sm font-medium text-muted">
              {category} · {readTime}
            </p>
            <h2 className="mt-2 text-[22px] leading-tight font-extrabold">
              {/* The link covers the whole card. */}
              <Link href={`/articles/${slug}`} className="after:absolute after:inset-0 after:rounded-panel hover:underline">
                {title}
              </Link>
            </h2>
            <p className="mt-2 mb-4 text-muted">{excerpt}</p>
            <time dateTime={date} className="mt-auto text-sm text-muted">
              {formatDate(date)}
            </time>
          </li>
        ))}
      </ul>

      <section aria-labelledby="quick-wins" className="mt-16 rounded-panel bg-panel p-6 tab:p-8">
        <h2 id="quick-wins" className="text-3xl font-extrabold tracking-[-0.02em]">
          In a hurry? Start here
        </h2>
        <ul className="mt-4 mb-6 list-disc space-y-2 pl-6">
          {QUICK_WINS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
        <Link href="/" className="btn btn-primary">
          Squish an image
        </Link>
      </section>
    </div>
  );
}
