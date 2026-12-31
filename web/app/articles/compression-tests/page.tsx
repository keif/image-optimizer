import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { AdSlot } from '@/components/AdSlot';
import TrackedLink from '@/components/TrackedLink';
import { ADSENSE_SLOTS } from '@/lib/adsense';

export const metadata: Metadata = {
  title: 'We Squished Three Images in Four Formats: The File Sizes',
  description:
    'A photo, a screenshot and an illustration saved as JPEG, PNG, WebP and AVIF on sosquishy.io, with every file size and how to repeat the test.',
};

const IMAGES = [
  { src: 'test-photo', name: 'Photo', detail: '1400 × 924, 322 KB JPEG', alt: 'A hot spring with orange and blue bands, seen from above.' },
  { src: 'test-screenshot', name: 'Screenshot', detail: '1280 × 900, 235 KB PNG', alt: 'The Squish home page: a headline, a drop zone and some text.' },
  { src: 'test-illustration', name: 'Illustration', detail: '1536 × 1024, 2.1 MB PNG', alt: 'A smiling cartoon water drop on a soft blue background.' },
];

type Cell = { size: string; change?: string; best?: boolean };

const BY_FORMAT: { name: string; cells: Cell[] }[] = [
  {
    name: 'Photo',
    cells: [
      { size: '322 KB' },
      { size: '223 KB', change: '31% smaller' },
      { size: '1.5 MB', change: '370% larger' },
      { size: '158 KB', change: '51% smaller', best: true },
      { size: '228 KB', change: '29% smaller' },
    ],
  },
  {
    name: 'Screenshot',
    cells: [
      { size: '235 KB' },
      { size: '124 KB', change: '47% smaller' },
      { size: '142 KB', change: '40% smaller' },
      { size: '75 KB', change: '68% smaller' },
      { size: '65 KB', change: '72% smaller', best: true },
    ],
  },
  {
    name: 'Illustration',
    cells: [
      { size: '2.1 MB' },
      { size: '91 KB', change: '96% smaller' },
      { size: '1.9 MB', change: '8% smaller' },
      { size: '43 KB', change: '98% smaller', best: true },
      { size: '61 KB', change: '97% smaller' },
    ],
  },
];

const BY_QUALITY: { name: string; cells: Cell[] }[] = [
  {
    name: 'JPEG',
    cells: [
      { size: '129 KB', change: '60% smaller' },
      { size: '223 KB', change: '31% smaller' },
      { size: '322 KB', change: 'No gain' },
    ],
  },
  {
    name: 'WebP',
    cells: [
      { size: '99 KB', change: '69% smaller' },
      { size: '158 KB', change: '51% smaller' },
      { size: '267 KB', change: '17% smaller' },
    ],
  },
  {
    name: 'AVIF',
    cells: [
      { size: '128 KB', change: '60% smaller' },
      { size: '228 KB', change: '29% smaller' },
      { size: 'Not run' },
    ],
  },
];

function ResultTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: { name: string; cells: Cell[] }[];
}) {
  return (
    // Focusable, so the table can be scrolled with a keyboard on a narrow screen.
    <div role="region" aria-label={caption} tabIndex={0} className="my-8 overflow-x-auto rounded-[20px] border bg-raised">
      <table className="w-full min-w-[560px] text-left text-[15px] tabular-nums">
        <caption className="px-4 pt-4 text-left text-sm text-muted">{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col" className="px-4 py-3 font-bold">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ name, cells }) => (
            <tr key={name} className="border-t">
              <th scope="row" className="px-4 py-3 align-top font-bold">
                {name}
              </th>
              {cells.map((cell, i) => (
                <td key={columns[i + 1]} className="px-4 py-3 align-top">
                  <span className={cell.best ? 'font-bold' : undefined}>{cell.size}</span>
                  {cell.change && <span className="block text-[13px] text-muted">{cell.change}</span>}
                  {cell.best && <span className="block text-[13px] font-bold text-good">Smallest</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const h2 = 'mt-14 mb-4 text-[26px] leading-tight font-extrabold';

export default function CompressionTests() {
  return (
    <div className="wrap py-10 tab:py-14">
      <article className="mx-auto max-w-[680px] text-lg leading-[1.7] [&_p]:my-5">
        <Link href="/articles" className="text-link text-base">
          All guides
        </Link>

        <header className="mt-8">
          <h1 className="text-[clamp(2.1rem,4vw,3.1rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">
            We squished three images in four formats
          </h1>
          <p className="text-muted">
            A photo, a screenshot and an illustration, run through this site one setting at a time. Here is every file
            size we got, including the ones that went up.
          </p>
          <p className="text-sm text-muted">
            Tested <time dateTime="2026-12-30">December 30, 2026</time>
          </p>
        </header>

        <h2 className={h2}>The short version</h2>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            Halving the photo&apos;s width and saving it as WebP took it from 322 KB to 47 KB. No quality setting came close.
          </li>
          <li>WebP made the smallest photo and illustration. AVIF made the smallest screenshot.</li>
          <li>Saving the photo as PNG made it almost five times bigger.</li>
          <li>The illustration was the wrong format to begin with. As a WebP it lost 98% of its size.</li>
        </ul>

        <h2 className={h2}>What we tested</h2>
        <div className="my-6 grid gap-5 tab:grid-cols-3">
          {IMAGES.map(({ src, name, detail, alt }) => (
            <figure key={src}>
              <Image
                src={`/images/articles/${src}.webp`}
                alt={alt}
                width={640}
                height={427}
                unoptimized
                className="h-auto w-full rounded-[14px] border"
              />
              <figcaption className="mt-2 text-sm leading-normal text-muted">
                <strong className="block text-fg">{name}</strong>
                {detail}
              </figcaption>
            </figure>
          ))}
        </div>
        <p>
          The photo is the sample on our home page. The screenshot is the home page itself: text, flat color and sharp
          edges. The illustration is an old banner of ours with soft gradients. The pictures above are small, cropped
          previews, not the files we measured.
        </p>
        <p>
          We ran each one through{' '}
          <Link href="/" className="text-link">
            the image tool
          </Link>{' '}
          with its default settings and changed only the format, the quality or the width. Each setting was run once. The
          sizes are the ones the tool shows, where 1 KB is 1,024 bytes.
        </p>

        <h2 className={h2}>Same image, four formats</h2>
        <p>Every file here was saved at quality 80, where Squish starts. PNG is lossless, so that number doesn&apos;t change it.</p>
        <ResultTable
          caption="File size at quality 80"
          columns={['Image', 'Original', 'JPEG', 'PNG', 'WebP', 'AVIF']}
          rows={BY_FORMAT}
        />
        <p>
          PNG keeps every pixel exactly. That works for a screenshot, where long runs of one color pack down well. A
          photo has almost no runs like that, so the PNG has to store all of it.
        </p>
        <p>
          The illustration has the same problem, though it looks simple. Its background fades from one blue to another,
          so few neighboring pixels match. It should never have been a PNG.
        </p>

        <h2 className={h2}>Why AVIF didn&apos;t win them all</h2>
        <p>
          You may have read that AVIF is always the smallest. At the same quality number, it wasn&apos;t. The catch is
          that 80 doesn&apos;t mean the same thing in every format, so an AVIF at 80 and a WebP at 80 are not equally
          good copies.
        </p>
        <p>
          Our{' '}
          <Link href="/articles/image-formats-explained" className="text-link">
            format guide
          </Link>{' '}
          compares them the other way. It uses AVIF at 50 and WebP at 75, which look much alike on the same photo, and
          there AVIF is the smaller file. If you pick AVIF, start lower than you would for a JPEG and look at the result.
        </p>
        <p>AVIF was also the slowest format here by a long way. JPEG and WebP were done in a few seconds.</p>

        <AdSlot slot={ADSENSE_SLOTS.articleMidContent} layout="in-article" className="my-12" />

        <h2 className={h2}>What the quality slider does</h2>
        <p>This is the photo again, at three quality settings.</p>
        <ResultTable
          caption="The 322 KB photo at three quality settings"
          columns={['Format', 'Quality 60', 'Quality 80', 'Quality 90']}
          rows={BY_QUALITY}
        />
        <p>
          At 90 the new JPEG wasn&apos;t any smaller, so Squish gave us the original back. The photo had already been
          compressed once, and saving it again at a high quality has nothing left to remove.
        </p>

        <h2 className={h2}>What resizing does</h2>
        <p>
          We saved the photo as a WebP at quality 80 twice, once at full size and once at half the width. The full-size
          file was 158 KB. At 700 × 462 it was 47 KB, which is 85% smaller than the original.
        </p>
        <p>
          Half the width means a quarter of the pixels. If your page shows an image 700 pixels wide, sending 1,400 only
          pays off on high-resolution screens.
        </p>

        <h2 className={h2}>What this doesn&apos;t tell you</h2>
        <ul className="list-disc space-y-3 pl-6">
          <li>Three images is a small test. Yours will come out differently.</li>
          <li>We measured file size, not how good each copy looks. A smaller file can be a worse one.</li>
          <li>Other tools use other encoders, so quality 80 somewhere else may give you another size.</li>
        </ul>

        <h2 className={h2}>Try it yourself</h2>
        <p>
          Open the image tool, choose &ldquo;or try a sample photo&rdquo; and you have the same photo we used. Drag the
          handle across it to compare the two versions before you keep one.
        </p>
        <TrackedLink
          event="article_tool_clicked"
          eventData={{ article: 'compression-tests' }}
          href="/"
          className="btn btn-primary mt-2 text-base"
        >
          Squish the sample photo
        </TrackedLink>

        <h2 className={h2}>Read next</h2>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <Link href="/articles/image-formats-explained" className="text-link">
              Image formats explained
            </Link>
          </li>
          <li>
            <Link href="/articles/compression-guide" className="text-link">
              Lossy and lossless compression, with side-by-side crops
            </Link>
          </li>
        </ul>
      </article>
    </div>
  );
}
