import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "Privacy Policy - Squish",
  description: "How Squish handles your images and data: images are deleted once your request finishes, plus what our logs, analytics and ads collect",
};

export default function PrivacyPage() {
  return (
    <div className="wrap py-10 tab:py-14">
      <div className="article mx-auto">
        <h1>Privacy Policy</h1>
        <p className="text-[19px] text-muted">How we handle your images and data.</p>

        <ul className="my-8 grid list-none gap-4 pl-0 tab:grid-cols-2">
          <li className="note mt-0!">
            <strong className="block">No Storage</strong>
            We never keep your images after your request finishes
          </li>
          <li className="note mt-0!">
            <strong className="block">Auto-Deletion</strong>
            Your upload and the result are removed from our server when the request ends
          </li>
          <li className="note mt-0!">
            <strong className="block">Cookie-Free Analytics</strong>
            We host our own analytics, which sets no cookies and stores no IP addresses
          </li>
          <li className="note mt-0!">
            <strong className="block">Ephemeral Processing</strong>
            Images exist only during the optimization process
          </li>
        </ul>

        <h2>How We Handle Your Images</h2>
        <p>
          Here&apos;s what happens when you use our service:
        </p>
        <ol>
          <li>
            <strong>Upload:</strong> Your image is sent directly to our server via an encrypted
            HTTPS connection.
          </li>
          <li>
            <strong>Processing:</strong> The image is processed using libvips, an image processing
            library. Uploads over 16 MB in total may be held in a temporary file while your request
            runs.
          </li>
          <li>
            <strong>Optimization:</strong> Compression, format conversion, and resizing happen
            in memory.
          </li>
          <li>
            <strong>Delivery:</strong> The optimized image is sent back to your browser.
          </li>
          <li>
            <strong>Deletion:</strong> When the request ends, the image is discarded and any
            temporary file is removed.
          </li>
        </ol>
        <p className="font-bold">
          We don&apos;t keep a copy of your image after the request ends.
        </p>

        <h2>What Data We Collect</h2>
        <p>
          We collect the following to run and improve the service:
        </p>
        <ul>
          <li>
            <strong>Page View Analytics:</strong> Basic page view statistics via Umami, a
            privacy-focused analytics tool we host ourselves, to understand which pages are visited. It
            records the page, referring site, browser, operating system, device type, screen size,
            language, and approximate location (country, region, city). It sets no cookies, uses your IP
            address only to derive that approximate location and never stores it, and honors your
            browser&apos;s Do Not Track and Global Privacy Control settings: if your browser sends either, the
            analytics script isn&apos;t loaded.
          </li>
          <li>
            <strong>Anonymous Usage Events:</strong> Umami also records a few anonymous events, such as
            an image being optimized or downloaded (with the output format and a rough savings range) or a
            spritesheet being packed. Events never include filenames, image contents, or personal information.
          </li>
          <li>
            <strong>Heatmaps:</strong> Umami also records how the page is used (clicks, scrolling, mouse
            movement, and the page layout) so we can see which parts of the site get attention. Everything
            you type is masked, file names are hidden, and your images are never captured. Recording is
            skipped when your browser sends Do Not Track or Global Privacy Control.
          </li>
          <li>
            <strong>Advertising:</strong> Google AdSense loads on every page to show ads. Google can set
            cookies and collect information about your visit (such as your IP address and browser details)
            to serve and measure ads and to prevent fraud. If your browser sends Do Not Track or Global
            Privacy Control, AdSense isn&apos;t loaded and no ads are shown. See Third-Party Services below.
          </li>
          <li>
            <strong>Usage Metrics (Aggregated):</strong> Hourly aggregated statistics about service usage:
            <ul>
              <li>Number of optimization requests per hour</li>
              <li>Average file sizes (before/after optimization)</li>
              <li>Format conversion statistics (e.g., PNG→WebP)</li>
              <li>Processing times and success/error rates</li>
            </ul>
            <p>
              These metrics are <strong>aggregated by hour</strong> with no individual request tracking,
              IP addresses, or personally identifiable information. They help us monitor service
              health and optimize performance. <strong>Metrics data is automatically deleted after 30 days.</strong>
            </p>
          </li>
          <li>
            <strong>Server Logs:</strong> Our web server logs each request, including your IP address,
            the time, the address requested, and your browser details. Our image API also logs each
            request it receives, including your IP address, the time, and the address requested. If it
            blocks a request for security reasons, it can also record the file name or image URL. We use
            these logs for debugging, performance monitoring, and preventing abuse. Logs are rotated by
            size. Rotated web server logs are deleted after 30 days. API logs have no fixed deletion
            date: the oldest are deleted as new ones are written.
          </li>
        </ul>
        <p className="font-bold">
          We do NOT collect:
        </p>
        <ul>
          <li>Copies of the images you upload</li>
          <li>Cookies or browser fingerprints of our own (Google AdSense may set cookies; see below)</li>
          <li>Your name, email address, or other contact details</li>
          <li>Your precise location</li>
          <li>User accounts (no sign-up is needed)</li>
        </ul>

        <h2>Third-Party Services</h2>
        <p>
          We use the following third-party services:
        </p>
        <ul>
          <li>
            <strong>Umami:</strong> Privacy-focused analytics that we host ourselves, so page view
            data is not shared with a third party. It doesn&apos;t use cookies or store IP addresses, and it receives only page
            views, the anonymous events, and the heatmap data described above.
          </li>
          <li>
            <strong>Google AdSense:</strong> Shows ads on every page. Google and its partners can set
            cookies and use information about your visit to serve and measure ads. It isn&apos;t loaded when your
            browser sends Do Not Track or Global Privacy Control. Learn more in{' '}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
                 
            >
              how Google uses information from sites that use its services
            </a>
            . Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this
            site or other sites. You can opt out of personalized advertising in{' '}
            <a
              href="https://www.google.com/settings/ads"
              target="_blank"
              rel="noopener noreferrer"
                 
            >
              Google&apos;s Ads Settings
            </a>
            , or opt out of other vendors&apos; cookies at{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
                 
            >
              aboutads.info
            </a>
            . You can also block or delete these cookies in your browser settings.
          </li>
          <li>
            <strong>GitHub:</strong> The feedback page loads its list of open issues from GitHub, so GitHub
            receives your IP address and browser details when you open that page. No other page contacts it
            unless you follow a link there.
          </li>
          <li>
            <strong>Hetzner Cloud:</strong> Our hosting provider (Germany-based). Our servers, including
            the server logs described above, run on their infrastructure.
          </li>
        </ul>

        <h2>Data Security</h2>
        <p>
          We implement security best practices to protect your data during transmission and
          processing:
        </p>
        <ul>
          <li>All connections use HTTPS encryption</li>
          <li>API rate limiting to prevent abuse</li>
          <li>Domain whitelist for URL-based uploads</li>
          <li>API key authentication for backend access</li>
          <li>Regular security updates and monitoring</li>
        </ul>

        <h2>Your Rights</h2>
        <p>
          We don&apos;t keep your images, so there are none for us to return or delete. Our server logs do
          contain IP addresses, as described above. Cookies set by Google AdSense are managed by Google
          and your browser. You stay in control of your images:
        </p>
        <ul>
          <li>Images never leave your device until you explicitly upload them</li>
          <li>You can use the service without an account</li>
          <li>Downloaded images are yours alone - we retain no copies</li>
        </ul>

        <h2>Questions or Concerns?</h2>
        <p>
          If you have questions about this privacy policy or how we handle data, please open
          an issue on{' '}
          <a
            href="https://github.com/keif/image-optimizer/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          .
        </p>

        <p className="text-sm text-muted">Last updated: December 31, 2026</p>
      </div>
    </div>
  );
}
