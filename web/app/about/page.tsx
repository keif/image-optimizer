import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About Squish',
  description: 'What Squish does, who makes it, what it runs on, how it is paid for and how to reach us.',
};

/**
 * Who makes Squish. The section stays off the page until both are filled in,
 * so a half-finished one can't go live. Each string in `bio` is a paragraph.
 */
const MAKER: { name: string; bio: string[] } = {
  name: 'Keith Baker',
  bio: [
    'I started Squish to help a friend. He had big images to compress, and most of the online tools he tried either timed out or wanted money. So I built him one he could use online, and download to run on his own computer if the server wasn’t powerful enough.',
    'I’ve been building software for about 25 years. Squish is one of several projects I make and run on my own through my company, Fully Baked Labs.',
  ],
};

const REPO_URL = 'https://github.com/keif/image-optimizer';
const h2 = 'mt-14 mb-4 text-[26px] leading-tight font-extrabold';

export default function AboutPage() {
  return (
    <div className="wrap py-10 tab:py-14">
      <article className="mx-auto max-w-[680px] text-lg leading-[1.7] [&_p]:my-5">
        <h1 className="text-[clamp(2.1rem,4vw,3.1rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">
          About Squish
        </h1>
        <p>
          Squish makes image files smaller. Drop in a JPEG, PNG, WebP, GIF or AVIF, compare the result with your
          original, and keep whichever you like. It also packs sprites into one sheet for games and icon sets.
        </p>
        <p>It&apos;s free, there&apos;s no account to make, and the code is open source under the MIT license.</p>

        {MAKER.name && MAKER.bio.length > 0 && (
          <section aria-labelledby="maker">
            <h2 id="maker" className={h2}>
              Who makes it
            </h2>
            <p className="font-bold">{MAKER.name}</p>
            {MAKER.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        )}

        <h2 className={h2}>What it tells you</h2>
        <p>
          Sometimes a squished image comes out bigger than the one you started with. When that happens we say so, show
          you by how much, and offer you your original back.
        </p>
        <p>
          We hold our guides to the same rule. In{' '}
          <Link href="/articles/compression-tests" className="text-link">
            our own test of three images
          </Link>{' '}
          we list every file size we got, including the photo that grew to almost five times its size.
        </p>

        <h2 className={h2}>What it runs on</h2>
        <p>
          The server is written in Go. An open-source library called libvips resizes and saves the images, and OxiPNG
          packs PNGs tighter without changing a pixel. You can use the same tools from this website, from the{' '}
          <a href={`${REPO_URL}/blob/main/cli/README.md`} target="_blank" rel="noopener noreferrer" className="text-link">
            command line
          </a>{' '}
          or on{' '}
          <a href={`${REPO_URL}/blob/main/INSTALL.md`} target="_blank" rel="noopener noreferrer" className="text-link">
            your own computer
          </a>
          .
        </p>
        <p>
          The project started in October 2025, and{' '}
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="text-link">
            the code is on GitHub
          </a>
          .
        </p>

        <h2 className={h2}>What happens to your images</h2>
        <p>
          Your image goes to our server over HTTPS and is deleted once your request finishes. The{' '}
          <Link href="/privacy" className="text-link">
            privacy page
          </Link>{' '}
          says what our logs, analytics and ads collect.
        </p>

        <h2 className={h2}>How it&apos;s paid for</h2>
        <p>
          Squish runs on Google ads on some pages and on{' '}
          <a href="https://buymeacoffee.com/keif" target="_blank" rel="noopener noreferrer" className="text-link">
            people who chip in
          </a>
          . Neither one gets you a different tool: everyone has the same settings and the same 20 MB limit.
        </p>

        <h2 className={h2}>Get in touch</h2>
        <p>
          Found a mistake in a guide, or an image that won&apos;t squish?{' '}
          <a href={`${REPO_URL}/issues/new/choose`} target="_blank" rel="noopener noreferrer" className="text-link">
            Open an issue on GitHub
          </a>
          . The{' '}
          <Link href="/feedback" className="text-link">
            feedback page
          </Link>{' '}
          lists what other people have reported and asked for.
        </p>
      </article>
    </div>
  );
}
