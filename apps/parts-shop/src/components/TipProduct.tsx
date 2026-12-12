import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { MailButton } from './MailButton';
import {
  carrierTons,
  isTipType,
  type FxRate,
  type PublicExtra,
  type PublicFamily,
  type PublicSku,
  type TipType,
} from '@kervan/tips';
import { ORDER_CONVERSION } from '../lib/ads';
import type { Dict } from '../lib/dict';
import { fmtMm, fmtNum } from '../lib/format';
import { STOCK_TIP_PHOTOS } from '../lib/photos';
import type { SpecialTool } from '../lib/grooved';
import { addToCart, cartQty } from '../lib/cart';
import { tipLineId } from '../lib/palet-share';
import { fmtDate, fmtGrossTry, fmtTry, fmtUsd, leadsGross, unitText } from '../lib/price';
import { LIST_PATH, PARTS_PATH, partItemPath } from '../lib/routes';
import { localePath } from '../lib/locale-path';
import type { PartItemLink } from '../lib/part-links';
import { distinctLabels } from '../lib/part-caption';
import { tipImg, tipModel } from '../lib/tip-img';
import { sizeOrdinals, tipOptions, tipVariants } from '../lib/tip-options';
import { replaceSearch } from '../lib/url-state';
import type { Lang } from '../types';
import {
  AddedNote,
  type Added,
  Breadcrumb,
  chipClass,
  Chevron,
  Chips,
  ImgNote,
  MissingModel,
  OemLine,
  OrderFacts,
  PageTitle,
  Photo,
  QtyStepper,
  StickyQuote,
  SUMMARY,
  Terms,
} from './Bits';
import { FOCUS, OUTLINE_BUTTON, WHATSAPP_BUTTON, whatsappHref, WRAP } from './Layout';
import { SITE } from '../lib/site';
import { cardSet, photoImg, photoSet } from '../lib/photo-url';

const PartViewer = lazy(() => import('./PartViewer'));

function availabilityText(s: PublicSku, t: Dict): string {
  const a = s.availability;
  return a.kind === 'stock'
    ? t.family.inStock(a.qty)
    : a.kind === 'lead'
      ? t.family.lead(a.days)
      : t.family.askLead;
}

interface Props {
  /** Page heading (the breaker model, or the diameter on a family page). */
  title: string;
  /** Line under the heading (a breaker's other spellings). */
  subtitle?: string;
  /** Page-specific sections after the parts links (a breaker's facts and sibling breakers). */
  children?: ReactNode;
  /** Breadcrumb's last item. */
  crumb: string;
  /** What the quote message names: the breaker model or the tip code. */
  quoteName: string;
  /** Extra breadcrumb steps between "Breaker tips" and this page (e.g. the make). */
  trail?: [string, string][];
  families: PublicFamily[];
  /** A product sold by model without catalogue geometry (then `families` is empty). */
  extra?: PublicExtra;
  /** Extra products: a nearby tip shown as a labelled sample picture. */
  sample?: { name: string; family: PublicFamily };
  /** The owner's real photos of this model's tips (`BREAKER_PHOTOS` bases): first in the picture area, no sample there. */
  photos?: string[];
  /** Neutral path of this page (cart line link and id). */
  path: string;
  /** Other parts we model for this breaker (cards on the part pages). */
  parts?: PartItemLink[];
  /** Special tools we model for this breaker (renders: dust grooves, relieved), shown before our stock photos. */
  special?: SpecialTool[];
  fx: FxRate | null;
  lang: Lang;
  t: Dict;
}

/**
 * Product page body. One tip-type selector for every type the breaker takes; a type comes
 * from the first tip family that has it (the Kervan code only goes into the quote message).
 * Prerendered with the first type; the choice works after hydration. The pictures come first
 * (on phones too, owner's direction), then the selector and the quote; a quote bar stays at
 * the bottom on phones.
 */
