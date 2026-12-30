import { Metadata } from 'next';
import Link from 'next/link';
import { Shield, Lock, Trash2, Clock, AlertCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: "Privacy Policy - Squish",
  description: "How Squish handles your images and data: images are deleted once your request finishes, plus what our logs, analytics and ads collect",
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/"
          className="text-sm text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors mb-4 inline-block"
        >
          ← Back to Home
        </Link>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Privacy Policy
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          How we handle your images and data.
        </p>
      </div>

      {/* Privacy Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-green-900 dark:text-green-200">
                No Storage
              </h3>
              <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                We never keep your images after your request finishes
              </p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Trash2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-green-900 dark:text-green-200">
                Auto-Deletion
              </h3>
              <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                Your upload and the result are removed from our server when the request ends
              </p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-green-900 dark:text-green-200">
                Cookie-Free Analytics
              </h3>
              <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                We host our own analytics, which sets no cookies and stores no IP addresses
              </p>
            </div>
          </div>
        </div>

        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-medium text-green-900 dark:text-green-200">
                Ephemeral Processing
              </h3>
              <p className="text-sm text-green-700 dark:text-green-300 mt-1">
                Images exist only during the optimization process
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Policy */}
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            How We Handle Your Images
          </h2>
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <p>
              Here&apos;s what happens when you use our service:
            </p>
            <ol className="list-decimal list-inside space-y-2 ml-4">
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
            <p className="font-medium">
              We don&apos;t keep a copy of your image after the request ends.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            What Data We Collect
          </h2>
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <p>
              We collect the following to run and improve the service:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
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
                <ul className="list-circle list-inside ml-6 mt-2 space-y-1">
                  <li>Number of optimization requests per hour</li>
                  <li>Average file sizes (before/after optimization)</li>
                  <li>Format conversion statistics (e.g., PNG→WebP)</li>
                  <li>Processing times and success/error rates</li>
                </ul>
                <p className="mt-2 text-sm">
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
            <p className="font-medium mt-4">
              We do NOT collect:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Copies of the images you upload</li>
              <li>Cookies or browser fingerprints of our own (Google AdSense may set cookies; see below)</li>
              <li>Your name, email address, or other contact details</li>
              <li>Your precise location</li>
              <li>User accounts (no sign-up is needed)</li>
            </ul>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            Third-Party Services
          </h2>
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <p>
              We use the following third-party services:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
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
                  className="text-purple-600 dark:text-purple-400 hover:underline"
                >
                  how Google uses information from sites that use its services
                </a>
                . Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this
                site or other sites. You can opt out of personalized advertising in{' '}
                <a
                  href="https://www.google.com/settings/ads"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-600 dark:text-purple-400 hover:underline"
                >
                  Google&apos;s Ads Settings
                </a>
                , or opt out of other vendors&apos; cookies at{' '}
                <a
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-600 dark:text-purple-400 hover:underline"
                >
                  aboutads.info
                </a>
                . You can also block or delete these cookies in your browser settings.
              </li>
              <li>
                <strong>Hetzner Cloud:</strong> Our hosting provider (Germany-based). Our servers, including
                the server logs described above, run on their infrastructure.
              </li>
            </ul>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            Data Security
          </h2>
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <p>
              We implement security best practices to protect your data during transmission and
              processing:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>All connections use HTTPS encryption</li>
              <li>API rate limiting to prevent abuse</li>
              <li>Domain whitelist for URL-based uploads</li>
              <li>API key authentication for backend access</li>
              <li>Regular security updates and monitoring</li>
            </ul>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
            Your Rights
          </h2>
          <div className="space-y-4 text-gray-700 dark:text-gray-300">
            <p>
              We don&apos;t keep your images, so there are none for us to return or delete. Our server logs do
              contain IP addresses, as described above. Cookies set by Google AdSense are managed by Google
              and your browser. You stay in control of your images:
            </p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Images never leave your device until you explicitly upload them</li>
              <li>You can use the service without an account</li>
              <li>Downloaded images are yours alone - we retain no copies</li>
            </ul>
          </div>
        </div>

        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-medium text-blue-900 dark:text-blue-200 mb-2">
                Questions or Concerns?
              </h3>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                If you have questions about this privacy policy or how we handle data, please open
                an issue on{' '}
                <a
                  href="https://github.com/keif/image-optimizer/issues"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 dark:text-blue-400 hover:underline font-medium"
                >
                  GitHub
                </a>
                .
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 text-sm text-gray-500 dark:text-gray-400">
          <p>Last updated: December 30, 2026</p>
        </div>
      </div>
    </div>
  );
}
