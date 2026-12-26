import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  clampSide,
  dataFiles,
  DEFAULT_PACKING,
  describePackError,
  filled,
  isTooBig,
  missingLaterSheets,
  repeatedNames,
  suggestSheetFix,
} from './sprites.ts';

const file = (extension: string, content = 'x') => ({ content, extension, mimeType: 'text/plain' });

test('dataFiles never gives two files the same name, and skips empty entries', () => {
  const names = dataFiles({
    json: file('.json'),
    unity: file('.json'),
    sparrow: file('.xml'),
    xml: file('.xml'),
    texturepacker: file('.xml'),
    css: file('.css', ''),
    csv: null,
  }).map((f) => f.name);

  assert.equal(new Set(names).size, 6);
  assert.ok(names.includes('spritesheet-sparrow.xml'));
  assert.ok(names.includes('spritesheet.css'));
  // The plain XML and JSON formats keep the plain name
  assert.ok(names.includes('spritesheet.xml'));
  assert.ok(names.includes('spritesheet-unity.json'));
  assert.deepEqual(dataFiles({ json: file('.json') }).map((f) => f.name), ['spritesheet.json']);
  assert.deepEqual(dataFiles({}), []);
});

test('clampSide keeps sizes within the API limits', () => {
  assert.deepEqual(
    ['', 'abc', '0', '-5', '255', '256', '1024', '12288', '99999'].map(clampSide),
    [2048, 2048, 256, 256, 256, 256, 1024, 12288, 12288]
  );
});

test('filled weighs sheets by size', () => {
  assert.equal(filled([]), 0);
  assert.equal(filled([{ width: 0, height: 0, efficiency: 0 }]), 0);
  assert.equal(
    filled([
      { width: 100, height: 100, efficiency: 1 },
      { width: 100, height: 300, efficiency: 0.2 },
    ]),
    0.4
  );
});

test('isTooBig counts the whole upload, not each file', () => {
  const mb = (n: number) => ({ name: 'a.png', size: n * 1024 * 1024 });
  assert.equal(isTooBig([]), false);
  assert.equal(isTooBig([mb(19)]), false);
  assert.equal(isTooBig([mb(20)]), true);
  assert.equal(isTooBig([mb(11), mb(11)]), true);
});

test('missingLaterSheets only matters when there is more than one sheet', () => {
  assert.deepEqual(missingLaterSheets(['json', 'unity', 'sparrow'], 1), []);
  assert.deepEqual(missingLaterSheets(['json', 'unity', 'sparrow'], 2), ['unity', 'sparrow']);
});

test('repeatedNames lists each repeated name once', () => {
  const named = (...names: string[]) => names.map((name) => ({ name }));
  assert.deepEqual(repeatedNames([]), []);
  assert.deepEqual(repeatedNames(named('a.png', 'b.png', 'A.png')), []);
  assert.deepEqual(repeatedNames(named('a.png', 'b.png', 'a.png', 'a.png', 'b.png')), ['a.png', 'b.png']);
});

test('suggestSheetFix offers one change, until none is left', () => {
  assert.equal(suggestSheetFix({ ...DEFAULT_PACKING, powerOfTwo: true })?.options.powerOfTwo, false);
  assert.equal(suggestSheetFix(DEFAULT_PACKING)?.options.compressionQuality, 'best');
  assert.equal(suggestSheetFix({ ...DEFAULT_PACKING, compressionQuality: 'best' }), null);
});

test('describePackError uses the words on the page', () => {
  assert.equal(
    describePackError(
      new Error(
        "Failed to pack sprites: failed to pack sprites - largest sprite 'boss.png' is 3000x2500 pixels, but max sheet dimensions are 2048x2048. Try increasing maxWidth and maxHeight to 3584x3072"
      )
    ),
    "boss.png is 3000 × 2500, which doesn't fit on a 2048 × 2048 sheet. Set the max size to 3584 × 3072."
  );
  assert.match(
    describePackError(new Error("Failed to pack sprites: frame 'gap.png' is fully transparent after trimming.")),
    /^gap\.png is completely transparent/
  );
  assert.match(describePackError(new Error('Failed to pack sprites: too many atlas splits - x')), /more than 10 sheets/);
  assert.equal(describePackError(new Error('Failed to parse XML: EOF')), 'Failed to parse XML: EOF.');
  assert.equal(describePackError(new TypeError('Failed to fetch')), "We couldn't get an answer from the server.");
  assert.equal(describePackError(undefined), 'Something went wrong on our side.');
});
