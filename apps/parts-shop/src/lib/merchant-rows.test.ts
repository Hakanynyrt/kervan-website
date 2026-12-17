import assert from 'node:assert/strict';
import { test } from 'node:test';
import { merchantRow, pathHash } from './merchant-rows.ts';

// Invented values only.
const product = (over: Record<string, unknown> = {}) => ({
  '@type': 'Product',
  name: 'Test part',
  description: 'Desc',
  url: 'https://example.com/en/x',
  image: 'https://example.com/x.webp',
  brand: { '@type': 'Brand', name: 'Kervan' },
  offers: { '@type': 'Offer', price: '10.50', priceCurrency: 'USD' },
  ...over,
});

test('merchantRow takes a priced USD Product', () => {
  const r = merchantRow([{ '@type': 'BreadcrumbList' }, product()], '/x', 'part-a');
  assert.deepEqual(r, {
    id: `kp-${pathHash('/x')}`,
    title: 'Test part',
    description: 'Desc',
    link: 'https://example.com/en/x',
    image: 'https://example.com/x.webp',
    price: '10.50',
    currency: 'USD',
    brand: 'Kervan',
    weightKey: 'part-a',
  });
});

test('merchantRow uses the Kervan code as id', () => {
  assert.equal(merchantRow([product({ sku: 'KU99-01' })], '/x', null)?.id, 'KU99-01');
});

test("merchantRow takes a Turkish page's TL offer as it is", () => {
  const r = merchantRow(
    [product({ offers: { price: '1234.5', priceCurrency: 'TRY' } })],
    '/x',
    null,
  );
  assert.equal(r?.price, '1234.50');
  assert.equal(r?.currency, 'TRY');
});

test('merchantRow skips pages without a USD or TL offer or a picture', () => {
  assert.equal(merchantRow([{ '@type': 'WebPage' }], '/x', null), null);
  assert.equal(
    merchantRow([product({ offers: { price: '1', priceCurrency: 'EUR' } })], '/x', null),
    null,
  );
  assert.equal(merchantRow([product({ image: undefined })], '/x', null), null);
  assert.equal(
    merchantRow([product({ offers: { price: '0', priceCurrency: 'USD' } })], '/x', null),
    null,
  );
  assert.equal(merchantRow(undefined, '/x', null), null);
});

test('pathHash is stable and 8 hex digits', () => {
  assert.equal(pathHash('/x'), pathHash('/x'));
  assert.notEqual(pathHash('/x'), pathHash('/y'));
  assert.match(pathHash('/kirici/a/b'), /^[0-9a-f]{8}$/);
});
