// Last build step: fails the build if a page could leak, or is indexed (or hidden) by mistake.
// - every HTML page has the embedded page props;
// - only the cart (/palet), the /urun/<code> tip pages, 404 pages and (EN_PART_ITEMS in
//   page-head.ts) the English part item pages carry meta robots noindex, and they must; no
//   noindex page is in a sitemap or the target of an hreflang (indexable page or sitemap); every other page is indexable, has a self canonical on SITE, is listed in the
//   sitemap, is reachable from the home page through plain <a href> links to its clean URL (no
//   query) on indexable prerendered pages (so crawlers find it without the sitemap; part item
//   pages only warn, see PART_ITEM), and its JSON-LD parses;
// - no file in dist/ contains a forbidden string (third-party catalogue names, VEGA part
//   numbers, private D1 columns); genuine OEM numbers are allowed, only through the
//   "Muadil OEM no." field (src/lib/oem-numbers.ts, owner's decision);
// - robots.txt names the sitemap index, which lists only shipped children; <lastmod> dates are
//   valid, not in the future and not one date for every URL;
// - every og:image in /og/ on this host is in dist;
// - every JSON-LD Offer matches the price the page leads with (`data-offer`): on Turkish pages
//   the tax-inclusive TL price, TRY, valueAddedTaxIncluded true (with the build's CBRT rate; USD
//   net without one); on English pages the net USD price, valueAddedTaxIncluded false. Counts only,
//   never a price, in the output;
// - every guide video is a visitor-started player with its files, captions and VideoObject
//   (design.md "Motion"); caption files are served as text/vtt;
// - no prerendered link to a shared palet (`/palet?p=`), and no JSON file carries a price (prices
//   ship only in each page's own props, never in bulk);
// - every 3D model (.glb) is unit-size, with no real unit left in it (glb-units.mjs; owner,
//   2026-12-12: a model in metres could be measured and gives the drawing away);
// - at most MAX_FILES files (Pages limit).
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { checkOffer, offersIn } from './offer-check.mjs';
import { unitProblems } from './glb-units.mjs';

const DIST = path.join(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), 'dist');
const FORBIDDEN = [
  /\bvega\b/i,
  /\bVT\d{7}\b/,
  /private_ref/,
  /private_notes/,
  /cost_try/,
  // D1 column / table names of the part prices: only resolved per-page prices may ship.
  /price_usd_net_cents/,
  /part_prices/,
  /part_type/,
  /drawing_overrides/,
  // Which breakers share a tip is ours alone: page data carries families with `fits: []`.
  /"fits":\[\{/,
  // The tip length and weight are never told (owner, 2026-10-23): page data carries the SKUs
  // with both null and the family's `sizeRank` (`pageFamily` in tip-options.ts).
  /"lengthMm":\{"min"/,
  /"weightKg":\{"min"/,
];

const files = [];
const models = [];
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(html|js|css|json|txt|xml|vtt)$/.test(e.name)) files.push(p);
    else if (e.name.endsWith('.glb')) models.push(p);
  }
};
walk(DIST);

// Cloudflare Pages takes at most 20,000 files per deployment; fail here, with the count, rather
// than at the deploy step. The margin leaves room for the tip renders still to come. PR previews
// (no R2 base) keep every part photo in dist, about 7,300 files more than main, so they may come
// closer to the hard limit; main must keep the wide margin.
const MAX_FILES = process.env.VITE_TIP_IMG_BASE ? 19000 : 19900;
let total = 0;
const count = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true }))
    if (e.isDirectory()) count(path.join(d, e.name));
    else total++;
};
count(DIST);

