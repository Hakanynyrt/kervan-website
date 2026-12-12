import type { OrgSocialKey } from '@kervan/seo';
/* ═══════════════════════════════════════════════════════════════════════
   Dictionary types — combines the rich kervanbreaker.com long-scroll
   surface with the Faz 3 page routes (ProductDetail, Brands, Production,
   About, NotFound).
═══════════════════════════════════════════════════════════════════════ */

export type Lang = 'tr' | 'en';

/** Export destination regions (lib/exports.ts). */
export type ExportRegion = 'europe' | 'mena' | 'asia' | 'americas';

export interface Stat {
  n: string;
  l: string;
}

export interface ProductItem {
  name: string;
  desc: string;
  img: string;
  /** Slug for routing into /urunler/:slug. Optional — if absent, card
   *  doesn't link out. */
  slug?: string;
}

export interface GalleryItem {
  name: string;
  desc?: string;
  img: string;
  video?: string;
}

export interface IndustryItem {
  name: string;
  desc: string;
}

export interface DictBlock {
  nav: {
    products: string;
    atolye: string;
    craft: string;
    industries: string;
    contact: string;
    tech: string;
    cta: string;
    home: string;
    menu: string;
    /** Skip link, the first element of every page. */
    skip: string;
    language: string;
    /** Cells of the header language switch. */
    langShort: Record<Lang, string>;
    /** Header theme select: auto (by the sun) / light / dark. */
    theme: { label: string; auto: string; light: string; dark: string };
  };
  /** Links to the sister shop kiriciparca.com. */
  shop: {
    /** Header menu entry. */
    nav: string;
    /** Screen-reader-only tail of the menu entry, naming the other site. */
    navSr: string;
    /** Product page link sentence. */
    productCta: string;
    /** Products page link sentence. */
    listCta: string;
    /** Compatibility (brands) page link sentence. */
    brandsCta: string;
    /** Under a make on the compatibility page: its page on the shop (all its models). */
    makeLink: (make: string) => string;
    /** 404 page link sentence. */
    notFoundCta: string;
    /** Contact page info label. */
    contactLabel: string;
  };
  hero: {
    /** aria-label of the hero section. */
    sectionLabel: string;
    title1: string;
    title2: string;
    sub: string;
    cta: string;
    /** 2004 / Kartepe / 40+: the first three cells of the fact table. */
    stats: Stat[];
  };
  /** Fact table under the hero (its head is meta.siteName; the export count comes from EXPORTS). */
  facts: {
    sub: string;
    /** Cell labels: production, workshop, compatibility, exports. */
    labels: [string, string, string, string];
    /** Note under the export count. */
    exportsNote: string;
    /** Foot row note. */
    quoteNote: string;
  };
  products: {
    /** Home button to /urunler under the four cards. */
    allCta: string;
    title: string;
    aside: string;
    items: ProductItem[];
  };
  productsPage: {
    eyebrow: string;
    title: string;
    aside: string;
    /** Card link label in the product grid. */
    detail: string;
  };
  chisels: {
    eyebrow: string;
    title: string;
    aside: string;
    items: GalleryItem[];
  };
  stock: {
    eyebrow: string;
    title: string;
    aside: string;
    items: GalleryItem[];
  };
  atolye: {
    title: string;
    /** The photo rail's own name (a scrollable region; the section already carries `title`). */
    rail: string;
    /** Badge on a video card. */
    video: string;
    /** Rail buttons (aria-labels). */
    prev: string;
    next: string;
    aside: string;
    items: GalleryItem[];
  };
  craft: {
    title: string;
    body: string;
    /** Material table rows (headings from productionPage). */
    heat: string;
    metallurgy: string;
  };
  industries: {
    title: string;
    aside: string;
    items: IndustryItem[];
  };
  exports: {
    /** `{count}` placeholder is replaced with destination count. */
    title: string;
    aside: string;
    /** Link to the shop's international orders page (kiriciparca.com/ihracat). */
    terms: string;
    /** Region headings of the destination list (lib/exports.ts `region`). */
    regions: Record<ExportRegion, string>;
  };
  brands: {
    title: string;
    /** Line under the make grid on the home page. */
    sub: string;
    items: string[];
    /** Headline shown on the dedicated /uyumluluk page. */
    pageTitle: string;
    pageAside: string;
    /** Country of each make on /uyumluluk, by `BrandSpec.slug`. */
    countries: Record<string, string>;
  };
  techUi: {
    eyebrow: string;
    title: string;
    loginTitle: string;
    passwordLabel: string;
    submit: string;
    sending: string;
    wrong: string;
    notConfigured: string;
    error: string;
    logout: string;
    loading: string;
    /** Shown inline when the session ran out mid-use; the page and its data stay. */
    expired: string;
    showPassword: string;
    hidePassword: string;
    /** The Genel text could not be read (the other tabs still work). */
    contentError: string;
    /** Opt-in 30-day session on this device. */
    remember: string;
  };
  catalogUi: {
    /** Folded measure/feature search, active-filter chips and the one reset. */
    measureOpen: string;
    measureOpenHint: string;
    activeFilters: string;
    removeFilter: string;
    clearAll: string;
    chipMeasure: string;
    chipFeat: string;
    tabsLabel: string;
    tabGeneral: string;
    tabCatalog: string;
    title: string;
    sub: string;
    loading: string;
    errorUnauthorized: string;
    errorNotConfigured: string;
    errorEmpty: string;
    errorGeneric: string;
    retry: string;
    searchLabel: string;
    searchPlaceholder: string;
    brandLabel: string;
    brandAll: string;
    tipLabel: string;
    hideLow: string;
    measureTitle: string;
    measureHint: string;
    measureDia: string;
    measureKeyThk: string;
    measureKeyCount: string;
    keyAny: string;
    keySingle: string;
    keyDouble: string;
    measureBackToSlot: string;
    measureSlotLen: string;
    measureRearDia: string;
    tolLabel: string;
    featTitle: string;
    featHint: string;
    featAny: string;
    featYes: string;
    featNo: string;
    featRear: string;
    featSlot: string;
    featSlotTapered: string;
    featSlotRounded: string;
    featAngle: string;
    featAngled: string;
    featNotAngled: string;
    featTons: string;
    clear: string;
    resultsCount: string;
    groupMatch: string;
    groupMaybe: string;
    groupMaybeHint: string;
    emptyResults: string;
    emptyHint: string;
    more: string;
    details: string;
    hideDetails: string;
    drawingTitle: string;
    drawingAlt: string;
    drawingLoading: string;
    drawingError: string;
    compare: string;
    compareTitle: string;
    compareClose: string;
    compareMax: string;
    compareRemove: string;
    invalidNumber: string;
    copyLabel: string;
    tipLabels: Record<VegaTip, string>;
    matchedVia: string;
    phoneticHint: string;
    twinsLabel: string;
    twinsHint: string;
    equivalents: string;
    equivalentsHint: string;
    conflictWarn: string;
    conflictMeasure: string;
    measureOptional: string;
    popularBadge: string;
    popularBadge2: string;
    popularTwin: string;
    popularOnly: string;
    popularStatus: string;
    popularNote: string;
    likelyTitle: string;
    likelyPct: string;
    likelyModels: string;
    likelyRunner: string;
    likelyOutsideTol: string;
    likelyMoreMeasure: string;
    nextMeasure: string;
    nextMeasureHint: string;
    chipLegend: string;
    chipUnknown: string;
    fieldNames: Record<
      'dia' | 'keyThk' | 'backToSlot' | 'slotLen' | 'rearDia' | 'length' | 'keyCount',
      string
    >;
    partNoClash: string;
    partNoBroken: string;
    copy: string;
    copied: string;
    warnBadge: string;
    missing: string;
    fDia: string;
    fCollar: string;
    fKey: string;
    fKeyThk: string;
    fBackToSlot: string;
    fSlotLen: string;
    fRearDia: string;
    fRearStep: string;
    fSlotEnd: string;
    fTipAngle: string;
    fCarrier: string;
    carrierValue: string;
    carrierNote: string;
    useTitle: string;
    useNote: string;
    useRock: string;
    useWhere: string;
    useWatch: string;
    useTips: Record<VegaTip, { rock: string; where: string; watch: string }>;
    guideTitle: string;
    guideCauses: string;
    guideWarranty: string;
    guideSources: string;
    guideDefectTitle: string;
    guideClaimTitle: string;
    fLength: string;
    fWeight: string;
    fTips: string;
    fFits: string;
    fPartNos: string;
    fOther: string;
    fNotes: string;
    fSource: string;
    sourceFmt: string;
    byType: string;
    diffLabels: Record<'dia' | 'keyThk' | 'backToSlot' | 'slotLen' | 'rearDia' | 'length', string>;
    qualityLabels: Record<string, string>;
    flagLabels: Record<string, string>;
  };
  /** Owner-only "Hızlı Cevap" tab: one box for a breaker, tip code, size or part. */
  quickUi: {
    tab: string;
    title: string;
    sub: string;
    placeholder: string;
    clear: string;
    hint: string;
    breakersFound: string;
    inCatalog: string;
    codeTitle: string;
    sizeTitle: string;
    partsTitle: string;
    noResults: string;
    searchCatalog: string;
  };
  /** Owner-only "Ortak uçlar" tab: which breakers share one tip (data from /api/tech/fits). */
  fitsUi: {
    tab: string;
    title: string;
    sub: string;
    privacy: string;
    loading: string;
    errorUnauthorized: string;
    errorNotConfigured: string;
    errorEmpty: string;
    errorGeneric: string;
    retry: string;
    stats: string;
    modesLabel: string;
    modeBreaker: string;
    modeTip: string;
    searchLabel: string;
    searchPlaceholder: string;
    clear: string;
    resultsLabel: string;
    noResults: string;
    rewritten: string;
    more: string;
    pickHint: string;
    tipsOne: string;
    tipsMany: string;
    sameTip: string;
    noOthers: string;
    sizeLabel: string;
    collar: string;
    keys: string;
    keyThk: string;
    slot: string;
    rearStep: string;
    rearPlain: string;
    tipTypes: Record<'chisel' | 'moil' | 'blunt' | 'pyramid' | 'conical' | 'asphalt', string>;
    openBreaker: string;
    diameterLabel: string;
    tipFilterLabel: string;
    tipFilterPlaceholder: string;
    breakersCount: string;
    pickDiameter: string;
    familyCount: string;
    noFamilies: string;
    showAll: string;
    /** Same-parts card (owner's private list, KV `parts:v1`). */
    samePartsTitle: string;
    samePartsWith: string;
    samePartsSame: string;
    samePartsDifferent: string;
    samePartsSize: string;
    /** Part search mode and this phone's lists. */
    modePart: string;
    partLabel: string;
    partPlaceholder: string;
    partHint: string;
    partNone: string;
    partResults: string;
    partSame: string;
    partDiffers: string;
    notInShop: string;
    star: string;
    starred: string;
    starredList: string;
    recentList: string;
    /** "Müşteriye gönder": customer-ready answer (public fields only). */
    answerOpen: string;
    answerLabel: string;
    answerShare: string;
    answerWhatsapp: string;
    answerCopy: string;
    answerCopied: string;
    answerCopyFailed: string;
    answerClose: string;
    answerHint: string;
    answer: { line: string; keys: string; types: string; order: string };
    /** Owner-only quote lines (shop price, stock, lead time). */
    quoteTitle: string;
    quoteType: string;
    quotePrice: string;
    quoteAvail: string;
    quoteNone: string;
    quoteLoading: string;
    quoteShop: string;
    quoteFx: string;
    quote: {
      gross: string;
      net: string;
      ask: string;
      inStock: string;
      lead: string;
      noStock: string;
    };
  };
  productionPage: {
    eyebrow: string;
    title: string;
    body: string;
    metallurgyHeading: string;
    metallurgyBody: string;
    heatHeading: string;
    heatBody: string;
    heatLink: string;
    materialsHeading: string;
    materials: string[];
  };
  aboutPage: {
    eyebrow: string;
    title: string;
    body: string;
    company: string;
    location: string;
  };
  /** TR/EN alt text of a product's real photos, by product slug (`grid`: the 4:3 card picture,
   *  `detail`: the product page picture). Products not listed use their name. */
  productPhotoAlt: Record<string, { grid: string; detail: string }>;
  productDetail: {
    materialsLabel: string;
    sizesLabel: string;
    brandFitsLabel: string;
    sizesNote: string;
    backLink: string;
    quoteCta: string;
    notFound: string;
    notFoundCta: string;
    /** Caption under a product picture that is a 3D render, not a photo. */
    illustrativeNote: string;
  };
  contact: {
    title: string;
    sub: string;
    fields: {
      name: string;
      company: string;
      email: string;
      phone: string;
      message: string;
    };
    submit: string;
    sending: string;
    success: string;
    /** Failure sentence around the phone number (a tel: link, ORG_PHONE). */
    errorLead: string;
    errorTail: string;
    /** One line above the quote form: what the * on a label means. */
    requiredLegend: string;
    address: string;
    phoneLabel: string;
    addressLabel: string;
    whatsappLabel: string;
    emailLabel: string;
    instagramLabel: string;
    hoursLabel: string;
    hours: string;
    /** Label of the catalogue row in the quote panel; its value is `footer.catalogue`. */
    catalogueLabel: string;
    /** Sent by ProductDetail "Get a quote" CTA — prefilled subject line. */
    quotePrefix: string;
  };
  notFound: {
    title: string;
    body: string;
    cta: string;
  };
  /** Per-page <title>, meta description and JSON-LD names (prerender + client head). */
  meta: {
    siteName: string;
    websiteDesc: string;
    homeTitle: string;
    homeDesc: string;
    homeListName: string;
    productsTitle: string;
    productsDesc: string;
    productsListName: string;
    brandsTitle: string;
    brandsDesc: string;
    productionTitle: string;
    productionDesc: string;
    productionServiceName: string;
    productionServiceDesc: string;
    aboutTitle: string;
    aboutDesc: string;
    contactTitle: string;
    /** `{email}` and `{phone}` placeholders. */
    contactDesc: string;
    notFoundTitle: string;
    crumbHome: string;
    crumbProducts: string;
    crumbBrands: string;
    crumbProduction: string;
    crumbAbout: string;
    crumbContact: string;
  };
  footer: {
    /** Small label over the kervanheat.com link. */
    heatLabel: string;
    brand: string;
    tag: string;
    rights: string;
    /** "MERSİS No: …" under the rights line (TTK md. 1524). */
    mersis: string;
    kvkk: string;
    /** Download link of the catalogue PDF (lib/catalogue.ts); the size is checked against the file. */
    catalogue: string;
    /** The row of page links; `label` names the nav for screen readers. */
    pages: {
      label: string;
      products: string;
      brands: string;
      production: string;
      about: string;
      contact: string;
    };
    social: Record<OrgSocialKey, string>;
  };
}

