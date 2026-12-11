import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { PublicFamily, PublicSku } from '@kervan/tips';
import { pageFamily, shownTip, tipVariants, withSizeRanks } from './tip-options.ts';

// Made-up rows for the selection logic only (not catalogue data).
const sku = (tipType: PublicSku['tipType'], len: number, image?: string): PublicSku => ({
  code: `X-${tipType}-${len}`,
  tipType,
  lengthMm: { min: len, max: len },
  weightKg: null,
  tipAngleDeg: null,
  priceUsdNetCents: len * 10,
  availability: { kind: 'ask' },
  ...(image ? { image } : {}),
});
const fam = (code: string, d: number, skus: PublicSku[]): PublicFamily =>
  ({
    code,
    attrs: { diameterMm: d },
    popularTier: null,
    fits: [],
    skus,
  }) as unknown as PublicFamily;

test('shownTip takes the first size like the page, not the first family with the type', () => {
  // Two sizes: the page opens the first one, whose chisel has a render.
  const small = fam('A', 100, [sku('chisel', 900, 'small-chisel')]);
  const big = fam('B', 120, [sku('moil', 1100, 'big-moil')]);
  const r = shownTip([small, big]);
  assert.equal(r.opt?.family?.code, 'A');
  assert.equal(r.image, 'small-chisel');
});

test('shownTip has no picture for a breaker without a render of its own', () => {
  const extra = {
    brand: 'Make',
    model: 'M2',
    slug: 'make/m2',
    tipTypes: ['chisel' as const],
    diameterMm: null,
    priceUsdNetCents: null,
  };
  const r = shownTip([], extra);
  assert.equal(r.image, null);
  assert.equal(r.opt?.cents, null);
});

test('page data carries the size rank, never the length or weight', () => {
  const short = fam('S', 100, [sku('chisel', 900)]);
  const long = fam('L', 100, [sku('chisel', 1100), sku('moil', 1150)]);
  const same = fam('T', 100, [sku('moil', 900)]);
  const other = fam('O', 120, [sku('chisel', 1100)]);
  const none = fam('N', 100, [{ ...sku('chisel', 1), lengthMm: null }]);
  const ranked = withSizeRanks([short, long, same, other, none]);
  assert.deepEqual(
    ranked.map((f) => f.sizeRank),
    [1, 2, 1, 1, undefined],
  );
  const pages = ranked.map(pageFamily);
  for (const f of pages) {
    assert.deepEqual(f.fits, []);
    for (const s of f.skus) {
      assert.equal(s.lengthMm, null);
      assert.equal(s.weightKg, null);
    }
  }
  assert.doesNotMatch(JSON.stringify(pages), /"(?:lengthMm|weightKg)":\{/);
  // Grouping by rank on a page equals grouping by length before it.
  const key = (vs: ReturnType<typeof tipVariants>) => vs.map((v) => v.families.map((f) => f.code));
  const raw = [short, long, same];
  assert.deepEqual(key(tipVariants(pages.slice(0, 3))), key(tipVariants(raw)));
  assert.deepEqual(key(tipVariants(raw)), [['S', 'T'], ['L']]);
});
