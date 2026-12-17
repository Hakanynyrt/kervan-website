/**
 * Google Merchant Center product feeds (`/merchant/feed.tsv` English, `/merchant/feed-tr.tsv`
 * Turkish), pure parts so they can be tested
 * (merchant.test.ts). The route is functions/merchant/[[path]].ts.
 *
 * The rows are the build's public page data (dist/merchant/rows.json and rows-tr.json,
 * src/lib/merchant-rows.ts);
 * the shipping weights come from D1 at request time and appear only in this password-protected
 * answer, never in git, dist or logs.
 */

export interface FeedRow {
  id: string;
  title: string;
  description: string;
  link: string;
  image: string;
  price: string;
  /** USD or TRY; a row without one (a build before the Turkish feed) is USD. */
  currency?: string;
  brand: string;
  weightKey: string | null;
}

/** Weight keys of tips (`sku:<code>`) read from skus; every other key from part_weights. */
export const SKU_KEY = 'sku:';

export const FEED_COLUMNS = [
  'id',
  'title',
  'description',
  'link',
  'image_link',
  'availability',
  'condition',
  'price',
  'brand',
  'identifier_exists',
  'shipping_weight',
] as const;

/** One TSV cell: no tabs or line breaks, at most `max` characters. */
const cell = (v: string, max = 5000): string =>
  v
    .replace(/[\t\r\n]+/g, ' ')
    .trim()
    .slice(0, max);

/** "12.5 kg" for a positive weight, else empty (Merchant Center then uses the account default). */
export const weightCell = (kg: number | undefined): string =>
  kg !== undefined && Number.isFinite(kg) && kg > 0 ? `${Math.round(kg * 100) / 100} kg` : '';

/** The feed: a header line, then one line per row; `weights` maps a weightKey to kg. */
export function feedTsv(rows: readonly FeedRow[], weights: ReadonlyMap<string, number>): string {
  const lines = [FEED_COLUMNS.join('\t')];
  for (const r of rows)
    lines.push(
      [
        cell(r.id, 50),
        cell(r.title, 150),
        cell(r.description),
        cell(r.link, 2000),
        cell(r.image, 2000),
        'in_stock',
        'new',
        `${cell(r.price, 20)} ${r.currency === 'TRY' ? 'TRY' : 'USD'}`,
        cell(r.brand, 70),
        'no',
        weightCell(r.weightKey === null ? undefined : weights.get(r.weightKey)),
      ].join('\t'),
    );
  return `${lines.join('\n')}\n`;
}

/** The SKU codes and the part keys the rows ask for. */
export function weightKeys(rows: readonly FeedRow[]): { skus: string[]; parts: string[] } {
  const skus = new Set<string>();
  const parts = new Set<string>();
  for (const r of rows) {
    if (!r.weightKey) continue;
    if (r.weightKey.startsWith(SKU_KEY)) skus.add(r.weightKey.slice(SKU_KEY.length));
    else parts.add(r.weightKey);
  }
  return { skus: [...skus], parts: [...parts] };
}

/** Compares in time independent of where the strings differ. */
const sameText = (a: string, b: string): boolean => {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
};

/**
 * HTTP Basic credentials (Merchant Center's scheduled fetch sends them). Without a configured
 * user and password nobody gets in.
 */
export function basicAuthOk(
  header: string | null,
  user: string | undefined,
  pass: string | undefined,
): boolean {
  if (!user || !pass || !header?.startsWith('Basic ')) return false;
  let decoded: string;
  try {
    decoded = atob(header.slice(6).trim());
  } catch {
    return false;
  }
  const i = decoded.indexOf(':');
  if (i < 0) return false;
  // Both compared every time, so the answer time does not tell which one was wrong.
  const u = sameText(decoded.slice(0, i), user);
  const p = sameText(decoded.slice(i + 1), pass);
  return u && p;
}
