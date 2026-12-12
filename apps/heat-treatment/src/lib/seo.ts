import {
  KERVAN_BREAKER_URL,
  KERVAN_HEAT_URL,
  KERVAN_SHOP_URL,
  breadcrumbList,
  ORG_COUNTRY,
  ORG_EMAIL,
  ORG_INSTAGRAM,
  ORG_LOCALITY,
  ORG_MERSIS,
  ORG_PHONE,
  ORG_REGION,
  ORG_REGISTERED_NAME,
  ORG_STREET,
  type HeadAlternates,
  type HeadInput,
} from '@kervan/seo';
import { DICT } from './dict';
import { pathForLang } from './use-lang';
import { processPath } from './processes';
import type { Lang } from '../types';

/* Build-time only (used by src/entry-server.tsx → scripts/prerender.mjs):
   the <head> of each prerendered page. Text comes from the dict. */

const SITE = KERVAN_HEAT_URL;
const ORG_ID = `${SITE}/#organization`;
const SITE_NAME = 'Kervan Heat';

/** Absolute URL of the home page in a language. */
export function pageUrl(lang: Lang): string {
  return SITE + pathForLang(lang);
}

/** Reciprocal hreflang alternates (x-default = Turkish). */
export const ALTERNATES: HeadAlternates = {
  tr: pageUrl('tr'),
  en: pageUrl('en'),
  xDefault: pageUrl('tr'),
};

function organization() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: ORG_REGISTERED_NAME,
    legalName: ORG_REGISTERED_NAME,
    identifier: { '@type': 'PropertyValue', propertyID: 'MERSIS', value: ORG_MERSIS },
    alternateName: SITE_NAME,
    url: SITE,
    logo: `${SITE}/logo-krv-v2-256.png`,
    sameAs: [KERVAN_BREAKER_URL, KERVAN_SHOP_URL, ORG_INSTAGRAM],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: ORG_PHONE,
      email: ORG_EMAIL,
      contactType: 'sales',
      areaServed: 'TR',
      availableLanguage: ['tr', 'en'],
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: ORG_STREET,
      addressLocality: ORG_LOCALITY,
      addressRegion: ORG_REGION,
      addressCountry: ORG_COUNTRY,
    },
  };
}

/** Head tags for the home page in one language. */
export function homeHead(lang: Lang): HeadInput {
  const m = DICT[lang].meta;
  const url = pageUrl(lang);
  return {
    lang,
    title: m.title,
    description: m.description,
    canonical: url,
    alternates: ALTERNATES,
    // Per language (KRV mark + text); a changed image gets a new name (immutable cache).
    ogImage: `${SITE}/og-${lang}-02.png`,
    siteName: SITE_NAME,
    jsonLd: [
      organization(),
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        url,
        name: SITE_NAME,
        description: m.siteDescription,
        inLanguage: lang,
        publisher: { '@id': ORG_ID },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        serviceType: m.service.type,
        name: m.service.name,
        description: m.service.description,
        url,
        inLanguage: lang,
        provider: { '@id': ORG_ID },
        areaServed: { '@type': 'Country', name: 'Türkiye' },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: m.service.catalogName,
          // Same order as the process pages (dict services.processes / processPages.pages).
          itemListElement: m.service.offers.map((o, i) => {
            const page = DICT[lang].processPages.pages[i];
            return {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: o.name,
                description: o.description,
                ...(page ? { url: processUrl(lang, page.slug) } : {}),
              },
            };
          }),
        },
      },
    ],
  };
}

/** Absolute URL of a process page in a language ("https://kervanheat.com/sertlestirme"). */
export function processUrl(lang: Lang, slug: string): string {
  return SITE + processPath(lang, slug);
}

/** Reciprocal hreflang alternates of a process page (x-default = Turkish). */
export function processAlternates(slug: string): HeadAlternates {
  return {
    tr: processUrl('tr', slug),
    en: processUrl('en', slug),
    xDefault: processUrl('tr', slug),
  };
}

/** Head tags for a process page: its own title, description, canonical and hreflang, and a
 *  Service, a BreadcrumbList and the shared questions as JSON-LD. */
export function processHead(lang: Lang, slug: string): HeadInput {
  const pp = DICT[lang].processPages;
  const page = pp.pages.find((p) => p.slug === slug);
  if (!page) throw new Error(`unknown process page: ${slug}`);
  const url = processUrl(lang, slug);
  return {
    lang,
    title: page.title,
    description: page.description,
    canonical: url,
    alternates: processAlternates(slug),
    ogImage: `${SITE}/og-${lang}-02.png`,
    siteName: SITE_NAME,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        serviceType: page.name,
        name: page.h1,
        description: page.description,
        url,
        inLanguage: lang,
        provider: { '@type': 'Organization', '@id': ORG_ID, name: ORG_REGISTERED_NAME, url: SITE },
        areaServed: { '@type': 'Country', name: 'Türkiye' },
      },
      breadcrumbList([
        { name: pp.crumbHome, url: pageUrl(lang) },
        { name: page.name, url },
      ]),
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        inLanguage: lang,
        mainEntity: pp.faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };
}

/** Head tags for dist/404.html (tr) and dist/en/404.html (en): noindex, no canonical/alternates. */
export function notFoundHead(lang: Lang = 'tr'): HeadInput {
  const t = DICT[lang];
  return {
    lang,
    title: `${t.notFound.title.replace(/\.$/, '')} — ${SITE_NAME}`,
    description: t.meta.description,
    robots: 'noindex',
    siteName: SITE_NAME,
  };
}