const SITE = 'https://kiriciparca.com';
// Pages kept out of search results (src/lib/page-head.ts NOINDEX_KINDS): cart, /urun/ and 404;
const NOINDEX_PAGES = /^((en\/)?(404|palet|urun\/[^/]+))\.html$/;
// The English part item pages: all noindex while page-head.ts's EN_PART_ITEMS is 'held'; in
// 'pilot' the open ones (`enItemOpen`: priced, own picture, an OEM number or a kit table) are
// indexable and the rest noindex. An open one must carry a Product Offer, and its Turkish twin
// carries hreflang exactly when it is open.
const EN_ITEMS_HELD = /export const EN_PART_ITEMS = 'held' as/.test(
  fs.readFileSync(path.join(DIST, '..', 'src', 'lib', 'page-head.ts'), 'utf8'),
);
const EN_ITEM = /^en\/yedek-parca\/[^/]+\/[^/]+\.html$/;
const TR_ITEM = /^yedek-parca\/[^/]+\/[^/]+\.html$/;
/** English item file → open (indexable); Turkish item file → carries hreflang. */
const enItemOpen = new Map();
const trItemHreflang = new Map();
// The sitemaps (src/entry-server.tsx sitemapFiles): robots.txt names the index, sitemap.xml is
// the same index, every child it lists ships, and every <url> of the children is collected. A
// <lastmod> must be a YYYY-MM-DD date no later than today, and not one shared by every dated URL
// (that is a build time, not a page date).
const problems = [];
const SITEMAP_INDEX = 'sitemap-index.xml';
const sitemapLocs = new Set();
const lastmods = [];
// hreflang href → where it was seen (a page or a sitemap), and every noindex page URL: no
// hreflang may point at a noindexed page, and none may be in a sitemap.
const hreflangTargets = new Map();
const noindexUrls = new Set();
{
  const read = (f) =>
    fs.existsSync(path.join(DIST, f)) ? fs.readFileSync(path.join(DIST, f), 'utf8') : null;
  const robots = read('robots.txt') ?? '';
  if (!robots.includes(`Sitemap: ${SITE}/${SITEMAP_INDEX}`))
    problems.push(`robots.txt: no Sitemap line for ${SITEMAP_INDEX}`);
  // llms.txt (public/llms.txt): shipped, served as text/plain by _headers, and never a price.
  const llms = read('llms.txt');
  if (!llms || !llms.startsWith('# kiriciparca.com')) problems.push('llms.txt: missing');
  else if (/\$|USD|₺|\bTL\b|\d[\d.,]*\s*(?:dolar|lira)/i.test(llms))
    problems.push('llms.txt: looks like it carries a price');
  if (!/^\/llms\.txt\n\s+Content-Type: text\/plain/m.test(read('_headers') ?? ''))
    problems.push('_headers: /llms.txt is not served as text/plain');
  const index = read(SITEMAP_INDEX);
  if (!index || !index.includes('<sitemapindex')) problems.push(`${SITEMAP_INDEX}: missing`);
  else if (read('sitemap.xml') !== index) problems.push('sitemap.xml: not the same index');
  const today = new Date().toISOString().slice(0, 10);
  const checkDate = (where, d) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > today) problems.push(`${where}: bad lastmod ${d}`);
  };
  for (const m of (index ?? '').matchAll(
    /<sitemap>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g,
  )) {
    const child = m[1].startsWith(`${SITE}/`) ? m[1].slice(SITE.length + 1) : null;
    if (m[2]) checkDate(m[1], m[2]);
    const xml = child && !child.includes('/') ? read(child) : null;
    if (!xml) {
      problems.push(`${SITEMAP_INDEX}: child ${m[1]} not in dist`);
      continue;
    }
    for (const h of xml.matchAll(/<xhtml:link rel="alternate" hreflang="[^"]+" href="([^"]+)"/g))
      hreflangTargets.set(h[1], `${child} hreflang`);
    for (const u of xml.matchAll(
      /<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]+)<\/lastmod>)?/g,
    )) {
      if (sitemapLocs.has(u[1])) problems.push(`sitemap: ${u[1]} listed twice`);
      sitemapLocs.add(u[1]);
      if (u[2]) {
        checkDate(u[1], u[2]);
        lastmods.push(u[2]);
      }
    }
  }
  if (lastmods.length > 50 && new Set(lastmods).size === 1)
    problems.push(`sitemap: all ${lastmods.length} lastmod dates are the same (a build date?)`);
}
const urlOf = (rel) => {
  const p = rel.replace(/\\/g, '/').replace(/\.html$/, '');
  return p === 'index' ? `${SITE}/` : p === 'en/index' ? `${SITE}/en/` : `${SITE}/${p}`;
};

