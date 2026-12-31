import ArticleLayout from "@/components/ArticleLayout";
import { ArticleFigure } from "@/components/ArticleFigure";
import { Metadata } from "next";
import { AdSlot } from "@/components/AdSlot";
import { ADSENSE_SLOTS } from "@/lib/adsense";

export const metadata: Metadata = {
  title: "Image Optimization Best Practices: Complete Checklist",
  description: "Comprehensive checklist for image optimization — format selection, compression, responsive images, lazy loading, CDN setup, and performance monitoring.",
};

export default function BestPracticesGuide() {
  return (
    <ArticleLayout
      slug="best-practices"
      tool="images"
      related={["image-formats-explained", "web-performance-guide", "compression-guide"]}
      lead={
        <>
          A practical, comprehensive checklist covering everything from format selection to
          responsive images, CDNs, and lazy loading for maximum web performance.
        </>
      }
    >
      <h2>Introduction</h2>
      <p>
        Image optimization isn't a one-and-done task. It's a workflow that starts when you create an image and continues through delivery, monitoring, and updates. Get it right, and you can cut page weight by 60–80% while keeping everything looking sharp.
      </p>
      <p>
        This checklist covers the entire pipeline—from format selection and compression to responsive delivery and CDN setup. Follow it systematically and you'll boost your Core Web Vitals scores while giving users (especially those on slower connections) a noticeably faster experience.
      </p>
      <h2>Phase 1: Image Creation and Preparation</h2>

      <h3>✓ Start with the Right Source</h3>
      <ul>
        <li>
          <strong>Begin with the highest quality source.</strong> You can always compress later. You can't restore quality you never had.
        </li>
        <li>
          <strong>Capture photos in RAW</strong> when possible—it gives you way more editing flexibility before you export.
        </li>
        <li>
          <strong>Design graphics as vectors (SVG)</strong> whenever you can. They scale perfectly and stay tiny.
        </li>
        <li>
          <strong>Keep your asset library organized.</strong> Store originals separately from optimized versions. Trust me, you'll thank yourself later when you need to re-export.
        </li>
      </ul>

      <h3>✓ Choose the Right Dimensions</h3>
      <ul>
        <li>
          <strong>Match your image size to its display size.</strong> Don't upload a 2000×2000px image if it's only ever shown at 400px wide. That's just wasted bandwidth.
        </li>
        <li>
          <strong>Support retina screens</strong> by providing 1.5× or 2× versions for high-DPI devices. Most modern phones and laptops have these displays.
        </li>
        <li>
          <strong>Export images at multiple sizes</strong> for responsive layouts: thumbnail (150–300px), small (400–600px), medium (800–1000px), large (1200–1600px), xlarge (1920–2400px). Tedious, yes. Worth it? Absolutely.
        </li>
        <li>
          <strong>Crop images thoughtfully.</strong> Make sure the most important content (faces, products, key details) stays visible at every size.
        </li>
      </ul>

      <h3>✓ Optimize Before Uploading</h3>
      <ul>
        <li>
          <strong>Strip unnecessary metadata</strong> like EXIF, camera info, and GPS coordinates. Unless you specifically need location data, it's just adding bytes.
        </li>
        <li>
          <strong>Crop images closely.</strong> Remove empty space and zoom in on what matters.
        </li>
        <li>
          <strong>Convert to sRGB color profile</strong> for web (unless you're doing professional photo work that needs wider gamut).
        </li>
        <li>
          <strong>Sharpen images lightly.</strong> Over-sharpening creates ugly artifacts and actually hurts compression efficiency.
        </li>
      </ul>
      <h2>Phase 2: Format Selection</h2>

      <h3>✓ Choose the Right Format for Each Image Type</h3>
      <ul>
        <li>
          <strong>Photographs:</strong> Choose JPEG, WebP (lossy), or AVIF.
        </li>
        <li>
          <strong>Graphics with few colors:</strong> Choose PNG-8 or WebP (lossless).
        </li>
        <li>
          <strong>Graphics with many colors:</strong> Choose PNG-24 or WebP (lossless).
        </li>
        <li>
          <strong>Logos and icons:</strong> Use SVG whenever possible, or fallback to PNG.
        </li>
        <li>
          <strong>Images with transparency:</strong> Choose PNG or WebP with alpha channel.
        </li>
        <li>
          <strong>Simple animations:</strong> Use MP4/WebM video or WebP animation (avoid GIF).
        </li>
      </ul>

      <h3>✓ Implement Modern Format Delivery</h3>
      <ul>
        <li>
          <strong>Serve AVIF</strong> to browsers that support it (Chrome, Edge, Opera, Firefox).
        </li>
        <li>
          <strong>Serve WebP</strong> for most users (over 95% browser support).
        </li>
        <li>
          <strong>Offer JPEG/PNG as fallbacks</strong> for older browsers.
        </li>
        <li>
          <strong>Use the <code>picture</code> element</strong> to deliver the best format based on browser support.
        </li>
      </ul>

      <pre>
          <code>{`<picture>
  <source srcset="hero.avif" type="image/avif">
  <source srcset="hero.webp" type="image/webp">
  <img src="hero.jpg" alt="Hero image" width="1200" height="600">
</picture>`}</code>
        </pre>
      <h2>Phase 3: Compression and Optimization</h2>

      <h3>✓ Apply Appropriate Compression</h3>
      <ul>
        <li>
          <strong>Set JPEG quality to 80–85</strong> for most photos. This is the sweet spot where files stay small but quality holds up.
        </li>
        <li>
          <strong>Use JPEG quality 85–90</strong> for hero images or product photos. These are front-and-center, so quality matters more.
        </li>
        <li>
          <strong>Lower JPEG quality to 70–75</strong> for thumbnails and background images. Nobody's zooming in on these.
        </li>
        <li>
          <strong>Use lossless compression</strong> for logos, screenshots, and graphics with text. Lossy formats blur sharp edges.
        </li>
        <li>
          <strong>Export JPEGs only once.</strong> Every time you resave a JPEG, it loses more quality. Keep a high-quality source file and export fresh copies as needed.
        </li>
      </ul>

      <h3>✓ Use Advanced Compression Tools</h3>
      <ul>
        <li>
          <strong>MozJPEG</strong> for JPEGs. It usually saves 5–10% more than standard encoders with no visible quality loss.
        </li>
        <li>
          <strong>oxipng or pngquant</strong> for PNGs. I've seen these shrink files by 30–70% depending on the content.
        </li>
        <li>
          <strong>cwebp</strong> for WebP. Google's official encoder gives you fine control over lossy vs lossless.
        </li>
        <li>
          <strong>avifenc</strong> for AVIF. Encoding is slow (seriously, grab coffee), but the results are worth it for hero images.
        </li>
        <li>
          <strong>SVGO</strong> for SVG. Strips out cruft from design tools and optimizes paths without changing how they render.
        </li>
      </ul>

      <h3>✓ Automate Optimization</h3>
      <ul>
        <li>
          <strong>Add optimization to your build pipeline.</strong> Images should get processed automatically—don't rely on manual steps.
        </li>
        <li>
          <strong>Use image CDNs</strong> like Cloudinary or Cloudflare Images for on-the-fly optimization. They handle resizing and format conversion automatically.
        </li>
        <li>
          <strong>Set up CI/CD checks</strong> to block oversized images from being deployed. Nothing like a failed build to remind someone to optimize.
        </li>
        <li>
          <strong>Create presets for each image type</strong> (hero, product, thumbnail) with the right settings. Consistency matters.
        </li>
      </ul>
      <h2>Phase 4: Responsive Images</h2>

      <h3>✓ Implement srcset for Different Screen Sizes</h3>
      <ul>
        <li>
          <strong>Export several sizes for each image</strong> (at least 400px, 800px, 1200px, 1600px, 2000px).
        </li>
        <li>
          <strong>Use the <code>srcset</code> attribute</strong> so browsers pick the best size automatically.
        </li>
        <li>
          <strong>Add the <code>sizes</code> attribute</strong> to help browsers choose more efficiently.
        </li>
        <li>
          <strong>Offer 1x and 2x versions</strong> for retina and high-DPI screens.
        </li>
      </ul>

      <pre>
          <code>{`<img
  srcset="
    image-400.jpg 400w,
    image-800.jpg 800w,
    image-1200.jpg 1200w,
    image-1600.jpg 1600w
  "
  sizes="
    (max-width: 400px) 100vw,
    (max-width: 800px) 90vw,
    (max-width: 1200px) 80vw,
    1200px
  "
  src="image-800.jpg"
  alt="Responsive image"
  width="800"
  height="600"
>`}</code>
        </pre>

      <ArticleFigure
        src="/images/articles/srcset-sizes.svg"
        width={1000}
        height={470}
        alt="A phone, a tablet and a desktop monitor, each downloading a different image width: 400 pixels at 15 KB, 800 pixels at 52 KB and 1200 pixels at 117 KB."
        caption="With srcset the browser picks the smallest file that covers the slot. A phone on a 1× screen downloads about an eighth of what the desktop does."
      />

      <h3>✓ Use Art Direction When Needed</h3>
      <ul>
        <li>
          <strong>Provide different crops for different screens</strong> using the <code>picture</code> element.
        </li>
        <li>
          <strong>Show portrait crops on mobile</strong> and landscape crops on desktop.
        </li>
        <li>
          <strong>Highlight key content at each size</strong> (for example, zoom in on faces for mobile).
        </li>
      </ul>

      <pre>
          <code>{`<picture>
  <source media="(max-width: 600px)" srcset="hero-mobile.jpg">
  <source media="(max-width: 1200px)" srcset="hero-tablet.jpg">
  <img src="hero-desktop.jpg" alt="Hero image" width="1200" height="600">
</picture>`}</code>
        </pre>
      <h2>Phase 5: Loading Strategies</h2>

      <h3>✓ Implement Lazy Loading</h3>
      <ul>
        <li>
          <strong>Use native lazy loading</strong> (<code>loading="lazy"</code>) for all images below the fold. It's built into browsers now—no library needed.
        </li>
        <li>
          <strong>Don't lazy load above-the-fold images.</strong> Especially your LCP (Largest Contentful Paint) image. This is a common mistake that tanks performance scores.
        </li>
        <li>
          <strong>Set <code>loading="eager"</code></strong> for critical images to prioritize them explicitly.
        </li>
        <li>
          <strong>Use IntersectionObserver</strong> if you need more control over when images start loading (like "load when within 500px of viewport").
        </li>
        <li>
          <strong>Show placeholders or skeletons</strong> while lazy images load. Prevents jarring content shifts.
        </li>
      </ul>

      <h3>✓ Prioritize Critical Images</h3>
      <ul>
        <li>
          <strong>Preload your LCP image</strong> so it starts loading right away.
        </li>
      </ul>

      <pre>
          <code>{`<link rel="preload" as="image" href="hero.jpg">`}</code>
        </pre>

      <ul>
        <li>
          <strong>Add <code>fetchpriority="high"</code></strong> to important images.
        </li>
        <li>
          <strong>Don’t hide above-the-fold images</strong> with CSS or JavaScript at first load.
        </li>
        <li>
          <strong>Place critical image tags early in your HTML</strong> for faster discovery.
        </li>
      </ul>

      <h3>✓ Prevent Layout Shifts</h3>
      <ul>
        <li>
          <strong>Always set width and height attributes</strong> on <code>img</code> tags. Browsers use these to reserve space before the image loads.
        </li>
        <li>
          <strong>Use CSS <code>aspect-ratio</code></strong> to maintain proportions in responsive layouts without JavaScript.
        </li>
        <li>
          <strong>Reserve space for images</strong> before they load. Nothing's more annoying than text jumping around as images pop in.
        </li>
        <li>
          <strong>Don't add images dynamically</strong> unless you've reserved space for them. Your CLS score will thank you.
        </li>
      </ul>

      <AdSlot slot={ADSENSE_SLOTS.articleMidContent} layout="in-article" className="my-12" />

      <h2>Phase 6: Delivery and Caching</h2>

      <h3>✓ Use a CDN</h3>
      <ul>
        <li>
          <strong>Serve images from a CDN</strong> to lower latency for users worldwide.
        </li>
        <li>
          <strong>Pick a CDN with image optimization features</strong>—automatic resizing and format conversion saves time.
        </li>
        <li>
          <strong>Enable HTTP/2 or HTTP/3</strong> for faster loading of many images.
        </li>
        <li>
          <strong>Consider a separate domain for images</strong> to avoid sending cookies.
        </li>
      </ul>

      <h3>✓ Set Optimal Cache Headers</h3>
      <ul>
        <li>
          <strong>Cache images for one year</strong>: <code>Cache-Control: public, max-age=31536000, immutable</code>.
        </li>
        <li>
          <strong>Add the <code>immutable</code> directive</strong> to avoid unnecessary revalidation.
        </li>
        <li>
          <strong>Use version numbers or hashes</strong> in filenames for easy cache busting.
        </li>
        <li>
          <strong>Keep image URLs consistent</strong> to maximize browser caching.
        </li>
      </ul>

      <h3>✓ Enable Compression</h3>
      <ul>
        <li>
          <strong>Enable Brotli compression</strong> for HTML, CSS, and JS (not for images—they’re already compressed).
        </li>
        <li>
          <strong>Don’t re-compress images</strong> with gzip or Brotli—it wastes CPU and doesn’t help.
        </li>
        <li>
          <strong>Serve pre-compressed assets</strong> when you can to lighten server load.
        </li>
      </ul>
      <h2>Phase 7: Accessibility and SEO</h2>

      <h3>✓ Provide Descriptive Alt Text</h3>
      <ul>
        <li>
          <strong>Write clear, meaningful alt text</strong> that describes the image and its context.
        </li>
        <li>
          <strong>Keep alt text short</strong> (under 125 characters for screen readers).
        </li>
        <li>
          <strong>Use empty <code>alt=""</code></strong> for purely decorative images.
        </li>
        <li>
          <strong>Avoid starting with "image of"</strong>—screen readers already announce images.
        </li>
      </ul>

      <h3>✓ Optimize for SEO</h3>
      <ul>
        <li>
          <strong>Use descriptive filenames</strong> (e.g., <code>red-running-shoes.jpg</code> instead of <code>IMG_1234.jpg</code>).
        </li>
        <li>
          <strong>Add structured data</strong> (schema.org) for product images.
        </li>
        <li>
          <strong>Create an image sitemap</strong> to help search engines find your images.
        </li>
        <li>
          <strong>Include descriptive text around images</strong> to give search engines more context.
        </li>
      </ul>

      <h3>✓ Support Dark Mode</h3>
      <ul>
        <li>
          <strong>Offer dark mode versions</strong> for images with light backgrounds.
        </li>
        <li>
          <strong>Use the <code>picture</code> element</strong> with <code>prefers-color-scheme</code> to switch images automatically.
        </li>
      </ul>

      <pre>
          <code>{`<picture>
  <source srcset="logo-dark.png" media="(prefers-color-scheme: dark)">
  <img src="logo-light.png" alt="Company logo">
</picture>`}</code>
        </pre>
      <h2>Phase 8: Monitoring and Maintenance</h2>

      <h3>✓ Monitor Performance Metrics</h3>
      <ul>
        <li>
          <strong>Track Core Web Vitals</strong> using Google Search Console and real user monitoring tools.
        </li>
        <li>
          <strong>Keep LCP (Largest Contentful Paint)</strong> under 2.5 seconds.
        </li>
        <li>
          <strong>Keep CLS (Cumulative Layout Shift)</strong> under 0.1.
        </li>
        <li>
          <strong>Measure total page weight</strong> and see how much is from images.
        </li>
        <li>
          <strong>Set up alerts</strong> if pages exceed your weight targets.
        </li>
      </ul>

      <h3>✓ Regular Audits</h3>
      <ul>
        <li>
          <strong>Run monthly audits</strong> with Google PageSpeed Insights.
        </li>
        <li>
          <strong>Look for unoptimized images</strong> in your CMS or upload folders.
        </li>
        <li>
          <strong>Spot opportunities to upgrade formats</strong> (like converting old JPEGs to WebP).
        </li>
        <li>
          <strong>Check new content</strong> for compliance with your optimization guidelines.
        </li>
        <li>
          <strong>Test on real devices and networks</strong> regularly.
        </li>
      </ul>

      <h3>✓ Continuous Improvement</h3>
      <ul>
        <li>
          <strong>Keep up with new formats</strong> and techniques (like AVIF, JPEG XL).
        </li>
        <li>
          <strong>Try new optimization tools</strong> as they’re released.
        </li>
        <li>
          <strong>Experiment with quality settings</strong> and monitor the results.
        </li>
        <li>
          <strong>Run A/B tests on image optimization</strong> to see real business impact.
        </li>
      </ul>
      <h2>Phase 9: Common Pitfalls to Avoid</h2>

      <h3>⚠️ Don't Make These Mistakes</h3>
      <ul>
        <li>
          <strong>❌ Using PNG for photographs</strong> → Choose JPEG, WebP, or AVIF instead.
        </li>
        <li>
          <strong>❌ Using JPEG for logos/graphics</strong> → Choose PNG, SVG, or WebP lossless.
        </li>
        <li>
          <strong>❌ Scaling images with CSS/HTML</strong> → Resize images to match their display size.
        </li>
        <li>
          <strong>❌ Lazy loading above-the-fold images</strong> → Never lazy load your LCP image.
        </li>
        <li>
          <strong>❌ Omitting width/height attributes</strong> → Always specify dimensions to prevent layout shifts.
        </li>
        <li>
          <strong>❌ Over-compressing product images</strong> → Quality below 75 can hurt conversions.
        </li>
        <li>
          <strong>❌ Serving only modern formats</strong> → Always provide fallbacks for older browsers.
        </li>
        <li>
          <strong>❌ Not testing on mobile</strong> → With 60%+ of traffic on mobile, always test there first.
        </li>
        <li>
          <strong>❌ Skipping accessibility</strong> → Alt text is essential, not optional.
        </li>
        <li>
          <strong>❌ Using GIF for animations</strong> → Use MP4/WebM video or WebP animation instead.
        </li>
      </ul>
      <h2>Quick Reference Checklist</h2>

      <div className="note my-8">
        <h3>
          Essential Image Optimization Checklist
        </h3>
        <div>
          <div>
            <h4>Format Selection</h4>
            <ul className="list-none! pl-0!">
              <li>☐ Choose appropriate format for content type</li>
              <li>☐ Serve WebP/AVIF with JPEG/PNG fallbacks</li>
              <li>☐ Use SVG for logos and icons when possible</li>
            </ul>
          </div>
          <div>
            <h4>Compression</h4>
            <ul className="list-none! pl-0!">
              <li>☐ JPEG quality 80-85 for most photos</li>
              <li>☐ Use advanced tools (MozJPEG, oxipng)</li>
              <li>☐ Remove unnecessary metadata</li>
            </ul>
          </div>
          <div>
            <h4>Sizing & Delivery</h4>
            <ul className="list-none! pl-0!">
              <li>☐ Resize images to display dimensions</li>
              <li>☐ Implement srcset for responsive images</li>
              <li>☐ Serve images from CDN</li>
            </ul>
          </div>
          <div>
            <h4>Loading Strategy</h4>
            <ul className="list-none! pl-0!">
              <li>☐ Lazy load below-the-fold images</li>
              <li>☐ Preload LCP image</li>
              <li>☐ Include width/height to prevent CLS</li>
            </ul>
          </div>
          <div>
            <h4>Accessibility & SEO</h4>
            <ul className="list-none! pl-0!">
              <li>☐ Add descriptive alt text</li>
              <li>☐ Use meaningful filenames</li>
              <li>☐ Set proper cache headers (1 year)</li>
            </ul>
          </div>
          <div>
            <h4>Monitoring</h4>
            <ul className="list-none! pl-0!">
              <li>☐ Track Core Web Vitals</li>
              <li>☐ Monitor page weight and image contribution</li>
              <li>☐ Run regular performance audits</li>
            </ul>
          </div>
        </div>
      </div>
      <h2>Conclusion</h2>
      <p>
        Image optimization isn't something you do once and forget. It's a workflow that starts when you create an image and continues through delivery, monitoring, and updates. But set it up right—automate where you can, monitor what matters—and it runs itself.
      </p>
      <p>
        Start with the fundamentals: compression, lazy loading, and correct dimensions. Then layer on modern formats, responsive images, and automation. Small improvements across dozens of images add up fast.
      </p>
      <p>
        Better Core Web Vitals, improved SEO, faster load times, higher conversions—the payoff is real. Put in the work once, reap the benefits forever.
      </p>
      <h2>Sources and References</h2>
      <div className="note">
          <p>
            This checklist references industry best practices and authoritative guidelines:
          </p>
          <ol>
            <li>
              <strong>Google Developers (2024).</strong> "Core Web Vitals." Official documentation for LCP, CLS, and INP optimization.{" "}
              <a href="https://web.dev/articles/vitals" target="_blank" rel="noopener noreferrer">
                web.dev/articles/vitals
              </a>
            </li>
            <li>
              <strong>MDN Web Docs (2024).</strong> "Responsive images." Technical guide for srcset and picture element implementation.{" "}
              <a href="https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images" target="_blank" rel="noopener noreferrer">
                developer.mozilla.org
              </a>
            </li>
            <li>
              <strong>HTTP Archive (2024).</strong> "Page Weight Report." Statistics on image contribution to page weight.{" "}
              <a href="https://almanac.httparchive.org/en/2024/page-weight" target="_blank" rel="noopener noreferrer">
                almanac.httparchive.org
              </a>
            </li>
            <li>
              <strong>Mozilla ImageOptim (2024).</strong> "MozJPEG." Open-source JPEG encoder achieving 5-10% better compression.{" "}
              <a href="https://github.com/mozilla/mozjpeg" target="_blank" rel="noopener noreferrer">
                github.com/mozilla/mozjpeg
              </a>
            </li>
            <li>
              <strong>Cloudinary (2024).</strong> "Image Optimization Best Practices." Comprehensive industry guide to image optimization techniques.{" "}
              <a href="https://cloudinary.com/blog/image-optimization" target="_blank" rel="noopener noreferrer">
                cloudinary.com
              </a>
            </li>
            <li>
              <strong>Can I Use (2024).</strong> Browser support data for modern image formats and loading attributes.{" "}
              <a href="https://caniuse.com/" target="_blank" rel="noopener noreferrer">
                caniuse.com
              </a>
            </li>
          </ol>
        </div>
    </ArticleLayout>
  );
}
