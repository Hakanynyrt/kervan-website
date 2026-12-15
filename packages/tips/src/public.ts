import {
  isTipType,
  TIP_TYPES,
  type Availability,
  type FamilyAttrs,
  type PublicCatalog,
  type PublicExtra,
  type PublicFamily,
  type PublicSku,
  type Range,
  type ShankProfile,
  type SlotEndKind,
  type StepKind,
} from './types.ts';
import { PART_ITEM, partTypeOf, type PartPrice } from './part-prices.ts';

/** `SELECT id, code, attrs, popular_tier FROM families WHERE published = 1` */
export interface FamilyRow {
  id: number;
  code: string;
  attrs: string;
  popular_tier: number | null;
}
/** Published SKUs of published families (see FAMILY/SKU/FIT queries in build-catalog). */
export interface SkuRow {
  family_id: number;
  code: string;
  tip_type: string;
  length_min_mm: number | null;
  length_max_mm: number | null;
  weight_min_kg: number | null;
  weight_max_kg: number | null;
  tip_angle_deg: number | null;
  price_usd_net_cents: number | null;
  stock_qty: number;
  lead_time_days: number | null;
}
/** `SELECT brand, model, slug, tip_types, diameter_mm, price_usd_net_cents FROM extra_products WHERE published = 1` */
export interface ExtraRow {
  brand: string;
  model: string;
  slug: string;
  tip_types: string;
  diameter_mm: number | null;
  price_usd_net_cents: number | null;
}

/** Whitelists the extra products; rows with no usable tip type are dropped. */
export function publicExtras(rows: readonly ExtraRow[]): PublicExtra[] {
  const out: PublicExtra[] = [];
  for (const r of rows) {
    if (isHiddenBreaker(r)) continue;
    let types: unknown;
    try {
      types = JSON.parse(r.tip_types);
    } catch {
      continue;
    }
    const tipTypes = Array.isArray(types) ? TIP_TYPES.filter((t) => types.includes(t)) : [];
    if (!tipTypes.length || !r.brand || !r.model || !r.slug) continue;
    const p = num(r.price_usd_net_cents);
    const d = num(r.diameter_mm);
    out.push({
      brand: r.brand,
      model: r.model,
      slug: r.slug,
      tipTypes,
      diameterMm: d !== null && d > 0 ? d : null,
      priceUsdNetCents: p !== null && p > 0 ? Math.round(p) : null,
    });
  }
  return out;
}

/** Active part price batch: `SELECT brand, model, part_type, variant, item, price_usd_net_cents FROM part_prices WHERE batch = (active)` */
export interface PartPriceRow {
  brand: string | null;
  model: string | null;
  part_type: string | null;
  variant: string | null;
  item: string | null;
  price_usd_net_cents: number | null;
}

/** Whitelists the part price rows field by field; malformed rows are dropped, never guessed. */
export function publicPartPrices(rows: readonly PartPriceRow[]): PartPrice[] {
  const out: PartPrice[] = [];
  for (const r of rows) {
    const c = num(r.price_usd_net_cents);
    const cents = c !== null && Number.isInteger(c) && c > 0 ? c : null;
    if (r.item) {
      if (PART_ITEM.test(r.item))
        out.push({ brand: null, model: null, type: null, variant: null, item: r.item, cents });
      continue;
    }
    const type = r.part_type ? partTypeOf(r.part_type) : null;
    if (!r.brand || !r.model || !type) continue;
    if (isHiddenBreaker({ brand: r.brand, model: r.model })) continue;
    if (r.variant && !/^[A-Za-z0-9]{1,20}$/.test(r.variant)) continue;
    const variant = r.variant || null;
    out.push({ brand: r.brand, model: r.model, type, variant, item: null, cents });
  }
  return out;
}

export interface FitRow {
  family_id: number;
  brand: string;
  model: string;
  slug: string;
}

/**
 * Breaker makers whose names must never appear on the site (the catalogue's own brand, K4).
 * Their breakers are left out of the public "fits" lists.
 */
export const HIDDEN_BRAND = /\bvega\b/i;
export const isHiddenBreaker = (b: { brand: string; model: string; slug?: string }): boolean =>
  HIDDEN_BRAND.test(b.brand) || HIDDEN_BRAND.test(b.model) || HIDDEN_BRAND.test(b.slug ?? '');

