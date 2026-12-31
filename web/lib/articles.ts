/** The guides, newest first. Titles here are also each page's heading. */
export const ARTICLES = [
  {
    slug: 'compression-tests',
    title: 'We squished three images in four formats',
    excerpt: 'A photo, a screenshot and an illustration saved as JPEG, PNG, WebP and AVIF, with every file size we got and how to repeat the test.',
    date: '2026-12-30',
    readTime: '4 min read',
    category: 'Tests',
  },
  {
    slug: 'what-are-sprite-sheets',
    title: 'What Are Sprite Sheets? Complete Guide for Web & Game Developers',
    excerpt: 'What a sprite sheet is, how the browser or game engine reads one, and code for icons and character animation.',
    date: '2025-10-22',
    readTime: '9 min read',
    category: 'Sprite sheets',
  },
  {
    slug: 'sprite-sheets-vs-individual-images',
    title: 'Sprite Sheets vs Individual Images: Performance Analysis',
    excerpt: 'When one packed sheet still beats separate files, and when it does not: requests, file size, memory and workflow for web apps and games.',
    date: '2025-10-22',
    readTime: '11 min read',
    category: 'Sprite sheets',
  },
  {
    slug: 'sprite-sheet-optimization',
    title: 'Sprite Sheet Optimization Best Practices',
    excerpt: 'How packing works, which format to export, how far to compress, and how to automate all of it.',
    date: '2025-10-22',
    readTime: '10 min read',
    category: 'Sprite sheets',
  },
  {
    slug: 'image-formats-explained',
    title: 'Image Formats Explained: JPEG, PNG, WebP, AVIF & GIF',
    excerpt: 'What each format is good at, where it falls short, and one photo saved four ways.',
    date: '2025-10-22',
    readTime: '8 min read',
    category: 'Formats',
  },
  {
    slug: 'web-performance-guide',
    title: 'How Image Optimization Improves Website Performance',
    excerpt: 'How image size affects loading, Core Web Vitals and visitors on slow connections, and what to fix first.',
    date: '2025-10-22',
    readTime: '10 min read',
    category: 'Performance',
  },
  {
    slug: 'compression-guide',
    title: 'Understanding Lossy vs Lossless Compression',
    excerpt: 'What each kind of compression throws away, with side-by-side crops at different quality settings.',
    date: '2025-10-22',
    readTime: '7 min read',
    category: 'Compression',
  },
  {
    slug: 'best-practices',
    title: 'Image Optimization Best Practices: Complete Checklist',
    excerpt: 'A checklist for formats, compression, responsive images, lazy loading and CDNs.',
    date: '2025-10-22',
    readTime: '12 min read',
    category: 'Checklist',
  },
] as const;

export type ArticleSlug = (typeof ARTICLES)[number]['slug'];

export function findArticle(slug: ArticleSlug) {
  return ARTICLES.find((a) => a.slug === slug)!;
}

/** Dates are plain days, so format them in UTC or they slip back a day in the Americas. */
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', day: 'numeric', year: 'numeric' });
}

/** Turns headings into unique ids for in-page links. */
export function headingIds(headings: string[]): string[] {
  const used = new Set<string>();
  return headings.map((text) => {
    const base =
      text
        .toLowerCase()
        .replace(/['’]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'section';
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return id;
  });
}
