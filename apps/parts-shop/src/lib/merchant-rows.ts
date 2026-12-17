/**
 * Google Merchant Center rows, built at prerender time from the same Product JSON-LD the pages
 * carry (so the feed can never disagree with the page: one price, one picture, one name): the
 * English pages for `/merchant/feed.tsv` (net USD), the Turkish ones for `/merchant/feed-tr.tsv`
 * (the tax-inclusive TL price they lead with, or net USD in a build without a CBRT rate).
 * Only pages with a real Offer (a shown price and a picture) become rows.
 *
 * A row holds public page data only. The shipping weight is not in it: weights are drawing data
 * and live only in D1. Each row names a `weightKey` instead, and the Pages Function behind
 * `/merchant/feed.tsv` (functions/_lib/merchant.ts) looks the weight up at request time:
 * `sku:<code>` → `skus.weight_max_kg`, anything else → `part_weights.key`.
 */

export interface MerchantRow {
  /** Merchant Center item id: the page's own Kervan code where it has one, else a stable hash
   *  of its path (never an OEM or third-party number). */
  id: string;
  title: string;
  description: string;
  link: string;
  image: string;
  /** The offer's price, two decimals ("1850.00"), in `currency`. */
  price: string;
  /** The offer's currency: USD (net) or TRY (Turkish pages, tax included). */
  currency: MerchantCurrency;
  brand: string;
  /** Where the shipping weight is looked up (see above); null when nothing can carry one. */
  weightKey: string | null;
}

export type MerchantCurrency = 'USD' | 'TRY';

type Json = Record<string, unknown>;

const CURRENCIES: readonly unknown[] = ['USD', 'TRY'] satisfies MerchantCurrency[];

const isObj = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);

/** FNV-1a 32-bit as 8 hex digits: a short id that stays the same while the path does. */
export const pathHash = (path: string): string => {
  let h = 0x811c9dc5;
  for (const ch of new TextEncoder().encode(path)) {
    h ^= ch;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
};

/** Merchant Center ids are at most 50 characters. */
const ID_MAX = 50;

/**
 * The row of one page, or null: `jsonLd` is the page head's JSON-LD list, `path` the page's
 * language-neutral path ("/kirici/furukawa/f-2"), `weightKey` from the caller.
 */
export function merchantRow(
  jsonLd: readonly unknown[] | undefined,
  path: string,
  weightKey: string | null,
): MerchantRow | null {
  const product = (jsonLd ?? []).find(
    (x): x is Json => isObj(x) && x['@type'] === 'Product' && isObj(x.offers),
  );
  if (!product) return null;
  const offer = product.offers as Json;
  const image = Array.isArray(product.image) ? product.image[0] : product.image;
  const brand = isObj(product.brand) ? product.brand.name : undefined;
  if (
    !CURRENCIES.includes(offer.priceCurrency) ||
    typeof product.name !== 'string' ||
    typeof product.url !== 'string' ||
    typeof image !== 'string' ||
    typeof brand !== 'string'
  )
    return null;
  const price = Number(offer.price);
  if (!Number.isFinite(price) || price <= 0) return null;
  const sku = typeof product.sku === 'string' && product.sku.length <= ID_MAX ? product.sku : null;
  return {
    id: sku ?? `kp-${pathHash(path)}`,
    title: product.name,
    description: typeof product.description === 'string' ? product.description : product.name,
    link: product.url,
    image,
    price: price.toFixed(2),
    currency: offer.priceCurrency as MerchantCurrency,
    brand,
    weightKey,
  };
}