/**
 * Breaker–tip links of the catalogue that are wrong (a model-name collision such as "40" or "8"
 * joined a breaker to another class's tip), found by the 2026-10-21 price and fit audit (owner:
 * "Gerekenleri uygula"): tip family code → catalogue breaker slugs (as stored, e.g. `diger/…`)
 * it does not fit. They are left out of
 * the public catalogue, so the breaker page and its card show only the tips that fit.
 * 2026-12-15 (owner: "HB 4200 kırıcı uç 180 mm çapında"): the catalogue records one tool of the
 * HB 4200's group three times, with the same flats and slot, as Ø165 twice and Ø180 once. The
 * maker's own spare parts list gives a 180 mm shank, and Kervan's own drawing of that tool
 * (Ø180) names the HB 4200 and the Krupp HM 2500 Marathon, so those two keep the Ø180 family
 * only (the two Ø165 records have since left the catalogue as a whole: `WRONG_RECORDS`).
 * 2026-12-15, second pass (owner: "kalan 23 kırıcıyı da doğrula ve düzelt"): each of the other
 * breakers with tips of two diameters was checked against Kervan's own drawings and the makers'
 * documents. Fourteen have a document that names the breaker with its tool diameter: Kervan's
 * drawings (Krupp HM 2600 and HM 2200 Ø180; Kent KHB 150 and Furukawa HB 15G Ø120; Kent KHB 200
 * and Mega 220 Ø135; Soosan SB 130 and Stanley MB 80 EX Ø165) and the makers' own tables (Kent
 * 15G II and Komac KB 1500 120 mm, Komac KB 2000 135 mm, Soosan SB 140 165 mm, OMD 8 46 mm, OMD
 * 100 114 mm). A link is dropped only for a breaker a document names: the breakers that only
 * third-party tool tables cover stay on the review list (`MIXED_DIAMETER_PENDING` in
 * fits-index.ts) until the owner or a document decides.
 * The last nine had third-party tool tables only, agreeing on one diameter each; the owner
 * decided them the same day ("9 kırıcıyı da düzelt"): JCB HM 4160 Q Ø180, JCB HM 2460 Q Ø150,
 * Dehaco DHB 1500 S and BTI BT 810 Ø120, Dehaco DHB 2000 S and Kent KHB 20G II Ø135, Berco BB 62
 * Ø62, O&K H 45-S Ø50, OCM 8 Ø46.
 */
export const WRONG_FITS: Readonly<Record<string, readonly string[]>> = {
  'KU135-04': ['diger/bti-bt-810'],
  'KU135-15': [
    'diger/dehaco-dhb-1500-s',
    'diger/kent-khb-150',
    'diger/kent-khb-15g-ii',
    'furukawa/hb-15g',
    'komac/kb-1500',
  ],
  'KU135-21': ['diger/komatsu-jthb-20'],
  'KU145-03': [
    'diger/dehaco-dhb-2000-s',
    'diger/kent-khb-200',
    'diger/kent-khb-20g-ii',
    'furukawa/hb-20g',
    'komac/kb-2000',
    'mega/220',
  ],
  'KU146-07': ['diger/komatsu-jthb-30'],
  'KU155-02': ['atlas-copco/mb-500'],
  'KU165-01': ['jcb/hm-2460-q'],
  'KU63-04': ['diger/o-k-h-45-s'],
  'KU70-01': ['diger/berco-bb-62'],
  'KU80-05': ['diger/ocm-8', 'diger/omal-80', 'diger/omd-8', 'diger/star-sh-40'],
  'KU80-07': [
    'diger/idromeccanica-imi-85',
    'diger/mal-80',
    'diger/montabert-brh-40',
    'diger/ocm-8',
    'diger/omd-8',
    'diger/promove-pmv-90-p-3sh',
  ],
  'KU85-06': [
    'diger/inanga-400',
    'diger/kent-khb-400',
    'diger/kent-khb-40g-ii',
    'furukawa/hb-40g',
    'mega/450',
  ],
  'KU95-07': ['diger/omd-100'],
};

