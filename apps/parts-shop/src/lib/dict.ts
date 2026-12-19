import type { OrgSocialKey } from '@kervan/seo';
// Subpath: the dict is loaded by node's test runner, which cannot resolve the package index.
import { ORG_MERSIS } from '@kervan/seo/constants';
import type { TipType } from '@kervan/tips';
import type { PartKey } from './routes';
import type { Lang } from '../types';
import type { PartFilter } from './part-filters';
import type { PartRender, RenderView } from './photos';

export interface Dict {
  meta: {
    /** og:site_name and the WebSite JSON-LD name: one name everywhere, the one the titles end in
     *  (Google's site name follows it; differing names make it fall back to the domain). */
    siteName: string;
    /** Brand after the "|" in page titles (the maker people search for). */
    brand: string;
    homeTitle: string;
    homeDesc: string;
    listTitle: string;
    listDesc: string;
    familyTitle: (code: string, d: string) => string;
    familyDesc: (code: string, d: string, types: string) => string;
    breakerTitle: (name: string, d: string) => string;
    /** `alias`: at most one other spelling of the model (the no-space form, "HB20G"); the full
     *  list is on the page only. */
    breakerDesc: (name: string, d: string, types: string, alias: string | null) => string;
    notFoundTitle: string;
    popularTitle: string;
    popularDesc: string;
    brandTitle: (brand: string) => string;
    brandDesc: (brand: string, n: number) => string;
    partsTitle: string;
    partsDesc: string;
    partTitle: (name: string) => string;
    /** `kit`: repair kits are put together for the breaker, not made by us. */
    partDesc: (name: string, kit: boolean) => string;
    /** One modelled part's own page: `name` = parts.item.seoName ("MTB 210 kırıcı kaması"). */
    partItemTitle: (name: string) => string;
    /** `priced`: the page shows a price (order), else a quote. `other`: the model's other
     *  spelling ("MTB210", "SB 50"), null when there is none; `rockDrill`: a rock drill part. */
    /** Item page meta description from its fit sentence (`parts.item.about.fit`). */
    partItemFitDesc: (fit: string, o: { kit: boolean; priced: boolean }) => string;
    partItemDesc: (
      name: string,
      o: { kit: boolean; priced: boolean; other: string | null; rockDrill: boolean },
    ) => string;
    cartTitle: string;
    /** The /rehber index (guides.ts holds the articles). */
    guidesTitle: string;
  };
  nav: {
    label: string;
    popular: string;
    catalogSite: string;
    quote: string;
    /** The header quote button on phones. */
    quoteShort: string;
    quoteText: string;
    /** Header quote message on a breaker page. */
    quoteTextFor: (name: string) => string;
    skip: string;
    /** Short group names for the category bar (tips first, then PART_KEYS). */
    groups: { tips: string } & Record<PartKey, string>;
    cart: string;
    /** Shown once, next to the header's cart link: "(sepetiniz)", since "palet" is the owner's word. */
    cartHint: string;
    /** The header cart link's accessible name, with the number of items once known. */
    cartLabel: (n: number) => string;
    /** The language link's accessible name; it starts with the visible text (WCAG 2.5.3). */
    langLabel: string;
    langOther: string;
    /** Header utility group (language, cart, quote). */
    tools: string;
    /** Theme select: the sun decides (auto), or the visitor. */
    theme: { label: string; auto: string; light: string; dark: string };
    /** How to order, in the header on every page: "Sipariş: WhatsApp · <phone>". */
    order: { label: string; whatsapp: string };
  };
  top: { shop: string };
  /** The band under the header, on /palet only: the honest `label` + `preview` ("online ödeme
   *  henüz yok") and `how` to the order steps (2026-11-13: gone from the other pages). */
  banner: { label: string; preview: string; demo: string; how: string };
  tip: Record<TipType, string>;
  home: {
    title: string;
    lead: string;
    /** Phones (under 768 px): the short sales line under the h1, in place of `lead`, so the first
     *  screen carries the headline, the price and the buying wording before the opening picture. */
    leadShort: string;
    morePopular: string;
    groups: string;
    /** Opening strip: our parts of one breaker side by side, each linking to its group. */
    pick: {
      alt: string;
      caption: string;
      /** After the caption where the names are on the picture (not on phones). */
      click: string;
      listLabel: string;
      /** Names on the picture where the group's own name (`parts.items`, `parts.tips`) does not
       *  fit between its neighbours at 768 px (`opening.test.ts` checks the widths). */
      names: Partial<Record<'tips' | PartKey, string>>;
      /** The repair kit is a group of its own but not a part on the picture. */
      kitNotShown: string;
    };
    allGroups: string;
    /** "Önce arama": the make/model finder and the panel listing the chosen model's parts. */
    finder: {
      title: string;
      makes: string;
      allMakes: (n: number) => string;
      models: (make: string) => string;
      allModels: (make: string, n: number) => string;
      found: string;
      /** Panel before a model is picked. */
      startTitle: string;
      startBody: string;
      popular: string;
      /** Panel for a picked model. */
      forModel: string;
      breakerPage: string;
      noParts: string;
      /** Tip rows of a breaker with several tip sizes. */
      tipN: (n: number) => string;
    };
    /** "Ürettiklerimizden": priced tips and parts, linked to their pages. */
    made: string;
    /** The order box under the opening and "Nasıl sipariş verilir?" (with cart.steps). */
    order: { title: string; whatsapp: string; mail: string };
    trust: { title: string; body: string }[];
  };
  card: { view: string };
  /** A tip size: the working diameter only (owner, 2026-10-23: never the length), plus an
   *  ordinal when a breaker has two tips of one diameter (`sizeOrdinals` in tip-options.ts). */
  tipSize: (d: string, ord: number | null) => string;
  breaker: {
    title: (name: string) => string;
    /** Under the title: other spellings of the model the catalogue merged into this page. */
    aliases: (list: string) => string;
    /** Model facts from the catalogue: sizes, tip types, carrier class, the parts we make. */
    facts: {
      title: (name: string) => string;
      size: string;
      types: string;
      carrier: string;
      parts: string;
      /** "Ürün grubu": the spare-part group (tips). */
      group: string;
      aliases: string;
    };
  };
  popular: {
    title: string;
    lead: string;
    tips: string;
    parts: string;
    partsLead: string;
  };
  list: {
    title: string;
    lead: string;
    model: string;
    diameter: string;
    types: string;
    /** One sentence under the lead: we make tools with dust grooves for some breakers (no model named). */
    groovedHint: string;
    /** Short guide under the models (2026-10-27): what a tip is, then how to choose one. */
    guide: { intro: string; title: string; body: string[] };
    /** Badge on a result row whose breaker has tools with dust grooves; link to the section. */
    groovedBadge: string;
    /** Brand page cards: net list price (or span) and the note under it; no price yet. */
    /** Next to a card's net USD price: "+ vergiler" in Turkish (under the tax-inclusive TL price,
     *  `price.incl`), "export price" in English. */
    priceNote: string;
    priceAsk: string;
    /** On a card whose picture is another breaker's tip. */
    sampleBadge: string;
    /** A model card's picture: its own tip, or (`sample`) another breaker's as a sample. */
    cardAlt: (name: string, sample: boolean) => string;
    /** Under a page of model cards: shows the next page. `left` counts cards (a breaker with two
     *  tip sizes has two), so it says results, not models. */
    more: (left: number) => string;
    groovedBadgeLabel: (name: string) => string;
  };
  family: {
    kicker: (d: string) => string;
    crumbHome: string;
    crumbLabel: string;
    diameter: string;
    type: string;
    /** Chips of a breaker that takes tips of two sizes. */
    size: string;
    qty: string;
    stockTitle: string;
    stockNote: string;
    stockAlt: (i: number) => string;
    /** Tools with dust grooves we model for the breaker (`SPECIAL_TOOLS`, kind `grooved`). */
    groovedTitle: string;
    groovedNote: string;
    groovedAlt: (type: string, special?: boolean) => string;
    /** Line under the type selector, jumping to the dust-groove section. */
    groovedJump: string;
    /** The same section when the breaker also has other special tools (relieved). */
    specialTitle: string;
    specialNote: string;
    specialJump: string;
    /** Relieved ("boşaltmalı") tool of a tip type. */
    relievedAlt: (type: string) => string;
    angle: string;
    availability: string;
    inStock: (n: number) => string;
    lead: (days: number) => string;
    ask: string;
    askLead: string;
    carrier: string;
    carrierValue: (min: number, max: number) => string;
    carrierNote: string;
    quoteTitle: string;
    whatsapp: string;
    email: string;
    /** Priced products: the box orders instead of asking for a quote. */
    orderTitle: string;
    orderWa: string;
    orderMail: string;
    /** Price on request: a quote request. */
    quoteText: (name: string, type: string, code: string, qty: number, url: string) => string;
    /** Priced: an order with the unit price the buyer saw. */
    orderText: (
      name: string,
      type: string,
      code: string,
      qty: number,
      price: string,
      url: string,
    ) => string;
    /** Links to other parts we make for this breaker. */
    partsTitle: string;
    renderAlt: (name: string, type: string) => string;
    /** Extra products: caption and alt of the sample picture (another breaker's tip). */
    sample: (name: string) => string;
    /** `name`: this page's model; `sample`: the breaker whose tip the picture shows. */
    sampleAlt: (name: string, sample: string) => string;
    /** The owner's real photos of the model's tips (`BREAKER_PHOTOS`): caption, and alt of the n-th (1-based). */
    realPhoto: (name: string) => string;
    realPhotoAlt: (name: string, n: number) => string;
    sideAlt: (name: string, type: string) => string;
    rearAlt: (name: string) => string;
    viewRear: string;
  };
  search: {
    label: string;
    /** The search box's example: the longest of the four that fits the box is shown. */
    placeholder: string;
    placeholderMid: string;
    placeholderShort: string;
    placeholderTiny: string;
    button: string;
    none: (q: string) => string;
    /** The models a search found (the tip lists count breaker pages, as the header list does,
     *  not the cards: a breaker with two tip sizes has two). */
    count: (n: number) => string;
    brands: string;
    all: string;
    /** Phones: the make chips behind a summary. */
    changeMake: (n: number) => string;
    didYouMean: (q: string) => string;
    /** Under an empty search box: nothing is listed until something is typed. */
    hint: string;
    /** Results narrowed by the filters: n of the total the typed search found (models both). */
    countFiltered: (n: number, total: number) => string;
    /** Narrowing filters, shown only for a typed search's results. */
    filter: {
      label: string;
      type: string;
      carrier: string;
      /** Diameter band `from` ≤ Ø < `below` mm (0 / Infinity at the ends), with tonnage when known. */
      band: (from: number, below: number, tons: { min: number; max: number } | null) => string;
      /** Chip label: the "approximately" is left to the heading. */
      bandChip: (from: number, below: number, tons: { min: number; max: number } | null) => string;
      /** Short form for the WhatsApp message. */
      bandShort: (from: number, below: number, tons: { min: number; max: number } | null) => string;
      grooved: string;
      all: string;
      clear: string;
      /** The filters leave nothing of the n models the typed search found (the count's number). */
      none: (n: number) => string;
    };
  };
  missing: {
    title: string;
    body: string;
    button: string;
    text: string;
    /** `filters`: a short summary of the narrowing filters, if any. */
    textFor: (q: string, filters?: string) => string;
  };
  qty: { less: string; more: string; clamped: (max: number) => string };
  price: {
    label: string;
    fxNote: (date: string) => string;
    add: string;
    added: string;
    /** After adding: how many of this line the cart now holds. */
    addedQty: (n: number) => string;
    goCart: string;
    /** After the net USD price ("+ vergiler"; empty in English). */
    plus: string;
    /** After the tax-inclusive TL price that leads Turkish pages ("(vergiler dahil)"; owner, G2,
     *  2026-11-01); empty in English, whose pages keep the net export price. */
    incl: string;
    /** The unit price in an order message: the gross TL price (Turkish pages with a rate) and
     *  the net USD price. */
    unit: (gross: string | null, usd: string) => string;
    /** Under the price on item pages and the cart: empty in Turkish, the export / shipping note in English. */
    note: string;
  };
  cart: {
    title: string;
    empty: string;
    emptyBody: string;
    browse: string;
    /** Static ordering guide (#siparis-adimlari). */
    steps: { title: string; items: { h: string; p: string }[]; note: string };
    product: string;
    qty: string;
    unit: string;
    /** The unit price label when the lines show the tax-inclusive TL price (Turkish, with a rate). */
    unitGross: string;
    lineTotal: string;
    ask: string;
    total: string;
    subtotal: string;
    vat: (pct: number) => string;
    totalNote: string;
    remove: (name: string) => string;
    removeShort: string;
    removed: (name: string) => string;
    cleared: string;
    undo: string;
    subject: (first: string, more: number) => string;
    contactTitle: string;
    name: string;
    company: string;
    phone: string;
    city: string;
    /** English cart only (international orders): required, goes into the order message. */
    country: string;
    /** Optional invoice fields (2026-11-13): sent in the order message only when filled. */
    invoiceTitle: string;
    email: string;
    taxOffice: string;
    taxId: string;
    /** After a required field's label. */
    required: string;
    countryMissing: string;
    /** English cart only: one line on international shipping, from facts stated elsewhere. */
    intlNote: string;
    /** Under a line whose price could not be read again from its page. */
    stale: string;
    note: string;
    sendWa: string;
    sendMail: string;
    clear: string;
    info: string;
    message: (lines: string[], total: string, contact: string[]) => string;
    /** One order line: name, type, code, qty × unit = line total, then the page link. */
    /** One order-message line; `unit` null = a "fiyat sorulacak" line (no price, not in the total). */
    line: (
      name: string,
      qty: number,
      unit: string | null,
      total: string | null,
      url: string,
    ) => string;
    /** "Paleti paylaş": a /palet link with the line ids and quantities only (lib/palet-share.ts). */
    share: {
      button: string;
      /** The system share sheet's title. */
      title: string;
      /** Under the button: what the link carries. */
      hint: string;
      copied: string;
      copyFailed: (url: string) => string;
      /** Last line of the order messages: the palet link of this order. */
      reopen: (url: string) => string;
      /** Opening a shared link: the question, its buttons and the outcomes. */
      ask: string;
      add: string;
      cancel: string;
      loading: string;
      added: (n: number) => string;
      dropped: (n: number) => string;
      none: string;
      failed: string;
    };
    /** "Teklifi yazdır" (2026-11-13): the palet printed as a quote from the browser's print
     *  dialog (`PaletQuote`). Only the labels the page did not have; the rest of the print is
     *  the page's own strings. */
    print: { button: string; title: string; date: string; buyer: string };
  };
  brand: {
    title: (brand: string) => string;
    lead: (n: number) => string;
    /** Example in the page's filter box, from the page's first model. */
    filterHint: (model: string) => string;
  };
  /** Sales terms shown on every product page: quality, shipping, payment, warranty. `title` is
   *  the summary of the closed disclosure that holds them (`Terms`, 2026-11-13). */
  terms: {
    title: string;
    /** Fit, shipping, payment; the warranty row follows (`warranty` / `warrantyAll`). */
    rows: [string, string][];
    warrantyLabel: string;
    /** One product's warranty row, by months from `warrantyMonths` (`src/lib/warranty.ts`). */
    warranty: (months: number) => string;
    /** Where no single product is meant (home order box): both periods. */
    warrantyAll: string;
    note: string;
    /** Payment, e-invoice and reply time (owner-confirmed, 2026-11-13): the one line under the
     *  order buttons of every page that has them (`OrderFacts`), and only there. */
    facts: string;
    /** The one-line form inside the closed terms on item and breaker pages: shipping, this
     *  product's warranty period and the not-original line; `more` links the full terms
     *  (pre-contract information). */
    short: (months: number) => string;
    more: string;
  };
  parts: {
    title: string;
    lead: string;
    /** `short`: one line of `body` for the home's numbered group cards. */
    tips: { name: string; body: string; short: string };
    /** `h1`: the group page's heading ("Hidrolik kırıcı burcu"); `name` stays short (nav, crumbs). */
    items: Record<PartKey, { name: string; h1: string; body: string; short: string }>;
    /** "… nasıl seçilir": a short guide at the foot of each group page (2026-10-27). */
    guide: Record<PartKey, { title: string; body: string[] }>;
    /** Picture of a part-group card (home, parts page). */
    groupAlt: (h1: string) => string;
    view: string;
    /** Count line on a product-group card (computed from the renders or the catalogue). */
    groupsTitle: string;
    fitNote: string;
    plant: {
      title: string;
      lead: string;
      /** The home's phones: link to the `/yedek-parca` gallery (they show the hall photo only). */
      all: string;
      note: string;
      items: { caption: string; alt: string }[];
      /** PLANT_WIDE: the landscape grid under the four (same order). */
      wide: { caption: string; alt: string }[];
    };
    photosAlt: (name: string) => string;
    /** "Rammer E68 alt gövde". */
    renderCaption: (model: string, name: string) => string;
    renderView: Record<RenderView, string>;
    renderKind: Record<NonNullable<PartRender['kind']>, string>;
    /** An item page's title and h1 noun after "<model> kırıcı": the group's noun ("kaması",
     *  `itemNoun`), or the kind's (`renderKindNoun`, else `renderKind`) when the render has one. */
    itemNoun: Record<PartKey, string>;
    renderKindNoun: Partial<Record<NonNullable<PartRender['kind']>, string>>;
    /** Under the model in a series strip, so the bushings of one breaker tell apart. */
    renderKindShort: Record<NonNullable<PartRender['kind']>, string>;
    renderVariant: Record<NonNullable<PartRender['variant']>, string>;
    /** The Turkish version words in repair-kit names (repair-kits.ts `variant`) in this language;
     *  empty in Turkish (`modelText` in part-caption.ts). */
    kitWords: Record<string, string>;
    /** "Parça türü" chips on a group page (`part-filters.ts`). */
    filter: { label: string; all: string; items: Record<PartFilter, string> };
    /** RenderGallery: a part's pictures in one frame with thumbnails. */
    gallery: {
      label: string;
      prev: string;
      next: string;
      count: (i: number, n: number) => string;
      hero: string;
      heroShort: string;
      /** The assembly video at the end of a gallery (render-videos.ts): its name and short tab name. */
      video: string;
      videoShort: string;
      short: Record<RenderView, string>;
      /** Alt text of a part picture: "Rammer E68 alt gövde, ön görünüş" (cards use `hero`). */
      alt: (caption: string, view: string) => string;
    };
    viewer: {
      open: string;
      close: string;
      hint: string;
      loading: string;
      error: string;
      cut: string;
      cutOff: string;
    };
    series: {
      title: (series: string) => string;
      hint: string;
      prev: string;
      next: string;
      jump: string;
    };
    /** Repair kits: the contents table under the pictures. */
    kit: {
      title: string;
      part: string;
      qty: string;
      note: string;
      /** Under the title instead of the OEM line: kits are put together, not made by us. */
      oem: string;
      renderNote: string;
      type: Record<import('./photos').KitItemType, string>;
    };
    /** Group page before a search: every part as a picture card, a page of them at a time. */
    showcase: { title: string; lead: string; more: (left: number) => string };
    /** Under a part's caption: its breaker's tip page. */
    tipLink: string;
    /** Under a part's caption: WhatsApp quote for exactly that model. */
    quoteThis: string;
    /** One modelled part's own page (linkable, shareable). */
    item: {
      /** Group page card → the part's own page. */
      pageLink: string;
      share: string;
      copied: string;
      /** Clipboard unavailable: show the address to copy by hand. */
      copyFailed: (url: string) => string;
      whatsappSend: string;
      /** Back to the group page: "Tüm piston modelleri". */
      back: (group: string) => string;
      related: string;
      /** Heading of the item page's links to neighbouring items of its group (by model name). */
      nearby: (group: string) => string;
      linksLabel: string;
      /** "MTB 210 kırıcı kaması": the item page's title and h1; a rock drill part's noun
       *  already names the machine ("COP 1032 kaya delici dayama burcu"). */
      seoName: (model: string, noun: string, rockDrill: boolean) => string;
      /** "Uyduğu kırıcı: Soosan SB50 (Soosan SB 50), eski tip." under the h1: the model, its
       *  other spelling and its variant, each when it has one. */
      fits: (
        model: string,
        o: { other: string | null; variant: string | null; rockDrill: boolean },
      ) => string;
      /** The item's facts block: its group, the breakers it fits (linked to their pages) with
       *  their other spellings and working diameter, only data the site already shows. */
      facts: {
        title: (name: string) => string;
        group: string;
        part: string;
        fits: (rockDrill: boolean) => string;
        aliases: string;
        variant: string;
        diameter: string;
      };
      /** Item page paragraph (owner, 2026-10-27): "<Model> hidrolik kırıcısına uyumlu <noun>."
       *  then what the part does, where it sits and when it is checked: general mechanical facts
       *  per group, or per kind where one group holds different parts. No numbers, lifetimes,
       *  brands or "orijinal". */
      about: {
        fit: (model: string, noun: string, rockDrill: boolean) => string;
        groups: Record<PartKey, string>;
        kinds: Partial<Record<NonNullable<PartRender['kind']>, string>>;
      };
    };
    /** Genuine OEM numbers of the part ours replaces (owner's decision), cross-reference only. */
    oemRef: {
      label: string;
      /** Item page: what the numbers are for. */
      note: string;
    };
    /** Priced parts of breakers we have not modelled: a search shows them with a sample picture. */
    listed: {
      title: string;
      lead: string;
      sample: string;
      /** The owner's part types (PART_TYPES codes), as a part name. */
      type: Record<string, string>;
    };
    /** Priced parts: order instead of a quote. */
    order: {
      title: string;
      wa: string;
      mail: string;
      delivery: string;
      /** The order message (unit price as shown, net). */
      text: (part: string, breaker: string, qty: number, price: string, url: string) => string;
      /** Under a priced part: a quote for another breaker on the group page. */
      other: string;
      /** Tie rods are sold as a set (owner): the price includes the nuts and washers. */
      withNuts: string;
      /** Unpriced item pages: under "Palete yükle", the line goes into the cart as "fiyat sorulacak". */
      askAdd: string;
    };
    /** Front heads sold with or without their bushings and pins. */
    fitted: {
      label: string;
      without: string;
      with: string;
      withNote: string;
      name: (part: string, withB: boolean) => string;
    };
    quoteTitle: string;
    quoteBody: string;
    modelLabel: string;
    modelPlaceholder: string;
    text: (part: string, model: string, qty: number) => string;
    noPhoto: string;
  };
  /** Under product pictures: tip renders, part renders from our drawings, real stock photos. */
  imgNote: string;
  renderNote: string;
  photoNote: string;
  /** Quality line under every product title. */
  oem: string;
  legal: {
    nav: string;
    agree: string;
    and: string;
    toc: string;
    updated: (date: string) => string;
    /** EN only: the Turkish text is binding. */
    binding: string;
    others: string;
  };
  /** The international orders page (its texts are in intl-orders.ts). */
  intl: {
    wa: string;
    mail: string;
    /** Link to the page from the English cart note. */
    link: string;
  };
  /** The line an e-mail button shows after a click, for computers with no mail program (MailButton). */
  mailHelp: { note: string; copyAddr: string; copyText: string; copied: string };
  /** The quote form at the foot of every page but the palet (QuoteForm, functions/api/teklif.ts). */
  quoteForm: {
    title: string;
    lead: string;
    required: string;
    name: string;
    company: string;
    email: string;
    /** The visitor's WhatsApp number (owner, 2026-12-13: WhatsApp or e-mail, no phone calls). */
    phone: string;
    message: string;
    /** The request list: one row per breaker and part, 1 to hundreds of rows. */
    items: {
      title: string;
      hint: string;
      breaker: string;
      part: string;
      qty: string;
      breakerPlaceholder: string;
      partPlaceholder: string;
      /** "Satır 3" before each field's accessible name. */
      row: (n: number) => string;
      /** The arrow button that opens the suggestions without typing. */
      browse: string;
      models: (n: number) => string;
      /** Part suggestions; free text is fine too. */
      parts: string[];
      add: string;
      remove: (n: number) => string;
      count: (n: number) => string;
      clear: string;
      paste: string;
      pasteLabel: string;
      pasteHint: string;
      pasteButton: string;
      pasteCancel: string;
      pasted: (n: number) => string;
      pasteNone: string;
      full: (max: number) => string;
    };
    /** File picker: button, hint, the chosen files' line, remove-all button. */
    files: string;
    filesPick: string;
    filesNone: string;
    filesHint: string;
    filesClear: string;
    fileError: { count: string; size: string; type: string };
    emailError: string;
    submit: string;
    sending: string;
    success: string;
    /** Error line: lead + WhatsApp link + or + e-mail link + tail. */
    errorLead: string;
    errorOr: string;
    errorTail: string;
    /** "Bilgileriniz yalnızca … " + link to the KVKK text. */
    privacy: string;
    privacyLink: string;
    whatsappLabel: string;
    whatsappLink: string;
    emailLabel: string;
  };
  footer: {
    legal: string;
    docs: string;
    /** Link to the /rehber guides. */
    guides: string;
    /** Download link of the catalogue PDF (lib/catalogue.ts); the size is checked against the file. */
    catalogue: string;
    images: string;
    shop: string;
    company: string;
    contact: string;
    about: string;
    fit: string;
    fax: string;
    /** "MERSİS No: …" in the seller block (TTK md. 1524). */
    mersis: string;
    /** Reopens the cookie banner (ConsentBanner). */
    cookies: string;
    /** Heading over the social profile links. */
    social: string;
    /** aria-label of each social profile link (icon only). */
    socials: Record<OrgSocialKey, string>;
  };
  /** Cookie banner for Google Ads measurement (ConsentBanner). */
  consent: { title: string; body: string; accept: string; reject: string; policy: string };
  notFound: { title: string; body: string; home: string; ask: string };
  /** Guide narrated videos (GuideVideo). */
  guideMedia: {
    videoTitle: string;
    /** Under every video: the voice-over is synthetic (owner, 2026-11-02). */
    videoVoice: string;
    videoTranscript: string;
    videoFallback: string;
    youtube: string;
    /** Screen-reader text after a link that opens in a new tab. */
    newTab: string;
    captionsTr: string;
    captionsEn: string;
    /** Under a video on a parts page: the link to the whole guide. */
    readGuide: string;
  };
}

