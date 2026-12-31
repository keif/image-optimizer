import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handOffImage, takeImage } from './handoff.ts';

test('an image is handed over once', () => {
  assert.equal(takeImage(), null);
  const file = new File(['x'], 'a.png');
  handOffImage(file);
  assert.equal(takeImage(), file);
  assert.equal(takeImage(), null);
});