// Internal links of the indexable pages: every href to this site as the page URL it names. Only
// clean URLs count (fragment dropped): a `?uc=` / `?tip=` link reaches a parameter URL, not the
// canonical page, and Google treats long-term noindex pages (cart, /urun/, 404) as nofollow, so
// their links are left out of the graph.
const linksOf = new Map();
const pageUrlOfHref = (href) => {
  let h = href.replace(/&amp;/g, '&');
  if (h.startsWith(SITE)) h = h.slice(SITE.length) || '/';
  if (!h.startsWith('/') || h.startsWith('//')) return null;
  h = h.replace(/#.*$/, '');
  if (h.includes('?')) return null;
  if (h === '' || h === '/') return `${SITE}/`;
  if (h === '/en' || h === '/en/') return `${SITE}/en/`;
  return `${SITE}${h.replace(/\/$/, '')}`;
};

// The build's CBRT rate (build-catalog.ts): with it the Turkish offers are in TRY.
const CATALOG = path.join(DIST, '..', '.catalog', 'catalog.json');
const hasFx = fs.existsSync(CATALOG) && !!JSON.parse(fs.readFileSync(CATALOG, 'utf8')).fx;
const offerCounts = { TRY: 0, USD: 0 };

let pages = 0;
let indexable = 0;
const indexableUrls = [];
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  const rel = path.relative(DIST, f);
  for (const re of FORBIDDEN) if (re.test(s)) problems.push(`${rel}: forbidden ${re}`);
  // Prices ship one page at a time, in that page's props; a JSON file with them would be a
  // machine-readable price list (a shared palet link fetches its pages instead).
  if (f.endsWith('.json') && /"(?:cents|price|priceFitted|prices)":\s*[[{\d]/.test(s))
    problems.push(`${rel}: JSON file carries prices`);
  if (f.endsWith('.html')) {
    pages++;
    const out = new Set();
    for (const m of s.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
      const u = pageUrlOfHref(m[1]);
      if (u) out.add(u);
    }
    if (!s.includes('id="kv-page"')) problems.push(`${rel}: no page props`);
    // Shared palet links (`/palet?p=`) are built in the browser only: never a crawlable link.
    if (/<a\b[^>]*?\shref="[^"]*\/palet\?/.test(s)) problems.push(`${rel}: link to /palet?…`);
    const offers = [];
    for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        offersIn(JSON.parse(m[1]), offers);
      } catch {
        problems.push(`${rel}: JSON-LD does not parse`);
      }
    }
    if (offers.length) {
      const en = rel.replace(/\\/g, '/').startsWith('en/');
      const shown = [...s.matchAll(/data-offer=""[^>]*>([^<]*)</g)].map((m) => m[1]);
      const r = checkOffer(offers, shown, en, hasFx);
      if (r.problem) problems.push(`${rel}: ${r.problem}`);
      else offerCounts[r.currency]++;
    }
    // A guide video (GuideVideo): started by the visitor only, with its files and captions.
    for (const v of s.matchAll(/<video\b([^>]*)>([\s\S]*?)<\/video>/g)) {
      const [, attrs, inner] = v;
      if (!/preload="none"/.test(attrs) || !/\bcontrols\b/.test(attrs) || !/poster="/.test(attrs))
        problems.push(`${rel}: video without preload="none", controls or poster`);
      if (/\b(autoplay|loop|muted)\b/.test(attrs)) problems.push(`${rel}: video starts by itself`);
      if ((inner.match(/<track kind="captions"/g) ?? []).length !== 2)
        problems.push(`${rel}: video without TR and EN captions`);
      const refs = [
        ...attrs.matchAll(/poster="([^"]+)"/g),
        ...inner.matchAll(/src="([^"]+)"/g),
      ].map((m) => m[1]);
      for (const r of refs)
        if (!r.startsWith('/') || !fs.existsSync(path.join(DIST, r)))
          problems.push(`${rel}: video file ${r} not in dist`);
    }
    if (s.includes('<video')) {
      const ld = [...s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
        .map((m) => {
          try {
            return JSON.parse(m[1]);
          } catch {
            return null;
          }
        })
        .find((j) => j?.['@type'] === 'VideoObject');
      if (!ld?.contentUrl?.startsWith(`${SITE}/`))
        problems.push(`${rel}: video without VideoObject JSON-LD`);
      else if (!fs.existsSync(path.join(DIST, ld.contentUrl.slice(SITE.length))))
        problems.push(`${rel}: VideoObject contentUrl not in dist`);
    }
    // A link-preview picture of our own /og/ folder must ship (public/og/, named in page-head.ts).
    for (const m of s.matchAll(/<meta property="og:image" content="([^"]+)"/g))
      if (
        m[1].startsWith(`${SITE}/og/`) &&
        !fs.existsSync(path.join(DIST, m[1].slice(SITE.length)))
      )
        problems.push(`${rel}: og:image ${m[1]} not in dist`);
    const noindex = /<meta name="robots" content="[^"]*noindex/.test(s);
    if (noindex) noindexUrls.add(urlOf(rel));
    const file = rel.replace(/\\/g, '/');
    if (NOINDEX_PAGES.test(file)) {
      if (!noindex) problems.push(`${rel}: should be noindex`);
      continue;
    }
    if (TR_ITEM.test(file)) trItemHreflang.set(file, /<link rel="alternate" hreflang=/.test(s));
    if (EN_ITEM.test(file)) {
      enItemOpen.set(file, !noindex);
      if (noindex) continue;
      if (EN_ITEMS_HELD) problems.push(`${rel}: should be noindex (EN_PART_ITEMS is 'held')`);
      if (!/"@type":\s*"Offer"/.test(s))
        problems.push(`${rel}: open English item without an Offer`);
    }
    indexable++;
    // hreflang of indexable pages only (the cart and /urun/ pages pair with each other, noindex).
    for (const h of s.matchAll(/<link rel="alternate" hreflang="[^"]+" href="([^"]+)"/g))
      hreflangTargets.set(h[1], rel);
    if (noindex) problems.push(`${rel}: indexable page has noindex`);
    const url = urlOf(rel);
    indexableUrls.push(url);
    linksOf.set(url, out);
    if (!s.includes(`<link rel="canonical" href="${url}" />`))
      problems.push(`${rel}: no self canonical ${url}`);
    if (!sitemapLocs.has(url)) problems.push(`${rel}: not in the sitemap`);
  }
}
// An indexable page only the sitemap knows ranks poorly: each must be reachable from the home
// page (either language) by following plain links of indexable pages to its exact clean URL.
const reached = new Set([`${SITE}/`, `${SITE}/en/`]);
const queue = [...reached];
while (queue.length)
  for (const u of linksOf.get(queue.pop()) ?? [])
    if (!reached.has(u)) {
      reached.add(u);
      queue.push(u);
    }
