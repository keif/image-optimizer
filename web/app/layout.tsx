import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SocialLinks from "@/components/SocialLinks";
import Analytics from "@/components/Analytics";
import AdSenseLoader from "@/components/AdSenseLoader";
import { ADSENSE_PUBLISHER_ID } from "@/lib/adsense";

// Self-hosted at build time, so it also works in the standalone downloads.
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

export const metadata: Metadata = {
  title: "Squish - Image Optimizer",
  description: "High-performance image optimization with format conversion, resizing, and quality control",
  // AdSenseLoader adds the ad script in the browser, so this puts the publisher ID in the served HTML too.
  other: { "google-adsense-account": ADSENSE_PUBLISHER_ID },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body className="flex min-h-screen flex-col antialiased">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="mt-24 border-t">
          <div className="wrap flex flex-wrap items-center gap-x-7 gap-y-4 py-7 text-sm text-muted [&_a:hover]:text-fg">
            <a
              href="https://buymeacoffee.com/keif"
              target="_blank"
              rel="noopener noreferrer"
              data-umami-event="donate_clicked"
              data-umami-event-location="footer"
              className="font-bold text-fg"
            >
              Help keep Squish free
            </a>
            <Link href="/privacy">Privacy, analytics and ads</Link>
            <Link href="/about">About</Link>
            <Link href="/learn">Learn more</Link>
            <Link href="/feedback">Feedback</Link>
            <a
              href="https://github.com/keif/image-optimizer/issues/new?labels=bug&template=bug_report.md"
              target="_blank"
              rel="noopener noreferrer"
            >
              Report a bug
            </a>
            <a
              href="https://github.com/keif/image-optimizer/issues/new?labels=enhancement&template=feature_request.md"
              target="_blank"
              rel="noopener noreferrer"
            >
              Request a feature
            </a>
            <SocialLinks size={20} className="tab:ml-auto" />
          </div>
        </footer>
        {/* Analytics (Umami, self-hosted, via @fullybakedlabs/analytics) and its heatmap recorder.
            Client-side, so it can skip both under Do Not Track and Global Privacy Control. */}
        <Analytics />
        {/* Google AdSense, skipped under Do Not Track and Global Privacy Control. */}
        <AdSenseLoader />
      </body>
    </html>
  );
}
