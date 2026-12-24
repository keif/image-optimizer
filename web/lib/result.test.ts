import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describeError, enlargeIgnored, formatBytes, formatName, sizeChange, suggestFix } from './result.ts';

test('formatBytes, including zero, NaN and unit boundaries', () => {
  assert.deepEqual(
    [0, -5, NaN, 512, 1536, 20480, 1048575, 1048576, 1887436].map(formatBytes),
    ['0 bytes', '0 bytes', '0 bytes', '512 bytes', '1.5 KB', '20 KB', '1.0 MB', '1.0 MB', '1.8 MB']
  );
});

test('formatName', () => {
  assert.deepEqual(['webp', 'JPG', 'avif', 'tiff', ''].map(formatName), ['WebP', 'JPEG', 'AVIF', 'TIFF', '']);
});

test('sizeChange never reports growth as smaller', () => {
  assert.deepEqual(sizeChange(100, 23), { kind: 'smaller', ratio: 0.23, label: '77% smaller' });
  assert.deepEqual(sizeChange(100, 128), { kind: 'larger', ratio: 1.28, label: '28% larger' });
  assert.equal(sizeChange(1000, 999).label, 'Under 1% smaller');
  assert.equal(sizeChange(1000, 1001).label, 'Under 1% larger');
  assert.equal(sizeChange(100, 100).kind, 'same');
  assert.equal(sizeChange(0, 50).kind, 'same');
  assert.equal(sizeChange(NaN, 50).kind, 'same');
});

test('suggestFix picks the likeliest cause first and keeps other options', () => {
  const jpeg = { format: 'jpeg', width: 100 };
  const lossless = suggestFix({ quality: 98, losslessMode: true, forceSRGB: true }, jpeg);
  assert.equal(lossless?.label, 'Turn off lossless');
  assert.equal(lossless?.options.losslessMode, false);
  assert.equal(lossless?.options.forceSRGB, true);

  const upscaled = suggestFix({ quality: 98, width: 200 }, { format: 'jpeg', width: 200 }, 100);
  assert.equal(upscaled?.label, 'Use the original size');
  assert.equal(upscaled?.options.width, undefined);

  // An untouched photo stored sideways reports a wider width, but nobody resized it
  assert.equal(suggestFix({ quality: 80 }, { format: 'jpeg', width: 4000 }, 3000)?.label, 'Try WebP');
  // The WebP lossless setting is ignored for other formats
  assert.equal(suggestFix({ quality: 98, lossless: true }, jpeg)?.label, 'Try quality 80');
  assert.equal(suggestFix({ lossless: true }, { format: 'webp', width: 1 })?.label, 'Turn off lossless');

  // Lossless changes nothing useful for PNG and GIF
  assert.equal(suggestFix({ losslessMode: true }, { format: 'png', width: 1 })?.label, 'Try WebP');
  assert.equal(suggestFix({ losslessMode: true }, { format: 'gif', width: 1 })?.label, 'Try WebP');
  assert.equal(suggestFix({ losslessMode: true }, { format: 'avif', width: 1 })?.label, 'Turn off lossless');

  assert.equal(suggestFix({ quality: 98 }, jpeg)?.options.quality, 80);
  assert.equal(suggestFix({ quality: 80 }, jpeg)?.options.format, 'webp');
  // PNG and GIF ignore quality, so changing it wouldn't help
  assert.equal(suggestFix({ quality: 98 }, { format: 'png', width: 1 })?.options.format, 'webp');
  assert.equal(suggestFix({}, { format: 'webp', width: 1 })?.options.quality, 60);
  assert.equal(suggestFix({ quality: 40 }, { format: 'webp', width: 1 }), null);
});

test('enlargeIgnored only when a bigger size was asked for and nothing changed', () => {
  const original = { width: 400, height: 300 };
  assert.equal(enlargeIgnored({ width: 800 }, original, original), true);
  assert.equal(enlargeIgnored({ height: 600 }, original, original), true);
  assert.equal(enlargeIgnored({}, original, original), false);
  assert.equal(enlargeIgnored({ width: 400, height: 300 }, original, original), false);
  // Wider but shorter is padded, so the size did change
  assert.equal(enlargeIgnored({ width: 800, height: 100 }, original, { width: 800, height: 100 }), false);
});

test('describeError hides browser internals and keeps API messages', () => {
  assert.equal(describeError(new TypeError('Failed to fetch')), "We couldn't get an answer from the server.");
  assert.equal(describeError(new SyntaxError('Unexpected token <')), "We couldn't get an answer from the server.");
  assert.equal(describeError(new Error('Rate limit exceeded')), 'Rate limit exceeded.');
  assert.equal(describeError(new Error('Too big.')), 'Too big.');
  assert.equal(describeError(undefined), 'Something went wrong on our side.');
});
