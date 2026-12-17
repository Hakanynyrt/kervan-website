// Build step after `vite build` and `vite build --ssr src/entry-server.tsx`: one HTML file per
// page and language with its page props embedded (the client hydrates them), then deletes dist-ssr/.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(APP, 'dist');
const SSR = path.join(APP, 'dist-ssr');
const CATALOG = path.join(APP, '.catalog', 'catalog.json');

// Published tip images: the small render as is and a medium one (800 px wide) instead of the
// 1200 px original, both re-encoded with copyright metadata (EXIF + IPTC/XMP). Cached next to
// the renders (.renders/pub, kept by CI's .renders cache). Change PUB when the published files
// change: names are cached immutable. Keep in sync with src/lib/tip-img.ts.
const PUB = 'p2';
const MD_WIDTH = 800;
const OWNER = 'Kervan Makina';
const RIGHTS = `© ${OWNER}. Tüm hakları saklıdır / All rights reserved.`;
const WEB = 'https://kiriciparca.com/';
const XMP = `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" xmlns:plus="http://ns.useplus.org/ldf/xmp/1.0/">
<dc:creator><rdf:Seq><rdf:li>${OWNER}</rdf:li></rdf:Seq></dc:creator>
<dc:rights><rdf:Alt><rdf:li xml:lang="x-default">${RIGHTS}</rdf:li></rdf:Alt></dc:rights>
<photoshop:Credit>${OWNER}</photoshop:Credit>
<xmpRights:Marked>True</xmpRights:Marked>
<xmpRights:WebStatement>${WEB}</xmpRights:WebStatement>
<plus:Licensor><rdf:Seq><rdf:li rdf:parseType="Resource"><plus:LicensorURL>${WEB}</plus:LicensorURL></rdf:li></rdf:Seq></plus:Licensor>
</rdf:Description></rdf:RDF></x:xmpmeta>
<?xpacket end="w"?>`;

async function publishImage(src, out, width) {
  let img = sharp(src);
  if (width) img = img.resize({ width, kernel: 'lanczos3' });
  await img
    .withExif({ IFD0: { Artist: OWNER, Copyright: RIGHTS } })
    .withXmp(XMP)
    .webp({ quality: 82, effort: 5 })
    .toFile(out);
}

/**
 * Last commit date (YYYY-MM-DD) of every file under the page inputs' folders, keyed as
 * ssr.pageInputs names them: the app-relative path, and for a picture also its base without the
 * size (`public/photos/parca/x-lg.webp` → `public/photos/parca/x`). Empty in a shallow clone
 * (CI's shop jobs fetch the full history) or without git: then no page gets a <lastmod>.
 */
function gitDates() {
  const out = new Map();
  const git = (args) =>
    execFileSync('git', ['-C', APP, ...args], {
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
      // Dates in UTC: check-dist rejects a lastmod after today's UTC date, and a commit made
      // after midnight Istanbul time but before midnight UTC would otherwise read as tomorrow.
      env: { ...process.env, TZ: 'UTC' },
    });
  try {
    if (git(['rev-parse', '--is-shallow-repository']).trim() !== 'false') {
      process.stdout.write('prerender: shallow clone, sitemap without <lastmod>\n');
      return out;
    }
    // Newest commit first: the first date seen for a file is its last change.
    let date = '';
    const log = git([
      'log',
      '--format=%x01%cd',
      '--date=format-local:%Y-%m-%d',
      '--name-only',
      '--no-renames',
      '--relative',
      '--',
      'public/photos',
      'public/models',
      'src/lib/legal.ts',
      'src/lib/guides.ts',
      'src/lib/guide-steps',
      'src/lib/guide-videos.ts',
    ]);
    for (const line of log.split('\n')) {
      if (line.startsWith('\x01')) date = line.slice(1);
      else if (line && date) {
        for (const k of [line, line.replace(/-(xs|sm|md|lg)\.webp$/, '')])
          if (!out.has(k)) out.set(k, date);
      }
    }
  } catch {
    process.stdout.write('prerender: no git history, sitemap without <lastmod>\n');
  }
  return out;
}