export type Dict = Record<Lang, DictBlock>;

/** Single source of truth for a product category (used by ProductDetail
 *  and the /urunler page grid). */
export interface Product {
  slug: string;
  /** Main image relative to /public, e.g. `/photos/uclar/uclar-yard-w1280.webp`. */
  image: string;
  /** Optional `srcset` of the main image (same picture at more widths), e.g.
   *  `/photos/parcalar/kama-1024-v2.webp 1024w, /photos/parcalar/kama-1536-v2.webp 1536w`. */
  imageSrcSet?: string;
  /** Optional portrait (3:4) picture for the product page, relative to /public; else `image`. */
  detailImage?: string;
  /** Optional `srcset` of `detailImage`. */
  detailImageSrcSet?: string;
  /** Optional 1200×630 link-preview picture (og:image) relative to /public; else `image`. */
  ogImage?: string;
  /** True when `image` is a studio render of a 3D model (not a photo): pages then caption it
   *  "Görseller temsilidir" / "Images are illustrative". */
  illustrative?: boolean;
  tr: ProductLocale;
  en: ProductLocale;
  /** Optional sub-types — e.g. moil/blunt/asphalt for keski. */
  subTypes?: ProductSubType[];
}

export interface ProductLocale {
  name: string;
  tagline: string;
  body: string;
  /** Search-result description (meta description), 110–160 characters; the tagline is
   *  too short for it. */
  metaDescription: string;
  /** Title for the page head when the plain name is the same in both languages. */
  seoName?: string;
}

