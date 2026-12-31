import Link from 'next/link';

const FORMATS = [
  { name: 'JPEG', use: 'Photos that have to open everywhere. No transparency.' },
  { name: 'PNG', use: 'Logos, screenshots and anything with sharp edges. Photos come out large.' },
  { name: 'WebP', use: 'A good default for the web. Usually smaller than JPEG, and it keeps transparency.' },
  { name: 'AVIF', use: 'Can be the smallest, but it is slow to make. Very old browsers need a fallback.' },
  { name: 'GIF', use: 'Only when something needs a GIF. It stops at 256 colors.' },
];

/** Reading content for the home page, below the tool and above the ad. */
export default function HomeGuide() {
  return (
    <section aria-labelledby="home-guide" className="mt-20 grid gap-10 desk:grid-cols-2 desk:gap-16">
      <div className="space-y-4">
        <h2 id="home-guide" className="text-3xl font-extrabold tracking-[-0.02em]">
          How to get a smaller image
        </h2>
        <p>
          Start with the size. A photo that is 4,000 pixels wide but shown at 800 carries about 25 times the pixels it
          needs, so setting a width usually saves more than any quality setting.
        </p>
        <p>
          Then pick the quality. Squish starts at 80, where most photos look the same as the original. In our own test
          photo, going from quality 60 to 90 nearly tripled the file. See the{' '}
          <Link href="/articles/compression-guide" className="text-link">
            side-by-side crops
          </Link>
          .
        </p>
        <p>
          Sometimes the new file is bigger, mostly when the original was already compressed or you chose lossless. When
          that happens we say so, and you can keep your original. We never enlarge an image past its own dimensions.
        </p>
        <p>
          Files can be up to 20 MB. Your upload goes to our server over HTTPS and is deleted once the request finishes.
        </p>
      </div>

      <div className="space-y-4">
        <h2 className="text-3xl font-extrabold tracking-[-0.02em]">Which format to choose</h2>
        <dl className="space-y-3">
          {FORMATS.map(({ name, use }) => (
            <div key={name}>
              <dt className="font-bold">{name}</dt>
              <dd className="text-muted">{use}</dd>
            </div>
          ))}
        </dl>
        <p>
          The{' '}
          <Link href="/articles/image-formats-explained" className="text-link">
            format guide
          </Link>{' '}
          shows one photo saved four ways, and{' '}
          <Link href="/articles/compression-tests" className="text-link">
            our test
          </Link>{' '}
          lists every size for a photo, a screenshot and an illustration. Making a game or an icon set?{' '}
          <Link href="/spritesheet" className="text-link">
            Pack your sprites
          </Link>{' '}
          into one sheet instead.
        </p>
      </div>
    </section>
  );
}