// Part item pages (/yedek-parca/<group>/<item>) are linked from their breaker's page where we
// have one; the rest are reached only through the group page's search and the sitemap, since the
// owner decided against make/model lists on the site. They are counted as a warning until the
// owner decides otherwise; any other unreachable page fails the build.
const PART_ITEM = new RegExp(`^${SITE}/(en/)?yedek-parca/[^/]+/[^/]+$`);
const orphans = indexableUrls.filter((u) => !reached.has(u));
const itemOrphans = orphans.filter((u) => PART_ITEM.test(u));
const otherOrphans = orphans.filter((u) => !PART_ITEM.test(u));
if (otherOrphans.length)
  problems.push(
    `links: ${otherOrphans.length} indexable pages not reachable by links from home, e.g. ${otherOrphans.slice(0, 5).join(' ')}`,
  );
if (itemOrphans.length)
  process.stdout.write(
    `check-dist: warning: ${itemOrphans.length} part item pages are reached only through search and the sitemap\n`,
  );
for (const u of noindexUrls) if (sitemapLocs.has(u)) problems.push(`sitemap: noindex page ${u}`);
// The catalogue PDFs (src/lib/catalogue.ts): each home page's footer links its language's file,
// the file is shipped, and no PDF is in a sitemap.
for (const [home, lang] of [
  ['index.html', 'tr'],
  ['en/index.html', 'en'],
]) {
  const file = path.join(DIST, home);
  const html = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const href = /href="(\/katalog\/[^"]+\.pdf)"/.exec(html)?.[1];
  if (!href || !href.endsWith(`-${lang}.pdf`)) problems.push(`${home}: no catalogue PDF link`);
  else if (!fs.existsSync(path.join(DIST, href))) problems.push(`${href}: linked but not shipped`);
}
for (const u of sitemapLocs) if (/\.pdf$/i.test(u)) problems.push(`sitemap: PDF listed ${u}`);
for (const [u, where] of hreflangTargets)
  if (noindexUrls.has(u)) problems.push(`${where}: hreflang to noindex page ${u}`);
if (sitemapLocs.size !== indexable)
  problems.push(`sitemap: ${sitemapLocs.size} URLs for ${indexable} indexable pages`);