export default function TipProduct({
  title,
  subtitle,
  children,
  crumb,
  quoteName,
  trail = [],
  families,
  extra,
  sample,
  photos = [],
  path,
  parts = [],
  special = [],
  fx,
  lang,
  t,
}: Props) {
  const tf = t.family;
  // Special tools: only dust-groove tools keep the "Toz kanallı" wording and the `#toz-kanalli`
  // anchor the list badges link to; relieved tools make it "Özel uçlar".
  const onlyGrooved = special.every((g) => g.kind === 'grooved');
  const anyGrooved = special.some((g) => g.kind === 'grooved');
  const specialId = anyGrooved ? 'toz-kanalli' : 'ozel-uclar';
  const specialName = (g: SpecialTool) =>
    g.kind === 'relieved'
      ? tf.relievedAlt(t.tip[g.tipType])
      : tf.groovedAlt(t.tip[g.tipType], g.special);
  // A breaker that takes tips of two sizes sells both: a size picker over the type picker
  // (owner: "İki farklı uç varsa ... iki tane uç yap"); `?uc=` from its list card opens one.
  const variants = tipVariants(families);
  const [vi, setVi] = useState(0);
  const variant = variants.length > 1 ? variants[Math.min(vi, variants.length - 1)] : null;
  const { opts, types } = tipOptions(variant ? variant.families : families, extra);
  // Diameter only, never the length (owner, 2026-10-23); same-diameter sizes get an ordinal.
  const ords = sizeOrdinals(variants);
  const sizeLabel = (v: (typeof variants)[number]) =>
    t.tipSize(fmtNum(v.diameterMm, lang), ords[variants.indexOf(v)]);
  const name = variant ? `${quoteName} (${sizeLabel(variant)})` : quoteName;
  const [type, setType] = useState<TipType>(types[0]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState<Added>(null);
  // "3B incele": the tip's 3D model in place of its pictures (the parts' viewer, a lazy chunk).
  const [open3d, setOpen3d] = useState(false);
  // `?tip=` from a filtered search result preselects that type (after hydration; the
  // prerender always shows the first type).
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const u = Number(sp.get('uc'));
    if (Number.isInteger(u) && u >= 1 && u <= variants.length) setVi(u - 1);
    const v = sp.get('tip');
    if (isTipType(v)) setType(v);
    // Only on load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const opt = opts.get(type) ?? opts.get(types[0])!;
  // The picture a type's tile shows: its own, else the labelled sample's.
  const tilePic = (x: TipType): string | null =>
    opts.get(x)?.sku?.image ??
    sample?.family.skus.find((y) => y.tipType === x && y.image)?.image ??
    null;
  // Tiles only with a picture to show; without pictures the chips are the one picker.
  const hasTilePics = types.some((x) => tilePic(x) !== null);
  const sku = opt.sku;
  const f = opt.family;
  const diameter = f ? f.attrs.diameterMm : (extra?.diameterMm ?? null);
  const sampleSku = sku?.image
    ? null
    : (sample?.family.skus.find((x) => x.tipType === opt.tipType && x.image) ??
      sample?.family.skus.find((x) => x.image) ??
      null);
  const tons = diameter === null ? null : carrierTons(diameter);
  const url = SITE + localePath(path, lang);
  const order = opt.cents !== null;
  const text =
    opt.cents === null
      ? tf.quoteText(name, t.tip[opt.tipType], opt.code ?? '', qty, url)
      : tf.orderText(
          name,
          t.tip[opt.tipType],
          opt.code ?? '',
          qty,
          unitText(opt.cents, fx, lang, t),
          url,
        );
  // Turkish pages lead with the tax-inclusive TL price (owner, G2), the net USD price under it;
  // English pages keep the net export price with its TL amount.
  const gross =
    opt.cents !== null && leadsGross(lang, fx) ? fmtGrossTry(opt.cents, fx, lang) : null;
  const tl = opt.cents === null ? null : (gross ?? fmtTry(opt.cents, fx, lang));
  const add = () => {
    const lineId = tipLineId(path, variant ? vi + 1 : null, opt.tipType);
    addToCart(
      {
        id: lineId,
        name,
        tipType: opt.tipType,
        code: opt.code,
        path,
        cents: opt.cents,
      },
      qty,
    );
    setAdded({ n: cartQty(lineId) });
  };
  const picker = (
    <Chips
      legend={tf.type}
      name="type"
      options={types.map((x) => ({ value: x, label: t.tip[x] }))}
      value={opt.tipType}
      onChange={(v) => {
        setType(v);
        setAdded(null);
      }}
    />
  );
  const showSample = Boolean(sampleSku?.image && sample && !photos.length);
  // Every tip type of the model as a photo tile (owner, 2026-10-16: "uçlar fotoğraflı gözüksün"),
  // one row right under the main picture, which a tile switches (owner, 2026-11-10).
  const typeTiles = hasTilePics && (
    <ul aria-label={tf.type} className="m-0 grid list-none grid-cols-4 gap-2 p-0 sm:gap-3">
      {types.map((x) => {
        const o = opts.get(x)!;
        const key = tilePic(x);
        const on = x === opt.tipType;
        return (
          <li key={x}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => {
                setType(x);
                setAdded(null);
              }}
              className={`block w-full overflow-hidden rounded-md border bg-bg text-left ${on ? 'border-brand ring-1 ring-brand' : 'border-hair hover:border-hair-strong'} ${FOCUS}`}
            >
              {key && (
                <img
                  src={tipImg(key)}
                  width={800}
                  height={533}
                  alt={
                    o.sku?.image || !sample
                      ? tf.renderAlt(quoteName, t.tip[x])
                      : tf.sampleAlt(quoteName, sample.name)
                  }
                  loading="lazy"
                  decoding="async"
                  className="block aspect-[3/2] h-auto w-full bg-stage object-cover"
                />
              )}
              <span className="block px-1.5 py-1.5 text-center font-sans text-xs font-semibold text-ink sm:px-3 sm:py-2 sm:text-left sm:text-sm">
                {t.tip[x]}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className={`${WRAP} pb-28 pt-8 lg:pb-12 lg:pt-12`}>
      <Breadcrumb
        trail={[[t.parts.title, PARTS_PATH], [t.parts.tips.name, LIST_PATH], ...trail]}
        current={crumb}
        lang={lang}
        t={t}
      />
      <PageTitle>{title}</PageTitle>
      {subtitle && <p className="m-0 mt-1 font-sans text-sm text-ink-mid">{subtitle}</p>}
      <OemLine t={t} />
      {opt.cents !== null && (
        <p className="m-0 mt-2 font-sans text-base text-ink-mid tabular-nums lg:hidden">
          {gross ? (
            <>
              <span className="font-semibold text-ink">{gross}</span>
              <span className="text-sm text-ink-soft"> {t.price.incl}</span>
              <span className="text-sm"> · {fmtUsd(opt.cents, lang)}</span>
              {t.price.plus && <span className="text-sm text-ink-soft"> {t.price.plus}</span>}
            </>
          ) : (
            <>
              <span className="font-semibold text-ink">{fmtUsd(opt.cents, lang)}</span>
              {tl && ` · ${tl}`}
              {t.price.plus && <span className="text-sm text-ink-soft"> {t.price.plus}</span>}
            </>
          )}
        </p>
      )}

      {variant && (
        <div role="group" aria-label={tf.size} className="mt-6 font-sans text-sm">
          <p className="m-0 mb-2 font-semibold text-ink">{tf.size}</p>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {variants.map((v, i) => (
              <li key={sizeLabel(v)}>
                <button
                  type="button"
                  aria-pressed={i === vi}
                  onClick={() => {
                    setVi(i);
                    setAdded(null);
                    replaceSearch((sp) => sp.set('uc', String(i + 1)));
                  }}
                  className={chipClass(i === vi)}
                >
                  {sizeLabel(v)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
        <div className="flex min-w-0 flex-col gap-6">
          {photos.length > 0 && (
            <figure className={`m-0 grid gap-3 ${photos.length > 1 ? 'sm:grid-cols-2' : ''}`}>
              {photos.map((base, i) => (
                <img
                  key={base}
                  src={photoImg(base, 'lg')}
                  srcSet={photoSet(base, ['sm', 480], ['lg', 960])}
                  sizes="(min-width: 1024px) 460px, (min-width: 640px) 50vw, 100vw"
                  width={960}
                  height={720}
                  alt={tf.realPhotoAlt(quoteName, i + 1)}
                  loading={i ? 'lazy' : undefined}
                  fetchPriority={i ? undefined : 'high'}
                  decoding="async"
                  className="block h-auto w-full rounded-md border border-hair bg-bg-warm"
                />
              ))}
              <figcaption className="font-sans text-sm text-ink sm:col-span-2">
                {tf.realPhoto(quoteName)}
              </figcaption>
            </figure>
          )}
          {!sku?.image && !showSample && typeTiles}
          {sampleSku?.image && sample && showSample && (
            <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
              <figure className="m-0 overflow-hidden rounded-md border border-hair bg-stage">
                <img
                  key={sampleSku.image}
                  src={tipImg(sampleSku.image)}
                  width={800}
                  height={533}
                  alt={tf.sampleAlt(quoteName, sample.name)}
                  fetchPriority={photos.length ? undefined : 'high'}
                  decoding="async"
                  className="block h-auto w-full"
                />
                <figcaption className="border-t border-hair bg-bg px-3 py-2 font-sans text-sm text-ink">
                  {tf.sample(sample.name)}
                </figcaption>
              </figure>
              {typeTiles}
              <ImgNote t={t} />
            </div>
          )}
          {(sku?.image || f?.imageRear) && (
            <div className="flex min-w-0 flex-col gap-3 sm:gap-4">
              {sku?.image && open3d && sku.model3d && (
                <div>
                  <Suspense fallback={<div className="aspect-video w-full rounded-md bg-pstage" />}>
                    <PartViewer
                      src={tipModel(sku.model3d)}
                      label={tf.renderAlt(quoteName, t.tip[opt.tipType])}
                      t={t}
                      zoom={0.6}
                    />
                  </Suspense>
                  <Button
                    label={t.parts.viewer.close}
                    variant="ghost"
                    onClick={() => setOpen3d(false)}
                    className="mt-2 px-0 font-sans font-normal text-ink-mid underline hover:bg-none hover:text-ink"
                  />
                </div>
              )}
              {sku?.image && !(open3d && sku.model3d) && (
                <figure className="m-0 overflow-hidden rounded-md border border-hair bg-stage">
                  <div className="relative">
                    <img
                      key={sku.image}
                      src={tipImg(sku.image)}
                      width={800}
                      height={533}
                      alt={tf.renderAlt(quoteName, t.tip[opt.tipType])}
                      // The page's largest picture when no real photo is above it (the LCP, 2026-12 scan).
                      fetchPriority={photos.length ? undefined : 'high'}
                      decoding="async"
                      className="block h-auto w-full"
                    />
                    {sku.model3d && (
                      <Button
                        label={t.parts.viewer.open}
                        variant="primary"
                        onClick={() => setOpen3d(true)}
                        className="absolute right-3 bottom-3 px-4 font-sans"
                      />
                    )}
                  </div>
                  {sku.imageSide && (
                    <img
                      key={sku.imageSide}
                      src={tipImg(sku.imageSide)}
                      width={800}
                      height={267}
                      alt={tf.sideAlt(quoteName, t.tip[opt.tipType])}
                      loading="lazy"
                      decoding="async"
                      className="hidden h-auto w-full sm:block"
                    />
                  )}
                </figure>
              )}
              {sku?.image && typeTiles}
              {/* Phones: the side and rear views as two small pictures under the tiles. */}
              <div className="grid grid-cols-2 items-start gap-3 sm:block">
                {sku?.imageSide && (
                  <figure className="m-0 overflow-hidden rounded-md border border-hair bg-stage sm:hidden">
                    <img
                      key={sku.imageSide}
                      src={tipImg(sku.imageSide)}
                      width={600}
                      height={200}
                      alt={tf.sideAlt(quoteName, t.tip[opt.tipType])}
                      loading="lazy"
                      decoding="async"
                      className="block h-24 w-full object-contain"
                    />
                  </figure>
                )}
                {f?.imageRear && (
                  <figure className="m-0 overflow-hidden rounded-md border border-hair bg-stage sm:max-w-sm">
                    <img
                      src={tipImg(f.imageRear)}
                      width={480}
                      height={320}
                      alt={tf.rearAlt(quoteName)}
                      loading="lazy"
                      decoding="async"
                      className="block h-24 w-full object-contain sm:h-auto"
                    />
                    <figcaption className="sr-only border-t border-hair bg-bg px-3 py-2 font-sans text-sm text-ink sm:not-sr-only sm:block">
                      {tf.viewRear}
                    </figcaption>
                  </figure>
                )}
              </div>
              <ImgNote t={t} />
            </div>
          )}
        </div>

        <aside className="flex flex-col gap-6 lg:col-start-2">
          {!hasTilePics && picker}
          {special.length > 0 && (
            <p className={`m-0 font-sans text-sm ${hasTilePics ? '' : '-mt-3'}`}>
              <a
                href={`#${specialId}`}
                className={`font-medium text-brand-hi underline decoration-hair-strong underline-offset-4 hover:decoration-brand ${FOCUS}`}
              >
                {onlyGrooved ? tf.groovedJump : tf.specialJump}
              </a>
            </p>
          )}
          <div className="font-sans">
            <p className="m-0 text-sm text-ink-mid">{t.price.label}</p>
            {opt.cents === null ? (
              <p className="m-0 mt-1 text-lg font-semibold text-ink">{tf.ask}</p>
            ) : (
              <>
                {gross ? (
                  <>
                    {/* data-offer: check-dist compares it with the JSON-LD offer. */}
                    <p data-offer="" className="m-0 mt-1 text-3xl font-bold text-ink tabular-nums">
                      {gross}
                      <span className="text-base font-semibold text-ink-mid"> {t.price.incl}</span>
                    </p>
                    <p className="m-0 mt-1 text-base text-ink-mid tabular-nums">
                      {fmtUsd(opt.cents, lang)}
                      {t.price.plus && <span className="text-ink-soft"> {t.price.plus}</span>}
                    </p>
                  </>
                ) : (
                  <>
                    <p data-offer="" className="m-0 mt-1 text-3xl font-bold text-ink tabular-nums">
                      {fmtUsd(opt.cents, lang)}
                      {t.price.plus && (
                        <span className="text-base font-semibold text-ink-mid">
                          {' '}
                          {t.price.plus}
                        </span>
                      )}
                    </p>
                    {tl && (
                      <p className="m-0 mt-1 text-lg font-semibold text-ink-mid tabular-nums">
                        {tl}
                      </p>
                    )}
                  </>
                )}
                {t.price.note && <p className="m-0 mt-1 text-sm text-ink-soft">{t.price.note}</p>}
                {tl && fx && (
                  <p className="m-0 mt-1 text-xs text-ink-soft">
                    {t.price.fxNote(fmtDate(fx.date, lang))}
                  </p>
                )}
                {/* Desktop: the order button right under the price, above the fold (2026-10-27). */}
                {order && (
                  <Button
                    href={whatsappHref(text)}
                    label={tf.orderWa}
                    size="lg"
                    {...ORDER_CONVERSION}
                    className={`mt-4 hidden w-full px-5 lg:flex ${WHATSAPP_BUTTON}`}
                  />
                )}
              </>
            )}
          </div>
          <dl className="m-0 font-sans text-sm">
            {[
              ...(diameter === null ? [] : [[tf.diameter, fmtMm(diameter, lang)]]),
              ...(sku?.tipAngleDeg == null
                ? []
                : [[tf.angle, `${fmtNum(sku.tipAngleDeg, lang)}°`]]),
              [
                tf.availability,
                sku && sku.availability.kind !== 'ask' ? availabilityText(sku, t) : tf.askLead,
              ],
              ...(tons ? [[tf.carrier, tf.carrierValue(tons.min, tons.max)]] : []),
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-t border-hair py-3">
                <dt className="text-ink-mid">{k}</dt>
                <dd className="m-0 text-right text-ink tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          {tons && <p className="m-0 -mt-3 font-sans text-xs text-ink-soft">{tf.carrierNote}</p>}

          <div className="rounded-md border border-hair-strong bg-bg p-5 font-sans text-sm">
            <h2 className="m-0 font-sans text-lg font-bold text-ink">
              {order ? tf.orderTitle : tf.quoteTitle}
            </h2>
            <div className="mt-4">
              {/* The stepper's field has this name itself (a hidden label). */}
              <p aria-hidden="true" className="m-0 mb-2 font-semibold text-ink">
                {tf.qty}
              </p>
              <QtyStepper
                id="qty"
                value={qty}
                onChange={(n) => {
                  setQty(n);
                  setAdded(null);
                }}
                label={tf.qty}
                t={t}
              />
            </div>
            <div className="mt-4 flex flex-col gap-3">
              <div>
                <Button
                  label={t.price.add}
                  variant="primary"
                  size="lg"
                  width="100%"
                  onClick={add}
                  className="px-5"
                />
                <AddedNote added={added} lang={lang} t={t} />
              </div>
              <Button
                href={whatsappHref(text)}
                label={order ? tf.orderWa : tf.whatsapp}
                size="lg"
                {...ORDER_CONVERSION}
                className={`px-5 ${order ? 'lg:hidden' : ''} ${WHATSAPP_BUTTON}`}
              />
              <MailButton
                t={t}
                label={order ? tf.orderMail : tf.email}
                subject={name}
                body={text}
                size="lg"
                {...ORDER_CONVERSION}
                className={`px-5 ${OUTLINE_BUTTON}`}
              />
            </div>
            <OrderFacts t={t} className="mt-3" />
          </div>
          <Terms t={t} compact={lang} />
        </aside>
      </div>

      {parts.length > 0 && (
        <section
          aria-labelledby="our-parts"
          className="mt-12 rounded-md border border-hair bg-bg-soft px-5 pb-2 pt-5 font-sans"
        >
          <h2 id="our-parts" className="m-0 text-base font-bold text-ink">
            {tf.partsTitle}
          </h2>
          {/* Every item page we have for this breaker, one closed group each ("Burç (5)", owner
              2026-11-13: the open list took two phone screens); the links stay plain <a> in the
              prerendered HTML, so no item page is an orphan. */}
          <ul className="m-0 mt-2 list-none p-0 text-sm">
            {[...new Set(parts.map((x) => x.part))].map((g) => {
              const items = parts.filter((x) => x.part === g);
              const labels = distinctLabels(
                items.map((x) => ({
                  label: `${x.kind ? t.parts.renderKindShort[x.kind] : t.parts.items[g].name}${x.variant ? ` (${t.parts.renderVariant[x.variant]})` : ''}`,
                  model: x.model,
                })),
              );
              return (
                <li key={g} className="border-t border-hair first:border-t-0">
                  <details className="group">
                    <summary className={SUMMARY}>
                      <span>
                        {t.parts.items[g].name}{' '}
                        <span className="font-normal text-ink-mid">({items.length})</span>
                      </span>
                      <Chevron />
                    </summary>
                    <ul className="m-0 flex list-none flex-wrap gap-2 p-0 pb-3">
                      {items.map((x, i) => (
                        <li key={x.anchor}>
                          <Button
                            href={localePath(partItemPath(x.part, x.anchor), lang)}
                            label={`${labels[i]}\u00a0→`}
                            variant="secondary"
                            className={`px-4 ${OUTLINE_BUTTON}`}
                          />
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {children}

      {special.length > 0 && (
        <section id={specialId} aria-labelledby="grooved" className="mt-12 scroll-mt-6">
          <h2 id="grooved" className="m-0 font-sans text-xl font-bold text-ink">
            {onlyGrooved ? tf.groovedTitle : tf.specialTitle}
          </h2>
          <p className="m-0 mt-1 font-sans text-sm text-ink-mid">
            {onlyGrooved ? tf.groovedNote : tf.specialNote}
          </p>
          <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-3">
            {special.map((g) => (
              <li key={g.base}>
                <figure className="m-0 overflow-hidden rounded-md border border-hair bg-stage">
                  <img
                    src={photoImg(`${g.base}-vitrin-${g.v}`, 'lg')}
                    srcSet={cardSet(`${g.base}-vitrin-${g.v}`)}
                    sizes="(min-width: 640px) 33vw, 100vw"
                    width={1600}
                    height={900}
                    alt={specialName(g)}
                    loading="lazy"
                    decoding="async"
                    className="block aspect-video h-auto w-full"
                  />
                  <figcaption className="bg-bg px-3 py-2 font-sans text-sm font-medium text-ink">
                    {specialName(g)}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <ImgNote t={t} kind="render" className="mt-2" />
        </section>
      )}

      <section aria-labelledby="stock" className="mt-12">
        <h2 id="stock" className="m-0 font-sans text-xl font-bold text-ink">
          {tf.stockTitle}
        </h2>
        <p className="m-0 mt-1 font-sans text-sm text-ink-mid">{tf.stockNote}</p>
        {/* Two per row on phones, three from `sm`: six photos fill whole rows on both. */}
        <ul className="m-0 mt-4 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 sm:gap-4">
          {STOCK_TIP_PHOTOS.map((base, i) => (
            <li key={base}>
              <Photo
                base={base}
                alt={tf.stockAlt(i + 1)}
                sizes="(min-width: 1024px) 436px, (min-width: 640px) 33vw, 50vw"
              />
            </li>
          ))}
        </ul>
        <ImgNote t={t} kind="photo" className="mt-2" />
      </section>

      <MissingModel t={t} />
      {/* Priced: the bar's "Palete yükle" is the order box's own `add` (same type, size, qty). */}
      <StickyQuote
        text={text}
        label={order ? tf.orderWa : undefined}
        t={t}
        onAdd={order ? add : undefined}
        added={added}
        lang={lang}
      />
    </div>
  );
}
