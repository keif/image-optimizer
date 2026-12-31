import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { handOffImage, takeImage } from './handoff.ts';

const original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
const stub = (value: unknown) => Object.defineProperty(globalThis, 'sessionStorage', { value, configurable: true });

let store: Map<string, string>;
beforeEach(() => {
  store = new Map();
  stub({
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  });
});
afterEach(() => {
  if (original) Object.defineProperty(globalThis, 'sessionStorage', original);
  else Reflect.deleteProperty(globalThis, 'sessionStorage');
});

test('an image is handed over once', () => {
  assert.equal(takeImage(), null);
  const file = new File(['x'], 'a.png');
  handOffImage(file);
  assert.equal(takeImage(), file);
  assert.equal(takeImage(), null);
});

test('an image wiped by a full page load is reported once', () => {
  handOffImage(new File(['x'], 'a.png'));
  const afterLoad = new Map(store);
  takeImage(); // empties memory, as a page load would
  store = afterLoad;
  assert.equal(takeImage(), 'lost');
  assert.equal(takeImage(), null);
});

test('the image still carries over when storage is blocked', () => {
  const blocked = () => {
    throw new Error('blocked');
  };
  stub({ getItem: blocked, setItem: blocked, removeItem: blocked });
  const file = new File(['x'], 'a.png');
  handOffImage(file);
  assert.equal(takeImage(), file);
  assert.equal(takeImage(), null);
});