// A Turkish item page carries hreflang exactly when its English twin is open.
for (const [en, open] of enItemOpen) {
  const tr = en.slice('en/'.length);
  if (trItemHreflang.has(tr) && trItemHreflang.get(tr) !== open)
    problems.push(`${tr}: hreflang ${open ? 'missing' : 'to a held English page'}`);
}
const enOpen = [...enItemOpen.values()].filter(Boolean).length;
// With the R2 base set (CI on main) the part photos must be out of dist except the opening
// frames, and no page may still point at one of them on this host.
if (process.env.VITE_TIP_IMG_BASE) {
  const pdir = path.join(DIST, 'photos', 'parca');
  const left = fs.existsSync(pdir) ? fs.readdirSync(pdir) : [];
  const stray = left.filter((f) => !f.startsWith('acilis-'));
  if (stray.length)
    problems.push(`dist: ${stray.length} part photos still in dist/photos/parca (R2 build)`);
  // 84 frames in two sizes (-lg 2864 px, -md 1280 px for small screens) + the final picture (-sm, -lg).
  if (left.length - stray.length < 170) problems.push('dist: opening frames (acilis-*) missing');
  const local = /(?:src|srcset|content)="(?:[^"]*[\s,])?\/photos\/parca\/(?!acilis-)/i;
  const bad = files.filter((f) => f.endsWith('.html') && local.test(fs.readFileSync(f, 'utf8')));
  if (bad.length)
    problems.push(`${bad.length} pages still reference /photos/parca on this host (R2 build)`);
}
// Guide videos (public/videos/rehber): each caption file served as text/vtt by its own
// _headers block, no mp4 over 20 MiB (Pages' file limit is 25 MiB); the Functions skip /videos.
{
  const headers = fs.existsSync(path.join(DIST, '_headers'))
    ? fs.readFileSync(path.join(DIST, '_headers'), 'utf8')
    : '';
  const vdir = path.join(DIST, 'videos', 'rehber');
  for (const f of fs.existsSync(vdir) ? fs.readdirSync(vdir) : []) {
    const site = `/videos/rehber/${f}`;
    if (
      f.endsWith('.vtt') &&
      !new RegExp(`^${site.replace(/\./g, '\\.')}\\r?\\n\\s+Content-Type: text/vtt`, 'm').test(
        headers,
      )
    )
      problems.push(`_headers: ${site} not served as text/vtt`);
    if (f.endsWith('.mp4') && fs.statSync(path.join(vdir, f)).size > 20 * 1024 * 1024)
      problems.push(`${site}: larger than 20 MiB`);
  }
  // Part pages' assembly videos (render-videos.ts): a pilot kept small, never over 2 MiB.
  const pdir = path.join(DIST, 'videos', 'parca');
  for (const f of fs.existsSync(pdir) ? fs.readdirSync(pdir) : [])
    if (f.endsWith('.mp4') && fs.statSync(path.join(pdir, f)).size > 2 * 1024 * 1024)
      problems.push(`/videos/parca/${f}: larger than 2 MiB`);
  const routes = fs.existsSync(path.join(DIST, '_routes.json'))
    ? JSON.parse(fs.readFileSync(path.join(DIST, '_routes.json'), 'utf8'))
    : null;
  if (!routes?.exclude?.includes('/videos/*'))
    problems.push('_routes.json: /videos/* not excluded');
}
if (total > MAX_FILES)
  problems.push(`dist: ${total} files, more than ${MAX_FILES} (Pages limit 20,000)`);
// 3D models: unit-size only (the file name is public; the reason names no size).
for (const m of models) {
  const bad = unitProblems(fs.readFileSync(m));
  if (bad.length) problems.push(`${path.relative(DIST, m)}: real size left (${bad.join('; ')})`);
}
if (problems.length) {
  process.stderr.write(
    `check-dist: ${problems.length} problem(s)\n${problems.slice(0, 20).join('\n')}\n`,
  );
  process.exit(1);
}
process.stdout.write(
  `check-dist: offers match the shown price: ${offerCounts.TRY} in TRY (Turkish, taxes included), ${offerCounts.USD} in USD (net)\n`,
);
process.stdout.write(
  `check-dist: English part items: ${enOpen} open, ${enItemOpen.size - enOpen} held\n`,
);
process.stdout.write(
  `check-dist: ${pages} pages ok (${indexable} indexable, all in the sitemaps, ${lastmods.length} with lastmod; reachable by links except the part items warned about), ${total} files, ${models.length} unit-size 3D models\n`,
);
