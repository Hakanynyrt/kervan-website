import { breakerGroupKey, displayBreakers, preferredSpelling } from './breaker-display.ts';
import { searchName } from './search.ts';
import type { PublicCatalog, TipType } from './types.ts';

/**
 * Which breakers share one tip, for the owner-only "Ortak uçlar" panel on kervanbreaker.com.
 * Built from the shop's own public catalogue projection (published families, WRONG_FITS and
 * hidden makes already left out, Kervan's drawings applied), with the breakers grouped the
 * way the shop groups its breaker pages (one entry per model, spellings merged). The result
 * is private business data: it is only ever served to an owner session, never bundled.
 * No prices, lengths or weights.
 */
export interface FitsFamily {
  /** Kervan family code, e.g. "KU135-21". */
  code: string;
  /** Working diameter, mm. */
  d: number;
  collarMm: number | null;
  keyCount: 1 | 2 | null;
  keyMm: number | null;
  slotMm: number | null;
  rearStep: boolean | null;
  rearMm: number | null;
  types: TipType[];
  /** Indexes into `FitsIndex.breakers`, sorted by make and model. */
  breakers: number[];
}

export interface FitsBreaker {
  brand: string;
  model: string;
  /** "Atlas Copco MB 1000". */
  name: string;
  /** The shop's breaker slug ("atlas-copco/mb-1000"). */
  slug: string;
  /** Text a search matches: the name, the other catalogue spellings and the same model's
   *  other name (SAME_MODELS). */
  search: string;
  /** Indexes into `FitsIndex.families`, by diameter. */
  families: number[];
}

export interface FitsIndex {
  schema: 1;
  families: FitsFamily[];
  breakers: FitsBreaker[];
}

const byNameTr = (a: string, b: string): number => a.localeCompare(b, 'tr', { numeric: true });

export function buildFitsIndex(c: PublicCatalog): FitsIndex {
  const fams = [...c.families].sort(
    (a, b) => a.attrs.diameterMm - b.attrs.diameterMm || (a.code < b.code ? -1 : 1),
  );
  // One group per model, like the shop's groupBreakers (spellings differing only by spaces,
  // dashes or case are one breaker under the spaced spelling).
  const groups = new Map<
    string,
    { brand: string; spellings: Map<string, string>; fams: Set<number> }
  >();
  fams.forEach((f, i) => {
    for (const raw of f.fits)
      for (const b of displayBreakers(raw.brand, raw.model)) {
        const key = breakerGroupKey(b);
        const g = groups.get(key) ?? {
          brand: b.brand,
          spellings: new Map<string, string>(),
          fams: new Set<number>(),
        };
        if (!g.spellings.has(b.model)) g.spellings.set(b.model, b.slug);
        g.fams.add(i);
        groups.set(key, g);
      }
  });
  // Spellings that differ by other punctuation can still share a slug: one breaker.
  const bySlug = new Map<
    string,
    { brand: string; model: string; spellings: Set<string>; fams: Set<number> }
  >();
  for (const g of groups.values()) {
    const model = preferredSpelling([...g.spellings.keys()]);
    const slug = g.spellings.get(model)!;
    const same = bySlug.get(slug);
    if (same) {
      for (const s of g.spellings.keys()) same.spellings.add(s);
      for (const i of g.fams) same.fams.add(i);
      continue;
    }
    bySlug.set(slug, {
      brand: g.brand,
      model,
      spellings: new Set(g.spellings.keys()),
      fams: new Set(g.fams),
    });
  }
  const list = [...bySlug].map(([slug, b]) => {
    const name = `${b.brand} ${b.model}`.trim();
    const others = [...b.spellings].filter((s) => s !== b.model).map((s) => `${b.brand} ${s}`);
    return {
      brand: b.brand,
      model: b.model,
      name,
      slug,
      search: [searchName(name), ...others].join(' / '),
      families: [...b.fams].sort((x, y) => x - y),
    };
  });
  list.sort((a, b) => byNameTr(a.brand, b.brand) || byNameTr(a.model, b.model));
  const families: FitsFamily[] = fams.map((f) => ({
    code: f.code,
    d: f.attrs.diameterMm,
    collarMm: f.attrs.collarDiameterMm,
    keyCount: f.attrs.key.count,
    keyMm: f.attrs.key.thicknessMm,
    slotMm: f.attrs.key.slotLengthMm,
    rearStep: f.attrs.rear.step,
    rearMm: f.attrs.rear.diameterMm,
    types: [...new Set(f.skus.map((s) => s.tipType))],
    breakers: [],
  }));
  list.forEach((b, i) => {
    for (const fi of b.families) families[fi].breakers.push(i);
  });
  return { schema: 1, families, breakers: list };
}

