import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  publicExtras,
  publicProfile,
  toPublicCatalog,
  type FamilyRow,
  type FitRow,
  type SkuRow,
} from './public.ts';

const attrs = (d: number, extra: Record<string, unknown> = {}) =>
  JSON.stringify({
    diameterMm: d,
    collarDiameterMm: null,
    key: { count: 1, thicknessMm: null, slotLengthMm: null, backEndToSlotMm: null, slotEnd: null },
    rear: { step: null, diameterMm: null },
    ...extra,
  });

const families: FamilyRow[] = [
  { id: 1, code: 'KU150-01', attrs: attrs(150), popular_tier: null },
  { id: 2, code: 'KU135-01', attrs: attrs(135, { secretNote: 'x' }), popular_tier: 2 },
  { id: 3, code: 'KU100-01', attrs: attrs(100), popular_tier: 1 },
  { id: 4, code: 'KU120-01', attrs: attrs(120), popular_tier: null },
];
const sku = (family_id: number, code: string, over: Partial<SkuRow> = {}): SkuRow => ({
  family_id,
  code,
  tip_type: 'chisel',
  length_min_mm: 1000,
  length_max_mm: null,
  weight_min_kg: null,
  weight_max_kg: null,
  tip_angle_deg: null,
  price_usd_net_cents: null,
  stock_qty: 0,
  lead_time_days: null,
  ...over,
});
const skus: SkuRow[] = [
  sku(1, 'KU150-01-C'),
  sku(2, 'KU135-01-C', { stock_qty: 3 }),
  sku(2, 'KU135-01-X', { tip_type: 'laser' }),
  sku(3, 'KU100-01-M', { tip_type: 'moil', lead_time_days: 10 }),
];
const fits: FitRow[] = [{ family_id: 2, brand: 'Acme', model: 'AB 1', slug: 'acme/ab-1' }];

test('orders by best-seller tier, then diameter; drops families without SKUs', () => {
  const c = toPublicCatalog(families, skus, fits);
  assert.equal(c.schema, 1);
  assert.deepEqual(
    c.families.map((f) => f.code),
    ['KU100-01', 'KU135-01', 'KU150-01'],
  );
});

test('rebuilds attrs from a whitelist and drops unknown tip types', () => {
  const f = toPublicCatalog(families, skus, fits).families[1];
  assert.equal('secretNote' in f.attrs, false);
  assert.deepEqual(
    f.skus.map((s) => s.code),
    ['KU135-01-C'],
  );
  assert.deepEqual(f.fits, [{ brand: 'Acme', model: 'AB 1', slug: 'acme/ab-1' }]);
});

test('ranges fill a missing bound and availability follows stock, then lead time', () => {
  const c = toPublicCatalog(families, skus, fits);
  const byCode = new Map(c.families.flatMap((f) => f.skus).map((s) => [s.code, s]));
  assert.deepEqual(byCode.get('KU150-01-C')!.lengthMm, { min: 1000, max: 1000 });
  assert.equal(byCode.get('KU150-01-C')!.weightKg, null);
  assert.deepEqual(byCode.get('KU135-01-C')!.availability, { kind: 'stock', qty: 3 });
  assert.deepEqual(byCode.get('KU100-01-M')!.availability, { kind: 'lead', days: 10 });
  assert.deepEqual(byCode.get('KU150-01-C')!.availability, { kind: 'ask' });
});

test('the projection has no private keys anywhere', () => {
  const json = JSON.stringify(toPublicCatalog(families, skus, fits));
  for (const k of ['private_ref', 'private_notes', 'cost_try', 'secretNote', 'family_id']) {
    assert.equal(json.includes(k), false, k);
  }
});

test('a drawing profile passes field by field; anything malformed drops it', () => {
  const good = {
    backChamferMm: 3,
    sections: [
      { diameterMm: 77, lengthMm: 73, step: { kind: 'chamfer', lengthMm: 7.6 }, note: 'x' },
      { diameterMm: 100, lengthMm: null, step: null },
    ],
    slot: {
      count: 2,
      startMm: 144,
      lengthMm: 127,
      sectionMm: 68,
      back: { kind: 'radius', lengthMm: 24 },
      front: { kind: 'radius', lengthMm: 25 },
      source: 'private',
    },
    vendor: 'private',
  };
  const p = publicProfile(good);
  assert.ok(p);
  assert.deepEqual(Object.keys(p).sort(), ['backChamferMm', 'sections', 'slot']);
  assert.deepEqual(Object.keys(p.sections[0]).sort(), ['diameterMm', 'lengthMm', 'step']);
  assert.equal(JSON.stringify(p).includes('private'), false);
  assert.equal(publicProfile({ ...good, sections: [] }), null);
  assert.equal(
    publicProfile({ ...good, slot: { ...good.slot, back: { kind: 'wavy', lengthMm: 1 } } }),
    null,
  );
  assert.equal(
    publicProfile({
      ...good,
      sections: [{ diameterMm: 77, lengthMm: null, step: null }, good.sections[1]],
    }),
    null,
  );
  assert.equal(publicProfile('nope'), null);
  const uneven = publicProfile({ ...good, slot: { ...good.slot, splitTop: 0.8 } });
  assert.equal(uneven?.slot.splitTop, 0.8);
  const bogus = publicProfile({ ...good, slot: { ...good.slot, splitTop: 3 } });
  assert.equal(bogus?.slot.splitTop, undefined);
});

