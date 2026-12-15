import type { Metadata } from "next";
import Script from "next/script";
import Link from "next/link";
import "./globals.css";
import SupportBanner from "@/components/SupportBanner";
import SocialLinks from "@/components/SocialLinks";
import { analyticsScript, recorderConfig } from "@/lib/analytics";

export const metadata: Metadata = {
  title: "Squish - Image Optimizer",
  description: "High-performance image optimization with format conversion, resizing, and quality control",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
          <nav className="border-b border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16 items-center">
                <div className="flex items-center gap-6">
                  <Link href="/" className="group flex items-center gap-2">
                    <h1 className="text-2xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                      Squish
                    </h1>
                    <span className="text-xs font-semibold px-1.5 py-0.5 rounded-sm bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
                      BETA
                    </span>
                  </Link>
                  <div className="flex items-center gap-4">
                    <Link
                      href="/"
                      className="text-sm text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                    >
                      Optimizer
                    </Link>
                    <Link
                      href="/spritesheet"
                      className="text-sm text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                    >
                      Spritesheet
                    </Link>
                    <Link
                      href="/articles"
                      className="text-sm text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                    >
                      Articles
                    </Link>
                    <Link
                      href="/feedback"
                      className="text-sm text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                    >
                      Feedback
                    </Link>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <a
                    href="https://github.com/keif/image-optimizer"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                  >
                    GitHub
                  </a>
                  <a
                    href="https://buymeacoffee.com/keif"
                    target="_blank"
                    rel="noopener noreferrer"
                    data-umami-event="donate_clicked"
                    data-umami-event-location="nav"
                    className="text-sm bg-linear-to-r from-purple-500 to-pink-500 text-white px-3 py-1.5 rounded-md hover:from-purple-600 hover:to-pink-600 transition-all"
                  >
                    Support
                  </a>
                </div>
              </div>
            </div>
          </nav>
          <main>{children}</main>
          <footer className="border-t border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 backdrop-blur-xs mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                {/* Links Section */}
                <div className="flex items-center gap-6">
                  <Link
                    href="/learn"
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                  >
                    Learn More
                  </Link>
                  <Link
                    href="/privacy"
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                  >
                    Privacy Policy
                  </Link>
                  <a
                    href="https://github.com/keif/image-optimizer/issues/new?labels=bug&template=bug_report.md"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                  >
                    Report Bug
                  </a>
                  <a
                    href="https://github.com/keif/image-optimizer/issues/new?labels=enhancement&template=feature_request.md"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                  >
                    Request Feature
                  </a>
                </div>

                {/* Social Media Links */}
                <SocialLinks size={20} variant="footer" />
              </div>
            </div>
          </footer>
          <SupportBanner />
        </div>
        {/* Analytics (Umami, self-hosted, via @fullybakedlabs/analytics). Rendered only in
            production builds with NEXT_PUBLIC_UMAMI_HOST and NEXT_PUBLIC_UMAMI_WEBSITE_ID set.
            Never give this tag id="umami": an element id becomes a window
            global, and script.js skips installing window.umami (track,
            getSession) when that global already exists. */}
        {analyticsScript && (
          <Script
            id="umami-tracker"
            src={analyticsScript.src}
            data-website-id={analyticsScript.attrs["data-website-id"] as string}
            data-domains={analyticsScript.attrs["data-domains"] as string}
            data-exclude-search="true"
            data-exclude-hash="true"
            data-do-not-track="true"
            strategy="afterInteractive"
          />
        )}
        {/* Umami heatmap recorder (Umami-only, not in the shared package). recorder.js reads
            only data-website-id, so the Do Not Track and domain checks script.js does are repeated here. */}
        {recorderConfig && (
          <Script id="umami-recorder" strategy="afterInteractive">
            {`(function () {
              var dnt = navigator.doNotTrack || window.doNotTrack;
              if (dnt === '1' || dnt === 'yes') return;
              if (location.hostname !== ${JSON.stringify(recorderConfig.domain)}) return;
              var s = document.createElement('script');
              s.src = ${JSON.stringify(recorderConfig.src)};
              s.defer = true;
              s.setAttribute('data-website-id', ${JSON.stringify(recorderConfig.websiteId)});
              document.head.appendChild(s);
            })();`}
          </Script>
        )}
        <Script
          id="adsbygoogle-loader"
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2266405283226544"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
