import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countBucket, formatLabel, savingsBucket } from './analytics.ts';

// Env is read when the module loads, so each config scenario imports a fresh copy.
async function load(env: Record<string, string | undefined>) {
  const keys = ['NODE_ENV', 'NEXT_PUBLIC_UMAMI_HOST', 'NEXT_PUBLIC_UMAMI_WEBSITE_ID', 'NEXT_PUBLIC_UMAMI_SCRIPT_NAME'];
  const saved = Object.fromEntries(keys.map((k) => [k, process.env[k]]));
  for (const k of keys) {
    if (env[k] === undefined) delete process.env[k];
    else process.env[k] = env[k];
  }
  try {
    return await import(`./analytics.ts?${Math.random()}`);
  } finally {
    for (const k of keys) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
}

const on = {
  NODE_ENV: 'production',
  NEXT_PUBLIC_UMAMI_HOST: 'https://stats.example.com/',
  NEXT_PUBLIC_UMAMI_WEBSITE_ID: 'site-id',
};

test('production with host and website id renders the Umami tag and recorder', async () => {
  const m = await load(on);
  assert.equal(m.ANALYTICS_ENABLED, true);
  assert.equal(m.analyticsScript.src, 'https://stats.example.com/script.js');
  assert.equal(m.analyticsScript.attrs['data-website-id'], 'site-id');
  assert.equal(m.analyticsScript.attrs['data-domains'], 'sosquishy.io');
  assert.equal(m.analyticsScript.attrs['data-exclude-search'], 'true');
  assert.equal(m.analyticsScript.attrs['data-exclude-hash'], 'true');
  assert.equal(m.analyticsScript.attrs['data-do-not-track'], 'true');
  assert.deepEqual(m.recorderConfig, {
    src: 'https://stats.example.com/recorder.js',
    websiteId: 'site-id',
    domain: 'sosquishy.io',
  });
});

test('custom script name is honored', async () => {
  const m = await load({ ...on, NEXT_PUBLIC_UMAMI_SCRIPT_NAME: ' u.js ' });
  assert.equal(m.analyticsScript.src, 'https://stats.example.com/u.js');
});

for (const [name, env] of [
  ['non-production', { ...on, NODE_ENV: 'development' }],
  ['missing host', { ...on, NEXT_PUBLIC_UMAMI_HOST: '' }],
  ['missing website id', { ...on, NEXT_PUBLIC_UMAMI_WEBSITE_ID: '' }],
  ['nothing set', { NODE_ENV: 'production' }],
] as const) {
  test(`off (no script, no recorder): ${name}`, async () => {
    const m = await load(env);
    assert.equal(m.ANALYTICS_ENABLED, false);
    assert.equal(m.analyticsScript, null);
    assert.equal(m.recorderConfig, null);
    assert.doesNotThrow(() => m.trackEvent('x', { a: 1 }));
    assert.doesNotThrow(() => m.loadAnalytics());
  });
}

test('countBucket', () => {
  assert.deepEqual([0, 1, 2, 5, 6, 20, 21].map(countBucket), ['1', '1', '2-5', '2-5', '6-20', '6-20', '21+']);
});

test('savingsBucket, including zero and negative original size', () => {
  assert.equal(savingsBucket(100, 90), 'under_25');
  assert.equal(savingsBucket(100, 75), '25-50');
  assert.equal(savingsBucket(100, 50), '50-75');
  assert.equal(savingsBucket(100, 25), 'over_75');
  assert.equal(savingsBucket(0, 0), 'under_25');
  assert.equal(savingsBucket(-5, 1), 'under_25');
});

test('formatLabel', () => {
  assert.equal(formatLabel('JPG'), 'jpeg');
  assert.equal(formatLabel('WebP'), 'webp');
  assert.equal(formatLabel(undefined), 'other');
  assert.equal(formatLabel("'; DROP TABLE x;--"), 'other');
});