test('hidden-brand breakers already stored in D1 are dropped from the projection', () => {
  const c = toPublicCatalog(families, skus, [
    ...fits,
    { family_id: 2, brand: 'VEGA', model: 'VB 150', slug: 'vega/vb-150' },
  ]);
  const all = c.families.flatMap((f) => f.fits);
  assert.equal(JSON.stringify(all).toLowerCase().includes('vega'), false);
  assert.ok(all.some((b) => b.brand === 'Acme'));
});

test('extras: whitelisted, unknown types dropped, hidden brand left out', () => {
  const e = publicExtras([
    {
      brand: 'MTB',
      model: '125',
      slug: 'mtb/125',
      tip_types: '["chisel","x"]',
      diameter_mm: 115,
      price_usd_net_cents: 21900,
    },
    {
      brand: 'Vega',
      model: 'X',
      slug: 'vega/x',
      tip_types: '["chisel"]',
      diameter_mm: null,
      price_usd_net_cents: 1,
    },
    {
      brand: 'A',
      model: 'B',
      slug: 'a/b',
      tip_types: 'oops',
      diameter_mm: null,
      price_usd_net_cents: null,
    },
  ]);
  assert.deepEqual(e, [
    {
      brand: 'MTB',
      model: '125',
      slug: 'mtb/125',
      tipTypes: ['chisel'],
      diameterMm: 115,
      priceUsdNetCents: 21900,
    },
  ]);
});

test('every tip type of a family takes the chisel price, else the first priced one', () => {
  const fam: FamilyRow[] = [
    { id: 1, code: 'KU135-01', attrs: attrs(135), popular_tier: null },
    { id: 2, code: 'KU140-01', attrs: attrs(140), popular_tier: null },
    { id: 3, code: 'KU150-01', attrs: attrs(150), popular_tier: null },
  ];
  const rows: SkuRow[] = [
    sku(1, 'KU135-01-C', { price_usd_net_cents: 1000 }),
    sku(1, 'KU135-01-M', { tip_type: 'moil', price_usd_net_cents: 900 }),
    sku(1, 'KU135-01-B', { tip_type: 'blunt' }),
    sku(2, 'KU140-01-M', { tip_type: 'moil', price_usd_net_cents: 1500 }),
    sku(2, 'KU140-01-P', { tip_type: 'pyramid' }),
    sku(3, 'KU150-01-C'),
    sku(3, 'KU150-01-M', { tip_type: 'moil' }),
  ];
  const prices = toPublicCatalog(fam, rows, []).families.map((f) =>
    f.skus.map((s) => s.priceUsdNetCents),
  );
  assert.deepEqual(prices, [
    [1000, 1000, 1000],
    [1500, 1500],
    [null, null],
  ]);
});

test('WRONG_FITS is a plain map of family code to breaker slugs', async () => {
  const { WRONG_FITS } = await import('./public.ts');
  for (const [code, slugs] of Object.entries(WRONG_FITS)) {
    assert.match(code, /^KU\d+(?:\.\d+)?-\d{2}$/);
    for (const s of slugs) assert.match(s, /^[a-z0-9-]+\/[a-z0-9-]+$/);
  }
});

test('the HB 4200 and the HM 2500 Marathon keep their Ø180 tip only; the rest of the group is untouched', () => {
  const fam: FamilyRow[] = [
    { id: 1, code: 'KU165-02', attrs: attrs(165), popular_tier: null },
    { id: 2, code: 'KU165-06', attrs: attrs(165), popular_tier: null },
    { id: 3, code: 'KU180-05', attrs: attrs(180), popular_tier: null },
  ];
  const hb = { brand: 'ATLAS COPCO', model: 'HB 4200', slug: 'atlas-copco/hb-4200' };
  const hm = { brand: 'KRUPP', model: 'HM 2500 Marathon', slug: 'krupp/hm-2500-marathon' };
  const other = { brand: 'KRUPP', model: 'HM 2600', slug: 'krupp/hm-2600' };
  const c = toPublicCatalog(
    fam,
    fam.map((f) => sku(f.id, `${f.code}-C`)),
    fam.flatMap((f) => [hb, hm, other].map((b) => ({ family_id: f.id, ...b }))),
  );
  const fitsOf = (slug: string) =>
    c.families.filter((f) => f.fits.some((b) => b.slug === slug)).map((f) => f.code);
  assert.deepEqual(fitsOf(hb.slug), ['KU180-05']);
  assert.deepEqual(fitsOf(hm.slug), ['KU180-05']);
  assert.deepEqual(fitsOf(other.slug), ['KU165-02', 'KU165-06', 'KU180-05']);
});
