/**
 * `/merchant/feed.tsv` (English, net USD; owner, 2026-12-15: "(a)") and `/merchant/feed-tr.tsv`
 * (Turkish, the tax-inclusive TL price; owner, 2026-12-17: "Türkçe feed'i ekle"): the Google
 * Merchant Center product feeds, read by Merchant Center's scheduled fetch with HTTP Basic
 * credentials. Every other `/merchant/` path is a 404, so the build's rows files
 * (dist/merchant/rows.json, rows-tr.json) are reachable only through here.
 *
 * Rows: the pages of that language with a priced Product, written by the build
 * (src/lib/merchant-rows.ts).
 * Shipping weights: D1 `kervan-shop` through the Pages binding SHOP_DB (Production only, read-only
 * use): a tip's `weight_max_kg` with Kervan's drawings applied, a part's `part_weights.kg`
 * (migration 0005). The weights appear only in this answer; nothing is logged.
 *
 * Env (Pages project kervan-parts-shop, Production): SHOP_DB (D1 binding),
 * MERCHANT_FEED_USER and MERCHANT_FEED_PASS (secrets). Without the credentials: 401 for everyone;
 * without the binding: the feed without weights.
 */
import { type DrawingRow, type FamilyRow, type SkuRow, applyDrawings } from '@kervan/tips';
import { DRAWINGS_SQL, FAMILIES_SQL, SKUS_NO_PRICES_SQL } from '@kervan/tips/catalog-sql';
import { basicAuthOk, feedTsv, type FeedRow, SKU_KEY, weightKeys } from '../_lib/merchant';

/** Minimal slice of a D1 binding (avoids a workers-types dependency). Read-only use: SELECT. */
interface D1Like {
  prepare(sql: string): {
    bind(...v: unknown[]): { all<T>(): Promise<{ results?: T[] }> };
    all<T>(): Promise<{ results?: T[] }>;
  };
}

interface Ctx {
  request: Request;
  env: {
    ASSETS: { fetch(req: Request | string): Promise<Response> };
    SHOP_DB?: D1Like;
    MERCHANT_FEED_USER?: string;
    MERCHANT_FEED_PASS?: string;
  };
}

/** Feed path → the build's rows file (entry-server.tsx MERCHANT_ROWS_PATHS). */
const FEEDS: ReadonlyMap<string, string> = new Map([
  ['/merchant/feed.tsv', '/merchant/rows.json'],
  ['/merchant/feed-tr.tsv', '/merchant/rows-tr.json'],
]);
/** D1 allows 100 bound parameters per statement. */
const CHUNK = 90;

const text = (body: string, status: number, extra: Record<string, string> = {}): Response =>
  new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      ...extra,
    },
  });

/** kg per weight key; a missing table or binding gives none (the feed still goes out). */
async function weights(
  db: D1Like | undefined,
  rows: readonly FeedRow[],
): Promise<Map<string, number>> {
  const out = new Map<string, number>();
  if (!db) return out;
  const { skus, parts } = weightKeys(rows);
  try {
    if (skus.length) {
      const all = <T>(sql: string) =>
        db
          .prepare(sql)
          .all<T>()
          .then((r) => r.results ?? []);
      // The drawings table comes with migration 0004; before it exists there are none.
      const drawings = await all<DrawingRow>(DRAWINGS_SQL).catch(() => [] as DrawingRow[]);
      const [families, skuRows] = await Promise.all([
        all<FamilyRow>(FAMILIES_SQL),
        all<SkuRow>(SKUS_NO_PRICES_SQL),
      ]);
      const wanted = new Set(skus);
      for (const s of applyDrawings(families, skuRows, drawings).skus)
        if (wanted.has(s.code) && s.weight_max_kg !== null)
          out.set(`${SKU_KEY}${s.code}`, s.weight_max_kg);
    }
  } catch {
    // Tip weights unavailable: those rows go out without one.
  }
  try {
    for (let i = 0; i < parts.length; i += CHUNK) {
      const keys = parts.slice(i, i + CHUNK);
      const res = await db
        .prepare(`SELECT key, kg FROM part_weights WHERE key IN (${keys.map(() => '?').join(',')})`)
        .bind(...keys)
        .all<{ key: string; kg: number }>();
      for (const r of res.results ?? []) out.set(r.key, r.kg);
    }
  } catch {
    // No part_weights table yet (migration 0005): parts go out without a weight.
  }
  return out;
}

export const onRequest = async ({ request, env }: Ctx): Promise<Response> => {
  const url = new URL(request.url);
  const rowsPath = FEEDS.get(url.pathname);
  if (!rowsPath) return text('Not found\n', 404);
  if (request.method !== 'GET' && request.method !== 'HEAD')
    return text('Method not allowed\n', 405, { Allow: 'GET, HEAD' });
  if (
    !basicAuthOk(
      request.headers.get('Authorization'),
      env.MERCHANT_FEED_USER,
      env.MERCHANT_FEED_PASS,
    )
  )
    return text('Unauthorized\n', 401, {
      'WWW-Authenticate': 'Basic realm="merchant", charset="UTF-8"',
    });
  const res = await env.ASSETS.fetch(new URL(rowsPath, url.origin).toString());
  if (!res.ok) return text('Feed not built\n', 503);
  const rows = (await res.json()) as FeedRow[];
  const body = feedTsv(rows, await weights(env.SHOP_DB, rows));
  return new Response(request.method === 'HEAD' ? null : body, {
    headers: {
      'Content-Type': 'text/tab-separated-values; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
};