process.env.NODE_ENV ??= 'production';
// With VITE_TIP_IMG_BASE set (CI on main) the tip images are not copied into dist: the deploy
// uploads .renders/pub to R2 and the pages point at it.
const OFFSITE_TIPS = Boolean(process.env.VITE_TIP_IMG_BASE);
// PR previews (no R2) keep every part photo and 3D model in dist; to stay under the Pages file
// limit they publish only each tip's front picture (SHOP_PREVIEW_LEAN=1, set by the deploy for
// non-main builds). Main serves both tip pictures from R2.
const LEAN = !OFFSITE_TIPS && process.env.SHOP_PREVIEW_LEAN === '1';
// Tip 3D models (render-tips.ts, `.renders/<key>.glb`, unit-size) are published as they are to
// dist/models/uc/<key>.glb (immutable, the key changes with the geometry): about 2,400 files, which
// main's dist has room for. A lean preview is near the file limit already, so it publishes only
// the first PREVIEW_MODELS (most popular families first), enough to try "3B incele".
const PREVIEW_MODELS = 40;
// The part photos (public/photos/parca) move to R2 the same way (src/lib/photo-url.ts): drop them
// from dist, except the opening frames (acilis-*), which ExplodedPicker fetch()es and which stay
// on Pages. Prints a count only.
if (OFFSITE_TIPS) {
  const dir = path.join(DIST, 'photos', 'parca');
  let removed = 0;
  if (fs.existsSync(dir))
    for (const f of fs.readdirSync(dir))
      if (!f.startsWith('acilis-')) {
        fs.rmSync(path.join(dir, f));
        removed++;
      }
  process.stdout.write(`prerender: ${removed} part photos left out of dist (served from R2)\n`);
} else {
  // Without R2 the card renditions (`-md`, src/lib/photo-url.ts cardSet) are not used: leave them
  // out so previews stay under the file limit. The opening frames keep theirs.
  const dir = path.join(DIST, 'photos', 'parca');
  let removed = 0;
  if (fs.existsSync(dir))
    for (const f of fs.readdirSync(dir))
      if (f.endsWith('-md.webp') && !f.startsWith('acilis-')) {
        fs.rmSync(path.join(dir, f));
        removed++;
      }
  process.stdout.write(`prerender: ${removed} card renditions (-md) left out of dist (no R2)\n`);
}

