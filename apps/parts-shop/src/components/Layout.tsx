import { useEffect, useRef, type ReactNode } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { SocialIcon } from '@kervan/ui';
import { ORG_PHONE, ORG_PHONE_E164, ORG_SOCIALS, ORG_TRADING_NAME } from '@kervan/seo';
import type { Dict } from '../lib/dict';
import type { FinderMake } from '../lib/finder';
import { localePath } from '../lib/locale-path';
import { QuoteForm } from './QuoteForm';
import {
  CART_PATH,
  LIST_PATH,
  PART_KEYS,
  PARTS_PATH,
  partPath,
  POPULAR_PATH,
  TIP_PATHS,
} from '../lib/routes';
import { INTL, INTL_PATH } from '../lib/intl-orders';
import { LEGAL, LEGAL_KEYS, legalPath, SELLER } from '../lib/legal';
import { GUIDES_PATH } from '../lib/guides';
import { CATALOGUE_EVENT, CONSENT_OPEN_EVENT } from '../lib/ads';
import { CATALOGUE_PDF } from '../lib/catalogue';
import { BreakerSearch, FinderPickProvider } from './BreakerSearch';
import { CartLink } from './CartLink';
import { ConsentBanner } from './ConsentBanner';
import { ThemeSelect } from './ThemeSelect';
import type { Lang } from '../types';
import { SHOP_EMAIL } from '../lib/site';

export const FOCUS =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2';

/** The column of every shop page, header and footer (design E; owner, 2026-11-10: one left edge):
 *  1328 px of content on a 1376 px band, 24 px gutters (16 px on phones). */
export const WRAP = 'mx-auto w-full max-w-[1376px] px-4 md:px-6';

/** The same ring drawn inside the element, for links inside a clipping box (overflow, scroller). */
export const FOCUS_INSET =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand focus-visible:-outline-offset-2';

/** Astryx Button looks the token bridge has no variant for (Astryx's layers sit under Tailwind's
 *  utilities, so these win): the WhatsApp green and the white button with a dark hairline. */
export const WHATSAPP_BUTTON = 'bg-whatsapp text-white';
export const OUTLINE_BUTTON = 'border border-ink-soft bg-bg text-ink';

/** Astryx field control: the site's focus ring (Astryx only tints a 1 px border and an 8 % inset). */
export const FIELD_RING =
  'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand has-[:focus-visible]:outline-offset-2';

/** Astryx TextInput control: the shop's 16 px type (no zoom on phones), placeholder colour, ring. */
export const FIELD_TEXT = `[&_input]:text-base [&_input]:placeholder:text-ink-soft ${FIELD_RING}`;

/** WhatsApp link with a prefilled message (also used by the pages' quote buttons). */
export const whatsappHref = (text: string): string =>
  `https://wa.me/${ORG_PHONE_E164.replace('+', '')}?text=${encodeURIComponent(text)}`;

/** Footer column label (every column has one: plain labels, not kickers). */
const HEAD = 'm-0 text-xs font-semibold uppercase tracking-wide text-ink';
/** The seller's landline as a tel: link ("0 (262) 371 10 05" → +902623711005). */
export const SELLER_TEL = `tel:+90${SELLER.phone.replace(/\D/g, '').slice(1)}`;

interface Props {
  lang: Lang;
  path: string;
  t: Dict;
  demo: boolean;
  /** The best-sellers page exists (the catalog has best-sellers). */
  hasPopular: boolean;
  /** Header quote button's message (the page's product); the generic tip message without it. */
  quoteText?: string;
  /** The page shows a price (tip and model pages, priced part items): the cart is the header's
   *  orange button and the quote a quiet outline link beside it. */
  priced?: boolean;
  /** Home page: on phones, no category bar (the names beside the opening link every group). */
  home?: boolean;
  /** Home: the finder data, so the header search picks into the page's panel without a fetch. */
  finder?: readonly FinderMake[];
  children: ReactNode;
}

/** "Sipariş: WhatsApp · +90 …": how to order, in the header of every page (only that since
 *  2026-11-13: payment is told once, under the page's order buttons); `phoneClass` hides the
 *  number where the bar is short of room. */