export interface ProductSubType {
  slug: string;
  tr: { name: string; desc: string };
  en: { name: string; desc: string };
}

export interface BrandSpec {
  slug: string;
  name: string;
}

/** Shape of the protected content served by /api/tech/content (never bundled). */
export interface TechContent {
  eyebrow: string;
  title: string;
  aside: string;
  groups: { title: string; rows: { k: string; v: string }[] }[];
}

/* ── Private VEGA tip catalog (served by /api/tech/catalog, never bundled) ── */
export type VegaTip = 'chisel' | 'moil' | 'blunt' | 'pyramid';
export interface VegaRange {
  min: number;
  max: number;
}
export interface VegaItem {
  id: string;
  model: string;
  brand: string;
  seriesRaw: string;
  partNos: string[];
  fitsBreakers: string[];
  tipTypes: VegaTip[];
  diameterMm: number | null;
  collarDiameterMm: number | null;
  key: {
    count: 1 | 2 | null;
    thicknessMm: number | null;
    slotLengthMm: number | null;
    backEndToSlotMm: number | null;
  };
  rearShoulderDiameterMm: number | null;
  lengthMm: VegaRange | null;
  lengthByType: Partial<Record<VegaTip, VegaRange>> | null;
  weightKg: VegaRange | null;
  weightByType: Partial<Record<VegaTip, VegaRange>> | null;
  confidence: 'high' | 'medium' | 'low';
  reviewFlags: string[];
  notes: string[];
  extra: string | null;
  source: { pdfPage: number | null; catalogPage: number | null; line: number };
  quality: string[];
  /** Read from the drawing (scripts/vega-attrs.mjs); missing/null = unknown. */
  rearStep?: boolean | null;
  slotEnd?: 'rounded' | 'tapered' | null;
  tipAngleDeg?: number | null;
}
/** popular:v1 in KV — tier 1 = sells most in Turkey, 2 = sells well. */
export interface VegaPopular {
  schema: number;
  updated?: string;
  /** catalog model name -> tier */
  models: Record<string, 1 | 2>;
  /** breaker name (not in the catalog) -> catalog model name that uses the same tip */
  aliases?: Record<string, string>;
}
/** guide:v1 in KV — owner-only reading guide shown next to the catalog. */
export interface VegaGuide {
  schema: number;
  breakage?: {
    intro: Record<Lang, string>;
    zones: {
      key: string;
      nameTr: string;
      nameEn: string;
      causesTr: string;
      causesEn: string;
      warrantyTr: string;
      warrantyEn: string;
      sources: string[];
    }[];
    defectVsMisuse: Record<Lang, string[]>;
    claimChecklist: Record<Lang, string[]>;
    disclaimer: Record<Lang, string>;
  };
}
export interface VegaCatalog {
  schema: number;
  source: string;
  count: number;
  items: VegaItem[];
}
