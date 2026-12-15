import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  publicExtras,
  publicProfile,
  toPublicCatalog,
  WRONG_FITS,
  WRONG_RECORDS,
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

test('WRONG_FITS is a plain map of family code to breaker slugs', () => {
  for (const [code, slugs] of Object.entries(WRONG_FITS)) {
    assert.match(code, /^KU\d+(?:\.\d+)?-\d{2}$/);
    for (const s of slugs) assert.match(s, /^[a-z0-9-]+\/[a-z0-9-]+$/);
  }
});

test('second records of a tool under a wrong diameter are left out; their breakers keep the right record', () => {
  const fam: FamilyRow[] = [
    { id: 1, code: 'KU165-02', attrs: attrs(165), popular_tier: null },
    { id: 2, code: 'KU165-06', attrs: attrs(165), popular_tier: null },
    { id: 3, code: 'KU180-05', attrs: attrs(180), popular_tier: null },
    { id: 4, code: 'KU175-05', attrs: attrs(175), popular_tier: null },
    { id: 5, code: 'KU165-13', attrs: attrs(165), popular_tier: null },
  ];
  const big = [
    { brand: 'ATLAS COPCO', model: 'HB 4200', slug: 'atlas-copco/hb-4200' },
    { brand: 'KRUPP', model: 'HM 2500 Marathon', slug: 'krupp/hm-2500-marathon' },
    { brand: 'KRUPP', model: 'HM 2600', slug: 'krupp/hm-2600' },
    { brand: 'KRUPP', model: 'HM 2200 New', slug: 'krupp/hm-2200-new' },
    { brand: 'JCB', model: 'HM 4160 Q', slug: 'jcb/hm-4160-q' },
  ];
  const sb = [
    { brand: 'SOOSAN', model: 'SB 130', slug: 'soosan/sb-130' },
    { brand: 'SOOSAN', model: 'SB 140', slug: 'soosan/sb-140' },
    { brand: 'STANLEY', model: 'MB 80 EX', slug: 'stanley/mb-80-ex' },
  ];
  const c = toPublicCatalog(
    fam,
    fam.map((f) => sku(f.id, `${f.code}-C`)),
    [
      ...[1, 2, 3].flatMap((id) => big.map((b) => ({ family_id: id, ...b }))),
      ...[4, 5].flatMap((id) => sb.map((b) => ({ family_id: id, ...b }))),
    ],
  );
  assert.deepEqual(c.families.map((f) => f.code).sort(), ['KU165-13', 'KU180-05']);
  const fitsOf = (slug: string) =>
    c.families.filter((f) => f.fits.some((b) => b.slug === slug)).map((f) => f.code);
  for (const b of big) assert.deepEqual(fitsOf(b.slug), ['KU180-05'], b.slug);
  for (const b of sb) assert.deepEqual(fitsOf(b.slug), ['KU165-13'], b.slug);
  // Each wrong record points at a family that is itself offered.
  for (const [code, right] of Object.entries(WRONG_RECORDS)) {
    assert.match(code, /^KU\d+-\d{2}$/);
    assert.ok(!(right in WRONG_RECORDS), right);
    assert.ok(!(code in WRONG_FITS), code);
  }
});

test('a decided breaker loses only the link to the tip of the other diameter', () => {
  // [family the breaker does not take, its recorded Ø, stored breaker slug]
  const dropped: [string, number, string][] = [
    ['KU135-04', 135, 'diger/bti-bt-810'],
    ['KU135-15', 135, 'diger/dehaco-dhb-1500-s'],
    ['KU135-15', 135, 'diger/kent-khb-150'],
    ['KU135-15', 135, 'diger/kent-khb-15g-ii'],
    ['KU135-15', 135, 'furukawa/hb-15g'],
    ['KU135-15', 135, 'komac/kb-1500'],
    ['KU145-03', 145, 'diger/dehaco-dhb-2000-s'],
    ['KU145-03', 145, 'diger/kent-khb-200'],
    ['KU145-03', 145, 'diger/kent-khb-20g-ii'],
    ['KU145-03', 145, 'komac/kb-2000'],
    ['KU145-03', 145, 'mega/220'],
    ['KU165-01', 165, 'jcb/hm-2460-q'],
    ['KU63-04', 63, 'diger/o-k-h-45-s'],
    ['KU70-01', 70, 'diger/berco-bb-62'],
    ['KU80-05', 80, 'diger/ocm-8'],
    ['KU80-05', 80, 'diger/omd-8'],
    ['KU80-07', 80, 'diger/ocm-8'],
    ['KU80-07', 80, 'diger/omd-8'],
    ['KU95-07', 95, 'diger/omd-100'],
  ];
  const codes = [...new Set(dropped.map(([code]) => code))];
  const fam: FamilyRow[] = [
    ...codes.map((code, i) => ({
      id: i + 1,
      code,
      attrs: attrs(dropped.find(([c]) => c === code)![1]),
      popular_tier: null,
    })),
    { id: 99, code: 'KU10-01', attrs: attrs(10), popular_tier: null },
  ];
  const slugs = [...new Set(dropped.map(([, , slug]) => slug))];
  const keeper = { brand: 'X', model: 'Keeper 1', slug: 'x/keeper-1' };
  const c = toPublicCatalog(
    fam,
    fam.map((f) => sku(f.id, `${f.code}-C`)),
    fam.flatMap((f) =>
      [...slugs.map((slug) => ({ brand: 'X', model: slug, slug })), keeper].map((b) => ({
        family_id: f.id,
        ...b,
      })),
    ),
  );
  const fitsOf = (code: string) => c.families.find((f) => f.code === code)!.fits.map((b) => b.slug);
  for (const [code, , slug] of dropped) assert.ok(!fitsOf(code).includes(slug), `${code} ${slug}`);
  // Every family keeps its other breakers, and a family outside the table keeps them all.
  for (const code of codes) assert.ok(fitsOf(code).includes(keeper.slug), code);
  assert.deepEqual(fitsOf('KU10-01').sort(), [...slugs, keeper.slug].sort());
});