export const DICT: Record<Lang, Dict> = {
  tr: {
    meta: {
      siteName: 'Kervan Makina',
      brand: 'Kervan Makina',
      homeTitle: 'Kırıcı yedek parça ve kırıcı ucu | Kervan Makina',
      homeDesc:
        'Hidrolik kırıcı yedek parça: kırıcı ucu, alt gövde, burç, kama, saplama, piston, aşınma plakası ve tamir takımı, marka ve modele göre. Stoktan aynı gün kargo.',
      listTitle: 'Kırıcı ucu: marka ve modele göre | Kervan Makina',
      listDesc:
        'Hidrolik kırıcı ucu: kırıcınızın marka ve modelini yazın, çalışma çapı ve uç tipleriyle Kervan üretimi ucu bulun. Stoktan aynı gün kargo.',
      familyTitle: (code, d) => `${code} kırıcı ucu Ø${d} mm | Kervan Makina`,
      familyDesc: (code, d, types) =>
        `${code}: Ø${d} mm hidrolik kırıcı ucu (${types}). Kervan üretimi kırıcı yedek parça; stoktan aynı gün kargo.`,
      breakerTitle: (name, d) => `${name} kırıcı ucu${d ? ` Ø${d}` : ''} | Kervan Makina`,
      breakerDesc: (name, d, types, alias) =>
        `${name}${alias ? ` (${alias})` : ''} hidrolik kırıcı ucu: ${d ? `Ø${d} mm, ` : ''}${types}. Kervan üretimi kırıcı yedek parça; stoktan aynı gün kargo.`,
      notFoundTitle: 'Sayfa bulunamadı | Kervan Makina',
      popularTitle: 'Çok satan kırıcı uçları ve yedek parçalar | Kervan Makina',
      popularDesc:
        'En çok sipariş edilen kırıcı uçları ve aynı kırıcılar için ürettiğimiz yedek parçalar, kırıcı marka ve modeline göre.',
      brandTitle: (brand) => `${brand} kırıcı ucu | Kervan Makina`,
      brandDesc: (brand, n) =>
        `${brand} hidrolik kırıcı ucu: ${n} ${brand} kırıcı modeli için Kervan üretimi uç, çalışma çapı ve uç tipleri. Stoktan aynı gün kargo.`,
      partsTitle: 'Hidrolik kırıcı yedek parçaları | Kervan Makina',
      partsDesc:
        'Hidrolik kırıcı yedek parçaları: kırıcı ucu, alt gövde, burç, kama, saplama, piston, akümülatör parçaları, aşınma plakası ve tamir takımı, marka ve modele göre.',
      partTitle: (name) =>
        `Kırıcı ${name.toLocaleLowerCase('tr')}: marka ve modele göre | Kervan Makina`,
      partDesc: (name, kit) =>
        kit
          ? 'Hidrolik kırıcı tamir takımı: kırıcınızın modeline göre eksiksiz hazırlanan sızdırmazlık takımı. Marka ve modelinizi yazın.'
          : `Hidrolik kırıcı ${name.toLocaleLowerCase('tr')}: Kervan üretimi kırıcı yedek parça, kırıcınızın marka ve modeline göre. Marka ve modelinizi yazın.`,
      partItemTitle: (name) => `${name} | Kervan Makina`,
      partItemFitDesc: (fit, { kit, priced }) =>
        `${fit} ${kit ? 'Modele göre hazırlanan sızdırmazlık takımı.' : 'Kervan üretimi.'} ${priced ? 'Fiyatı sayfada, stoktan aynı gün kargo.' : 'Fiyat teklifi için yazın.'}`,
      partItemDesc: (name, { kit, priced, other, rockDrill }) =>
        `${name}${other ? `, ${other} olarak da yazılır` : ''}. ${kit ? 'Modele göre hazırlanan sızdırmazlık takımı' : `Kervan üretimi ${rockDrill ? 'kaya delici' : 'hidrolik kırıcı'} yedek parçası`}. ${priced ? 'Fiyatı sayfada, stoktan aynı gün kargo.' : 'Fiyat teklifi için yazın.'}`,
      cartTitle: 'Palet | Kervan Makina',
      guidesTitle: 'Kırıcı bakım rehberi | Kervan Makina',
    },
    nav: {
      label: 'Ana menü',
      popular: 'Çok satanlar',
      catalogSite: 'Kurumsal',
      quote: 'Teklif iste',
      quoteShort: 'Teklif',
      quoteText: 'Merhaba, kırıcı yedek parçası için fiyat teklifi almak istiyorum.',
      quoteTextFor: (name) => `Merhaba, ${name} kırıcı ucu için bilgi almak istiyorum.`,
      skip: 'İçeriğe geç',
      groups: {
        tips: 'Uç',
        'alt-govde': 'Alt gövde',
        burc: 'Burç',
        kama: 'Kama',
        saplama: 'Saplama',
        piston: 'Piston',
        akumulator: 'Akümülatör',
        'asinma-plakasi': 'Aşınma plakası',
        'tamir-takimi': 'Tamir takımı',
      },
      cart: 'Palet',
      cartHint: '(sepetiniz)',
      cartLabel: (n) => `Palet (sepetiniz)${n ? `, ${n} ürün` : ''}`,
      langLabel: 'EN, English',
      langOther: 'EN',
      tools: 'Hızlı erişim',
      theme: { label: 'Tema', auto: 'Otomatik', light: 'Açık', dark: 'Koyu' },
      order: {
        label: 'Sipariş:',
        whatsapp: 'WhatsApp',
      },
    },
    top: {
      shop: 'Kırıcı yedek parça mağazası',
    },
    banner: {
      label: 'Sipariş talebi:',
      preview:
        'online ödeme henüz yok; paletinizi WhatsApp veya e-posta ile gönderin, size dönelim.',
      how: 'Nasıl sipariş verilir?',
      demo: 'DEMO verisi: bu ürünler gerçek değildir.',
    },
    tip: {
      chisel: 'Keski',
      moil: 'Sivri',
      blunt: 'Küt',
      pyramid: 'Piramit',
      conical: 'Konik',
      asphalt: 'Asfalt',
    },
    home: {
      title: 'Hidrolik kırıcı yedek parçaları',
      lead: 'Kırıcı ucu, alt gövde, burç, kama, saplama, piston ve diğer parçalar: kendi tezgâhımızda işlenir, çelik parçalar kendi tesisimizde ısıl işlem görür. Kırıcınızın marka ve modelini arayın, uyan parçayı seçin. Stoktan aynı gün kargo.',
      leadShort:
        'Kırıcınızın markasını seçin, uyan parçanın fiyatını görün ve palete yükleyin. Stoktan aynı gün kargo.',
      morePopular: 'Tüm çok satanlar',
      groups: 'Ürün gruplarımız',
      pick: {
        alt: 'Bir hidrolik kırıcının ürettiğimiz parçaları yan yana: akümülatör, saplamalar, piston, burçlar, alt gövde, kama, aşınma plakaları ve kırıcı ucu',
        caption: 'Ürettiğimiz parçalar, 3B görsel.',
        click: 'Bir parçaya tıklayın, o parçanın sayfası açılır.',
        listLabel: 'Parçalar',
        names: {},
        kitNotShown: 'Tamir takımı resimde gösterilmemiştir.',
      },
      allGroups: 'Tüm yedek parçalar',
      finder: {
        title: 'Kırıcınızın markası ve modeli',
        makes: 'Marka',
        allMakes: (n) => `Tüm markalar (${n})`,
        models: (make) => `${make} modelleri`,
        allModels: (make, n) => `Tüm ${make} modelleri (${n})`,
        found: 'Bulunan modeller',
        startTitle: 'Kırıcınızı seçin',
        startBody:
          'Markayı seçin ya da modeli yazın; burada o kırıcı için ürettiğimiz uç ve yedek parçalar, sayfalarının bağlantılarıyla listelenir.',
        popular: 'Çok satan kırıcılar',
        forModel: 'Bu kırıcı için ürettiğimiz parçalar',
        breakerPage: 'Kırıcı sayfası',
        noParts: 'Bu kırıcının diğer parçaları için modelinizi WhatsApp’tan yazın, size dönelim.',
        tipN: (n) => `${n}. uç`,
      },
      made: 'Ürettiklerimizden',
      order: {
        title: 'Sipariş talebi',
        whatsapp: 'WhatsApp ile sor',
        mail: 'E-posta gönder',
      },
      trust: [
        {
          title: 'Kendi üretimimiz',
          body: 'Kartepe’deki tesisimizde OEM ölçülerinde üretilir, birebir uyumludur; aracı yoktur.',
        },
        {
          title: 'Kendi ısıl işlemimiz',
          body: 'Isıl işlem kendi fırınlarımızda, kontrollü olarak yapılır.',
        },
        {
          title: 'Modele göre seçim',
          body: 'Kırıcınızın marka ve modelini seçin, uyan ucu görün.',
        },
        {
          title: 'Stoktan aynı gün kargo',
          body: 'Stoktaki ürünler ödemeniz bize ulaştığı gün kargoya verilir.',
        },
      ],
    },
    card: { view: 'Ucu gör' },
    tipSize: (d, ord) => (ord ? `Ø${d} · ${ord}. tip` : `Ø${d} mm`),
    breaker: {
      title: (name) => `${name} kırıcı ucu`,
      aliases: (list) => `Diğer yazılışlar: ${list}`,
      facts: {
        title: (name) => `${name} kırıcı ucu bilgileri`,
        size: 'Uç ölçüsü',
        types: 'Uç tipleri',
        carrier: 'Taşıyıcı sınıfı (yaklaşık)',
        parts: 'Bu kırıcı için ayrıca ürettiklerimiz',
        group: 'Ürün grubu',
        aliases: 'Diğer yazılışlar',
      },
    },
    list: {
      title: 'Tüm kırıcı uçları',
      lead: 'Kırıcınızın marka ve modelini yazın. En çok sipariş edilenler ayrı sayfada.',
      model: 'Kırıcı',
      diameter: 'Çalışma çapı',
      types: 'Uç tipleri',
      groovedHint: 'Bazı kırıcılar için toz kanallı uç da yapıyoruz; kırıcınızı yazın.',
      guide: {
        intro:
          'Kırıcı ucu, hidrolik kırıcının pistonundan aldığı darbeyi kırılacak malzemeye ileten parçadır. Uç, alt gövdedeki burçlarda çalışır ve kama ile yerinde tutulur; bu yüzden ucun çapı, boyu ve kama yuvası kırıcı modeline göre belirlenir.',
        title: 'Kırıcı ucu nasıl seçilir',
        body: [
          'Uç önce kırıcınızın modeline uymalıdır; uç tipi ise yapılacak işe göre seçilir.',
          'Keski (yassı) uç toprak, yumuşak kaya, asfalt ve beton yarmada, bir çizgi boyunca kırmak ya da kanal açmak için kullanılır. Sivri uç darbeyi tek noktaya toplar; beton ve kayada genel kırım işlerinde en yaygın uçtur.',
          'Küt uç darbeyi geniş bir yüzeye yayar; iri blokları, sert ve kırılgan kayayı ve cürufu parçalamak için kullanılır. Piramit uç sivri ucun delici etkisini daha dayanıklı bir uç biçimiyle birleştirir; sert kaya ve betonarme yıkımında tercih edilir.',
          'Hidrolik kırıcı ucu bir delme ucu (matkap ya da kaya delici ucu) değildir: kırıcı ucu dönmeden, ileri geri darbeyle kırar; delme uçları ise dönerek delik açar ve başka makinelere takılır.',
        ],
      },
      groovedBadge: 'Toz kanallı',
      priceNote: '+ vergiler',
      priceAsk: 'Fiyat için sorun',
      sampleBadge: 'Temsili görsel',
      cardAlt: (name, sample) =>
        sample ? `${name} kırıcı ucu için temsili görsel` : `${name} kırıcı ucu`,
      more: (left) => `Daha fazla göster (${left} sonuç daha)`,
      groovedBadgeLabel: (name) => `${name} için toz kanallı uçlar`,
    },
    popular: {
      title: 'Çok satanlar',
      lead: 'En çok sipariş edilen kırıcı uçları ve aynı kırıcılar için ürettiğimiz yedek parçalar, karışık.',
      tips: 'Kırıcı ucu',
      parts: 'Çok satan kırıcılar için yedek parçalar',
      partsLead:
        'Ucu en çok sipariş edilen kırıcı modelleri için ürettiğimiz parçalar; parça satış sıralaması değildir.',
    },
    family: {
      kicker: (d) => `Ø${d} mm hidrolik kırıcı ucu`,
      crumbHome: 'Ana sayfa',
      crumbLabel: 'Bulunduğunuz yer',
      diameter: 'Çalışma çapı',
      type: 'Uç tipi',
      size: 'Uç ölçüsü',
      qty: 'Adet',
      stockTitle: 'Stoğumuzdan',
      stockNote: 'Atölyemizdeki stoktan kırıcı uçları.',
      stockAlt: (i) => `Kervan atölyesinde stoktaki kırıcı uçları (${i})`,
      groovedTitle: 'Toz kanallı uçlar',
      groovedNote:
        'Bu kırıcı için ürettiğimiz toz kanallı uçlar; görseller 3B modeldir. Fiyat için teklif isteyin.',
      groovedAlt: (type, special) =>
        `Toz kanallı ${special ? 'özel ' : ''}${type.toLocaleLowerCase('tr')} uç`,
      groovedJump: 'Bu kırıcı için toz kanallı uçlar da var →',
      specialTitle: 'Özel uçlar',
      specialNote:
        'Bu kırıcı için ürettiğimiz özel uçlar; görseller 3B modeldir. Fiyat için teklif isteyin.',
      specialJump: 'Bu kırıcı için özel uçlar da var →',
      relievedAlt: (type) => `Boşaltmalı ${type.toLocaleLowerCase('tr')} uç`,
      angle: 'Uç açısı',
      availability: 'Durum',
      inStock: (n) => (n >= 10 ? 'Stokta (10+)' : `Stokta (${n})`),
      lead: (days) => `Üretim ~${days} iş günü`,
      ask: 'Fiyat için sorun',
      askLead: 'Stoktan aynı gün kargo',
      carrier: 'Taşıyıcı (yaklaşık)',
      carrierValue: (min, max) => `${min}–${max} t ekskavatör`,
      carrierNote: 'Kırıcı üreticisinin önerisi geçerlidir.',
      quoteTitle: 'Fiyat teklifi isteyin',
      whatsapp: 'WhatsApp ile sor',
      email: 'E-posta gönder',
      orderTitle: 'Sipariş verin',
      orderWa: 'WhatsApp ile sipariş ver',
      orderMail: 'E-posta ile sipariş ver',
      quoteText: (name, type, code, qty, url) =>
        `Merhaba, ${name} için ${type} kırıcı ucu${code ? ` (${code})` : ''}, ${qty} adet için fiyat teklifi almak istiyorum.\n${url}`,
      orderText: (name, type, code, qty, price, url) =>
        `Merhaba, ${name} için ${type} kırıcı ucu${code ? ` (${code})` : ''}, ${qty} adet sipariş vermek istiyorum (birim ${price}).\n${url}`,
      partsTitle: 'Bu kırıcı için ürettiğimiz parçalar',
      renderAlt: (name, type) => `${name} ${type} kırıcı ucu`,
      sample: (name) => `Temsili görsel: ${name} ucu`,
      sampleAlt: (name, sample) => `${name} kırıcı ucu için temsili görsel: ${sample} ucu`,
      realPhoto: (name) => `Kendi üretimimiz: ${name} uyumlu keski ve sivri uç (gerçek fotoğraf)`,
      realPhotoAlt: (name, n) =>
        `${name} uyumlu keski ve sivri kırıcı ucu, Kervan üretimi: gerçek fotoğraf ${n}`,
      sideAlt: (name, type) => `${name} ${type} kırıcı ucu, yandan görünüş`,
      rearAlt: (name) => `${name} kırıcı ucunun kama kanalı ve arka ucu, yakın görünüş`,
      viewRear: 'Kama kanalı ve arka uç',
    },
    search: {
      label: 'Kırıcı modeli ara',
      placeholder: 'Kırıcınızın marka ve modeli, ör. Furukawa HB 20G',
      placeholderMid: 'Marka ve model, ör. Furukawa HB 20G',
      placeholderShort: 'Marka ve model, ör. HB 20G',
      placeholderTiny: 'ör. HB 20G',
      button: 'Ara',
      none: (q) => `"${q}" için model bulunamadı.`,
      count: (n) => `${n} model`,
      brands: 'Markalar',
      all: 'Tüm markalar',
      changeMake: (n) => `Marka değiştir (${n})`,
      didYouMean: (q) => `Bunu mu demek istediniz: ${q}`,
      hint: 'Kırıcınızın marka ve modelini yazın; uyan ürünler burada listelenir.',
      countFiltered: (n, total) => `${n} model (${total} modelden)`,
      filter: {
        label: 'Sonuçları daralt',
        type: 'Uç tipi',
        carrier: 'Uç çapı · ekskavatör (yaklaşık)',
        band: (from, below, tons) =>
          from === 0
            ? `Ø${below} mm altı`
            : below === Infinity
              ? `Ø${from} mm ve üstü`
              : `Ø${from}–${below - 1} mm${tons ? ` · yaklaşık ${tons.min}–${tons.max} t` : ''}`,
        bandChip: (from, below, tons) =>
          from === 0
            ? `Ø${below} mm altı`
            : below === Infinity
              ? `Ø${from} mm ve üstü`
              : `Ø${from}–${below - 1} mm${tons ? ` · ${tons.min}–${tons.max} t` : ''}`,
        bandShort: (from, below, tons) =>
          from === 0
            ? `Ø${below} altı`
            : below === Infinity
              ? `Ø${from} ve üstü`
              : `${tons ? `~${tons.min}–${tons.max} t, ` : ''}Ø${from}–${below - 1}`,
        grooved: 'Toz kanallı',
        all: 'Tümü',
        clear: 'Filtreleri temizle',
        none: (n) => `Bu seçimlerle sonuç yok (yazdığınızla ${n} model var).`,
      },
    },
    missing: {
      title: 'Modeliniz listede yok mu, emin değil misiniz?',
      body: 'Kırıcınızın marka ve modelini, mümkünse ucun çapını ve bir fotoğrafını WhatsApp’tan gönderin; uyan ucu biz bulalım. Çap, ucun çalışan (ön) kısmında kumpasla ölçülür.',
      button: 'WhatsApp ile sor',
      text: 'Merhaba, kırıcımın markası/modeli: … Ölçtüğüm uç çapı: … mm. Fotoğraf ekliyorum.',
      textFor: (q, filters) =>
        `Merhaba, kırıcımın markası/modeli: ${q}.${filters ? ` Seçimlerim: ${filters}.` : ''} Ölçtüğüm uç çapı: … mm. Fotoğraf ekliyorum.`,
    },
    qty: {
      less: 'Bir azalt',
      more: 'Bir artır',
      clamped: (max) => `En fazla ${max} adet girilebilir; daha fazlası için bize yazın.`,
    },
    price: {
      label: 'Fiyat',
      fxNote: (date) => `TL: TCMB döviz satış kuru, ${date}.`,
      add: 'Palete yükle',
      added: 'Palete yüklendi',
      addedQty: (n) => `Palete yüklendi, paletinizde ${n} adet`,
      goCart: 'Palete git',
      plus: '+ vergiler',
      incl: '(vergiler dahil)',
      unit: (gross, usd) =>
        gross ? `${gross} vergiler dahil; ${usd} + vergiler` : `${usd} + vergiler`,
      note: '',
    },
    cart: {
      title: 'Palet',
      empty: 'Paletiniz boş.',
      emptyBody: 'Kırıcı modelinize göre uç veya yedek parça seçin, “Palete yükle” ile ekleyin.',
      browse: 'Yedek parçalara göz atın',
      steps: {
        title: 'Sipariş nasıl verilir?',
        items: [
          {
            h: 'Ürünü seçin',
            p: 'Kırıcı marka ve modelinizi arayın, uç tipini seçip palete yükleyin.',
          },
          {
            h: 'Talebi gönderin',
            p: 'Paleti WhatsApp veya e-posta ile sipariş talebi olarak gönderin; bilgileriniz yalnızca bu mesaja yazılır.',
          },
          {
            h: 'Onay ve kargo',
            p: 'Sipariş onayında kesin toplam bedeli, kargo ücretini ve ödeme talimatını bildiriyoruz. Stoktaki ürünler ödemeniz bize ulaştığı gün kargoya verilir.',
          },
        ],
        note: 'Ayrıntılar:',
      },
      product: 'Ürün',
      qty: 'Adet',
      unit: 'Birim fiyat (+ vergiler)',
      unitGross: 'Birim fiyat (vergiler dahil)',
      lineTotal: 'Tutar',
      ask: 'Fiyat sorulacak',
      total: 'Toplam (vergiler dahil, kargo hariç)',
      subtotal: 'Ara toplam (vergiler hariç)',
      vat: (pct) => `Vergiler (%${pct})`,
      totalNote:
        'Fiyatı sorulacak ürünler ara toplama, vergilere ve toplama dahil değildir; fiyatlarını yanıtımızda bildiririz.',
      remove: (name) => `${name} ürününü paletten indir`,
      removeShort: 'Kaldır',
      removed: (name) => `${name} paletten indirildi.`,
      cleared: 'Palet boşaltıldı.',
      undo: 'Geri al',
      subject: (first, more) =>
        `Sipariş talebi – kiriciparca.com – ${first}${more ? ` (+${more})` : ''}`,
      contactTitle: 'İletişim bilgileriniz',
      name: 'Ad soyad',
      company: 'Firma',
      phone: 'Telefon',
      city: 'Şehir',
      country: 'Ülke',
      invoiceTitle: 'Fatura bilgileri (isteğe bağlı)',
      email: 'E-posta',
      taxOffice: 'Vergi dairesi',
      taxId: 'Vergi no / TC kimlik no',
      required: '(zorunlu)',
      countryMissing: '',
      intlNote: '',
      stale: 'Fiyat güncellenemedi; sipariş onayında bildirilir.',
      note: 'Not',
      sendWa: 'Sipariş talebini WhatsApp ile gönder',
      sendMail: 'E-posta ile gönder',
      clear: 'Paleti boşalt',
      info: 'Online ödeme henüz yok: sipariş talebinizi alınca size dönüyoruz. Stoktaki ürünler ödemeniz bize ulaştığı gün kargoya verilir; kargo ücreti alıcıya aittir ve tutarı sipariş onayında bildirilir. Bilgileriniz yalnız bu mesaja yazılır, sitede saklanmaz.',
      message: (lines, total, contact) =>
        [
          'Merhaba, sipariş talebim:',
          ...lines,
          '',
          total,
          ...(contact.length ? ['', ...contact] : []),
        ].join('\n'),
      line: (name, qty, unit, total, url) =>
        unit === null
          ? `- ${name}: ${qty} adet (fiyat sorulacak)\n  ${url}`
          : `- ${name}: ${qty} × ${unit}${total ? ` = ${total}` : ''}\n  ${url}`,
      share: {
        button: 'Paleti paylaş',
        title: 'Palet (sipariş listesi)',
        hint: 'Bağlantı yalnızca ürünleri ve adetleri taşır; iletişim bilgileriniz eklenmez.',
        copied: 'Palet bağlantısı kopyalandı',
        copyFailed: (url) => `Bağlantıyı kopyalayın: ${url}`,
        reopen: (url) => `Bu siparişi tekrar açmak için: ${url}`,
        ask: 'Bu liste paletinize eklensin mi?',
        add: 'Ekle',
        cancel: 'Vazgeç',
        loading: 'Liste okunuyor…',
        added: (n) => `${n} ürün paletinize eklendi; fiyatlar sitedeki güncel fiyatlardır.`,
        dropped: (n) => `${n} ürün artık sitede olmadığı için eklenmedi.`,
        none: 'Bu bağlantıdaki ürünler artık sitede yok.',
        failed: 'Liste şu anda açılamadı. Sayfayı yenileyip tekrar deneyin.',
      },
      print: {
        button: 'Teklifi yazdır',
        title: 'Fiyat teklifi',
        date: 'Tarih',
        buyer: 'Alıcı bilgileri',
      },
    },
    brand: {
      title: (brand) => `${brand} kırıcı uçları`,
      lead: (n) => `${n} model. Kırıcınızın modelini seçin.`,
      filterHint: (model) => `Bu markada arayın, ör. ${model}`,
    },
    terms: {
      title: 'Satış koşulları ve garanti',
      rows: [
        ['Uyum', 'OEM ölçülerinde üretilir, birebir uyumludur'],
        ['Kargo', 'Alıcıya aittir; tutarı sipariş onayında bildirilir'],
        ['Ödeme', 'Kredi kartı (mail order) veya havale/EFT'],
        ['Fatura', 'E-fatura kesilir'],
        ['Dönüş', 'İş günlerinde 2 saat içinde'],
      ],
      warrantyLabel: 'Garanti',
      warranty: (m) => `Teslimden itibaren ${m} ay, malzeme ve üretim hatalarına karşı`,
      warrantyAll:
        'Teslimden itibaren alt gövde ve pistonlarda 6 ay, burçlarda 3 ay, diğer ürünlerde 2 ay; malzeme ve üretim hatalarına karşı',
      short: (m) =>
        `Kargo alıcıya aittir; ${m} ay garanti. Kervan Makina üretimidir, orijinal parça değildir; marka ve model adları yalnızca uyumu belirtir.`,
      facts: 'Kart (mail order) veya havale/EFT · E-fatura · İş günlerinde 2 saatte dönüş',
      more: 'Tüm satış koşulları ve garanti kapsamı',
      note: 'Ürünlerimiz Kervan Makina üretimidir, kırıcı üreticisinin orijinal parçası değildir; marka ve model adları yalnızca uyumu belirtir. Garanti malzeme ve üretim (ısıl işlem dahil) hatalarını kapsar; normal aşınma, boşta vuruş, ucu levye gibi kullanma, yanal veya eğik vuruş, aşınmış burç ile çalışma, yağlamasız kullanma ve yanlış uç seçiminden doğan hasarlar kapsam dışıdır. İnceleme için kırık parça ve fotoğrafları istenir.',
    },
    parts: {
      title: 'Kırıcı yedek parçaları',
      lead: 'Kırıcı ucu, alt gövde, burç, kama, saplama, piston, akümülatör parçaları ve aşınma plakası üretip satıyoruz. Kırıcınızın marka ve modelini yazın, fiyatı hemen iletelim.',
      tips: {
        name: 'Kırıcı ucu',
        body: 'Keski, sivri, küt, piramit ve konik uçlar; kırıcı modeline göre.',
        short: 'Keski, sivri, küt, piramit ve konik uçlar.',
      },
      items: {
        'alt-govde': {
          name: 'Alt gövde',
          h1: 'Hidrolik kırıcı alt gövdesi',
          body: 'Ucu ve burçları taşıyan alt gövde (ön kafa). Aşınmış ya da çatlamış gövdenin yerine.',
          short: 'Ucu ve burçları taşıyan alt gövde (ön kafa).',
        },
        burc: {
          name: 'Burç',
          h1: 'Hidrolik kırıcı burcu',
          body: 'Ucu yönlendiren kafa burçları, merkezlemeler ve dayama burçları; bazı kırıcılarda dayama ve merkezleme tek parçadır. Aşınmış burç ucu erken kırar; uçla birlikte kontrol edin.',
          short: 'Kafa burçları, merkezlemeler ve dayama burçları.',
        },
        kama: {
          name: 'Kama',
          h1: 'Hidrolik kırıcı kaması',
          body: 'Ucu gövdede tutan kamalar ve tutucu pimler.',
          short: 'Ucu gövdede tutan kamalar ve tutucu pimler.',
        },
        saplama: {
          name: 'Saplama',
          h1: 'Hidrolik kırıcı saplaması',
          body: 'Kırıcı gövdesini bir arada tutan saplamalar; takımlar somunlarıyla, çizimde varsa pullarıyla.',
          short: 'Gövdeyi bir arada tutan saplamalar, somunlarıyla.',
        },
        piston: {
          name: 'Piston',
          h1: 'Hidrolik kırıcı pistonu',
          body: 'Kırıcının darbe pistonu; kırıcı modeline göre.',
          short: 'Kırıcının darbe pistonu; kırıcı modeline göre.',
        },
        akumulator: {
          name: 'Akümülatör parçaları',
          h1: 'Hidrolik kırıcı akümülatör parçaları',
          body: 'Akümülatör üst ve alt kapakları ile akümülatör saplamaları.',
          short: 'Akümülatör üst ve alt kapakları ile saplamaları.',
        },
        'asinma-plakasi': {
          name: 'Aşınma plakası',
          h1: 'Hidrolik kırıcı aşınma plakası',
          body: 'Kırıcı gövdesini kutu içinde koruyan aşınma plakaları.',
          short: 'Gövdeyi kutu içinde koruyan aşınma plakaları.',
        },
        'tamir-takimi': {
          name: 'Tamir takımı',
          h1: 'Hidrolik kırıcı tamir takımı',
          body: 'Kırıcı modeline göre sızdırmazlık takımı: o-ringler, keçeler, toz keçeleri, destek ve teflon ringler; içerik listesiyle.',
          short: 'Modele göre sızdırmazlık takımı, içerik listesiyle.',
        },
      },
      guide: {
        'alt-govde': {
          title: 'Alt gövde nasıl seçilir',
          body: [
            'Alt gövde kırıcının marka ve modeline, varsa eski ya da yeni tip gövdesine göre seçilir.',
            'Burç yuvaları ve kama yuvası o modele göre işlendiği için başka bir modelin gövdesi uymaz.',
            'Alt gövde burçsuz ya da burçları takılı olarak istenebilir; siparişte hangisini istediğinizi belirtin.',
          ],
        },
        burc: {
          title: 'Burç nasıl seçilir',
          body: [
            'Burç kırıcının marka ve modeline göre seçilir; kafa burcu, merkezleme ve dayama burcu çoğu kırıcıda ayrı parçalardır, bazı modellerde ise tek parçadır.',
            'Siparişte kırıcının modelini ve hangi burcu istediğinizi belirtin; eski ve yeni tip gövdesi olan modellerde gövde tipini de yazın.',
            'Burç değiştirirken ucu da kontrol edin: aşınmış uç yeni burcu, aşınmış burç da yeni ucu çabuk bozar.',
          ],
        },
        kama: {
          title: 'Kama nasıl seçilir',
          body: [
            'Kama kırıcının marka ve modeline göre seçilir; aynı kırıcının farklı tip uçlarında genellikle aynı kama kullanılır.',
            'Bazı kırıcılarda tek, bazılarında iki kama bulunur; kamayı tutan pim ya da tapa da modele göre değişir.',
            'Siparişte kırıcının marka ve modelini yazın; kama ile tutucu pimini birlikte değiştirmek iyi bir uygulamadır.',
          ],
        },
        saplama: {
          title: 'Saplama nasıl seçilir',
          body: [
            'Saplama kırıcının modeline ve yerine göre seçilir: boy saplamaları gövdeyi boydan boya bağlar, yan saplamalar yandan.',
            'Bir saplama koptuğunda diğerleri de aynı yükü taşımış olduğundan, saplamalar çoğu zaman takım olarak değiştirilir.',
            'Siparişte kırıcının marka ve modelini ve somun ile pul isteyip istemediğinizi yazın.',
          ],
        },
        piston: {
          title: 'Piston nasıl seçilir',
          body: [
            'Piston kırıcının marka ve modeline göre seçilir; ölçüleri ve kademeleri o kırıcının silindirine göredir.',
            'Piston değiştirirken silindiri ve burçları da kontrol ettirin: çizik bir silindirde yeni piston da kısa sürede çizilir.',
            'Siparişte kırıcının marka ve modelini, varsa eski ya da yeni tip olduğunu yazın.',
          ],
        },
        akumulator: {
          title: 'Akümülatör parçaları nasıl seçilir',
          body: [
            'Akümülatör parçaları kırıcının modeline göre seçilir; üst kapak, alt kapak ve saplamalar ayrı parçalardır.',
            'Kapakların oturma yüzeyleri ve saplama delikleri modele özeldir.',
            'Siparişte kırıcının marka ve modelini ve hangi parçayı istediğinizi belirtin; azot dolumu ve diyafram değişimi bu işi bilen bir servis tarafından yapılmalıdır.',
          ],
        },
        'asinma-plakasi': {
          title: 'Aşınma plakası nasıl seçilir',
          body: [
            'Aşınma plakası kırıcının modeline ve gövdenin oturduğu kutuya göre seçilir; üst, yan ve ön plakalar ayrı parçalardır.',
            'Plakalar çoğu zaman vibrasyon takozlarıyla birlikte değiştirilir.',
            'Siparişte kırıcının marka ve modelini ve hangi plakaları istediğinizi yazın.',
          ],
        },
        'tamir-takimi': {
          title: 'Tamir takımı nasıl seçilir',
          body: [
            'Tamir takımı kırıcının marka ve modeline göre seçilir; takımdaki contalar o modelin silindirine ve pistonuna göredir.',
            'Takımda hangi parçaların olduğunu sayfadaki içerik listesinden görebilirsiniz.',
            'Contaları değiştirirken piston ve silindir yüzeylerini de kontrol ettirin; çizik bir yüzey yeni contayı da kısa sürede bozar.',
          ],
        },
      },
      view: 'İncele',
      groupAlt: (h1) => `${h1}, Kervan üretimi`,
      groupsTitle: 'Ürün grupları',
      fitNote:
        'Ürünlerimiz Kervan Makina üretimidir; marka ve model adları yalnızca uyumu belirtir.',
      plant: {
        title: 'Tesisimiz',
        lead: 'Üretim ve ısıl işlem Kartepe’deki kendi tesisimizde.',
        all: 'Tüm fotoğraflar',
        note: 'Fotoğraflar tesisimizde çekilmiştir.',
        items: [
          {
            caption: 'Kırıcı ucunda kama kanalı imalatı',
            alt: 'Kervan tesisinde CNC tezgâhında kırıcı ucunun kama kanalının işlenmesi',
          },
          {
            caption: 'Isıl işlem: fırından çıkan kızgın şarj',
            alt: 'Kervan ısıl işlem holünde kuyu tipi fırından vinçle çıkarılan kızgın parçalar',
          },
          { caption: 'Raflardaki burç stoğumuz', alt: 'Kervan tesisinde raflarda kırıcı burçları' },
          {
            caption: 'Uç stoğumuz: stoktan aynı gün kargo',
            alt: 'Kervan tesisinde sehpalarda kırıcı uçları',
          },
        ],
        wide: [
          {
            caption: 'Torna holü: CNC tornalar ve burç rafları',
            alt: 'Kervan tesisinde CNC tornalar, tavan vinci ve burç rafları',
          },
          {
            caption: 'Büyük CNC tornamız ve işlenmiş alt gövdeler',
            alt: 'Kervan tesisinde büyük CNC torna ve önünde işlenmiş alt gövde blokları',
          },
          {
            caption: 'Alt gövde blokları ve uçlar',
            alt: 'Kervan tesisinde işlenmiş alt gövde blokları, uçlar ve büyük CNC torna',
          },
          {
            caption: 'CNC frezede kırıcı kaması imalatı',
            alt: 'Kervan tesisinde CNC freze tezgâhında kırıcı kaması işleme',
          },
          { caption: 'Saplama stoğumuz', alt: 'Kervan tesisinde raflarda kırıcı saplamaları' },
          {
            caption: 'Tornadan çıkan parçalar',
            alt: 'Kervan tesisinde kademeli işlenmiş iri parçalar',
          },
          {
            caption: 'Gövde blokları',
            alt: 'Kervan tesisinde palet üzerinde siyah gövde blokları',
          },
          {
            caption: 'Paletlerde halkalar',
            alt: 'Kervan tesisinde paletler üzerinde delikli halkalar',
          },
          {
            caption: 'Fikstürde halkalar',
            alt: 'Kervan tesisinde fikstür tablası üzerinde siyah halkalar',
          },
          {
            caption: 'Depo rafları',
            alt: 'Kervan tesisinde parça ve bağlantı elemanı rafları',
          },
          {
            caption: 'Azot dolum aparatı',
            alt: 'Manometreli azot dolum aparatı',
          },
          {
            caption: 'Azot basıncı kontrolü',
            alt: 'Manometreli aparatla azot basıncı kontrolü',
          },
          {
            caption: 'Hammadde: çelik çubuklar',
            alt: 'Kervan tesisinde kaldırma kemeriyle bağlanmış çelik çubuklar',
          },
          {
            caption: 'Kesilmiş hammadde',
            alt: 'Kervan tesisinde kesilmiş ve işaretlenmiş çelik parçalar',
          },
          {
            caption: 'İşlenmiş halka',
            alt: 'Taşlanmış çelik halka',
          },
        ],
      },
      photosAlt: (name) =>
        `Kervan atölyesinde stoktaki kırıcı ${name.toLocaleLowerCase('tr')} parçaları`,
      renderCaption: (model, name) => `${model} ${name.toLocaleLowerCase('tr')}`,
      renderView: {
        front: 'ön görünüş',
        rear: 'arka görünüş',
        side: 'yan görünüş',
        detail: 'saplama somunu penceresi',
        section: 'kesit görünüşü',
        assembly: 'burçları takılı montaj kesiti',
        top: 'üstten görünüş',
      },
      renderKind: {
        toolBushing: 'kafa burcu',
        upperBushing: 'merkezleme',
        thrustRing: 'dayama burcu',
        thrustUpperBushing: 'dayama-merkezleme burcu',
        spacerBushing: 'dayama ara burcu',
        upperSpacerBushing: 'merkezleme ara burcu',
        oneBushing: 'tek parça kafa-merkezleme-dayama burcu',
        toolUpperBushing: 'tek parça kafa-merkezleme burcu',
        rockDrillThrustRing: 'kaya delici dayama burcu',
        rockDrillChuckBushing: 'kaya delici şank arka dayama burcu',
        rockDrillHead: 'kaya delici ön kafası',
        retainerKey: 'kama (tool pin)',
        tieRod: 'boy saplama (tie rod)',
        piston: 'piston',
        retainerPin: 'kama tutucu pim',
        sideBolt: 'yan saplama',
        accumulatorUpper: 'akümülatör üst kapağı',
        accumulatorLower: 'akümülatör alt kapağı',
        accumulatorBolt: 'akümülatör saplaması',
        wearPlate: 'aşınma plakası',
        repairKit: 'tamir takımı',
        tieRodNut: 'boy saplama somunu',
        tieRodUpperNut: 'boy saplama üst somunu',
        tieRodLowerNut: 'boy saplama alt somunu',
        tieRodWasher: 'boy saplama pulu',
        tieRodBush: 'boy saplama burcu',
        sideBoltWasher: 'yan saplama pulu',
        bodyDowel: 'gövde merkezleme pimi',
        accumulatorDowel: 'akümülatör kapağı merkezleme pimi',
        toolBushingPin: 'kafa burcu pimi',
        toolBushingPinRetainer: 'kafa burcu pimi tutucu pimi',
        toolUpperPin: 'kafa burcu-merkezleme pimi',
        keyUpperPin: 'kama ve merkezleme pimi',
        upperBushingPin: 'merkezleme pimi',
        toolBushingPinPlug: 'kafa burcu pimi tapası',
        upperBushingPinPlug: 'merkezleme pimi tapası',
        keyPinPlug: 'kama pimi tapası',
        keyPinHolder: 'kama pim tutucusu',
        keyPinRetainer: 'kama pimi tutucu pimi',
        keyPinRubber: 'kama pimi tutucu lastiği',
        keyPinWasher: 'kama pimi tutucu pulu',
        lowerRetainerPin: 'kama tutucu alt pimi',
        retainerLockPin: 'kama tutucu kilit pimi',
        springPin: 'kama tutucu yay pimi',
        topBuffer: 'üst vibrasyon takozu',
        sideBuffer: 'yan vibrasyon takozu',
        bottomBuffer: 'alt vibrasyon takozu',
        topBufferPlate: 'üst vibrasyon takozu plakası',
        bottomBufferPlate: 'alt vibrasyon takozu plakası',
        bufferGuide: 'üst vibrasyon takozu kılavuzu',
        topWearPlate: 'üst aşınma plakası',
        sideWearPlate: 'yan aşınma plakası',
        frontWearPlate: 'ön aşınma plakası',
        allRoundWearPlate: 'üst-alt-yan aşınma plakası',
        tieRodSet: 'boy saplama takımı',
        wearPlateSet: 'aşınma plakası ve takoz seti',
        bushingSet: 'burç takımı',
      },
      itemNoun: {
        'alt-govde': 'alt gövdesi',
        burc: 'burcu',
        kama: 'kaması',
        saplama: 'saplaması',
        piston: 'pistonu',
        akumulator: 'akümülatör parçaları',
        'asinma-plakasi': 'aşınma plakası',
        'tamir-takimi': 'tamir takımı',
      },
      renderKindNoun: {
        retainerKey: 'kaması',
        piston: 'pistonu',
        retainerPin: 'kama tutucu pimi',
        tieRod: 'boy saplaması',
        sideBolt: 'yan saplaması',
      },
      renderKindShort: {
        toolBushing: 'Kafa burcu',
        upperBushing: 'Merkezleme',
        thrustRing: 'Dayama burcu',
        thrustUpperBushing: 'Dayama-merkezleme',
        spacerBushing: 'Dayama ara burcu',
        upperSpacerBushing: 'Merkezleme ara burcu',
        oneBushing: 'Tek parça burç',
        toolUpperBushing: 'Kafa-merkezleme',
        rockDrillThrustRing: 'Dayama burcu',
        rockDrillChuckBushing: 'Şank arka dayama',
        rockDrillHead: 'Kaya delici',
        retainerKey: 'Kama',
        tieRod: 'Boy saplama',
        piston: 'Piston',
        retainerPin: 'Tutucu pim',
        sideBolt: 'Yan saplama',
        accumulatorUpper: 'Üst kapak',
        accumulatorLower: 'Alt kapak',
        accumulatorBolt: 'Saplama',
        wearPlate: 'Aşınma plakası',
        repairKit: 'Tamir takımı',
        tieRodNut: 'Somun',
        tieRodUpperNut: 'Üst somun',
        tieRodLowerNut: 'Alt somun',
        tieRodWasher: 'Pul',
        tieRodBush: 'Saplama burcu',
        sideBoltWasher: 'Yan saplama pulu',
        bodyDowel: 'Gövde pimi',
        accumulatorDowel: 'Merkezleme pimi',
        toolBushingPin: 'Kafa burcu pimi',
        toolBushingPinRetainer: 'Pim tutucu',
        toolUpperPin: 'Kafa-merkezleme pimi',
        keyUpperPin: 'Kama-merkezleme pimi',
        upperBushingPin: 'Merkezleme pimi',
        toolBushingPinPlug: 'Pim tapası',
        upperBushingPinPlug: 'Pim tapası',
        keyPinPlug: 'Pim tapası',
        keyPinHolder: 'Pim tutucu',
        keyPinRetainer: 'Pim tutucu',
        keyPinRubber: 'Tutucu lastik',
        keyPinWasher: 'Tutucu pul',
        lowerRetainerPin: 'Alt tutucu pim',
        retainerLockPin: 'Kilit pimi',
        springPin: 'Yay pimi',
        topBuffer: 'Üst takoz',
        sideBuffer: 'Yan takoz',
        bottomBuffer: 'Alt takoz',
        topBufferPlate: 'Takoz plakası',
        bottomBufferPlate: 'Takoz plakası',
        bufferGuide: 'Takoz kılavuzu',
        topWearPlate: 'Üst plaka',
        sideWearPlate: 'Yan plaka',
        frontWearPlate: 'Ön plaka',
        allRoundWearPlate: 'Aşınma plakası',
        tieRodSet: 'Somunlu takım',
        wearPlateSet: 'Set',
        bushingSet: 'Burç takımı',
      },
      filter: {
        label: 'Parça türü',
        all: 'Tümü',
        items: {
          toolBushing: 'Kafa burcu',
          upperBushing: 'Merkezleme',
          thrustRing: 'Dayama burcu',
          oneBushing: "3'ü bir arada burç",
          twoInOne: 'İkisi bir arada burç',
          pins: 'Pimler',
          plugs: 'Pim tapaları',
          rods: 'Boy saplamalar',
          sideBolts: 'Yan saplamalar ve pulları',
          nuts: 'Somunlar',
          washers: 'Pul ve burçlar',
          keys: 'Kamalar',
          plates: 'Aşınma plakaları',
          buffers: 'Vibrasyon takozları',
          sets: 'Setler',
        },
      },
      kitWords: {},
      renderVariant: {
        oldType: 'eski tip',
        newType: 'yeni tip',
        roundNut: 'yuvarlak somunlu',
        autoGrease: 'otomatik yağlamalı',
        typeY: 'Y tipi',
        typeE: 'E tipi',
        typeL: 'L tipi',
        typeT: 'T tipi',
        typeB: 'B tipi',
        oilGroove: 'yağ kanallı',
        greasingHole: 'yağlama delikli',
        puCoated: 'PU kaplamalı',
        rubberCoated: 'lastik kaplamalı',
        oRingType: 'O-ringli tip',
        pu: 'poliüretan',
        rubber: 'kauçuk',
        city: 'City',
        hatless: 'şapkasız',
        standardType: 'standart tip',
        roundShape: 'yuvarlak',
        triLobe: 'üçgen',
        no1: 'No. 1',
        no2: 'No. 2',
        no3: 'No. 3',
        no4: 'No. 4',
      },
      gallery: {
        label: 'Görünümler',
        prev: 'Önceki görünüm',
        next: 'Sonraki görünüm',
        count: (i, n) => `${i} / ${n}`,
        hero: 'genel görünüş',
        heroShort: 'Genel',
        video: 'montaj videosu',
        videoShort: 'Video',
        alt: (caption, view) => `${caption}, ${view}`,
        short: {
          front: 'Ön',
          rear: 'Arka',
          side: 'Yan',
          detail: 'Pencere',
          section: 'Kesit',
          assembly: 'Montaj kesiti',
          top: 'Üstten',
        },
      },
      viewer: {
        open: '3B incele',
        close: 'Görsele dön',
        hint: 'Sürükleyerek çevirin, iki parmakla ya da tekerlekle yakınlaştırın; ok tuşlarıyla da çevrilir.',
        loading: '3B model yükleniyor…',
        error: '3B model açılamadı.',
        cut: 'Kesit',
        cutOff: 'Kesiti kapat',
      },
      series: {
        title: (series) => `${series} modelleri`,
        hint: 'Modeli seçmek için yana kaydırın.',
        prev: 'Önceki model',
        next: 'Sonraki model',
        jump: 'Markaya git',
      },
      kit: {
        title: 'Takımın içeriği',
        part: 'Parça',
        qty: 'Adet',
        note: 'Takım, kırıcınızın modeline göre eksiksiz hazırlanır; teklifte modeli belirtmeniz yeterli.',
        oem: 'Kırıcı modeline göre eksiksiz hazırlanan sızdırmazlık takımı.',
        renderNote: 'Görseller 3B modeldir; temsilidir.',
        type: {
          oring: 'O-ring',
          backup: 'Destek ringi',
          stepseal: 'Basamaklı keçe',
          rodseal: 'Keçe (nutring)',
          wiper: 'Toz keçesi',
          gasseal: 'Gaz keçesi',
          guidering: 'Kılavuz ring',
          teflonring: 'Teflon ring',
          bondedseal: 'Sızdırmazlık pulu',
          plug: 'Tapa',
          valve: 'Valf',
          other: 'Diğer',
        },
      },
      showcase: {
        title: 'Ürettiklerimizden',
        lead: 'Ürettiğimiz parçalar. Marka ve modelinizi yazınca o kırıcının parçaları açılır.',
        more: (left) => `Daha fazla göster (${left} parça daha)`,
      },
      tipLink: 'Bu kırıcının ucu',
      quoteThis: 'Bu model için teklif iste',
      item: {
        pageLink: 'Parça sayfası',
        share: 'Bağlantıyı paylaş',
        copied: 'Bağlantı kopyalandı',
        copyFailed: (url) => `Bağlantıyı kopyalayın: ${url}`,
        whatsappSend: "Bu parçayı WhatsApp'ta gönder",
        back: (group) => `Tüm ${group.toLocaleLowerCase('tr')} modelleri`,
        related: 'Bu kırıcı için ürettiğimiz diğer parçalar',
        nearby: (group) => `Diğer ${group.toLocaleLowerCase('tr')} modelleri`,
        linksLabel: 'Parça bağlantıları',
        seoName: (model, noun, rockDrill) => `${model}${rockDrill ? '' : ' kırıcı'} ${noun}`,
        fits: (model, { other, variant, rockDrill }) =>
          `Uyduğu ${rockDrill ? 'kaya delici' : 'kırıcı'}: ${model}${other ? ` (${other})` : ''}${variant ? `, ${variant}` : ''}.`,
        facts: {
          title: (name) => `${name} bilgileri`,
          group: 'Parça grubu',
          part: 'Parça',
          fits: (rockDrill) => (rockDrill ? 'Uyduğu kaya delici' : 'Uyduğu kırıcı'),
          aliases: 'Diğer yazılışlar',
          variant: 'Tip',
          diameter: 'Kırıcının uç çapı',
        },
        about: {
          fit: (model, noun, rockDrill) =>
            `${model} ${rockDrill ? 'kaya delicisine' : 'hidrolik kırıcısına'} uyumlu ${noun}.`,
          groups: {
            'alt-govde':
              'Alt gövde (ön kafa), kırıcının uç tarafındaki gövde parçasıdır; ucu, burçları, kamayı ve tutucu pimi taşır. Darbe yükünü ilk karşılayan gövde olduğu için zamanla burç yuvaları aşınır, kama yuvası bozulur ya da gövde çatlayabilir. Burç ve kama değişimlerinde yuvalar ve gövde yüzeyi kontrol edilir.',
            burc: 'Kafa burcu alt gövdenin içinde ucu taşır ve yönlendirir; uç her darbede bu burcun içinde kayar. Uçla burç arasındaki boşluk zamanla açılır; boşluk büyüdükçe uç eğik çalışır, erken kırılır ve piston da zarar görebilir. Burç boşluğu her uç değişiminde kontrol edilmeli, sınırı aşan burç yenilenmelidir.',
            kama: 'Kama, ucun üzerindeki kama yuvasından geçerek ucu alt gövdede tutar; ucun düşmesini önler ve ileri geri hareketini sınırlar. Her darbede yük aldığı için zamanla aşınır ya da şekli bozulur. Uç değiştirilirken kama ve tutucu pimi de kontrol edilmeli; aşınmış kama ucun yuvasını da bozar.',
            saplama:
              'Boy saplamalar (tie rod) kırıcının silindirini, alt gövdesini ve üst kapağını birbirine bağlayıp sıkı tutar. Darbe titreşimi altında gevşeyen saplama gövde parçalarının ayrılmasına ve saplamanın kırılmasına yol açabilir. Somunların sıkılığı düzenli bakımlarda kontrol edilir; kırılan saplama yenisiyle değiştirilir, diğerleri de gözden geçirilir.',
            piston:
              'Piston, hidrolik basınçla ileri geri hareket ederek uca vuran darbe parçasıdır; kırıcının vuruşunu o üretir. Kirlenmiş hidrolik yağ ya da aşınmış burçlar yüzünden eğik çalışma pistonu ve silindiri çizer. Piston, kırıcının revizyonunda silindirle birlikte kontrol edilir; çizik, çatlak ya da ezik uç yüzeyi olan piston değiştirilir.',
            akumulator:
              'Akümülatör, darbe sırasında oluşan basınç dalgalanmalarını dengeleyen ve vuruşa enerji katan, azot gazı dolu bölümdür; üst ve alt kapakları ile saplamaları bu bölümü kapatır. Kapakların oturma yüzeyleri ve saplama dişleri zamanla bozulabilir. Diyafram değişiminde ve revizyonda kapaklar ile saplamalar da kontrol edilir.',
            'asinma-plakasi':
              'Aşınma plakaları kırıcı gövdesi ile kutu (muhafaza) arasında durur; gövdenin kutu içinde yerinde kalmasını ve kutuya sürtünmemesini sağlar. Titreşimle aşındıkça gövde kutu içinde boşluk yapar ve darbe kutuya ve bom bağlantısına yayılır. Gövde kutu içinde oynamaya başladığında plakalar ve vibrasyon takozları kontrol edilir.',
            'tamir-takimi':
              'Tamir takımı, kırıcının hidrolik bölümündeki o-ringleri, keçeleri, toz keçelerini, destek ve teflon ringleri bir arada toplar. Bu sızdırmazlık elemanları ısı ve basınç altında zamanla sertleşir ve aşınır; yağ kaçağı, vuruş gücünün düşmesi ya da içeri toz girmesi değişim zamanının belirtileridir. Takım genellikle kırıcı revizyonunda, sökülen contaların tümü birlikte değiştirilerek kullanılır.',
          },
          kinds: {
            upperBushing:
              'Merkezleme, ucun üst kısmını gövdede ortalayan burçtur; ucu pistonun eksenine hizalar. Aşındığında piston uca eğik vurur, bu da ucu, burçları ve pistonu birlikte yıpratır. Kafa burcuyla birlikte uç değişimlerinde kontrol edilir.',
            thrustRing:
              'Dayama burcu alt gövdede ucun yukarı doğru hareketini sınırlayan burçtur; ucun pistonla doğru konumda buluşmasına yardım eder. Darbe yükü altında yüzeyi ezilir ve aşınır. Burç değişimlerinde diğer burçlarla birlikte kontrol edilir.',
            retainerPin:
              'Kama tutucu pim, kamayı yerinde kilitler; darbe titreşimiyle kamanın yuvasından çıkmasını önler. Uç ve kama değişimlerinde sökülüp takılır. Eğilmiş, aşınmış ya da yerine sıkı oturmayan pim yenisiyle değiştirilmelidir.',
            sideBolt:
              'Yan saplamalar kırıcının gövde parçalarını yandan bağlar ya da gövdeyi kutu içinde tutar. Titreşim altında gevşeyebildikleri için düzenli bakımlarda kontrol edilir. Ezilen ya da kırılan saplama somunuyla birlikte yenilenir.',
            rockDrillThrustRing:
              'Dayama burcu kaya delicinin ön kısmında şankın (matkap bağlantısının) dayandığı ve yönlendirildiği parçadır. Delme sırasında hem darbe hem dönme yükü aldığı için aşınır. Şank değişimlerinde yüzeyleri ve şankla arasındaki boşluk kontrol edilir.',
            rockDrillChuckBushing:
              'Şank arka dayama burcu, kaya delicide şankın arka tarafını taşıyan ve dayanak sağlayan burçtur. Delme sırasında hem darbe hem dönme yükü aldığı için aşınır. Şank değişimlerinde yüzeyleri ve şankla arasındaki boşluk kontrol edilir.',
            rockDrillHead:
              'Ön kafa, kaya delicinin şankı ve burçlarını taşıyan ön gövde parçasıdır. Delme sırasında darbe ve dönme yükünü karşıladığı için yuvaları zamanla aşınır. Şank ve burç değişimlerinde yuvalar ve gövde yüzeyi kontrol edilir.',
          },
        },
      },
      oemRef: {
        label: 'Muadil OEM no.',
        note: 'Yalnızca karşılaştırma içindir: parçamız kendi üretimimizdir ve bu OEM numaralı parçayla uyumludur.',
      },
      listed: {
        title: 'Satıştaki parçalar',
        lead: 'Bu kırıcı için sattığımız parçalar. Resimler temsilidir: aynı parçanın benzer boydaki bir kırıcı için yaptığımız örneği.',
        sample: 'Temsili görsel',
        type: {
          ALT_GOVDE: 'alt gövde (burçlu)',
          KAFA_BURCU: 'kafa burcu',
          MERKEZLEME: 'merkezleme',
          DAYAMA: 'dayama burcu',
          MERKEZLEME_DAYAMA: 'dayama-merkezleme burcu',
          BURC_TAKIMI: 'burç takımı',
          KAMA: 'kama',
          KAMA_PIMI: 'kama pimi',
          BOY_SAPLAMA: 'boy saplama',
          YAN_SAPLAMA: 'yan saplama',
          PISTON: 'piston',
          TAMIR_TAKIMI: 'tamir takımı',
          ASINMA_PLAKASI: 'aşınma plakası',
          ASINMA_SETI: 'aşınma plakası takımı',
          TAKOZ_TEPE: 'tepe takozu',
          TAKOZ_YAN: 'yan takoz',
          TAKOZ_ALT: 'alt takoz',
          AKU_UST: 'akümülatör üstü',
          AKU_ALT: 'akümülatör altı',
          AKU_SAPLAMA: 'akümülatör saplaması',
        },
      },
      order: {
        title: 'Sipariş verin',
        wa: 'WhatsApp ile sipariş ver',
        mail: 'E-posta ile sipariş ver',
        delivery: 'Stoktan aynı gün kargo',
        text: (part, breaker, qty, price, url) =>
          `Merhaba, ${breaker} ${part}, ${qty} adet sipariş vermek istiyorum (birim ${price}).\n${url}`,
        other: 'Başka bir kırıcı için teklif isteyin',
        withNuts: 'Somunlarıyla birlikte, takım olarak',
        askAdd:
          'Palete “fiyat sorulacak” olarak eklenir; diğer ürünlerinizle aynı talepte gönderin, fiyatını yanıtımızda bildiririz.',
      },
      fitted: {
        label: 'Seçenek',
        without: 'Burçsuz',
        with: 'Burçlu',
        withNote: 'Burçlar ve pimler takılı',
        name: (part, withB) => `${withB ? 'burçlu' : 'burçsuz'} ${part.toLocaleLowerCase('tr')}`,
      },
      quoteTitle: 'Fiyat teklifi isteyin',
      quoteBody: 'Kırıcınızın marka ve modelini yazın; mesaja eklenir.',
      modelLabel: 'Kırıcı marka ve modeli',
      modelPlaceholder: 'Ör. Furukawa HB 20G',
      text: (part, model, qty) =>
        model
          ? `Merhaba, ${model} için ${part.toLocaleLowerCase('tr')}, ${qty} adet için fiyat almak istiyorum.`
          : `Merhaba, ${part.toLocaleLowerCase('tr')}, ${qty} adet için fiyat almak istiyorum. Kırıcımın marka ve modeli: …`,
      noPhoto: 'Fotoğraf yakında',
    },
    imgNote: 'Görseller temsilidir.',
    renderNote: '3B görseller; temsilidir.',
    photoNote: 'Atölyemizdeki stoktan, gerçek fotoğraflar.',
    oem: 'OEM ölçülerinde üretilir, birebir uyumludur.',
    legal: {
      nav: 'Yasal metinler',
      agree: 'Sipariş talebi göndererek aşağıdaki metinleri okuduğunuzu kabul edersiniz:',
      and: 've',
      toc: 'İçindekiler',
      updated: (d) => `Son güncelleme: ${d}`,
      binding: '',
      others: 'Diğer yasal metinler',
    },
    intl: {
      wa: 'WhatsApp ile proforma isteyin',
      mail: 'E-posta ile isteyin',
      link: 'İhracat koşulları',
    },
    mailHelp: {
      note: 'E-posta programınız açılmadıysa şu adrese yazın:',
      copyAddr: 'Adresi kopyala',
      copyText: 'İstek metnini kopyala',
      copied: 'Kopyalandı',
    },
    quoteForm: {
      title: 'Teklif isteyin',
      lead: 'Kırıcınızın marka ve modelini ve ihtiyacınız olan parçayı listeye ekleyin: tek parça da olur, yüzlerce satır da. İş günlerinde 2 saat içinde WhatsApp’tan veya e-postayla dönüş yapıyoruz.',
      required: '* işaretli alanlar zorunludur.',
      name: 'Ad soyad *',
      company: 'Firma',
      email: 'E-posta *',
      phone: 'WhatsApp numarası',
      message: 'Not (isteğe bağlı)',
      items: {
        title: 'Talep listesi',
        hint: 'Yazmaya başlayın ya da oktan seçin. Listeniz Excel’deyse sütunları kopyalayıp ilk kutuya yapıştırabilirsiniz.',
        breaker: 'Kırıcı marka / model',
        part: 'Ne lazım?',
        qty: 'Adet',
        breakerPlaceholder: 'Örn. marka ve model',
        partPlaceholder: 'Uç, burç, piston…',
        row: (n) => `Satır ${n}`,
        browse: 'Listeden seç',
        models: (n) => `${n} model`,
        parts: [
          'Kırıcı ucu (keski)',
          'Kırıcı ucu (sivri)',
          'Kırıcı ucu (küt)',
          'Kırıcı ucu (piramit)',
          'Alt gövde',
          'Burç',
          'Kama',
          'Saplama',
          'Piston',
          'Akümülatör parçası',
          'Aşınma plakası',
          'Tamir takımı',
        ],
        add: '+ Satır ekle',
        remove: (n) => `Satır ${n}’i sil`,
        count: (n) => `${n} satır`,
        clear: 'Listeyi temizle',
        paste: 'Excel’den toplu yapıştır',
        pasteLabel: 'Listeyi buraya yapıştırın',
        pasteHint:
          'Her satır bir kalem: marka/model, ne lazım, adet sütunları (Excel’den kopyalanan sütunlar olduğu gibi okunur).',
        pasteButton: 'Listeye ekle',
        pasteCancel: 'Vazgeç',
        pasted: (n) => `${n} satır eklendi.`,
        pasteNone: 'Yapıştırılan metinde satır bulunamadı.',
        full: (max) =>
          `Listeye en fazla ${max} satır sığar; daha uzun listeyi Excel dosyası olarak ekleyin.`,
      },
      files: 'Fotoğraf, çizim veya liste dosyası',
      filesPick: 'Dosya seç',
      filesNone: 'Dosya seçilmedi',
      filesHint: 'İsteğe bağlı. En fazla 5 dosya, toplam 8 MB (JPG, PNG, PDF, Excel, CSV).',
      filesClear: 'Dosyaları kaldır',
      fileError: {
        count: 'En fazla 5 dosya ekleyebilirsiniz.',
        size: 'Dosyaların toplamı 8 MB’ı geçmemeli.',
        type: 'Yalnızca JPG, PNG, PDF, Excel veya CSV dosyası ekleyebilirsiniz.',
      },
      emailError: 'Geçerli bir e-posta adresi yazın.',
      submit: 'Teklif iste',
      sending: 'Gönderiliyor…',
      success: 'Talebiniz bize ulaştı. İş günlerinde 2 saat içinde dönüş yapacağız.',
      errorLead: 'Talebiniz gönderilemedi. Lütfen tekrar deneyin ya da bize ',
      errorOr: ' veya e-postayla yazın: ',
      errorTail: '.',
      privacy: 'Bilgileriniz yalnızca teklifiniz için kullanılır. ',
      privacyLink: 'Kişisel verilerin korunması',
      whatsappLabel: 'WhatsApp',
      whatsappLink: 'WhatsApp’tan yazın',
      emailLabel: 'E-posta',
    },
    footer: {
      legal: 'Üretici ve satıcı',
      docs: 'Yasal',
      guides: 'Rehber',
      catalogue: 'Kataloğu indir (PDF, 2,9 MB)',
      shop: 'Mağaza',
      company: 'Kurumsal',
      contact: 'İletişim',
      about:
        'Kartepe / Kocaeli’de hidrolik kırıcı yedek parça üretimi; ısıl işlem kendi tesisimizde.',
      fit: 'Kırıcı marka ve model adları yalnızca uyumu belirtir; ürünlerimiz kırıcı üreticisinin orijinal parçası değildir.',
      fax: 'Faks',
      mersis: `MERSİS No: ${ORG_MERSIS}`,
      images:
        '© Kervan Makina. Ürün görselleri Kervan Makina’ya aittir, temsilidir; izinsiz kullanılamaz.',
      cookies: 'Çerez tercihleri',
      social: 'Sosyal medya',
      socials: {
        facebook: 'Kervan Facebook sayfası',
        instagram: 'Kervan Instagram hesabı',
        youtube: 'Kervan YouTube kanalı',
        linkedin: 'Kervan LinkedIn sayfası',
        x: 'Kervan X hesabı',
        telegram: 'Kervan Telegram kanalı',
      },
    },
    consent: {
      title: 'Çerez tercihi',
      body: 'Reklam ölçümü için Google Ads ve OpenAI (ChatGPT) Ads çerezlerini yalnızca izin verirseniz kullanırız; veriler yurt dışına (ABD) aktarılır. Reddederseniz site ve sipariş aynen çalışır.',
      accept: 'Kabul et',
      reject: 'Reddet',
      policy: 'Ayrıntılar',
    },
    notFound: {
      title: 'Sayfa bulunamadı (404)',
      body: 'Aradığınız sayfa yok ya da taşındı. Kırıcı modelinizi arayın veya ürün gruplarımıza göz atın.',
      home: 'Ana sayfaya dön',
      ask: 'WhatsApp’tan sorun',
    },
    guideMedia: {
      videoTitle: 'Videolu anlatım',
      videoVoice: 'Seslendirme yapay sesle üretilmiştir.',
      videoTranscript: 'Anlatım metni',
      videoFallback: 'Videoyu indirin',
      youtube: 'YouTube’da izleyin',
      newTab: '(yeni sekmede açılır)',
      captionsTr: 'Türkçe',
      captionsEn: 'English',
      readGuide: 'Rehberin tamamını okuyun',
    },
  },
  en: {
    meta: {
      siteName: 'Kervan Makina',
      brand: 'Kervan Makina',
      homeTitle: 'Hydraulic breaker spare parts and tips | Kervan Makina',
      homeDesc:
        'Hydraulic breaker parts by make and model: tips, front heads, bushings, retainer keys, tie rods, pistons, wear plates, repair kits. Same-day shipping from stock.',
      listTitle: 'Breaker tips by make and model | Kervan Makina',
      listDesc:
        'Hydraulic breaker tips: type your breaker make and model to find the Kervan tip, with working diameter and tip types. Same-day shipping from stock.',
      familyTitle: (code, d) => `${code} breaker tip Ø${d} mm | Kervan Makina`,
      familyDesc: (code, d, types) =>
        `${code}: Ø${d} mm hydraulic breaker tip (${types}). Breaker spare part made by Kervan; same-day shipping from stock.`,
      breakerTitle: (name, d) => `${name} breaker tip${d ? ` Ø${d}` : ''} | Kervan Makina`,
      breakerDesc: (name, d, types, alias) =>
        `${name}${alias ? ` (${alias})` : ''} hydraulic breaker tip: ${d ? `Ø${d} mm, ` : ''}${types}. Breaker spare part made by Kervan; same-day shipping from stock.`,
      notFoundTitle: 'Page not found | Kervan Makina',
      popularTitle: 'Best-selling breaker tips and spare parts | Kervan Makina',
      popularDesc:
        'The most ordered breaker tips and the parts we make for the same breakers, by breaker make and model.',
      brandTitle: (brand) => `${brand} breaker tips | Kervan Makina`,
      brandDesc: (brand, n) =>
        `${brand} hydraulic breaker tips: Kervan tips for ${n} ${brand} breaker ${n === 1 ? 'model' : 'models'}, with working diameter and tip types. Same-day shipping from stock.`,
      partsTitle: 'Hydraulic breaker spare parts | Kervan Makina',
      partsDesc:
        'Hydraulic breaker spare parts: tips, front heads, bushings, retainer keys, tie rods, pistons, accumulator parts, wear plates and repair kits, by make and model.',
      partTitle: (name) => `Breaker ${name.toLowerCase()} by make and model | Kervan Makina`,
      partDesc: (name, kit) =>
        kit
          ? 'Hydraulic breaker repair kits: complete seal kits put together for your breaker model. Type your make and model.'
          : `Hydraulic breaker ${name.toLowerCase()} made by Kervan, by breaker make and model. Type your make and model.`,
      partItemTitle: (name) => `${name} | Kervan Makina`,
      partItemFitDesc: (fit, { kit, priced }) =>
        `${fit} ${kit ? 'Seal kit put together for the model.' : 'Made by Kervan.'} ${priced ? 'Price on the page, same-day shipping from stock.' : 'Write to us for a quote.'}`,
      partItemDesc: (name, { kit, priced, other, rockDrill }) =>
        `${name}${other ? `, also written ${other}` : ''}. ${kit ? 'Seal kit put together for the model' : `${rockDrill ? 'Rock drill' : 'Hydraulic breaker'} spare part made by Kervan`}. ${priced ? 'Price on the page, same-day shipping from stock.' : 'Write to us for a quote.'}`,
      cartTitle: 'Cart | Kervan Makina',
      guidesTitle: 'Breaker maintenance guides | Kervan Makina',
    },
    nav: {
      label: 'Main menu',
      popular: 'Best sellers',
      catalogSite: 'Company',
      quote: 'Request a quote',
      quoteShort: 'Quote',
      quoteText: 'Hello, I would like a quote for a breaker spare part.',
      quoteTextFor: (name) => `Hello, I have a question about the tip for the ${name} breaker.`,
      skip: 'Skip to content',
      groups: {
        tips: 'Tips',
        'alt-govde': 'Front heads',
        burc: 'Bushings',
        kama: 'Keys',
        saplama: 'Tie rods',
        piston: 'Pistons',
        akumulator: 'Accumulator',
        'asinma-plakasi': 'Wear plates',
        'tamir-takimi': 'Repair kits',
      },
      cart: 'Cart',
      cartHint: '',
      cartLabel: (n) => `Cart${n ? `, ${n} ${n === 1 ? 'item' : 'items'}` : ''}`,
      langLabel: 'TR, Türkçe',
      langOther: 'TR',
      tools: 'Quick links',
      theme: { label: 'Theme', auto: 'Auto', light: 'Light', dark: 'Dark' },
      order: {
        label: 'Order:',
        whatsapp: 'WhatsApp',
      },
    },
    top: {
      shop: 'Breaker spare parts shop',
    },
    banner: {
      label: 'Order request:',
      preview:
        'no online payment yet; send your cart by WhatsApp or e-mail and we will get back to you.',
      how: 'How to order',
      demo: 'DEMO data: these products are not real.',
    },
    tip: {
      chisel: 'Chisel',
      moil: 'Moil',
      blunt: 'Blunt',
      pyramid: 'Pyramid',
      conical: 'Conical',
      asphalt: 'Asphalt',
    },
    home: {
      title: 'Hydraulic breaker spare parts',
      lead: 'Tips, front heads, bushings, retainer keys, tie rods, pistons and other parts, machined on our own lathes, the steel ones heat-treated in our own plant. Search your breaker make and model and pick the part that fits. Ships from stock the same day.',
      leadShort:
        'Pick your breaker make, see the price of the part that fits and add it to your cart. Ships from stock the same day.',
      morePopular: 'All best sellers',
      groups: 'Our product groups',
      pick: {
        alt: 'The parts we make for a hydraulic breaker, side by side: accumulator, tie rods, piston, bushings, front head, key, wear plates and tool',
        caption: 'The parts we make, as 3D images.',
        click: 'Click a part to open its page.',
        listLabel: 'Parts',
        names: { kama: 'Keys' },
        kitNotShown: 'Repair kits are not shown in the picture.',
      },
      allGroups: 'All spare parts',
      finder: {
        title: 'Your breaker’s make and model',
        makes: 'Make',
        allMakes: (n) => `All makes (${n})`,
        models: (make) => `${make} models`,
        allModels: (make, n) => `All ${make} models (${n})`,
        found: 'Models found',
        startTitle: 'Choose your breaker',
        startBody:
          'Pick the make or type the model; the tips and spare parts we make for that breaker are listed here, with links to their pages.',
        popular: 'Best-selling breakers',
        forModel: 'Parts we make for this breaker',
        breakerPage: 'Breaker page',
        noParts:
          'For this breaker’s other parts, send us your model on WhatsApp and we will get back to you.',
        tipN: (n) => `Tool ${n}`,
      },
      made: 'From our production',
      order: {
        title: 'Order request',
        whatsapp: 'Ask on WhatsApp',
        mail: 'Send an e-mail',
      },
      trust: [
        {
          title: 'Our own production',
          body: 'Made in our plant in Kartepe, Türkiye, to OEM dimensions, a direct fit; no middlemen.',
        },
        {
          title: 'Our own heat treatment',
          body: 'Heat-treated in our own furnaces, under control.',
        },
        {
          title: 'Chosen by model',
          body: 'Pick your breaker make and model and see the tip that fits.',
        },
        {
          title: 'Ships from stock the same day',
          body: 'Items in stock ship the day your payment reaches us.',
        },
      ],
    },
    card: { view: 'View tip' },
    tipSize: (d, ord) => (ord ? `Ø${d} · type ${ord}` : `Ø${d} mm`),
    breaker: {
      title: (name) => `${name} breaker tip`,
      aliases: (list) => `Also written: ${list}`,
      facts: {
        title: (name) => `${name} breaker tip facts`,
        size: 'Tip size',
        types: 'Tip types',
        carrier: 'Carrier class (approx.)',
        parts: 'We also make for this breaker',
        group: 'Product group',
        aliases: 'Other spellings',
      },
    },
    list: {
      title: 'All breaker tips',
      lead: 'Type your breaker make and model. The most ordered tips have their own page.',
      model: 'Breaker',
      diameter: 'Working diameter',
      types: 'Tip types',
      groovedHint: 'For some breakers we also make tools with dust grooves; type your breaker.',
      guide: {
        intro:
          'A breaker tip (tool) passes the blow it takes from the piston of the hydraulic breaker on to the material being broken. The tip works in the bushings of the front head and is held there by the retainer key, so its diameter, length and key slot are set by the breaker model.',
        title: 'How to choose a breaker tip',
        body: [
          'The tip must first fit your breaker model; its type is then chosen for the job.',
          'A chisel (flat) tip is used in soil, soft rock, asphalt and concrete splitting, to break along a line or cut a trench. A moil (pointed) tip concentrates the blow on one point; it is the most common tip for general breaking in concrete and rock.',
          'A blunt tip spreads the blow over a wide face; it is used to break up large blocks, hard and brittle rock and slag. A pyramid tip combines the penetration of a moil with a sturdier point; it is preferred in hard rock and reinforced concrete demolition.',
          'A hydraulic breaker tip is not a drill bit: a breaker tip breaks by impact, back and forth, without turning, while drill bits turn to make a hole and fit other machines.',
        ],
      },
      groovedBadge: 'Dust grooves',
      priceNote: 'export price',
      priceAsk: 'Ask for a price',
      sampleBadge: 'Sample picture',
      cardAlt: (name, sample) =>
        sample ? `Sample picture for the ${name} breaker tip` : `${name} breaker tip`,
      more: (left) => `Show more (${left} more ${left === 1 ? 'result' : 'results'})`,
      groovedBadgeLabel: (name) => `Tools with dust grooves for the ${name}`,
    },
    popular: {
      title: 'Best sellers',
      lead: 'The most ordered breaker tips and the spare parts we make for the same breakers, mixed.',
      tips: 'Breaker tips',
      parts: 'Spare parts for the best-selling breakers',
      partsLead:
        'Parts we make for the breaker models whose tips are ordered most; not a ranking of part sales.',
    },
    family: {
      kicker: (d) => `Ø${d} mm hydraulic breaker tip`,
      crumbHome: 'Home',
      crumbLabel: 'Breadcrumb',
      diameter: 'Working diameter',
      type: 'Tip type',
      size: 'Tip size',
      qty: 'Quantity',
      stockTitle: 'From our stock',
      stockNote: 'Breaker tips in stock at our plant.',
      stockAlt: (i) => `Breaker tips in stock at the Kervan plant (${i})`,
      groovedTitle: 'Tools with dust grooves',
      groovedNote:
        'Tools with dust grooves we make for this breaker; the pictures are 3D models. Ask for a quote.',
      groovedAlt: (type, special) =>
        `${special ? 'Special ' : ''}${special ? type.toLowerCase() : type} tool with dust grooves`,
      groovedJump: 'Tools with dust grooves are also available for this breaker →',
      specialTitle: 'Special tools',
      specialNote:
        'Special tools we make for this breaker; the pictures are 3D models. Ask for a quote.',
      specialJump: 'Special tools are also available for this breaker →',
      relievedAlt: (type) => `Relieved ${type.toLowerCase()} tool`,
      angle: 'Tip angle',
      availability: 'Availability',
      inStock: (n) => (n >= 10 ? 'In stock (10+)' : `In stock (${n})`),
      lead: (days) => `Made to order, ~${days} working days`,
      ask: 'Price on request',
      askLead: 'Ships from stock the same day',
      carrier: 'Carrier (approx.)',
      carrierValue: (min, max) => `${min}–${max} t excavator`,
      carrierNote: 'The breaker maker’s recommendation wins.',
      quoteTitle: 'Request a quote',
      whatsapp: 'Ask on WhatsApp',
      email: 'Send an e-mail',
      orderTitle: 'Place an order',
      orderWa: 'Order on WhatsApp',
      orderMail: 'Order by e-mail',
      quoteText: (name, type, code, qty, url) =>
        `Hello, I would like a quote for the ${type} tip${code ? ` (${code})` : ''} for the ${name}, quantity ${qty}.\n${url}`,
      orderText: (name, type, code, qty, price, url) =>
        `Hello, I would like to order the ${type} tip${code ? ` (${code})` : ''} for the ${name}, quantity ${qty} (unit ${price}, export price).\n${url}`,
      partsTitle: 'Parts we make for this breaker',
      renderAlt: (name, type) => `${name} ${type} breaker tip`,
      sample: (name) => `Sample picture: the ${name} tip`,
      sampleAlt: (name, sample) => `Sample picture for the ${name} breaker tip: the ${sample} tip`,
      realPhoto: (name) => `Our own make: ${name}-compatible chisel and moil tips (real photo)`,
      realPhotoAlt: (name, n) =>
        `${name}-compatible chisel and moil breaker tips made by Kervan: real photo ${n}`,
      sideAlt: (name, type) => `${name} ${type} breaker tip, side view`,
      rearAlt: (name) => `${name} breaker tip key slot and rear end, close-up`,
      viewRear: 'Key slot and rear end',
    },
    search: {
      label: 'Search breaker model',
      placeholder: 'Your breaker make and model, e.g. Furukawa HB 20G',
      placeholderMid: 'Make and model, e.g. Furukawa HB 20G',
      placeholderShort: 'Make and model, e.g. HB 20G',
      placeholderTiny: 'e.g. HB 20G',
      button: 'Search',
      none: (q) => `No model found for "${q}".`,
      count: (n) => `${n} ${n === 1 ? 'model' : 'models'}`,
      brands: 'Makes',
      all: 'All makes',
      changeMake: (n) => `Change make (${n})`,
      didYouMean: (q) => `Did you mean: ${q}`,
      hint: 'Type your breaker make and model; the matching products are listed here.',
      countFiltered: (n, total) => `${n} of ${total} ${total === 1 ? 'model' : 'models'}`,
      filter: {
        label: 'Narrow the results',
        type: 'Tip type',
        carrier: 'Tip diameter · excavator (approx.)',
        band: (from, below, tons) =>
          from === 0
            ? `Under Ø${below} mm`
            : below === Infinity
              ? `Ø${from} mm and up`
              : `Ø${from}–${below - 1} mm${tons ? ` · approx. ${tons.min}–${tons.max} t` : ''}`,
        bandChip: (from, below, tons) =>
          from === 0
            ? `Under Ø${below} mm`
            : below === Infinity
              ? `Ø${from} mm and up`
              : `Ø${from}–${below - 1} mm${tons ? ` · ${tons.min}–${tons.max} t` : ''}`,
        bandShort: (from, below, tons) =>
          from === 0
            ? `under Ø${below}`
            : below === Infinity
              ? `Ø${from} and up`
              : `${tons ? `~${tons.min}–${tons.max} t, ` : ''}Ø${from}–${below - 1}`,
        grooved: 'Dust grooves',
        all: 'All',
        clear: 'Clear filters',
        none: (n) => `No results with these choices (your search found ${n}).`,
      },
    },
    missing: {
      title: 'Model not listed, or not sure?',
      body: 'Send your breaker make and model, if possible the tip diameter and a photo, on WhatsApp; we will find the tip that fits. Measure the diameter with a caliper on the working (front) part of the tip.',
      button: 'Ask on WhatsApp',
      text: 'Hello, my breaker make/model: … Tip diameter I measured: … mm. Photo attached.',
      textFor: (q, filters) =>
        `Hello, my breaker make/model: ${q}.${filters ? ` My choices: ${filters}.` : ''} Tip diameter I measured: … mm. Photo attached.`,
    },
    qty: {
      less: 'One less',
      more: 'One more',
      clamped: (max) => `At most ${max} pieces; write to us for more.`,
    },
    price: {
      label: 'Price',
      fxNote: (date) => `TRY: CBRT USD selling rate, ${date}.`,
      add: 'Add to cart',
      added: 'Added to cart',
      addedQty: (n) => `Added to cart, ${n} in your cart`,
      goCart: 'Go to cart',
      plus: '',
      incl: '',
      unit: (_gross, usd) => usd,
      note: 'Export price: product price only, shipping is not included. Orders delivered within Türkiye are invoiced with Turkish taxes. EU orders ship with an A.TR certificate (EU–Turkey Customs Union): no customs duty; import VAT is paid on arrival.',
    },
    cart: {
      title: 'Cart',
      empty: 'Your cart is empty.',
      emptyBody: 'Choose a tip or spare part by breaker model and add it with “Add to cart”.',
      browse: 'Browse spare parts',
      steps: {
        title: 'How to order',
        items: [
          {
            h: 'Choose the part',
            p: 'Search your breaker make and model, pick the tip type and add it to the cart.',
          },
          {
            h: 'Send the request',
            p: 'Send the cart as an order request by WhatsApp or e-mail; your details only go into that message.',
          },
          {
            h: 'Confirmation and shipping',
            p: 'The order confirmation gives the final total, the shipping cost and payment instructions. Items in stock ship the day your payment reaches us.',
          },
        ],
        note: 'Details:',
      },
      product: 'Product',
      qty: 'Qty',
      unit: 'Unit price (export)',
      unitGross: 'Unit price (export)',
      lineTotal: 'Amount',
      ask: 'Price on request',
      total: 'Total (export price, excl. shipping)',
      subtotal: 'Subtotal',
      vat: (pct) => `Taxes (${pct}%)`,
      totalNote:
        'Products priced on request are not in the subtotal, taxes or total; we price them in our reply.',
      remove: (name) => `Remove ${name} from the cart`,
      removeShort: 'Remove',
      removed: (name) => `${name} removed from the cart.`,
      cleared: 'Cart emptied.',
      undo: 'Undo',
      subject: (first, more) =>
        `Order request – kiriciparca.com – ${first}${more ? ` (+${more})` : ''}`,
      contactTitle: 'Your contact details',
      name: 'Name',
      company: 'Company',
      phone: 'Phone',
      city: 'City',
      country: 'Country',
      invoiceTitle: 'Invoice details (optional)',
      email: 'E-mail',
      taxOffice: 'Tax office',
      taxId: 'Tax number / Turkish ID number',
      required: '(required)',
      countryMissing: 'Please enter your country, so we can quote the shipping.',
      intlNote: 'Orders outside Türkiye: prices are export prices; shipping is not included.',
      stale: 'Price could not be refreshed; the order confirmation states it.',
      note: 'Note',
      sendWa: 'Send the order request on WhatsApp',
      sendMail: 'Send by e-mail',
      clear: 'Empty the cart',
      info: 'No online payment yet: once we receive your request we get back to you. Items in stock ship the day your payment reaches us; shipping is paid by the buyer and the amount is given in the order confirmation. Your details only go into this message; the site does not store them.',
      message: (lines, total, contact) =>
        [
          'Hello, my order request:',
          ...lines,
          '',
          total,
          ...(contact.length ? ['', ...contact] : []),
        ].join('\n'),
      line: (name, qty, unit, total, url) =>
        unit === null
          ? `- ${name}: ${qty} pcs (price on request)\n  ${url}`
          : `- ${name}: ${qty} × ${unit}${total ? ` = ${total}` : ''}\n  ${url}`,
      share: {
        button: 'Share the cart',
        title: 'Cart (order list)',
        hint: 'The link carries only the products and quantities, never your contact details.',
        copied: 'Cart link copied',
        copyFailed: (url) => `Copy the link: ${url}`,
        reopen: (url) => `To open this order again: ${url}`,
        ask: 'Add this list to your cart?',
        add: 'Add',
        cancel: 'Cancel',
        loading: 'Reading the list…',
        added: (n) =>
          `${n} ${n === 1 ? 'item' : 'items'} added to your cart; prices are the current prices on the site.`,
        dropped: (n) =>
          `${n} ${n === 1 ? 'item is' : 'items are'} no longer on the site and ${n === 1 ? 'was' : 'were'} not added.`,
        none: 'The products in this link are no longer on the site.',
        failed: 'The list could not be opened just now. Reload the page and try again.',
      },
      print: {
        button: 'Print quote',
        title: 'Quotation',
        date: 'Date',
        buyer: 'Buyer',
      },
    },
    brand: {
      title: (brand) => `${brand} breaker tips`,
      lead: (n) => `${n} ${n === 1 ? 'model' : 'models'}. Pick your breaker model.`,
      filterHint: (model) => `Search this make, e.g. ${model}`,
    },
    terms: {
      title: 'Terms of sale and warranty',
      rows: [
        ['Fit', 'Made to OEM dimensions, a direct fit'],
        ['Shipping', 'Paid by the buyer; the amount is given in the order confirmation'],
        ['Payment', 'Bank transfer in advance'],
        ['Invoice', 'E-invoice (e-fatura) issued'],
        ['Reply', 'Within 2 hours on business days'],
      ],
      warrantyLabel: 'Warranty',
      warranty: (m) => `${m} months from delivery, against material and manufacturing defects`,
      warrantyAll:
        'From delivery: 6 months on front heads and pistons, 3 months on bushings, 2 months on all other products; against material and manufacturing defects',
      short: (m) =>
        `Shipping paid by the buyer; ${m}-month warranty. Made by Kervan Makina, not an original part; make and model names only show the fit.`,
      facts:
        'Bank transfer in advance · E-invoice (e-fatura) · Reply within 2 hours on business days',
      more: 'Full terms of sale and warranty scope',
      note: 'Our products are made by Kervan Makina and are not the breaker maker’s original parts; make and model names only show the fit. The warranty covers material and manufacturing (including heat treatment) defects; normal wear, blank firing, prying with the tip, side or angled strikes, working with a worn bushing, running without grease and choosing the wrong tip are not covered. We ask for the broken part and photos to assess a claim.',
    },
    parts: {
      title: 'Breaker spare parts',
      lead: 'We make and sell breaker tips, front heads, bushings, retainer keys, tie rods, pistons, accumulator parts and wear plates. Send your breaker make and model and we reply with the price right away.',
      tips: {
        name: 'Breaker tips',
        body: 'Chisel, moil, blunt, pyramid and conical tips, by breaker model.',
        short: 'Chisel, moil, blunt, pyramid and conical tips.',
      },
      items: {
        'alt-govde': {
          name: 'Front head',
          h1: 'Hydraulic breaker front heads',
          body: 'The lower body that holds the tip and bushings; replaces a worn or cracked one.',
          short: 'The lower body that holds the tip and bushings.',
        },
        burc: {
          name: 'Bushings',
          h1: 'Hydraulic breaker bushings',
          body: 'Tool bushings and upper bushings that guide the tip, and thrust rings; on some breakers the thrust ring and upper bushing are one piece. A worn bushing breaks tips early; check them with the tip.',
          short: 'Tool bushings, upper bushings and thrust rings.',
        },
        kama: {
          name: 'Retainer keys',
          h1: 'Hydraulic breaker retainer keys',
          body: 'Keys and retainer pins that hold the tip in the front head.',
          short: 'Keys and retainer pins that hold the tip.',
        },
        saplama: {
          name: 'Tie rods',
          h1: 'Hydraulic breaker tie rods',
          body: 'Tie rods that hold the breaker body together; sets come with their nuts, and washers where the drawing has them.',
          short: 'Tie rods that hold the body together, with their nuts.',
        },
        piston: {
          name: 'Pistons',
          h1: 'Hydraulic breaker pistons',
          body: 'The breaker’s impact piston, by breaker model.',
          short: 'The breaker’s impact piston, by breaker model.',
        },
        akumulator: {
          name: 'Accumulator parts',
          h1: 'Hydraulic breaker accumulator parts',
          body: 'Accumulator covers (upper and lower) and accumulator bolts.',
          short: 'Accumulator covers (upper and lower) and bolts.',
        },
        'asinma-plakasi': {
          name: 'Wear plates',
          h1: 'Hydraulic breaker wear plates',
          body: 'Wear plates that protect the breaker body inside its box.',
          short: 'Wear plates that protect the body inside its box.',
        },
        'tamir-takimi': {
          name: 'Repair kits',
          h1: 'Hydraulic breaker repair kits',
          body: 'Seal kits by breaker model: o-rings, rod seals, wipers, back-up and PTFE rings, with a list of contents.',
          short: 'Seal kits by model, with a list of contents.',
        },
      },
      view: 'View',
      guide: {
        'alt-govde': {
          title: 'How to choose a front head',
          body: [
            'A front head is chosen by the make and model of the breaker, and by its old or new type body where it has one.',
            'Its bushing bores and key slot are machined for that model, so the front head of another model does not fit.',
            'A front head can be ordered without bushings or with them fitted; say which you want when you order.',
          ],
        },
        burc: {
          title: 'How to choose a bushing',
          body: [
            'A bushing is chosen by the make and model of the breaker; on most breakers the tool bushing, upper bushing and thrust ring are separate parts, on some models one piece.',
            'When you order, give the breaker model and the bushing you need; for models with an old and a new type body, give the body type too.',
            'Check the tip when you change a bushing: a worn tip soon wears a new bushing, and a worn bushing a new tip.',
          ],
        },
        kama: {
          title: 'How to choose a retainer key',
          body: [
            'A retainer key is chosen by the make and model of the breaker; the different tip types of one breaker usually take the same key.',
            'Some breakers have one key, some two, and the pin or plug that holds the key also differs by model.',
            'Give the make and model of the breaker when you order; changing the key and its retainer pin together is good practice.',
          ],
        },
        saplama: {
          title: 'How to choose tie rods and bolts',
          body: [
            'A tie rod or bolt is chosen by the breaker model and its place: tie rods join the body end to end, side bolts from the side.',
            'When one tie rod breaks the others have carried the same load, so they are often changed as a set.',
            'Give the make and model of the breaker when you order, and whether you need nuts and washers.',
          ],
        },
        piston: {
          title: 'How to choose a piston',
          body: [
            'A piston is chosen by the make and model of the breaker; its sizes and steps follow that breaker’s cylinder.',
            'Have the cylinder and bushings checked when you change the piston: a scored cylinder soon scores a new piston too.',
            'Give the make and model of the breaker when you order, and whether it is the old or new type where there are both.',
          ],
        },
        akumulator: {
          title: 'How to choose accumulator parts',
          body: [
            'Accumulator parts are chosen by the breaker model; the upper cover, lower cover and bolts are separate parts.',
            'The seating faces of the covers and the bolt holes are specific to the model.',
            'Give the make and model of the breaker and the part you need when you order; nitrogen charging and diaphragm changes should be done by a service that knows the work.',
          ],
        },
        'asinma-plakasi': {
          title: 'How to choose wear plates',
          body: [
            'A wear plate is chosen by the breaker model and the box the body sits in; top, side and front plates are separate parts.',
            'Plates are often changed together with the buffers.',
            'Give the make and model of the breaker and the plates you need when you order.',
          ],
        },
        'tamir-takimi': {
          title: 'How to choose a repair kit',
          body: [
            'A repair kit is chosen by the make and model of the breaker; its seals are made for that model’s cylinder and piston.',
            'The contents list on the page shows which parts are in the kit.',
            'Have the piston and cylinder surfaces checked when the seals are changed; a scored surface soon damages new seals too.',
          ],
        },
      },
      groupAlt: (h1) => `${h1}, made by Kervan`,
      groupsTitle: 'Product groups',
      fitNote: 'Our products are made by Kervan Makina; make and model names only show the fit.',
      plant: {
        title: 'Our plant',
        lead: 'Machined and heat-treated in our own plant in Kartepe.',
        all: 'All photos',
        note: 'Photos taken at our plant.',
        items: [
          {
            caption: 'Machining the key slot of a breaker tool',
            alt: 'Machining the retainer-key slot of a breaker tool on a CNC machine at the Kervan plant',
          },
          {
            caption: 'Heat treatment: a glowing charge out of the furnace',
            alt: 'Glowing parts lifted by crane out of a pit furnace in the Kervan heat-treatment hall',
          },
          {
            caption: 'Bushing stock on the shelves',
            alt: 'Breaker bushings on shelves at the Kervan plant',
          },
          {
            caption: 'Tip stock: same-day shipping from stock',
            alt: 'Breaker tips on racks at the Kervan plant',
          },
        ],
        wide: [
          {
            caption: 'Turning hall: CNC lathes and bushing shelves',
            alt: 'CNC lathes, overhead crane and bushing shelves at the Kervan plant',
          },
          {
            caption: 'Our large CNC lathe and machined front heads',
            alt: 'Large CNC lathe with machined front-head blocks at the Kervan plant',
          },
          {
            caption: 'Front-head blocks and tools',
            alt: 'Machined front-head blocks, tools and a large CNC lathe at the Kervan plant',
          },
          {
            caption: 'Machining a retainer key on a CNC mill',
            alt: 'Machining a breaker retainer key on a CNC milling machine at the Kervan plant',
          },
          { caption: 'Our tie-rod stock', alt: 'Breaker tie rods on shelves at the Kervan plant' },
          {
            caption: 'Parts off the lathe',
            alt: 'Large stepped machined parts at the Kervan plant',
          },
          {
            caption: 'Body blocks',
            alt: 'Black body blocks on a pallet at the Kervan plant',
          },
          {
            caption: 'Rings on pallets',
            alt: 'Drilled rings on pallets at the Kervan plant',
          },
          {
            caption: 'Rings on the fixture',
            alt: 'Black rings on a fixture tray at the Kervan plant',
          },
          {
            caption: 'Storage shelves',
            alt: 'Shelves of parts and fasteners at the Kervan plant',
          },
          {
            caption: 'Nitrogen charging tool',
            alt: 'Nitrogen charging tool with a pressure gauge',
          },
          {
            caption: 'Nitrogen pressure check',
            alt: 'Checking nitrogen pressure with a gauge',
          },
          {
            caption: 'Raw material: steel bars',
            alt: 'Steel bars tied with a lifting strap at the Kervan plant',
          },
          {
            caption: 'Cut raw material',
            alt: 'Cut and marked steel pieces at the Kervan plant',
          },
          {
            caption: 'Machined ring',
            alt: 'A ground steel ring',
          },
        ],
      },
      photosAlt: (name) => `${name} in stock at the Kervan plant`,
      renderCaption: (model, name) => `${model} ${name.toLowerCase()}`,
      renderView: {
        front: 'front view',
        rear: 'rear view',
        side: 'side view',
        detail: 'tie-rod nut window',
        section: 'section view',
        assembly: 'section with the bushings fitted',
        top: 'top view',
      },
      renderKind: {
        toolBushing: 'tool bushing',
        upperBushing: 'upper bushing',
        thrustRing: 'thrust ring',
        thrustUpperBushing: 'thrust ring and upper bushing (one piece)',
        spacerBushing: 'thrust ring spacer',
        upperSpacerBushing: 'upper bushing spacer',
        oneBushing: 'one-piece tool, upper and thrust bushing',
        toolUpperBushing: 'one-piece tool and upper bushing',
        rockDrillThrustRing: 'rock drill thrust ring',
        rockDrillChuckBushing: 'rock drill rotation chuck bushing',
        rockDrillHead: 'rock drill front head',
        retainerKey: 'retainer key (tool pin)',
        tieRod: 'through bolt',
        piston: 'piston',
        retainerPin: 'retainer pin',
        sideBolt: 'side bolt',
        accumulatorUpper: 'accumulator cover',
        accumulatorLower: 'accumulator bottom',
        accumulatorBolt: 'accumulator bolt',
        wearPlate: 'wear plate',
        repairKit: 'repair kit',
        tieRodNut: 'through bolt nut',
        tieRodUpperNut: 'through bolt upper nut',
        tieRodLowerNut: 'through bolt lower nut',
        tieRodWasher: 'through bolt washer',
        tieRodBush: 'through bolt bush',
        sideBoltWasher: 'side bolt washer',
        bodyDowel: 'body dowel pin',
        accumulatorDowel: 'accumulator cover dowel pin',
        toolBushingPin: 'tool bushing pin',
        toolBushingPinRetainer: 'tool bushing pin retainer',
        toolUpperPin: 'tool and upper bushing pin',
        keyUpperPin: 'key and upper bushing pin',
        upperBushingPin: 'upper bushing pin',
        toolBushingPinPlug: 'tool bushing pin plug',
        upperBushingPinPlug: 'upper bushing pin plug',
        keyPinPlug: 'key pin plug',
        keyPinHolder: 'key pin holder',
        keyPinRetainer: 'key pin retainer',
        keyPinRubber: 'key pin retaining rubber',
        keyPinWasher: 'key pin retaining washer',
        lowerRetainerPin: 'lower key retaining pin',
        retainerLockPin: 'key retainer lock pin',
        springPin: 'key retainer spring pin',
        topBuffer: 'top buffer',
        sideBuffer: 'side buffer',
        bottomBuffer: 'bottom buffer',
        topBufferPlate: 'top buffer plate',
        bottomBufferPlate: 'bottom buffer plate',
        bufferGuide: 'top buffer guide',
        topWearPlate: 'top wear plate',
        sideWearPlate: 'side wear plate',
        frontWearPlate: 'front wear plate',
        allRoundWearPlate: 'top, bottom and side wear plate',
        tieRodSet: 'through bolt set',
        wearPlateSet: 'wear plate and buffer set',
        bushingSet: 'bushing set',
      },
      itemNoun: {
        'alt-govde': 'front head',
        burc: 'bushing',
        kama: 'retainer key',
        saplama: 'through bolt',
        piston: 'piston',
        akumulator: 'accumulator parts',
        'asinma-plakasi': 'wear plate',
        'tamir-takimi': 'repair kit',
      },
      renderKindNoun: {
        retainerKey: 'retainer key',
        retainerPin: 'retainer pin',
        tieRod: 'through bolt',
        sideBolt: 'side bolt',
      },
      renderKindShort: {
        toolBushing: 'Tool bushing',
        upperBushing: 'Upper bushing',
        thrustRing: 'Thrust ring',
        thrustUpperBushing: 'Thrust + upper',
        spacerBushing: 'Thrust ring spacer',
        upperSpacerBushing: 'Upper bushing spacer',
        oneBushing: 'One-piece',
        toolUpperBushing: 'Tool + upper',
        rockDrillThrustRing: 'Thrust ring',
        rockDrillChuckBushing: 'Chuck bushing',
        rockDrillHead: 'Rock drill',
        retainerKey: 'Retainer key',
        tieRod: 'Through bolt',
        piston: 'Piston',
        retainerPin: 'Retainer pin',
        sideBolt: 'Side bolt',
        accumulatorUpper: 'Cover',
        accumulatorLower: 'Bottom',
        accumulatorBolt: 'Bolt',
        wearPlate: 'Wear plate',
        repairKit: 'Repair kit',
        tieRodNut: 'Nut',
        tieRodUpperNut: 'Upper nut',
        tieRodLowerNut: 'Lower nut',
        tieRodWasher: 'Washer',
        tieRodBush: 'Bolt bush',
        sideBoltWasher: 'Side bolt washer',
        bodyDowel: 'Body dowel',
        accumulatorDowel: 'Dowel pin',
        toolBushingPin: 'Tool bushing pin',
        toolBushingPinRetainer: 'Pin retainer',
        toolUpperPin: 'Tool + upper pin',
        keyUpperPin: 'Key + upper pin',
        upperBushingPin: 'Upper bushing pin',
        toolBushingPinPlug: 'Pin plug',
        upperBushingPinPlug: 'Pin plug',
        keyPinPlug: 'Pin plug',
        keyPinHolder: 'Pin holder',
        keyPinRetainer: 'Pin retainer',
        keyPinRubber: 'Retaining rubber',
        keyPinWasher: 'Retaining washer',
        lowerRetainerPin: 'Lower retainer pin',
        retainerLockPin: 'Lock pin',
        springPin: 'Spring pin',
        topBuffer: 'Top buffer',
        sideBuffer: 'Side buffer',
        bottomBuffer: 'Bottom buffer',
        topBufferPlate: 'Buffer plate',
        bottomBufferPlate: 'Buffer plate',
        bufferGuide: 'Buffer guide',
        topWearPlate: 'Top plate',
        sideWearPlate: 'Side plate',
        frontWearPlate: 'Front plate',
        allRoundWearPlate: 'Wear plate',
        tieRodSet: 'Set with nuts',
        wearPlateSet: 'Set',
        bushingSet: 'Bushing set',
      },
      filter: {
        label: 'Part type',
        all: 'All',
        items: {
          toolBushing: 'Tool bushings',
          upperBushing: 'Upper bushings',
          thrustRing: 'Thrust rings',
          oneBushing: 'Three-in-one bushings',
          twoInOne: 'Two-in-one bushings',
          pins: 'Pins',
          plugs: 'Pin plugs',
          rods: 'Through bolts',
          sideBolts: 'Side bolts and washers',
          nuts: 'Nuts',
          washers: 'Washers and bushes',
          keys: 'Retainer keys',
          plates: 'Wear plates',
          buffers: 'Buffers',
          sets: 'Sets',
        },
      },
      kitWords: {
        'eski tip': 'old type',
        'yeni tip': 'new type',
        'eski model': 'old model',
        'yeni model': 'new model',
        'yeni sistem': 'new system',
        'İnan Makina yapımı': 'made by İnan Makina',
      },
      renderVariant: {
        oldType: 'old type',
        newType: 'new type',
        roundNut: 'round nuts',
        autoGrease: 'auto-grease',
        typeY: 'Y type',
        typeE: 'E type',
        typeL: 'L type',
        typeT: 'T type',
        typeB: 'B type',
        oilGroove: 'oil grooves',
        greasingHole: 'greasing hole',
        puCoated: 'PU-coated',
        rubberCoated: 'rubber-coated',
        oRingType: 'O-ring type',
        pu: 'polyurethane',
        rubber: 'rubber',
        city: 'City',
        hatless: 'without collar',
        standardType: 'standard type',
        roundShape: 'round',
        triLobe: 'three-lobe',
        no1: 'No. 1',
        no2: 'No. 2',
        no3: 'No. 3',
        no4: 'No. 4',
      },
      gallery: {
        label: 'Views',
        prev: 'Previous view',
        next: 'Next view',
        count: (i, n) => `${i} / ${n}`,
        hero: 'general view',
        heroShort: 'General',
        video: 'assembly video',
        videoShort: 'Video',
        alt: (caption, view) => `${caption}, ${view}`,
        short: {
          front: 'Front',
          rear: 'Rear',
          side: 'Side',
          detail: 'Window',
          section: 'Section',
          assembly: 'Assembly',
          top: 'Top',
        },
      },
      viewer: {
        open: 'View in 3D',
        close: 'Back to the picture',
        hint: 'Drag to turn, pinch or scroll to zoom; the arrow keys turn it too.',
        loading: 'Loading the 3D model…',
        error: 'The 3D model could not be opened.',
        cut: 'Section',
        cutOff: 'Hide the section',
      },
      series: {
        title: (series) => `${series} models`,
        hint: 'Swipe sideways to pick a model.',
        prev: 'Previous model',
        next: 'Next model',
        jump: 'Jump to make',
      },
      kit: {
        title: 'Kit contents',
        part: 'Part',
        qty: 'Qty',
        note: 'The kit is put together complete for your breaker model; just name the model in your request.',
        oem: 'A complete seal kit put together for the breaker model.',
        renderNote: 'Pictures are 3D models; for illustration.',
        type: {
          oring: 'O-ring',
          backup: 'Back-up ring',
          stepseal: 'Step seal',
          rodseal: 'Rod seal',
          wiper: 'Wiper',
          gasseal: 'Gas seal',
          guidering: 'Guide ring',
          teflonring: 'PTFE ring',
          bondedseal: 'Bonded seal',
          plug: 'Plug',
          valve: 'Valve',
          other: 'Other',
        },
      },
      showcase: {
        title: 'What we make',
        lead: 'The parts we make. Type your make and model to open that breaker’s parts.',
        more: (left) => `Show more (${left} more ${left === 1 ? 'part' : 'parts'})`,
      },
      tipLink: 'Tip for this breaker',
      quoteThis: 'Request a quote for this model',
      item: {
        pageLink: 'Part page',
        share: 'Share link',
        copied: 'Link copied',
        copyFailed: (url) => `Copy the link: ${url}`,
        whatsappSend: 'Send this part on WhatsApp',
        // The group names are plurals but "Front head".
        back: (group) => `All ${group.toLowerCase()}${/s$/i.test(group) ? '' : 's'}`,
        related: 'Other parts we make for this breaker',
        nearby: (group) => `More ${group.toLowerCase()}${/s$/i.test(group) ? '' : 's'}`,
        linksLabel: 'Part links',
        seoName: (model, noun, rockDrill) => `${model}${rockDrill ? '' : ' breaker'} ${noun}`,
        fits: (model, { other, variant }) =>
          `Fits: ${model}${other ? ` (${other})` : ''}${variant ? `, ${variant}` : ''}.`,
        facts: {
          title: (name) => `${name} facts`,
          group: 'Part group',
          part: 'Part',
          fits: (rockDrill) => (rockDrill ? 'Fits rock drill' : 'Fits breaker'),
          aliases: 'Other spellings',
          variant: 'Type',
          diameter: 'Breaker tip diameter',
        },
        about: {
          fit: (model, noun, rockDrill) =>
            `${noun.charAt(0).toUpperCase()}${noun.slice(1)} compatible with the ${model} ${rockDrill ? 'rock drill' : 'hydraulic breaker'}.`,
          groups: {
            'alt-govde':
              'The front head is the body part at the tip end of the breaker; it carries the tip, the bushings, the retainer key and its pin. As the first part of the body to take the impact, its bushing bores wear, the key slot deforms or the body can crack over time. The bores and body surface are checked whenever bushings or keys are changed.',
            burc: 'The tool bushing holds and guides the tip inside the front head; the tip slides in it at every blow. The clearance between tip and bushing opens up over time; as it grows the tip works at an angle, breaks early and can damage the piston. Check bushing clearance at every tip change and replace a bushing past its limit.',
            kama: 'The retainer key passes through the slot on the tip and holds it in the front head; it keeps the tip from falling out and limits its travel. It takes load at every blow, so it wears or deforms over time. Check the key and its retainer pin whenever the tip is changed; a worn key also damages the slot of the tip.',
            saplama:
              'Tie rods bolt the cylinder, front head and back head of the breaker together and keep them tight. A tie rod that loosens under impact vibration can let the body parts separate and break. Nut tightness is checked at regular maintenance; a broken tie rod is replaced and the others are checked too.',
            piston:
              'The piston is the impact part driven back and forth by hydraulic pressure to strike the tip; it makes the blow of the breaker. Working at an angle, from contaminated oil or worn bushings, scores the piston and cylinder. The piston is checked with the cylinder at the breaker overhaul; a piston with scoring, cracks or a dented striking face is replaced.',
            akumulator:
              'The accumulator is the nitrogen-charged chamber that evens out pressure peaks during the blow and adds energy to it; its upper and lower covers and bolts close that chamber. The seating faces of the covers and the bolt threads can wear over time. The covers and bolts are checked at a diaphragm change and at overhaul.',
            'asinma-plakasi':
              'Wear plates sit between the breaker body and the box (housing); they keep the body in place in the box and stop it rubbing on the box. As they wear from vibration, the body gets play in the box and the blows spread to the box and the boom. Check the plates and buffers when the body starts to move in the box.',
            'tamir-takimi':
              'A repair kit brings together the o-rings, seals, dust seals, back-up and PTFE rings of the hydraulic section of the breaker. These seals harden and wear under heat and pressure; oil leaks, weaker blows or dust getting in are signs they are due. The kit is usually fitted at the breaker overhaul, replacing all the seals removed.',
          },
          kinds: {
            upperBushing:
              'The upper bushing centres the upper end of the tip in the body and lines it up with the piston. When it wears, the piston strikes the tip at an angle, which wears the tip, bushings and piston together. Check it with the tool bushing at tip changes.',
            thrustRing:
              'The thrust ring limits how far the tip can travel up into the front head and helps it meet the piston in the right position. Its face is pressed and worn by the blows. Check it with the other bushings when bushings are changed.',
            retainerPin:
              'The retainer pin locks the key in place and stops vibration pushing it out of its slot. It is removed and refitted at tip and key changes. Replace a pin that is bent, worn or no longer a tight fit.',
            sideBolt:
              'Side bolts join the body parts of the breaker from the side or hold the body in its box. They can loosen under vibration, so they are checked at regular maintenance. Replace a crushed or broken bolt together with its nut.',
            rockDrillThrustRing:
              'The thrust ring sits at the front of the rock drill, where the shank adapter bears and is guided. It wears from both impact and rotation while drilling. Check its faces and its clearance to the shank at shank changes.',
            rockDrillChuckBushing:
              'The chuck bushing carries and supports the rear of the shank adapter in the rock drill. It wears from both impact and rotation while drilling. Check its faces and its clearance to the shank at shank changes.',
            rockDrillHead:
              'The front head is the front body part of the rock drill that carries the shank adapter and its bushings. It takes the impact and rotation loads while drilling, so its bores wear over time. Check the bores and body surface at shank and bushing changes.',
          },
        },
      },
      oemRef: {
        label: 'Equivalent OEM no.',
        note: 'For cross-reference only: our part is our own production, compatible with the part of this OEM number.',
      },
      listed: {
        title: 'Parts we sell',
        lead: 'Parts we sell for this breaker. Pictures are representative: the same part we make for a breaker of similar size.',
        sample: 'Representative picture',
        type: {
          ALT_GOVDE: 'front head (with bushings)',
          KAFA_BURCU: 'tool bushing',
          MERKEZLEME: 'upper bushing',
          DAYAMA: 'thrust ring',
          MERKEZLEME_DAYAMA: 'thrust ring and upper bushing',
          BURC_TAKIMI: 'bushing set',
          KAMA: 'retainer key',
          KAMA_PIMI: 'retainer pin',
          BOY_SAPLAMA: 'through bolt',
          YAN_SAPLAMA: 'side bolt',
          PISTON: 'piston',
          TAMIR_TAKIMI: 'seal kit',
          ASINMA_PLAKASI: 'wear plate',
          ASINMA_SETI: 'wear plate set',
          TAKOZ_TEPE: 'top buffer',
          TAKOZ_YAN: 'side buffer',
          TAKOZ_ALT: 'bottom buffer',
          AKU_UST: 'accumulator top',
          AKU_ALT: 'accumulator bottom',
          AKU_SAPLAMA: 'accumulator bolt',
        },
      },
      order: {
        title: 'Order',
        wa: 'Order on WhatsApp',
        mail: 'Order by e-mail',
        delivery: 'Ships from stock the same day',
        text: (part, breaker, qty, price, url) =>
          `Hello, I would like to order ${qty} × ${breaker} ${part} (unit ${price}, export price).\n${url}`,
        other: 'Request a quote for another breaker',
        withNuts: 'Sold as a set, with its nuts',
        askAdd:
          'Goes into the cart as “price on request”; send it with your other items in one request and we price it in our reply.',
      },
      fitted: {
        label: 'Option',
        without: 'Without bushings',
        with: 'With bushings',
        withNote: 'Bushings and pins fitted',
        name: (part, withB) =>
          `${part.toLowerCase()} ${withB ? 'with' : 'without'} bushings and pins`,
      },
      quoteTitle: 'Request a quote',
      quoteBody: 'Type your breaker make and model; it goes into the message.',
      modelLabel: 'Breaker make and model',
      modelPlaceholder: 'E.g. Furukawa HB 20G',
      text: (part, model, qty) =>
        model
          ? `Hello, I would like the price of ${part.toLowerCase()} for the ${model}, quantity ${qty}.`
          : `Hello, I would like the price of ${part.toLowerCase()}, quantity ${qty}. My breaker make and model: …`,
      noPhoto: 'Photo coming soon',
    },
    imgNote: 'Images are for illustration.',
    renderNote: '3D images; for illustration.',
    photoNote: 'Real photos of our stock at the plant.',
    oem: 'Made to OEM dimensions, a direct fit.',
    legal: {
      nav: 'Legal',
      agree: 'By sending an order request you confirm you have read:',
      and: 'and',
      toc: 'Contents',
      updated: (d) => `Last updated: ${d}`,
      binding: 'This is a translation; the Turkish text is binding.',
      others: 'Other legal texts',
    },
    intl: {
      wa: 'Ask for a proforma on WhatsApp',
      mail: 'Ask by e-mail',
      link: 'How international orders work',
    },
    mailHelp: {
      note: 'If your mail program did not open, write to:',
      copyAddr: 'Copy the address',
      copyText: 'Copy the request text',
      copied: 'Copied',
    },
    quoteForm: {
      title: 'Request a quote',
      lead: 'Add your breaker’s make and model and the part you need to the list: one part or hundreds of rows. We reply within 2 hours on working days, by WhatsApp or e-mail.',
      required: 'Fields marked * are required.',
      name: 'Full name *',
      company: 'Company',
      email: 'E-mail *',
      phone: 'WhatsApp number',
      message: 'Note (optional)',
      items: {
        title: 'Request list',
        hint: 'Start typing or pick from the arrow. If your list is in Excel, copy the columns and paste them into the first box.',
        breaker: 'Breaker make / model',
        part: 'What do you need?',
        qty: 'Qty',
        breakerPlaceholder: 'E.g. make and model',
        partPlaceholder: 'Tip, bushing, piston…',
        row: (n) => `Row ${n}`,
        browse: 'Pick from the list',
        models: (n) => `${n} ${n === 1 ? 'model' : 'models'}`,
        parts: [
          'Breaker tip (chisel)',
          'Breaker tip (moil)',
          'Breaker tip (blunt)',
          'Breaker tip (pyramid)',
          'Front head',
          'Bushing',
          'Key',
          'Tie rod',
          'Piston',
          'Accumulator part',
          'Wear plate',
          'Repair kit',
        ],
        add: '+ Add a row',
        remove: (n) => `Delete row ${n}`,
        count: (n) => `${n} ${n === 1 ? 'row' : 'rows'}`,
        clear: 'Clear the list',
        paste: 'Paste from Excel',
        pasteLabel: 'Paste your list here',
        pasteHint:
          'One item per line: make/model, what you need, quantity columns (columns copied from Excel are read as they are).',
        pasteButton: 'Add to the list',
        pasteCancel: 'Cancel',
        pasted: (n) => `${n} ${n === 1 ? 'row' : 'rows'} added.`,
        pasteNone: 'No rows found in the pasted text.',
        full: (max) => `The list holds up to ${max} rows; attach a longer list as an Excel file.`,
      },
      files: 'Photo, drawing or list file',
      filesPick: 'Choose files',
      filesNone: 'No file chosen',
      filesHint: 'Optional. Up to 5 files, 8 MB in total (JPG, PNG, PDF, Excel, CSV).',
      filesClear: 'Remove the files',
      fileError: {
        count: 'You can add up to 5 files.',
        size: 'The files must not exceed 8 MB in total.',
        type: 'Only JPG, PNG, PDF, Excel or CSV files can be added.',
      },
      emailError: 'Enter a valid e-mail address.',
      submit: 'Request a quote',
      sending: 'Sending…',
      success: 'Your request has reached us. We will reply within 2 hours on working days.',
      errorLead: 'Your request could not be sent. Please try again or write to us on ',
      errorOr: ' or by e-mail: ',
      errorTail: '.',
      privacy: 'Your details are used only for your quote. ',
      privacyLink: 'Personal data protection',
      whatsappLabel: 'WhatsApp',
      whatsappLink: 'Write on WhatsApp',
      emailLabel: 'E-mail',
    },
    footer: {
      legal: 'Manufacturer and seller',
      docs: 'Legal',
      guides: 'Guides',
      catalogue: 'Download catalogue (PDF, 2.9 MB)',
      shop: 'Shop',
      company: 'Company',
      contact: 'Contact',
      about:
        'Hydraulic breaker spare parts made in Kartepe / Kocaeli, heat-treated in our own plant.',
      fit: 'Breaker make and model names only show the fit; our products are not the breaker maker’s original parts.',
      fax: 'Fax',
      mersis: `MERSIS No: ${ORG_MERSIS}`,
      images:
        '© Kervan Makina. Product images belong to Kervan Makina and are illustrations; do not use without permission.',
      cookies: 'Cookie preferences',
      social: 'Social media',
      socials: {
        facebook: 'Kervan on Facebook',
        instagram: 'Kervan on Instagram',
        youtube: 'Kervan on YouTube',
        linkedin: 'Kervan on LinkedIn',
        x: 'Kervan on X',
        telegram: 'Kervan on Telegram',
      },
    },
    consent: {
      title: 'Cookie preference',
      body: 'We use Google Ads and OpenAI (ChatGPT) Ads cookies to measure our ads only if you allow it; the data goes abroad (USA). If you decline, the site and ordering work the same.',
      accept: 'Accept',
      reject: 'Decline',
      policy: 'Details',
    },
    notFound: {
      title: 'Page not found (404)',
      body: 'The page does not exist or has moved. Search your breaker model or browse our product groups.',
      home: 'Back to the home page',
      ask: 'Ask on WhatsApp',
    },
    guideMedia: {
      videoTitle: 'Video walkthrough',
      videoVoice: 'The voice-over is synthetic.',
      videoTranscript: 'Transcript',
      videoFallback: 'Download the video',
      youtube: 'Watch on YouTube',
      newTab: '(opens in a new tab)',
      captionsTr: 'Türkçe',
      captionsEn: 'English',
      readGuide: 'Read the whole guide',
    },
  },
};
