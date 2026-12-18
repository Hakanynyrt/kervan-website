import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Selector } from '@astryxdesign/core/Selector';
import { TextInput } from '@astryxdesign/core/TextInput';
import { matches, matchesOem, rewriteQuery, slugify, type FxRate } from '@kervan/tips';
import { useReducedMotion } from '@kervan/motion';
import {
  AddedNote,
  Breadcrumb,
  ImgNote,
  MissingModel,
  OemLine,
  OemNumbers,
  OrderFacts,
  Guide,
  PageTitle,
  Photo,
  QtyStepper,
  StickyQuote,
  Terms,
  chipClass,
  type Added,
} from '../components/Bits';
import { PartVideos } from '../components/GuideVideo';
import {
  FIELD_RING,
  FIELD_TEXT,
  FOCUS,
  OUTLINE_BUTTON,
  WHATSAPP_BUTTON,
  whatsappHref,
  WRAP,
} from '../components/Layout';
import { searchExamples } from '../components/ModelSearch';
import { PartPriceLine, partOrderText, priceNote } from '../components/PartOrder';
import RenderGallery from '../components/RenderGallery';
import ShareLinks from '../components/ShareLinks';
import { ORDER_CONVERSION } from '../lib/ads';
import { addToCart } from '../lib/cart';
import { listedLineId } from '../lib/palet-share';
import type { Dict } from '../lib/dict';
import { clipQuery } from '../lib/finder';
import type { ListedPart } from '../lib/listed-parts';
import { localePath } from '../lib/locale-path';
import { renderModel, renderTitle, upFirst } from '../lib/part-caption';
import { DEFAULT_FILTER, filtersFor, inFilter, type PartFilter } from '../lib/part-filters';
import { renderAnchor } from '../lib/part-links';
import { kindPartType } from '../lib/part-prices';
import { PART_PHOTOS, PART_RENDERS, type PartRender } from '../lib/photos';
import { replaceSearch } from '../lib/url-state';
import { useFitPlaceholder, useKeepTyped } from '../lib/use-field';
import {
  CART_PATH,
  PARTS_PATH,
  partItemPath,
  partPath,
  type PageModel,
  type PartKey,
} from '../lib/routes';
import type { Lang } from '../types';
import { ORDER_EMAIL, SITE } from '../lib/site';
import { cardSet, photoImg } from '../lib/photo-url';
import { galleryVideo } from '../lib/render-videos';

type Model = Extract<PageModel, { kind: 'part' }>;

const PartViewer = lazy(() => import('../components/PartViewer'));

const seriesId = (series: string) => `series-${slugify(series)}`;

/** What a render's caption and quote need from the page. */
export interface Ctx {
  part: PartKey;
  name: string;
  qty: number;
  tipLinks: Record<string, string>;
  /** Render anchor (`anchor#b` = burçlu head) → net USD cents (owner's prices). */
  prices: Record<string, number>;
  /** Render anchor → genuine OEM numbers ("Muadil OEM no."), shown under the caption. */
  oem: Record<string, readonly string[]>;
  fx: FxRate | null;
  lang: Lang;
  t: Dict;
}

/** First cards on the group page before a search: one per breaker series plus the solo renders. */
const SHOWCASE = 8;
/** Cards shown at a time before a search; "Daha fazla göster" adds as many again (owner: "Tümünde görünmüyor"). */
const PAGE = 24;
/** `?tur=` value for "every kind" (the "Tümü" chip). */
const TUR_ALL = 'tumu';
/** Most "Parça türü" choices shown as chips on phones. */
const PHONE_CHIPS = 5;

/** What the search box matches on: the make (series) and the model text of a render. */
const renderName = (r: PartRender, t: Dict): string =>
  `${r.series && !r.model.startsWith(r.series) ? `${r.series} ` : ''}${renderModel(r, t)}`;

/**
 * One spare-part group: a search by breaker make and model (owner: no make/model lists on
 * the site), a captioned showcase of our renders until something is typed, the matching
 * models' strips after, then our stock photos and a quote by breaker model.
 */