function OrderLine({
  t,
  phoneClass = '',
  className = '',
}: {
  t: Dict;
  phoneClass?: string;
  className?: string;
}) {
  // Phones: vertical padding on the inline links gives a 44 px tap target without changing the
  // line (inline padding does not move the line box).
  const link = `underline decoration-hair-strong underline-offset-[3px] hover:text-brand-hi max-lg:py-[14px] ${FOCUS}`;
  return (
    <p className={`m-0 font-sans text-ink-mid ${className}`}>
      <strong className="font-semibold text-ink">{t.nav.order.label}</strong>{' '}
      <a href={whatsappHref(t.nav.quoteText)} className={`text-ink ${link}`}>
        {t.nav.order.whatsapp}
      </a>
      <span className={phoneClass}>
        {' · '}
        <a href={`tel:${ORG_PHONE_E164}`} className={`whitespace-nowrap text-ink ${link}`}>
          {ORG_PHONE}
        </a>
      </span>
    </p>
  );
}

export default function Layout({
  lang,
  path,
  t,
  demo,
  hasPopular,
  quoteText,
  priced = false,
  home,
  finder,
  children,
}: Props) {
  // The header's quote link (WhatsApp, the page's product): orange on pages without a price,
  // a quiet outline beside the orange cart where the page already shows one (below 640 px a
  // plain link like EN: the outline box does not fit the logo's row beside the cart button).
  const quote = (
    <Button
      href={whatsappHref(quoteText ?? t.nav.quoteText)}
      label={t.nav.quote}
      variant={priced ? 'secondary' : 'primary'}
      className={`shrink-0 sm:px-[18px] ${priced ? `font-medium max-sm:border-0 max-sm:bg-transparent max-sm:px-0 lg:px-3 xl:px-[18px] ${OUTLINE_BUTTON}` : 'px-2.5 font-semibold min-[23.4375rem]:px-3'}`}
    >
      {/* Short where the row is tight: phones, and beside the search below 1280 px. */}
      <span className="sm:hidden lg:inline xl:hidden">{t.nav.quoteShort}</span>
      <span className="hidden sm:inline lg:hidden xl:inline">{t.nav.quote}</span>
    </Button>
  );
  const other: Lang = lang === 'tr' ? 'en' : 'tr';
  const barRef = useRef<HTMLUListElement>(null);
  // Phones: the category bar scrolls sideways; bring the current group into view.
  useEffect(() => {
    const bar = barRef.current;
    const cur = bar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (bar && cur && bar.scrollWidth > bar.clientWidth)
      bar.scrollLeft = cur.offsetLeft - (bar.clientWidth - cur.offsetWidth) / 2;
  }, []);
  const corporate = lang === 'tr' ? 'https://kervanbreaker.com/' : 'https://kervanbreaker.com/en/';
  // Category bar: every product group by name (tips first; owner: no umbrella "Yedek parçalar").
  const groups = [
    {
      href: localePath(LIST_PATH, lang),
      label: t.nav.groups.tips,
      current: TIP_PATHS.some((p) => path.startsWith(p)),
    },
    ...PART_KEYS.map((k) => ({
      href: localePath(partPath(k), lang),
      label: t.nav.groups[k],
      current: path === partPath(k) || path.startsWith(`${partPath(k)}/`),
    })),
  ];
  // "Çok satanlar": the last item of the bar on phones; from 768 px on its right side, outside the
  // part of the bar that may scroll, so it always shows (as on the old header).
  const popular = hasPopular
    ? { href: localePath(POPULAR_PATH, lang), label: t.nav.popular, current: path === POPULAR_PATH }
    : null;
  const nav = popular ? [...groups, popular] : groups;
  const navLink = `flex min-h-11 items-center whitespace-nowrap border-b-2 border-transparent text-ink hover:text-brand-hi aria-[current=page]:border-brand aria-[current=page]:text-brand-hi ${FOCUS_INSET}`;
  return (
    <FinderPickProvider>
      <a
        href="#icerik"
        className={`sr-only rounded-sm bg-brand px-4 py-2 font-sans text-sm font-medium text-on-brand focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 ${FOCUS}`}
      >
        {t.nav.skip}
      </a>
      {/* Logo, the make/model search (its own row below 1024 px) and the tools, how to order (a
          line under the search below 1024 px); then the groups, one line (it scrolls sideways
          on phones), with "Çok satanlar" and how to order on its right. The DOM has the desktop
          order; `reading-flow` lets the Tab key follow the rows below 1024 px (Chromium). */}
      <header className="relative z-20 border-b border-hair bg-bg">
        <div
          className={`${WRAP} flex flex-wrap items-center gap-x-2.5 gap-y-2 pb-2.5 pt-[9px] [reading-flow:flex-visual] min-[23.4375rem]:gap-x-3 sm:gap-x-5 md:gap-y-2.5 md:py-2.5 lg:min-h-[68px] lg:flex-nowrap lg:gap-x-4 lg:py-0 min-[73.75rem]:gap-x-7`}
        >
          <a
            href={localePath('/', lang)}
            className={`flex shrink-0 items-center gap-1.5 min-[23.4375rem]:gap-2 sm:gap-2.5 ${FOCUS}`}
          >
            <img
              src="/logo-krv-v2.svg"
              alt=""
              width={112}
              height={36}
              className="h-6 w-auto sm:h-8"
            />
            <span className="flex flex-col leading-tight">
              {/* Below 360 px the name stands on two lines, so the tools keep the logo's row. */}
              <span className="whitespace-nowrap font-sans text-[13.5px] font-bold text-ink max-[22.5rem]:w-min max-[22.5rem]:whitespace-normal max-[22.5rem]:leading-[1.15] min-[23.4375rem]:text-[14.5px] sm:text-base">
                {ORG_TRADING_NAME}
              </span>
              <span className="hidden font-sans text-xs text-ink-mid min-[73.75rem]:inline">
                {t.top.shop}
              </span>
            </span>
          </a>
          <BreakerSearch
            lang={lang}
            t={t}
            id="kv-q"
            finder={finder}
            fromUrl
            className="order-3 basis-full lg:order-none lg:max-w-[680px] lg:flex-1 lg:basis-0"
          />
          <div
            role="group"
            aria-label={t.nav.tools}
            className="ml-auto flex items-center gap-x-2.5 font-sans text-sm max-md:-my-[3px] min-[23.4375rem]:gap-x-3.5 sm:gap-x-[18px] lg:gap-x-3 xl:gap-x-[18px]"
          >
            {/* Phones: the 44 px targets reach 3 px into the row's padding (row as in design E). */}
            {/* The corporate site, as on the old header from 1024 px; on the bar's right from 1280. */}
            <a
              href={corporate}
              className={`hidden min-h-11 items-center whitespace-nowrap text-ink-mid hover:text-ink lg:inline-flex xl:hidden ${FOCUS}`}
            >
              {t.nav.catalogSite}
            </a>
            <a
              href={localePath(path, other)}
              hrefLang={other}
              lang={other}
              aria-label={t.nav.langLabel}
              className={`inline-flex min-h-11 items-center font-medium text-ink hover:text-brand-hi ${FOCUS}`}
            >
              {t.nav.langOther}
            </a>
            <ThemeSelect t={t} />
            {priced ? (
              <>
                {quote}
                <CartLink lang={lang} t={t} current={false} primary />
              </>
            ) : (
              <>
                <CartLink lang={lang} t={t} current={path === CART_PATH} />
                {quote}
              </>
            )}
          </div>
          <OrderLine
            t={t}
            className="order-4 -mt-0.5 basis-full text-[12.5px] leading-snug md:text-[13px] lg:hidden"
          />
        </div>
        <nav
          aria-label={t.nav.label}
          className={`border-t border-hair ${home ? 'hidden md:block' : ''}`}
        >
          {/* From 768 px every item fits (lib/header-bar.test.ts: TR and EN, 768-1440 px): 13.5 px
              type below 1024 px, the phone number on the right only from 1280 px. */}
          <div
            className={`${WRAP} flex items-center justify-between gap-2 min-[56.25rem]:gap-4 lg:gap-5`}
          >
            <ul
              ref={barRef}
              className="-mx-4 my-0 flex min-w-0 list-none gap-x-1 overflow-x-auto px-4 py-0 font-sans text-[15px] font-semibold [scrollbar-width:none] sm:mx-0 sm:gap-x-[18px] sm:px-0 md:gap-x-2 md:text-[13.5px] min-[56.25rem]:gap-x-4 lg:gap-x-3.5 lg:text-sm xl:gap-x-5 xl:text-[14.5px] [&::-webkit-scrollbar]:hidden"
            >
              {groups.map((n) => (
                <li key={n.href} className="shrink-0">
                  <a
                    href={n.href}
                    aria-current={n.current ? 'page' : undefined}
                    className={`${navLink} px-2 sm:px-0`}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
              {popular && (
                <li className="ml-2 shrink-0 border-l border-hair pl-2 sm:ml-0 sm:pl-[18px] md:hidden">
                  <a
                    href={popular.href}
                    aria-current={popular.current ? 'page' : undefined}
                    className={`${navLink} px-2 sm:px-0`}
                  >
                    {popular.label}
                  </a>
                </li>
              )}
            </ul>
            <div className="hidden shrink-0 items-center gap-5 font-sans md:flex">
              {popular && (
                <div className="border-l border-hair pl-2 min-[56.25rem]:pl-4 lg:border-0 lg:pl-0">
                  <a
                    href={popular.href}
                    aria-current={popular.current ? 'page' : undefined}
                    className={`text-[13.5px] font-semibold lg:text-sm xl:text-[14.5px] ${navLink}`}
                  >
                    {popular.label}
                  </a>
                </div>
              )}
              <a
                href={corporate}
                className={`hidden min-h-11 items-center text-sm text-ink-mid hover:text-ink xl:inline-flex ${FOCUS}`}
              >
                {t.nav.catalogSite}
              </a>
              <OrderLine
                t={t}
                phoneClass="hidden xl:inline"
                className="hidden whitespace-nowrap border-l border-hair pl-4 text-[13.5px] lg:block xl:pl-5"
              />
            </div>
          </div>
        </nav>
      </header>
      {/* /palet only (owner, 2026-11-13): the honest "online ödeme henüz yok" with the way to
          order; the other pages tell how to pay once, under their order buttons. */}
      {path === CART_PATH && (
        <div className="border-b border-hair bg-bg-soft font-sans text-[13px] text-ink-mid">
          <div className={`${WRAP} flex items-start gap-x-2.5 py-2`}>
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="mt-0.5 size-4 shrink-0 text-ink-soft"
            >
              <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M8 7v4M8 5h.01"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <p className="m-0">
              <strong className="font-semibold text-ink">{t.banner.label}</strong>{' '}
              {t.banner.preview}{' '}
              <a
                href={`${localePath(CART_PATH, lang)}#siparis-adimlari`}
                className={`ml-1 whitespace-nowrap font-medium text-brand-hi underline underline-offset-2 hover:text-ink ${FOCUS}`}
              >
                {t.banner.how}
              </a>
            </p>
          </div>
        </div>
      )}
      {demo && (
        <div className="bg-brand font-sans text-sm font-medium text-on-brand">
          <div className={`${WRAP} py-2`}>{t.banner.demo}</div>
        </div>
      )}
      <main id="icerik" tabIndex={-1}>
        {children}
      </main>
      {/* The quote form above the footer on every page but the palet (it sends its own order). */}
      {path !== CART_PATH && <QuoteForm t={t} lang={lang} />}
      {/* Phones (below 640 px; owner, 2026-11-13: shorter): the link lists stand in two columns
          (the shop's groups beside the corporate sites and the legal texts, the contact lines
          beside the social profiles), the seller block across both. The seller's name is in that
          block only; the last line is the © / image-rights note. */}
      <footer
        className={`border-t-2 border-ink bg-bg-soft ${path === CART_PATH ? 'mt-12 md:mt-24' : ''}`}
      >
        <div className={WRAP}>
          <div className="flex flex-col gap-4 border-b border-hair py-6 sm:flex-row sm:items-center sm:justify-between sm:py-8">
            <a href={localePath('/', lang)} className={`flex items-center gap-3 ${FOCUS}`}>
              <img
                src="/logo-krv-v2.svg"
                alt=""
                width={124}
                height={40}
                loading="lazy"
                className="h-10 w-auto"
              />
              <span className="flex flex-col">
                <span className="font-sans text-base font-bold text-ink">{ORG_TRADING_NAME}</span>
                <span className="font-sans text-sm text-ink-mid">{t.footer.about}</span>
              </span>
            </a>
            <p className="m-0 max-w-md font-sans text-xs text-ink-soft sm:text-right">
              {t.footer.fit}
            </p>
          </div>
        </div>
        <div
          className={`${WRAP} grid grid-cols-2 gap-8 py-8 font-sans text-sm text-ink-mid max-sm:grid-rows-[auto_auto_1fr_auto] max-sm:gap-x-4 sm:py-10 lg:grid-cols-5`}
        >
          <div className="max-sm:col-span-2">
            <h2 className={HEAD}>{t.footer.legal}</h2>
            <p className="m-0 mt-3">{SELLER.name}</p>
            <p className="m-0">{SELLER.address}</p>
            <p className="m-0">{SELLER.tax}</p>
            <p className="m-0">{t.footer.mersis}</p>
          </div>
          <div className="max-sm:row-span-2">
            <h2 className={HEAD}>{t.footer.shop}</h2>
            <ul className="m-0 mt-3 flex list-none flex-col gap-1.5 p-0">
              {nav.map((n) => (
                <li key={n.href}>
                  <a href={n.href} className={`hover:text-ink ${FOCUS}`}>
                    {n.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={localePath(PARTS_PATH, lang)} className={`hover:text-ink ${FOCUS}`}>
                  {t.home.allGroups}
                </a>
              </li>
              <li>
                <a href={localePath(GUIDES_PATH, lang)} className={`hover:text-ink ${FOCUS}`}>
                  {t.footer.guides}
                </a>
              </li>
              <li>
                <a href={localePath(CART_PATH, lang)} className={`hover:text-ink ${FOCUS}`}>
                  {t.nav.cart}
                </a>
              </li>
              <li>
                <a href={localePath(INTL_PATH, lang)} className={`hover:text-ink ${FOCUS}`}>
                  {INTL[lang].title}
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className={HEAD}>{t.footer.company}</h2>
            {/* Phones: this is the page's right-hand column, and a domain name is one word. With
                wider text spacing at 320 px it is longer than the column: it breaks there, rather
                than widen the page. */}
            <ul className="m-0 mt-3 flex list-none flex-col gap-1.5 p-0 max-sm:[overflow-wrap:anywhere]">
              <li>
                <a href={corporate} className={`hover:text-ink ${FOCUS}`}>
                  kervanbreaker.com
                </a>
              </li>
              <li>
                <a href="https://kervanheat.com/" className={`hover:text-ink ${FOCUS}`}>
                  kervanheat.com
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2 className={HEAD}>{t.footer.docs}</h2>
            <ul className="m-0 mt-3 flex list-none flex-col gap-1.5 p-0">
              {LEGAL_KEYS.map((k) => (
                <li key={k}>
                  <a href={localePath(legalPath(k), lang)} className={`hover:text-ink ${FOCUS}`}>
                    {LEGAL[lang][k].title}
                  </a>
                </li>
              ))}
              <li>
                <Button
                  label={t.footer.cookies}
                  variant="ghost"
                  onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
                  className="h-auto justify-start p-0 text-left font-normal text-ink-mid hover:bg-none hover:text-ink max-lg:min-h-11"
                />
              </li>
            </ul>
          </div>
          <div className="max-sm:col-span-2 max-sm:grid max-sm:grid-cols-2 max-sm:gap-x-4">
            <div>
              <h2 className={HEAD}>{t.footer.contact}</h2>
              <ul className="m-0 mt-3 flex list-none flex-col gap-1.5 p-0">
                <li>
                  <a
                    href={SELLER_TEL}
                    className={`hover:text-ink max-lg:inline-flex max-lg:min-h-11 max-lg:items-center ${FOCUS}`}
                  >
                    {SELLER.phone}
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:${ORG_PHONE_E164}`}
                    className={`hover:text-ink max-lg:inline-flex max-lg:min-h-11 max-lg:items-center ${FOCUS}`}
                  >
                    {ORG_PHONE}
                  </a>
                </li>
                <li className="max-lg:flex max-lg:min-h-11 max-lg:items-center">
                  {t.footer.fax}: {SELLER.fax}
                </li>
                <li>
                  <a
                    href={`mailto:${SHOP_EMAIL}`}
                    className={`hover:text-ink max-lg:inline-flex max-lg:min-h-11 max-lg:items-center ${FOCUS}`}
                  >
                    {SHOP_EMAIL}
                  </a>
                </li>
                {/* The catalogue PDF of the page's language: new tab, saved under its own name. */}
                <li>
                  <a
                    href={CATALOGUE_PDF[lang]}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    {...CATALOGUE_EVENT}
                    className={`hover:text-ink max-lg:inline-flex max-lg:min-h-11 max-lg:items-center ${FOCUS}`}
                  >
                    {t.footer.catalogue}
                  </a>
                </li>
              </ul>
            </div>
            <div className="mt-6 max-sm:mt-0">
              <h2 className={HEAD}>{t.footer.social}</h2>
              <ul className="m-0 mt-2 -ml-3 flex list-none flex-wrap gap-0 p-0">
                {ORG_SOCIALS.map((s) => (
                  <li key={s.key}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t.footer.socials[s.key]}
                      className={`inline-flex min-h-11 min-w-11 items-center justify-center hover:text-ink ${FOCUS}`}
                    >
                      <SocialIcon name={s.key} size={18} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-hair">
          <p className={`${WRAP} my-0 py-5 font-sans text-xs text-ink-soft`}>{t.footer.images}</p>
        </div>
      </footer>
      <ConsentBanner lang={lang} t={t} />
    </FinderPickProvider>
  );
}
