import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adsenseLoaded } from './adsense.ts';

test('adsenseLoaded is true only after the AdSense script runs', () => {
  assert.equal(adsenseLoaded(Object.assign([], { loaded: true })), true);
  assert.equal(adsenseLoaded({ loaded: true }), true);
});

test('adsenseLoaded is false while the script is missing or blocked', () => {
  assert.equal(adsenseLoaded(undefined), false);
  assert.equal(adsenseLoaded(null), false);
  assert.equal(adsenseLoaded([]), false);
  assert.equal(adsenseLoaded([{}]), false);
  assert.equal(adsenseLoaded({ loaded: 'true' }), false);
  assert.equal(adsenseLoaded({ loaded: 1 }), false);
});
