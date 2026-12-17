import assert from 'node:assert/strict';
import { test } from 'node:test';
import { basicAuthOk, feedTsv, weightCell, weightKeys, type FeedRow } from './merchant.ts';

// Invented rows and weights: real prices and weights never go into this public repo.
const row = (over: Partial<FeedRow> = {}): FeedRow => ({
  id: 'KU99-01',
  title: 'Test tip',
  description: 'A test\tdescription\nwith breaks',
  link: 'https://example.com/en/a',
  image: 'https://example.com/a.webp',
  price: '12.00',
  brand: 'Kervan',
  weightKey: 'sku:KU99-01-K',
  ...over,
});

test('feedTsv writes the header and one clean line per row', () => {
  const out = feedTsv(
    [row(), row({ id: 'kp-00000001', weightKey: 'part-a' })],
    new Map([['sku:KU99-01-K', 3.456]]),
  );
  const lines = out.slice(0, -1).split('\n');
  assert.equal(lines.length, 3);
  assert.equal(lines[0].split('\t').length, 11);
  const a = lines[1].split('\t');
  assert.equal(a.length, 11);
  assert.equal(a[2], 'A test description with breaks');
  assert.equal(a[7], '12.00 USD');
  assert.equal(a[10], '3.46 kg');
  assert.equal(lines[2].split('\t')[10], '');
});

test('feedTsv writes a TL row in TRY and anything else in USD', () => {
  const cur = (currency?: string) =>
    feedTsv([row({ currency })], new Map())
      .split('\n')[1]
      .split('\t')[7];
  assert.equal(cur('TRY'), '12.00 TRY');
  assert.equal(cur('USD'), '12.00 USD');
  assert.equal(cur(undefined), '12.00 USD');
  assert.equal(cur('EUR\tX'), '12.00 USD');
});

test('weightCell rejects missing, zero and non-finite weights', () => {
  assert.equal(weightCell(undefined), '');
  assert.equal(weightCell(0), '');
  assert.equal(weightCell(Number.NaN), '');
  assert.equal(weightCell(2), '2 kg');
});

test('weightKeys splits SKU codes from part keys', () => {
  const k = weightKeys([row(), row({ weightKey: 'part-a' }), row({ weightKey: null }), row()]);
  assert.deepEqual(k, { skus: ['KU99-01-K'], parts: ['part-a'] });
});

test('basicAuthOk needs configured credentials and an exact match', () => {
  const h = (s: string) => `Basic ${btoa(s)}`;
  assert.equal(basicAuthOk(h('u:p'), 'u', 'p'), true);
  assert.equal(basicAuthOk(h('u:p:x'), 'u', 'p:x'), true);
  assert.equal(basicAuthOk(h('u:q'), 'u', 'p'), false);
  assert.equal(basicAuthOk(h('v:p'), 'u', 'p'), false);
  assert.equal(basicAuthOk(h('u:p'), undefined, undefined), false);
  assert.equal(basicAuthOk(h(':'), '', ''), false);
  assert.equal(basicAuthOk(null, 'u', 'p'), false);
  assert.equal(basicAuthOk('Basic !!!', 'u', 'p'), false);
});