/**
 * Tip families that are a second record of another family's tool under a wrong diameter (same
 * flats and slot, another Ø; see "Breaker–tip links" in docs/agent/parts-shop.md): family code →
 * the family that is the right record of that tool. Owner, 2026-12-15: "KU175-05, KU165-02 ve
 * KU165-06'yı yayından kaldır", after every breaker they were linked to turned out to take the
 * other family. They are left out of the public catalogue here rather than unpublished in D1,
 * so the decision is in git; their codes are never reused, and the shop's `_redirects` sends
 * their old pages to the right record.
 */
export const WRONG_RECORDS: Readonly<Record<string, string>> = {
  'KU165-02': 'KU180-05',
  'KU165-06': 'KU180-05',
  'KU175-05': 'KU165-13',
};

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);

const range = (a: number | null, b: number | null): Range | null => {
  const min = num(a) ?? num(b);
  const max = num(b) ?? num(a);
  return min === null || max === null ? null : { min, max };
};

const STEP_KINDS: readonly StepKind[] = ['square', 'chamfer', 'fillet', 'taper'];
const SLOT_END_KINDS: readonly SlotEndKind[] = ['radius', 'ramp', 'square'];
const pos = (v: unknown): number | null => {
  const n = num(v);
  return n !== null && n > 0 ? n : null;
};
const nonNeg = (v: unknown): number | null => {
  const n = num(v);
  return n !== null && n >= 0 ? n : null;
};

/** Whitelists a drawing profile; anything malformed drops the whole profile (renders fall back). */
export function publicProfile(v: unknown): ShankProfile | null {
  if (!v || typeof v !== 'object') return null;
  const p = v as Record<string, unknown>;
  const back = nonNeg(p.backChamferMm);
  const secs = Array.isArray(p.sections) ? p.sections : null;
  const slot = (p.slot ?? null) as Record<string, unknown> | null;
  if (back === null || !secs || secs.length === 0 || secs.length > 12 || !slot) return null;
  const sections: ShankProfile['sections'] = [];
  for (let i = 0; i < secs.length; i++) {
    const s = (secs[i] ?? {}) as Record<string, unknown>;
    const last = i === secs.length - 1;
    const d = pos(s.diameterMm);
    const len = last ? null : pos(s.lengthMm);
    const st = (s.step ?? null) as Record<string, unknown> | null;
    const kind = st && STEP_KINDS.includes(st.kind as StepKind) ? (st.kind as StepKind) : null;
    const stLen = st ? nonNeg(st.lengthMm) : null;
    if (d === null || (!last && (len === null || !kind || stLen === null))) return null;
    sections.push({
      diameterMm: d,
      lengthMm: len,
      step: last ? null : { kind: kind!, lengthMm: stLen! },
    });
  }
  const end = (e: unknown): { kind: SlotEndKind; lengthMm: number } | null => {
    const o = (e ?? null) as Record<string, unknown> | null;
    if (!o || !SLOT_END_KINDS.includes(o.kind as SlotEndKind)) return null;
    const l = nonNeg(o.lengthMm);
    return l === null ? null : { kind: o.kind as SlotEndKind, lengthMm: l };
  };
  const count = slot.count === 1 || slot.count === 2 ? slot.count : null;
  const start = nonNeg(slot.startMm);
  const length = pos(slot.lengthMm);
  const section = pos(slot.sectionMm);
  const sb = end(slot.back);
  const sf = end(slot.front);
  if (count === null || start === null || length === null || section === null || !sb || !sf)
    return null;
  const split = num(slot.splitTop);
  return {
    backChamferMm: back,
    sections,
    slot: {
      count,
      startMm: start,
      lengthMm: length,
      sectionMm: section,
      ...(count === 2 && split !== null && split >= 0.05 && split <= 0.95
        ? { splitTop: split }
        : {}),
      back: sb,
      front: sf,
    },
  };
}

const profileField = (v: unknown): { profile?: ShankProfile } => {
  const p = publicProfile(v);
  return p ? { profile: p } : {};
};