export default function Part({
  model,
  fx,
  lang,
  t,
}: {
  model: Model;
  fx: FxRate | null;
  lang: Lang;
  t: Dict;
}) {
  const p = t.parts.items[model.part];
  const [breaker, setBreaker] = useState('');
  // The model last filled in by picking a card: a later pick replaces it, typed text never.
  const picked = useRef('');
  const [qty, setQty] = useState(1);
  const [q, setQ] = useState('');
  const text = t.parts.text(p.name, breaker.trim(), qty);
  const photos = PART_PHOTOS[model.part];
  const every = PART_RENDERS[model.part];
  // "Parça türü" chips: narrow the search and the showcase to some kinds (e.g. 3'ü bir arada burçlar).
  const filters = filtersFor(model.part, every);
  const defaultFilter = filters.some(([f]) => f === DEFAULT_FILTER[model.part])
    ? DEFAULT_FILTER[model.part]!
    : null;
  const [filter, setFilter] = useState<PartFilter | null>(defaultFilter);
  const [shown, setShown] = useState(PAGE);
  const box = useRef<HTMLInputElement>(null);
  const placeholder = useFitPlaceholder(box, searchExamples(t));
  // "Daha fazla göster" goes away on the last page and the new cards land above it: the focus moves
  // to the first new card (WCAG 2.4.3, as the home's "Tüm markalar").
  const showcaseList = useRef<HTMLUListElement>(null);
  const focusFrom = useRef<number | null>(null);
  useEffect(() => {
    const from = focusFrom.current;
    if (from === null) return;
    focusFrom.current = null;
    showcaseList.current?.children[from]?.querySelector('a')?.focus({ preventScroll: false });
  }, [shown]);
  const kinds = filters.find(([f]) => f === filter)?.[1];
  const all = kinds ? every.filter((r) => inFilter(r, kinds)) : every;
  // The chip picked is written to `?tur=` (shareable); `tumu` = every kind on a page whose
  // default chip is another one. Only a click writes it, never the page load.
  // A chip the visitor picked (or a `?tur=` link) holds while typing; the page's default chip
  // ("Setler" on burç) does not: a typed search looks through every kind (owner, 2026-10-22:
  // "MTB 150" typed on the burç page showed only the set, `?q=MTB+150` showed all 6 parts).
  const chosen = useRef(false);
  const pickFilter = (f: PartFilter | null) => {
    chosen.current = true;
    setFilter(f);
    setShown(PAGE);
    replaceSearch((sp) => {
      if (f === defaultFilter) sp.delete('tur');
      else sp.set('tur', f ?? TUR_ALL);
    });
  };
  // `?q=` from the home search, or `#<anchor>` (a model's link) opens that model's results in
  // every kind, unless the link names a kind with `?tur=` (validated against this page's chips).
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const tur = sp.get('tur');
    const named = tur === TUR_ALL ? null : filters.find(([f]) => f === tur)?.[0];
    const explicit = named !== undefined;
    if (explicit) {
      chosen.current = true;
      setFilter(named);
    }
    const v = clipQuery(sp.get('q') ?? '');
    if (v) {
      if (!explicit) setFilter(null);
      setQ(v);
      return;
    }
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const r = hash ? every.find((x) => renderAnchor(x) === hash) : undefined;
    if (r) {
      if (!explicit) setFilter(null);
      setQ(renderName(r, t));
    }
    // Only on load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Typed or pasted, as from `?q=` above: the box keeps the first `QUERY_MAX` characters.
  const search = (text: string) => {
    const v = clipQuery(text);
    setQ(v);
    // Typing searches every kind ("Tümü"); clearing the box goes back to the default chip.
    if (!chosen.current) setFilter(v.trim() ? null : defaultFilter);
  };
  useKeepTyped(box, search);
  const query = q.trim();
  const names = all.map((r) => renderName(r, t));
  const oem = model.oem ?? {};
  // A genuine OEM number typed (spaces / dashes ignored) names one part: show it whatever the
  // "Parça türü" chip; otherwise the make + model search.
  const byOem = query ? every.filter((r) => matchesOem(query, oem[renderAnchor(r)] ?? [])) : [];
  // An OEM hit is shown across every kind: the chips say so ("Tümü").
  const shownFilter = byOem.length ? null : filter;
  const found = byOem.length ? byOem : query ? all.filter((_, i) => matches(query, names[i])) : [];
  // Nothing found: try the query with a misspelt make fixed and unknown words dropped.
  const guess =
    query && !found.length
      ? rewriteQuery(query, names, [...new Set(all.map((r) => r.series ?? r.model))])
      : null;
  const renders = found.length
    ? found
    : guess
      ? all.filter((_, i) => matches(guess, names[i]))
      : [];
  // Priced parts of breakers we have not modelled: shown only for a search, like the renders.
  const types = kinds ? new Set(kinds.map(kindPartType)) : null;
  const listedAll = (model.listed ?? []).filter((l) => !types || types.has(l.type));
  const listedFound = query ? listedAll.filter((l) => matches(query, l.breaker)) : [];
  const listed = listedFound.length
    ? listedFound
    : !found.length && guess
      ? listedAll.filter((l) => matches(guess, l.breaker))
      : [];
  const solo = renders.filter((r) => !r.series);
  const series = new Map<string, PartRender[]>();
  for (const r of renders) if (r.series) series.set(r.series, [...(series.get(r.series) ?? []), r]);
  // Showcase: the first render of every series, then the solo ones, each picture once.
  const showcase: PartRender[] = [];
  const seenHero = new Set<string>();
  for (const r of [
    ...new Map(all.filter((r) => r.series).map((r) => [r.series, r])).values(),
    ...all.filter((r) => !r.series),
  ]) {
    if (!r.hero || seenHero.has(r.hero)) continue;
    seenHero.add(r.hero);
    showcase.push(r);
    if (showcase.length === SHOWCASE) break;
  }
  // Then every other part with a picture, each item page once: the whole group, a page at a time.
  const shownUrl = new Set(showcase.map((r) => partItemUrl(model.part, r, lang)));
  for (const r of all) {
    const url = partItemUrl(model.part, r, lang);
    if (!r.hero || shownUrl.has(url)) continue;
    shownUrl.add(url);
    showcase.push(r);
  }
  const pics = photos.length + all.length > 0;
  const ctx: Ctx = {
    part: model.part,
    name: p.name,
    qty,
    tipLinks: model.tipLinks ?? {},
    prices: model.prices ?? {},
    oem,
    fx,
    lang,
    t,
  };
  const onPick = (m: string) => {
    if (breaker.trim() === '' || breaker === picked.current) {
      picked.current = m;
      setBreaker(m);
    }
  };
  return (
    <div className={`${WRAP} pb-28 pt-8 lg:pb-12 lg:pt-12`}>
      <Breadcrumb trail={[[t.parts.title, PARTS_PATH]]} current={p.name} lang={lang} t={t} />
      <PageTitle>{p.h1}</PageTitle>
      <OemLine t={t} kit={model.part === 'tamir-takimi'} />
      <p className="m-0 mt-3 max-w-3xl font-sans text-ink-mid">{p.body}</p>
      {all.length > 0 && (
        <div className="mt-6 flex max-w-2xl flex-wrap items-center gap-3">
          <TextInput
            ref={box}
            id="filter"
            type="search"
            label={t.search.label}
            isLabelHidden
            size="lg"
            value={q}
            onChange={(v) => search(v)}
            placeholder={placeholder}
            autoComplete="off"
            containerClassName="min-w-0 flex-[1_1_22rem] font-sans"
            controlClassName={`px-4 ${FIELD_TEXT}`}
          />
          <p className="m-0 font-sans text-sm text-ink-mid" aria-live="polite">
            {!query
              ? t.search.hint
              : found.length + listedFound.length
                ? t.search.count(found.length + listedFound.length)
                : guess && (renders.length || listed.length)
                  ? t.search.didYouMean(guess)
                  : t.search.none(query)}
          </p>
        </div>
      )}
      {/* Phones, with more than five choices: one selector instead of rows of chips (`?tur=` as the
          chips); both are in the prerender and CSS shows one. */}
      {filters.length + 1 > PHONE_CHIPS && (
        <div className="mt-4 font-sans sm:hidden">
          <Selector
            label={t.parts.filter.label}
            presentation="adaptive"
            size="lg"
            width="100%"
            containerClassName="[&_label]:font-semibold"
            controlClassName={FIELD_RING}
            value={shownFilter ?? TUR_ALL}
            onChange={(v) => pickFilter(filters.find(([f]) => f === v)?.[0] ?? null)}
            options={[
              { value: TUR_ALL, label: t.parts.filter.all },
              ...filters.map(([f]) => ({ value: f as string, label: t.parts.filter.items[f] })),
            ]}
          />
        </div>
      )}
      {filters.length > 1 && (
        <div
          role="group"
          aria-label={t.parts.filter.label}
          className={`mt-4 font-sans text-sm ${filters.length + 1 > PHONE_CHIPS ? 'hidden sm:block' : ''}`}
        >
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {[null, ...filters.map(([f]) => f)].map((f) => (
              <li key={f ?? 'all'}>
                <button
                  type="button"
                  aria-pressed={shownFilter === f}
                  onClick={() => pickFilter(f)}
                  className={chipClass(shownFilter === f)}
                >
                  {f ? t.parts.filter.items[f] : t.parts.filter.all}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {query && series.size > 1 && (
        <nav aria-label={t.parts.series.jump} className="mt-5 font-sans text-sm">
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {[...series.keys()].map((s) => (
              <li key={s}>
                <a
                  href={`#${seriesId(s)}`}
                  className={`inline-flex min-h-11 items-center rounded-sm border border-hair bg-bg px-3 text-ink hover:border-hair-strong ${FOCUS}`}
                >
                  {s}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div
        className={`mt-8 grid gap-8 lg:gap-10 ${pics ? 'lg:grid-cols-[minmax(0,1fr)_22rem]' : 'max-w-md'}`}
      >
        {pics && (
          <div className="flex min-w-0 flex-col gap-6">
            {query && !renders.length && !listed.length && <MissingModel t={t} query={query} />}
            {!query && showcase.length > 0 && (
              <section aria-labelledby="showcase">
                <h2 id="showcase" className="m-0 font-sans text-xl font-bold text-ink">
                  {t.parts.showcase.title}
                </h2>
                <p className="m-0 mt-1 font-sans text-sm text-ink-mid">{t.parts.showcase.lead}</p>
                <ul
                  ref={showcaseList}
                  className="m-0 mt-4 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4"
                >
                  {showcase.slice(0, shown).map((r, i) => {
                    // Same price as the item page: a front head opens Burçlu there (its own price).
                    const b = !!r.fitted && ctx.prices[`${renderAnchor(r)}#b`] !== undefined;
                    const cents = ctx.prices[`${renderAnchor(r)}${b ? '#b' : ''}`];
                    return (
                      <li key={r.hero}>
                        <a
                          href={partItemUrl(model.part, r, lang)}
                          className={`group block h-full overflow-hidden rounded-md border border-hair bg-bg hover:border-hair-strong ${FOCUS}`}
                        >
                          <img
                            src={photoImg(r.hero, 'xs')}
                            srcSet={cardSet(r.hero)}
                            sizes="(min-width: 1280px) 230px, (min-width: 1024px) 17vw, (min-width: 640px) 31vw, 47vw"
                            width={320}
                            height={180}
                            alt={renderTitle(r, b ? t.parts.fitted.name(p.name, true) : p.name, t)}
                            loading={i > 3 ? 'lazy' : undefined}
                            decoding="async"
                            className="block h-auto w-full border-b border-hair bg-pstage"
                          />
                          <span className="block px-2.5 pt-2 font-sans leading-snug">
                            <span className="block text-sm font-semibold text-ink group-hover:underline">
                              {renderModel(r, t)}
                            </span>
                            <span className="block text-xs text-ink-mid">
                              {r.kind
                                ? t.parts.renderKindShort[r.kind]
                                : b
                                  ? upFirst(t.parts.fitted.name(p.name, true), lang)
                                  : p.name}
                            </span>
                          </span>
                          {cents !== undefined && (
                            <PartPriceLine
                              cents={cents}
                              fx={ctx.fx}
                              lang={lang}
                              plus={t.price.plus}
                              incl={t.price.incl}
                              note={priceNote(r.kind, t)}
                              className="px-2.5 pt-1 text-sm"
                            />
                          )}
                          <span aria-hidden="true" className="block h-2" />
                        </a>
                      </li>
                    );
                  })}
                </ul>
                {showcase.length > shown && (
                  <Button
                    label={t.parts.showcase.more(showcase.length - shown)}
                    variant="secondary"
                    onClick={() => {
                      focusFrom.current = shown;
                      setShown((n) => n + PAGE);
                    }}
                    className={`mt-4 px-4 font-sans ${OUTLINE_BUTTON}`}
                  />
                )}
                <ImgNote
                  t={t}
                  kind={model.part === 'tamir-takimi' ? 'kit' : 'render'}
                  className="mt-2"
                />
              </section>
            )}
            {solo.map((r) => (
              <RenderFigure key={r.hero ?? r.model} r={r} ctx={ctx} id={renderAnchor(r)} />
            ))}
            {[...series].map(([name, list], k) => (
              <SeriesPicker
                key={name}
                series={name}
                list={list}
                ctx={ctx}
                onPick={onPick}
                lazy={solo.length > 0 || k > 0}
              />
            ))}
            {renders.length > 0 && (
              <ImgNote t={t} kind={model.part === 'tamir-takimi' ? 'kit' : 'render'} />
            )}
            {listed.length > 0 && <ListedParts list={listed} ctx={ctx} />}
            {photos.length > 0 && (
              <div>
                <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2">
                  {photos.map((base, i) => (
                    <li key={base}>
                      <Photo
                        base={base}
                        alt={`${t.parts.photosAlt(p.name)} (${i + 1})`}
                        lazy={i > 0}
                      />
                    </li>
                  ))}
                </ul>
                <ImgNote t={t} kind="photo" className="mt-2" />
              </div>
            )}
          </div>
        )}
        <aside className={pics ? 'lg:col-start-2' : undefined}>
          <QuotePanel
            name={p.name}
            breaker={breaker}
            setBreaker={setBreaker}
            qty={qty}
            setQty={setQty}
            text={text}
            t={t}
            part={model.part}
          />
        </aside>
      </div>
      <PartVideos part={model.part} lang={lang} t={t} />
      <Guide
        id="part-guide"
        title={t.parts.guide[model.part].title}
        body={t.parts.guide[model.part].body}
      />
      <StickyQuote text={text} t={t} />
    </div>
  );
}

/**
 * Parts the owner sells for breakers we have not modelled (owner: "listede fiyatı olanları da
 * siteye ekle, örnek görsel kullan"): the same part of the nearest-sized modelled breaker as a
 * labelled representative picture, the price, "Palete yükle" and a WhatsApp order.
 */
function ListedParts({ list, ctx }: { list: ListedPart[]; ctx: Ctx }) {
  const { t } = ctx;
  return (
    <section aria-labelledby="listed">
      <h2 id="listed" className="m-0 font-sans text-xl font-bold text-ink">
        {t.parts.listed.title}
      </h2>
      <p className="m-0 mt-1 max-w-2xl font-sans text-sm text-ink-mid">{t.parts.listed.lead}</p>
      <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2">
        {list.map((l) => (
          <li key={`${l.breaker}|${l.type}`}>
            <ListedCard l={l} ctx={ctx} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ListedCard({ l, ctx }: { l: ListedPart; ctx: Ctx }) {
  const { t, lang } = ctx;
  const [added, setAdded] = useState(false);
  const label = t.parts.listed.type[l.type] ?? ctx.name;
  const path = partPath(ctx.part);
  const link = `inline-flex min-h-11 items-center font-medium text-brand-hi underline decoration-hair-strong underline-offset-4 hover:decoration-brand ${FOCUS}`;
  return (
    <figure className="m-0 flex h-full flex-col overflow-hidden rounded-md border border-hair bg-bg">
      <div className="relative">
        <img
          src={photoImg(l.sample, 'xs')}
          srcSet={cardSet(l.sample)}
          sizes="(min-width: 640px) 30vw, 100vw"
          width={320}
          height={180}
          alt={`${t.parts.listed.sample}: ${l.breaker} ${label}`}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full bg-pstage"
        />
        <span className="absolute left-2 top-2 rounded-sm bg-bg/90 px-2 py-0.5 font-sans text-xs text-ink">
          {t.parts.listed.sample}
        </span>
      </div>
      <figcaption className="flex flex-1 flex-col px-3 pb-3 pt-2 font-sans">
        <span className="block text-base font-semibold text-ink">
          {l.breaker} {label}
        </span>
        <PartPriceLine
          cents={l.cents}
          fx={ctx.fx}
          lang={lang}
          plus={t.price.plus}
          incl={t.price.incl}
          note={l.type === 'BOY_SAPLAMA' ? t.parts.order.withNuts : null}
          className="mt-1 text-base"
        />
        <span className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 pt-2 text-sm">
          <Button
            label={t.price.add}
            variant="primary"
            onClick={() => {
              addToCart(
                {
                  id: listedLineId(ctx.part, slugify(l.breaker), l.type),
                  name: l.breaker,
                  label,
                  code: null,
                  path,
                  cents: l.cents,
                },
                1,
              );
              setAdded(true);
            }}
            className="px-4"
          />
          <a
            href={whatsappHref(partOrderText(t, lang, label, l.breaker, 1, l.cents, path, ctx.fx))}
            {...ORDER_CONVERSION}
            className={link}
          >
            {t.parts.order.wa}
          </a>
        </span>
        {added && (
          <p className="m-0 mt-1 text-sm text-ink" role="status">
            {t.price.added} ·{' '}
            <a
              href={localePath(CART_PATH, lang)}
              className={`font-medium text-brand-hi underline ${FOCUS}`}
            >
              {t.price.goCart}
            </a>
          </p>
        )}
      </figcaption>
    </figure>
  );
}

/** Quote by breaker model (prefilled message for WhatsApp and e-mail), sticky on wide screens. */
export function QuotePanel({
  name,
  breaker,
  setBreaker,
  qty,
  setQty,
  text,
  t,
  part,
  compact,
  onAdd,
}: {
  name: string;
  breaker: string;
  setBreaker: (v: string) => void;
  qty: number;
  setQty: (v: number) => void;
  text: string;
  t: Dict;
  /** The part group, for its warranty period in the sale terms. */
  part?: PartKey;
  /** The page language on an item page: the one-line sale terms (`Terms`). */
  compact?: Lang;
  /** Unpriced item page: put it on the palet as a "fiyat sorulacak" line; returns the line's quantity. */
  onAdd?: () => number | null;
}) {
  const box = useRef<HTMLInputElement>(null);
  useKeepTyped(box, setBreaker);
  const [added, setAdded] = useState<Added>(null);
  // "Palete yükle": the panel's button and the phones' sticky bar both call this.
  const add = onAdd && (() => setAdded({ n: onAdd() }));
  return (
    <div className="lg:sticky lg:top-6">
      <div className="rounded-md border border-hair-strong bg-bg p-5 font-sans text-sm">
        <h2 className="m-0 text-lg font-bold text-ink">{t.parts.quoteTitle}</h2>
        <p className="m-0 mt-2 text-ink-mid">{t.parts.quoteBody}</p>
        <TextInput
          ref={box}
          id="breaker"
          label={t.parts.modelLabel}
          size="lg"
          value={breaker}
          onChange={(v) => setBreaker(v)}
          placeholder={t.parts.modelPlaceholder}
          autoComplete="off"
          containerClassName="mt-4 [&_label]:font-semibold"
          controlClassName={`px-3 ${FIELD_TEXT}`}
        />
        {/* The stepper's field has this name itself (a hidden label). */}
        <p aria-hidden="true" className="m-0 mb-2 mt-4 font-semibold text-ink">
          {t.family.qty}
        </p>
        <QtyStepper
          id="qty"
          value={qty}
          onChange={(n) => {
            setQty(n);
            setAdded(null);
          }}
          label={t.family.qty}
          t={t}
        />
        <div className="mt-4 flex flex-col gap-3">
          <Button
            href={whatsappHref(text)}
            label={t.family.whatsapp}
            size="lg"
            {...ORDER_CONVERSION}
            className={`px-5 ${WHATSAPP_BUTTON}`}
          />
          {add && (
            <div>
              <Button
                label={t.price.add}
                variant="secondary"
                size="lg"
                width="100%"
                onClick={add}
                className={`px-5 ${OUTLINE_BUTTON}`}
              />
              <p className="m-0 mt-2 text-xs text-ink-mid">{t.parts.order.askAdd}</p>
              {/* Item pages pass their language as `compact`. */}
              <AddedNote added={added} lang={compact ?? 'tr'} t={t} />
            </div>
          )}
          <Button
            href={`mailto:${ORDER_EMAIL}?subject=${encodeURIComponent(breaker.trim() ? `${name} – ${breaker.trim()}` : name)}&body=${encodeURIComponent(text)}`}
            label={t.family.email}
            variant="secondary"
            size="lg"
            {...ORDER_CONVERSION}
            className={`px-5 ${OUTLINE_BUTTON}`}
          />
        </div>
        <OrderFacts t={t} className="mt-3" />
      </div>
      <div className="mt-6">
        <Terms t={t} part={part} compact={compact} />
      </div>
      {/* Item pages, phones: the bottom bar with "Palete yükle" (this panel's `add`), WhatsApp
          and Telefon, as on the priced pages (`PartOrder`); the group page renders its own. */}
      {add && <StickyQuote text={text} t={t} onAdd={add} added={added} lang={compact ?? 'tr'} />}
    </div>
  );
}

/** Absolute address of a part's own page (what the share button copies). */
export const partItemUrl = (part: PartKey, r: PartRender, lang: Lang): string =>
  SITE + localePath(partItemPath(part, renderAnchor(r)), lang);

/**
 * One modelled part: showcase picture (with "3B incele" when it has a 3D model), views,
 * caption, then a quote for exactly this model and its breaker's tip page when the shop has one.
 */
export function RenderFigure({
  r,
  ctx,
  id,
  lazy = false,
  item = false,
  withB: held,
  onWithB,
}: {
  r: PartRender;
  ctx: Ctx;
  id?: string;
  /** Further down the page: every picture may load lazily. */
  lazy?: boolean;
  /** On the part's own page: the page has the title and links, the caption only shares. */
  item?: boolean;
  /** The Burçsuz / Burçlu choice when the page holds it (the item page: its `?burc=0` and its
   *  order box); without it the figure holds its own. */
  withB?: boolean;
  /** Tells the page when the Burçsuz / Burçlu choice changes (the page's quote names it). */
  onWithB?: (withB: boolean) => void;
}) {
  const { t } = ctx;
  const [open3d, setOpen3d] = useState(false);
  // Front heads: Burçlu (bushings and pins fitted; owner: opens so, also the prerendered state) or Burçsuz.
  const [own, setOwn] = useState(!!r.fitted);
  const withB = held ?? own;
  const shown: { hero?: string; views: PartRender['views'] } =
    withB && r.fitted ? r.fitted : { hero: r.hero, views: r.views };
  const model = renderModel(r, t);
  const partName = r.fitted ? t.parts.fitted.name(ctx.name, withB) : ctx.name;
  const caption = renderTitle(r, partName, t);
  const tip = ctx.tipLinks[renderAnchor(r)];
  // Priced (owner's rows): the burçlu head has its own price; the item page takes the order.
  const cents = ctx.prices[`${renderAnchor(r)}${r.fitted && withB ? '#b' : ''}`];
  // Owner: the Burçsuz / Burçlu choice goes under the picture, not above it; in "3B incele" it shows or
  // hides the fitted bushings and pins in the model.
  const choice = r.fitted && (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 sm:mt-3">
      <div
        role="group"
        aria-label={t.parts.fitted.label}
        className="inline-flex rounded-sm border border-hair-strong font-sans text-sm"
      >
        {[false, true].map((on) => (
          <button
            key={String(on)}
            type="button"
            aria-pressed={withB === on}
            onClick={() => {
              setOwn(on);
              onWithB?.(on);
            }}
            className={`min-h-11 cursor-pointer px-4 font-medium first:rounded-l-sm last:rounded-r-sm aria-pressed:bg-ink aria-pressed:text-bg ${on ? 'border-l border-hair-strong' : ''} text-ink hover:bg-bg-warm aria-pressed:hover:bg-ink ${FOCUS}`}
          >
            {on ? t.parts.fitted.with : t.parts.fitted.without}
          </button>
        ))}
      </div>
      {withB && <p className="m-0 font-sans text-sm text-ink-mid">{t.parts.fitted.withNote}</p>}
    </div>
  );
  const share = (
    <ShareLinks
      url={partItemUrl(ctx.part, r, ctx.lang)}
      title={renderTitle(r, ctx.name, t)}
      t={t}
    />
  );
  return (
    <figure id={id} className="m-0 scroll-mt-4">
      {open3d && r.model3d ? (
        <div className="mb-4">
          <Suspense fallback={<div className="aspect-video w-full rounded-md bg-pstage" />}>
            <PartViewer src={r.model3d} label={caption} t={t} showFitted={withB} />
          </Suspense>
          {choice && <div className="mt-3">{choice}</div>}
          <Button
            label={t.parts.viewer.close}
            variant="ghost"
            onClick={() => setOpen3d(false)}
            className="mt-2 px-0 font-sans font-normal text-ink-mid underline hover:bg-none hover:text-ink"
          />
        </div>
      ) : (
        <RenderGallery
          // Burçsuz / Burçlu swaps the whole set: start again at its first picture.
          key={withB ? 'b' : 'p'}
          items={[
            ...(shown.hero ? [{ base: shown.hero, view: 'hero' as const }] : []),
            ...shown.views,
          ]}
          caption={r.representative ? `${caption} (${t.parts.listed.sample})` : caption}
          lazy={lazy}
          t={t}
          overlay={(k) =>
            r.model3d &&
            k === 0 && (
              <Button
                label={t.parts.viewer.open}
                variant="primary"
                onClick={() => setOpen3d(true)}
                className="absolute right-3 bottom-3 px-4 font-sans"
              />
            )
          }
          below={choice}
          video={item ? galleryVideo(r.hero) : undefined}
        />
      )}
      {r.representative && (
        // No drawing of this breaker's part: a similar model's pictures, said so under them.
        <p className="m-0 mt-2 font-sans text-sm text-ink-mid">{t.parts.listed.sample}</p>
      )}
      {r.kit && <KitTable items={r.kit} t={t} lang={ctx.lang} />}
      {item ? (
        <figcaption className="mt-3 font-sans text-sm">{share}</figcaption>
      ) : (
        <figcaption className="mt-2 font-sans">
          <span className="block text-base font-semibold text-ink">
            <a
              href={localePath(partItemPath(ctx.part, renderAnchor(r)), ctx.lang)}
              className={`hover:text-brand-hi hover:underline ${FOCUS}`}
            >
              {caption}
            </a>
          </span>
          <OemNumbers numbers={ctx.oem[renderAnchor(r)] ?? []} t={t} className="mt-1" />
          {cents !== undefined && (
            <PartPriceLine
              cents={cents}
              fx={ctx.fx}
              lang={ctx.lang}
              plus={ctx.t.price.plus}
              incl={ctx.t.price.incl}
              note={priceNote(r.kind, t)}
              className="mt-1 text-base"
            />
          )}
          <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
            {cents !== undefined ? (
              // Priced: the order happens on the part's own page (price, quantity, palet).
              <a
                href={localePath(partItemPath(ctx.part, renderAnchor(r)), ctx.lang)}
                className={`inline-flex min-h-11 items-center font-medium text-brand-hi underline decoration-hair-strong underline-offset-4 hover:decoration-brand ${FOCUS}`}
              >
                {t.parts.order.title} →
              </a>
            ) : (
              <a
                href={whatsappHref(
                  t.parts.text(r.kind ? t.parts.renderKind[r.kind] : partName, model, ctx.qty),
                )}
                className={`inline-flex min-h-11 items-center font-medium text-brand-hi underline decoration-hair-strong underline-offset-4 hover:decoration-brand ${FOCUS}`}
              >
                {t.parts.quoteThis}
              </a>
            )}
            {tip && (
              <a
                href={localePath(tip, ctx.lang)}
                className={`inline-flex min-h-11 items-center font-medium text-brand-hi underline decoration-hair-strong underline-offset-4 hover:decoration-brand ${FOCUS}`}
              >
                {t.parts.tipLink} →
              </a>
            )}
            {cents === undefined && (
              <a
                href={localePath(partItemPath(ctx.part, renderAnchor(r)), ctx.lang)}
                className={`inline-flex min-h-11 items-center font-medium text-brand-hi underline decoration-hair-strong underline-offset-4 hover:decoration-brand ${FOCUS}`}
              >
                {t.parts.item.pageLink} →
              </a>
            )}
          </span>
          <span className="mt-1 block text-sm">{share}</span>
        </figcaption>
      )}
    </figure>
  );
}

/** A repair kit's contents: part and quantity (owner: no sizes, they are our know-how). */
function KitTable({
  items,
  t,
  lang,
}: {
  items: NonNullable<PartRender['kit']>;
  t: Dict;
  lang: Lang;
}) {
  const k = t.parts.kit;
  return (
    <div className="mt-5">
      <h3 className="m-0 font-sans text-base font-bold text-ink">{k.title}</h3>
      <div className="mt-2 overflow-x-auto rounded-md border border-hair">
        <table className="w-full border-collapse font-sans text-sm tabular-nums">
          <thead className="bg-bg-soft text-left text-ink-mid">
            <tr>
              <th scope="col" className="px-3 py-2 font-medium">
                {k.part}
              </th>
              <th scope="col" className="px-3 py-2 text-right font-medium">
                {k.qty}
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((x, i) => (
              <tr key={i} className="border-t border-hair">
                <td className="px-3 py-2 text-ink">{lang === 'tr' ? x.name : k.type[x.type]}</td>
                <td className="px-3 py-2 text-right text-ink">{x.qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 mt-2 font-sans text-xs text-ink-soft">{k.note}</p>
    </div>
  );
}

/**
 * Models of one breaker series: a sideways strip of showcase thumbnails picks the one shown.
 * One tab stop for the strip (arrow keys, Home and End move the choice); each card has an id,
 * so `#mtb-65` in the URL opens that model and picking one writes its hash.
 */
function SeriesPicker({
  series,
  list,
  ctx,
  onPick,
  lazy,
}: {
  series: string;
  list: PartRender[];
  ctx: Ctx;
  onPick: (model: string) => void;
  /** Not the first gallery on the page. */
  lazy: boolean;
}) {
  const { t } = ctx;
  const [i, setI] = useState(0);
  const strip = useRef<HTMLUListElement>(null);
  const reduced = useReducedMotion();
  const show = (k: number, smooth: boolean) =>
    strip.current?.children[k]?.scrollIntoView({
      block: 'nearest',
      inline: 'center',
      behavior: smooth && !reduced ? 'smooth' : 'auto',
    });
  const pick = (n: number, focus = false) => {
    const k = (n + list.length) % list.length;
    setI(k);
    onPick(renderModel(list[k], t));
    show(k, true);
    try {
      history.replaceState(null, '', `#${renderAnchor(list[k])}`);
    } catch {
      /* sandboxed: the hash is a convenience */
    }
    if (focus) strip.current?.querySelectorAll('button')[k]?.focus({ preventScroll: true });
  };
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const k = hash ? list.findIndex((r) => renderAnchor(r) === hash) : -1;
    if (k < 0) return;
    setI(k);
    onPick(renderModel(list[k], t));
    show(k, false);
    // Only on load: picking later writes the hash itself.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const onKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const to =
      e.key === 'ArrowRight'
        ? i + 1
        : e.key === 'ArrowLeft'
          ? i - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? list.length - 1
              : null;
    if (to === null) return;
    e.preventDefault();
    pick(to, true);
  };
  const id = seriesId(series);
  return (
    <section aria-labelledby={id} className="mt-4 scroll-mt-4 border-t border-hair pt-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 id={id} className="m-0 font-sans text-xl font-bold text-ink">
            {t.parts.series.title(series)}
          </h2>
          <p className="m-0 mt-1 font-sans text-sm text-ink-mid">{t.parts.series.hint}</p>
        </div>
        <div className="flex shrink-0 gap-2 font-sans text-sm">
          <Button
            label={t.parts.series.prev}
            icon={<span aria-hidden="true">‹</span>}
            isIconOnly
            variant="secondary"
            tabIndex={-1}
            onClick={() => pick(i - 1)}
            className={OUTLINE_BUTTON}
          />
          <Button
            label={t.parts.series.next}
            icon={<span aria-hidden="true">›</span>}
            isIconOnly
            variant="secondary"
            tabIndex={-1}
            onClick={() => pick(i + 1)}
            className={OUTLINE_BUTTON}
          />
        </div>
      </div>
      <ul
        ref={strip}
        onKeyDown={onKey}
        className="m-0 mt-3 flex list-none snap-x snap-mandatory gap-3 overflow-x-auto p-1 pb-3"
      >
        {list.map((r, k) => (
          <li
            key={r.hero ?? r.model}
            id={renderAnchor(r)}
            className="w-36 shrink-0 scroll-mt-24 snap-start sm:w-40"
          >
            <button
              type="button"
              onClick={() => pick(k)}
              aria-pressed={k === i}
              tabIndex={k === i ? 0 : -1}
              className={`block w-full cursor-pointer rounded-md border-2 bg-bg p-0 text-left ${k === i ? 'border-brand' : 'border-hair hover:border-ink-soft'} ${FOCUS}`}
            >
              {r.hero && (
                <img
                  src={photoImg(r.hero, 'xs')}
                  width={320}
                  height={180}
                  alt={t.parts.gallery.alt(renderTitle(r, ctx.name, t), t.parts.gallery.hero)}
                  loading="lazy"
                  decoding="async"
                  className="block h-auto w-full rounded-t-[4px] bg-pstage"
                />
              )}
              <span className="block px-2 py-1.5 font-sans text-sm font-semibold text-ink">
                {renderModel(r, t)}
                {r.kind && (
                  <span className="block font-normal text-ink-mid">
                    {t.parts.renderKindShort[r.kind]}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <RenderFigure key={list[i].hero ?? list[i].model} r={list[i]} ctx={ctx} lazy={lazy} />
      </div>
    </section>
  );
}