try {
  const ssr = await import(pathToFileURL(path.join(SSR, 'entry-server.js')).href);
  const catalog = JSON.parse(fs.readFileSync(CATALOG, 'utf8'));
  // Renders (scripts/render-tips.ts) are optional: without them pages simply have no images.
  const renders = path.join(APP, '.renders');
  let images = 0;
  const models = new Set();
  if (fs.existsSync(path.join(renders, 'manifest.json'))) {
    const manifest = JSON.parse(fs.readFileSync(path.join(renders, 'manifest.json'), 'utf8'));
    if (!OFFSITE_TIPS) fs.mkdirSync(path.join(DIST, 'tips'), { recursive: true });
    const pub = path.join(renders, 'pub');
    fs.mkdirSync(pub, { recursive: true });
    const copy = async (key) => {
      // One published size (md, 800 px): Pages allows at most 20,000 files per deployment, and the
      // small size saved only ~3 KB an image.
      const src = { md: `${key}-lg.webp` };
      if (!Object.values(src).every((n) => fs.existsSync(path.join(renders, n)))) return false;
      for (const [size, n] of Object.entries(src)) {
        const name = `${key}-${size}-${PUB}.webp`;
        const cached = path.join(pub, name);
        if (!fs.existsSync(cached)) await publishImage(path.join(renders, n), cached, MD_WIDTH);
        if (!OFFSITE_TIPS) fs.copyFileSync(cached, path.join(DIST, 'tips', name));
        images++;
      }
      return true;
    };
    for (const f of catalog.families) {
      const rear = manifest.families?.[f.code];
      if (rear && (await copy(rear))) f.imageRear = rear;
      for (const s of f.skus) {
        const v = manifest.skus?.[s.code];
        if (!v || !(await copy(v.hero))) continue;
        s.image = v.hero;
        if (!LEAN && (await copy(v.side))) s.imageSide = v.side;
      }
    }
    const tier = (f) => f.popularTier ?? 3;
    const byPopular = LEAN
      ? [...catalog.families].sort((a, b) => tier(a) - tier(b))
      : catalog.families;
    const glbDir = path.join(DIST, 'models', 'uc');
    for (const f of byPopular)
      for (const s of f.skus) {
        const key = manifest.skus?.[s.code]?.model;
        if (!key || !s.image || (LEAN && models.size >= PREVIEW_MODELS && !models.has(key)))
          continue;
        const src = path.join(renders, `${key}.glb`);
        if (!fs.existsSync(src)) continue;
        if (!models.has(key)) {
          fs.mkdirSync(glbDir, { recursive: true });
          fs.copyFileSync(src, path.join(glbDir, `${key}.glb`));
          models.add(key);
        }
        s.model3d = key;
      }
  }
  const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  let count = 0;
  const pages = ssr.prerender(catalog);
  for (const p of pages) {
    // Slashes escaped (`\/`, still valid JSON): the props hold photo bases without an
    // extension ("/photos/stok/uc-01"), which Googlebot otherwise reads as links and
    // reports as 404s in Search Console.
    const propsJson = ssr.jsonForScript(p.props).replace(/\//g, '\\/');
    const props = `<script type="application/json" id="${ssr.PROPS_ID}">${propsJson}</script>`;
    // email_off: Cloudflare's Email Address Obfuscation (zone setting) would rewrite the
    // mailto links (and their prefilled subject/body) into its own script; skip it here.
    const html = ssr
      .injectHead(template, {
        lang: p.lang,
        headTags: `${p.headTags}\n    ${props}`,
        appHtml: p.appHtml,
      })
      .replace('<body>', '<body>\n    <!--email_off-->')
      .replace('</body>', '<!--/email_off-->\n  </body>');
    const out = path.join(DIST, p.file);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
    count++;
  }
  // The header search's model names for the pages other than the home (it embeds its own).
  fs.writeFileSync(path.join(DIST, ssr.MODEL_INDEX_PATH.slice(1)), ssr.modelIndexJson(pages));
  // Merchant Center rows per language (public page data only; the function behind
  // /merchant/feed.tsv and /merchant/feed-tr.tsv adds the weights from D1 and is the only way to
  // read them).
  fs.mkdirSync(path.join(DIST, 'merchant'), { recursive: true });
  const merchant = {};
  for (const [lang, file] of Object.entries(ssr.MERCHANT_ROWS_PATHS)) {
    const rows = ssr.merchantRows(pages, lang);
    merchant[lang] = rows.length;
    fs.writeFileSync(path.join(DIST, file.slice(1)), JSON.stringify(rows));
  }
  // The sitemaps (an index and one file per page type and language), each URL with a <lastmod>
  // only where the page has inputs of its own (ssr.pageInputs: a part's pictures and 3D model, a
  // breaker's own photos, the legal texts, the guides): the date of the last git commit that touched one of
  // them. Never the build time: one date on every URL, changing with each build, teaches Google
  // to ignore the field. A shallow clone has no history, so it writes no <lastmod> at all.
  const dates = gitDates();
  const lastmod = (p) => {
    let best;
    for (const k of ssr.pageInputs(p)) {
      const d = dates.get(k);
      if (d && (!best || d > best)) best = d;
    }
    return best;
  };
  const sitemaps = ssr.sitemapFiles(pages, lastmod);
  for (const f of sitemaps) fs.writeFileSync(path.join(DIST, f.file), f.xml);
  const dated = pages.filter((p) => p.indexable && lastmod(p)).length;
  const urls = pages.filter((p) => p.indexable).length;
  // Breaker pages merged into another spelling of the same model keep their old URL working.
  const moved = ssr.redirectLines(catalog);
  if (moved.length)
    fs.appendFileSync(
      path.join(DIST, '_redirects'),
      `\n# Generated by prerender.mjs: other spellings of the same breaker model.\n${moved.join('\n')}\n`,
    );
  process.stdout.write(
    `prerender: ${count} pages, sitemap ${urls} URLs (${dated} with lastmod) in ${sitemaps.length} file(s) (${catalog.families.length} families, ${images} images, ${models.size} tip 3D models, ${moved.length} redirects, ${merchant.en} + ${merchant.tr} merchant rows (en + tr)${catalog.demo ? ', DEMO data' : ''})\n`,
  );
} finally {
  fs.rmSync(SSR, { recursive: true, force: true });
}