/** Working diameters this close are one tool (a drawing's rounding, e.g. 99 and 100), not two. */
const SAME_TOOL_MM = 2;

/**
 * Breakers whose tips span more than one working diameter, by shop page slug. A breaker takes
 * one tool diameter, so at least one catalogue link or record of such a breaker is wrong: the
 * catalogue records one tool under two diameters in places (same flats and slot, another Ø),
 * and it lists some breakers under another class's tool. The import cannot tell which record
 * is right, so the shop's build counts these breakers and refuses new ones (build-catalog.ts).
 * 2026-12-15: the HB 4200 (Ø180) was offered two Ø165 tips this way.
 */
export function mixedDiameterBreakers(c: PublicCatalog): { slug: string; diametersMm: number[] }[] {
  const index = buildFitsIndex(c);
  const out: { slug: string; diametersMm: number[] }[] = [];
  for (const b of index.breakers) {
    const ds = [...new Set(b.families.map((i) => index.families[i].d))].sort((x, y) => x - y);
    if (ds.length > 1 && ds[ds.length - 1] - ds[0] > SAME_TOOL_MM)
      out.push({ slug: b.slug, diametersMm: ds });
  }
  return out.sort((a, b) => (a.slug < b.slug ? -1 : 1));
}

/**
 * The mixed-diameter breakers known on 2026-12-15 and not decided yet. Each needs a document
 * (the maker's parts list, Kervan's own drawing) or the owner's word that names the breaker and
 * its diameter; then the wrong link goes to `WRONG_FITS` (public.ts) and the breaker leaves this
 * list. A breaker whose two diameters are both confirmed right stays here with a note. Nothing
 * is added to this list to get a build through: a new breaker is decided first.
 */
export const MIXED_DIAMETER_PENDING: readonly string[] = [
  'berco/bb-62',
  'bti/bt-810',
  'dehaco/dhb-1500-s',
  'dehaco/dhb-2000-s',
  'furukawa/hb-15g',
  'jcb/hm-2460-q',
  'jcb/hm-4160-q',
  'kent/khb-150',
  'kent/khb-15g-ii',
  'kent/khb-200',
  'kent/khb-20g-ii',
  'komac/kb-1500',
  'komac/kb-2000',
  'krupp/hm-2200-new',
  'krupp/hm-2600',
  'mega/220',
  'o-k/h-45-s',
  'ocm/8',
  'omd/100',
  'omd/8',
  'soosan/sb-130',
  'soosan/sb-140',
  'stanley/mb-80-ex',
];

/** Slugs of `mixed` that are not on the review list: new contradictions, to decide before they ship. */
export const unreviewedMixedDiameter = (mixed: readonly { slug: string }[]): string[] =>
  mixed.map((b) => b.slug).filter((s) => !MIXED_DIAMETER_PENDING.includes(s));

/** Breakers of `index` grouped by make (makes A–Z, models in index order), with counts. */
export function groupByMake(
  index: FitsIndex,
  ids: readonly number[],
): { brand: string; ids: number[] }[] {
  const out = new Map<string, number[]>();
  for (const i of ids) {
    const b = index.breakers[i];
    if (!b) continue;
    out.set(b.brand, [...(out.get(b.brand) ?? []), i]);
  }
  return [...out]
    .map(([brand, list]) => ({ brand, ids: list }))
    .sort((a, b) => byNameTr(a.brand, b.brand));
}
