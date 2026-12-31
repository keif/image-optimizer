import type { Metadata } from 'next';
import Link from 'next/link';
import Blob from '@/components/Blob';

const description = 'What Squish does to your images and sprites, the ways to run it, and where to read more.';

export const metadata: Metadata = {
  title: 'Learn More - Squish',
  description,
  openGraph: { title: 'Learn More - Squish', description },
};

const CLI_URL = 'https://github.com/keif/image-optimizer/blob/main/cli/README.md';
const INSTALL_URL = 'https://github.com/keif/image-optimizer/blob/main/INSTALL.md';

export default function LearnPage() {
  return (
    <div className="wrap py-10 tab:py-14">
      <div className="article mx-auto">
        <Blob className="w-[104px] -rotate-3" />
        <h1 className="mt-6">Small files, one blob</h1>
        <p className="text-[19px] text-muted">
          Squish makes images smaller and packs sprites into sheets. It&apos;s free, and there&apos;s no account to make.
        </p>

        <h2>Squish an image</h2>
        <p>
          Drop in a JPEG, PNG, WebP, GIF or AVIF, up to 20 MB. Pick a format, a quality and a size, then drag the blob
          across the picture to compare it with your original. If the new file came out bigger, we say so and you can
          keep the old one.
        </p>
        <p>
          <Link href="/" className="font-bold">
            Open the image tool
          </Link>
        </p>

        <h2>Pack some sprites</h2>
        <p>
          Drop in your sprites and get one sheet, plus a file that says where each sprite sits. It works for game art and
          for icon sets. You can also fix up a sheet you already have.
        </p>
        <p>
          <Link href="/spritesheet" className="font-bold">
            Open the sprite tool
          </Link>
        </p>

        <h2>Run it yourself</h2>
        <p>
          Got a whole folder to get through? Use the{' '}
          <a href={CLI_URL} target="_blank" rel="noopener noreferrer">
            command line tool
          </a>
          , or{' '}
          <a href={INSTALL_URL} target="_blank" rel="noopener noreferrer">
            install Squish on your own computer
          </a>
          . The code is open source.
        </p>

        <h2>Read more</h2>
        <ul>
          <li>
            <Link href="/articles">The guides</Link> cover formats, compression, page speed and sprite sheets.
          </li>
          <li>
            <Link href="/about">About Squish</Link> says who makes it and how it&apos;s paid for.
          </li>
          <li>
            <Link href="/privacy">The privacy policy</Link> says what happens to your images and what we collect.
          </li>
          <li>
            <Link href="/feedback">The feedback page</Link> lists what people have asked for. Add yours.
          </li>
        </ul>
      </div>
    </div>
  );
}
