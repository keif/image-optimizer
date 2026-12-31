import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { ARTICLES, formatDate, headingIds } from './articles.ts';

test('every listed guide has a page, and every page is listed', () => {
  const dir = new URL('../app/articles/', import.meta.url);
  const pages = readdirSync(dir).filter((name) => existsSync(new URL(`${name}/page.tsx`, dir)));
  assert.deepEqual(pages.sort(), ARTICLES.map((a) => a.slug).sort());
});

test('headingIds makes readable ids', () => {
  assert.deepEqual(headingIds(["Why AVIF didn't win", 'What’s next?', 'PNG vs WebP (and more)']), [
    'why-avif-didnt-win',
    'whats-next',
    'png-vs-webp-and-more',
  ]);
});

test('headingIds stays unique for repeated, clashing and empty headings', () => {
  const ids = headingIds(['Tips', 'Tips', 'Tips 2', '', '???']);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.every(Boolean));
});

test('formatDate keeps the day in any time zone', () => {
  assert.equal(formatDate('2025-10-22'), 'October 22, 2025');
});
