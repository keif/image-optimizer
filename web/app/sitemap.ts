import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const SITE = 'https://sosquishy.io';

// Routes are discovered from app/**/page.tsx so new pages are listed without edits here.
function routes(dir: string, base = ''): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) return routes(path.join(dir, e.name), `${base}/${e.name}`);
    return /^page\.(tsx|mdx?)$/.test(e.name) ? [base || '/'] : [];
  });
}

export default function sitemap(): MetadataRoute.Sitemap {
  return routes(path.join(process.cwd(), 'app'))
    .filter((r) => r !== '/feedback') // thin form page, nothing worth ranking
    .sort()
    .map((r) => ({ url: `${SITE}${r}` }));
}