/** Rebuilds attrs field by field, so nothing else stored in the JSON can leak. */
function publicAttrs(raw: string): FamilyAttrs | null {
  let a: Record<string, unknown>;
  try {
    a = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return null;
  }
  const d = num(a.diameterMm);
  if (d === null) return null;
  const key = (a.key ?? {}) as Record<string, unknown>;
  const rear = (a.rear ?? {}) as Record<string, unknown>;
  const count = key.count === 1 || key.count === 2 ? key.count : null;
  const slotEnd = key.slotEnd === 'rounded' || key.slotEnd === 'tapered' ? key.slotEnd : null;
  return {
    diameterMm: d,
    collarDiameterMm: num(a.collarDiameterMm),
    key: {
      count,
      thicknessMm: num(key.thicknessMm),
      slotLengthMm: num(key.slotLengthMm),
      backEndToSlotMm: num(key.backEndToSlotMm),
      slotEnd,
    },
    rear: {
      step: typeof rear.step === 'boolean' ? rear.step : null,
      diameterMm: num(rear.diameterMm),
      stubLengthMm: num(rear.stubLengthMm),
    },
    collarEndMm: num(a.collarEndMm),
    chiselEdge:
      a.chiselEdge === 'parallel' || a.chiselEdge === 'perpendicular' ? a.chiselEdge : null,
    ...(pos(a.chiselLandMm) !== null && pos(a.chiselLandMm)! < d
      ? { chiselLandMm: pos(a.chiselLandMm)! }
      : {}),
    ...profileField(a.profile),
  };
}

const availability = (s: SkuRow): Availability =>
  s.stock_qty > 0
    ? { kind: 'stock', qty: s.stock_qty }
    : s.lead_time_days !== null && s.lead_time_days > 0
      ? { kind: 'lead', days: s.lead_time_days }
      : { kind: 'ask' };

const tierRank = (t: 1 | 2 | null): number => t ?? 3;

export function toPublicCatalog(
  families: readonly FamilyRow[],
  skus: readonly SkuRow[],
  fits: readonly FitRow[],
): PublicCatalog {
  const skusBy = new Map<number, PublicSku[]>();
  for (const s of skus) {
    if (!isTipType(s.tip_type)) continue;
    const list = skusBy.get(s.family_id) ?? [];
    list.push({
      code: s.code,
      tipType: s.tip_type,
      lengthMm: range(s.length_min_mm, s.length_max_mm),
      weightKg: range(s.weight_min_kg, s.weight_max_kg),
      tipAngleDeg: num(s.tip_angle_deg),
      priceUsdNetCents: num(s.price_usd_net_cents),
      availability: availability(s),
    });
    skusBy.set(s.family_id, list);
  }
  const codeOf = new Map(families.map((f) => [f.id, f.code]));
  const fitsBy = new Map<number, PublicFamily['fits']>();
  for (const f of fits) {
    if (isHiddenBreaker(f)) continue;
    if (WRONG_FITS[codeOf.get(f.family_id) ?? '']?.includes(f.slug)) continue;
    const list = fitsBy.get(f.family_id) ?? [];
    list.push({ brand: f.brand, model: f.model, slug: f.slug });
    fitsBy.set(f.family_id, list);
  }
  const out: PublicFamily[] = [];
  for (const f of families) {
    const attrs = publicAttrs(f.attrs);
    const list = skusBy.get(f.id);
    if (!attrs || !list?.length || f.code in WRONG_RECORDS) continue;
    list.sort((a, b) => TIP_TYPES.indexOf(a.tipType) - TIP_TYPES.indexOf(b.tipType));
    // Every tip type of a family costs the same (owner, 2026-10-21: "tüm uç tipleri aynı fiyat"):
    // the chisel's price, else the first priced type's, goes to all its SKUs.
    const one =
      list.find((s) => s.tipType === 'chisel' && s.priceUsdNetCents !== null)?.priceUsdNetCents ??
      list.find((s) => s.priceUsdNetCents !== null)?.priceUsdNetCents ??
      null;
    if (one !== null) for (const s of list) s.priceUsdNetCents = one;
    out.push({
      code: f.code,
      attrs,
      popularTier: f.popular_tier === 1 || f.popular_tier === 2 ? f.popular_tier : null,
      fits: fitsBy.get(f.id) ?? [],
      skus: list,
    });
  }
  out.sort(
    (a, b) =>
      tierRank(a.popularTier) - tierRank(b.popularTier) ||
      a.attrs.diameterMm - b.attrs.diameterMm ||
      (a.code < b.code ? -1 : a.code > b.code ? 1 : 0),
  );
  return { schema: 1, families: out };
}
