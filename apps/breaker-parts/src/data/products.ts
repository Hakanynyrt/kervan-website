import type { Product } from '../types';

/* ═══════════════════════════════════════════════════════════════════════
   9 hidrolik kırıcı yedek parça ailesi.
   - Resmi olan parçalarda `image` dolu; diğerlerinde boş bırakılarak
     ProductCard'ın placeholder render'ı tetiklenir (Faz 6'da gerçek
     studio shot'larıyla doldurulacak).
   - subTypes sadece çeşit barındıran kategoriler için; çoğu parça tek
     formdadır.
═══════════════════════════════════════════════════════════════════════ */

/** Studio renders of the shop's own 3D part models (kiriciparca.com), real size, no logos. */
const PARCA = '/photos/parcalar';

export const PRODUCTS: Product[] = [
  {
    slug: 'keski',
    image: '/photos/uclar/keski-palet-01-w1280.webp',
    imageSrcSet:
      '/photos/uclar/keski-palet-01-w640.webp 640w, /photos/uclar/keski-palet-01-w1280.webp 1280w',
    detailImage: '/photos/uclar/keski-detay-01-w1000.webp',
    detailImageSrcSet:
      '/photos/uclar/keski-detay-01-w640.webp 640w, /photos/uclar/keski-detay-01-w800.webp 800w, /photos/uclar/keski-detay-01-w1000.webp 1000w',
    tr: {
      name: 'Keski',
      tagline: 'Kırıcının ucu — taşla, betonla, asfaltla ilk temas.',
      body: 'Sahanın en sarf parçası. Sivri uç, yassı keski, asfalt keskisi ve özel ölçülerle stoklarımızda. Aşınmaya karşı 42CrMoA üzeri ısıl işlem disipliniyle dayanım.',
      metaDescription:
        "Hidrolik kırıcı keskisi: sivri uç, yassı keski, asfalt keskisi ve özel ölçüler. 42CrMoA alaşım, kendi tesisimizde ısıl işlem. Kocaeli'de üretim.",
    },
    en: {
      name: 'Chisel',
      tagline: 'The point — first contact with stone, concrete, asphalt.',
      body: 'The most consumed part on the field. Moil point, flat chisel, asphalt cutter and custom sizes in stock. Built for wear with 42CrMoA-grade alloy and our heat-treatment discipline.',
      metaDescription:
        'Hydraulic breaker chisels: moil point, flat chisel, asphalt cutter and custom sizes. 42CrMoA alloy, heat-treated in our own plant in Kocaeli, Türkiye.',
    },
    subTypes: [
      {
        slug: 'moil',
        tr: { name: 'Sivri uç (Moil)', desc: 'Sert zemin: granit, beton, sert kaya' },
        en: { name: 'Moil point', desc: 'Hard ground: granite, concrete, hard rock' },
      },
      {
        slug: 'blunt',
        tr: { name: 'Yassı keski (Blunt)', desc: 'Yüzey işleri, beton kırma' },
        en: { name: 'Flat / Blunt chisel', desc: 'Surface work, concrete breaking' },
      },
      {
        slug: 'asphalt',
        tr: { name: 'Asfalt keskisi', desc: 'Yol bakımı, asfalt sökümü' },
        en: { name: 'Asphalt cutter', desc: 'Road maintenance, pavement removal' },
      },
    ],
  },
  {
    slug: 'piston',
    image: '/photos/pistonlar/pistons-stack-v2-w1280.webp',
    tr: {
      name: 'Piston',
      seoName: 'Kırıcı Pistonu',
      tagline: 'Darbenin kaynağı. Yüksek frekansla çalışır, yılmaz durur.',
      body: 'Kırıcının kalbi. Hassas tolerans, sertleştirme + temperleme ile yüksek darbe dayanımı. Marka ve model bazlı farklı çap/boy varyasyonları stokludur.',
      metaDescription:
        'Hidrolik kırıcı pistonu: hassas tolerans, sertleştirme ve temperleme ile yüksek darbe dayanımı. Marka ve modele göre farklı çap ve boylar stokta.',
    },
    en: {
      name: 'Piston',
      seoName: 'Breaker Piston',
      tagline: "The source of the strike. High frequency, doesn't flinch.",
      body: 'The heart of the hammer. Tight tolerance, hardened + tempered for high impact endurance. Multiple diameter / length variants per brand and model held in stock.',
      metaDescription:
        'Hydraulic breaker pistons: tight tolerance, hardened and tempered for high impact endurance. Diameter and length variants per brand and model in stock.',
    },
  },
  {
    slug: 'burc',
    image: '/photos/burclar/burclar-raf-w1280.webp',
    tr: {
      name: 'Burç',
      tagline: 'Sessiz kahraman. Piston ile keski arasında dengeyi kurar.',
      body: 'Üst ve alt burç olmak üzere iki konumlu. Sürtünmeye dayanıklı, ölçülü tolerans. Doğru burç olmazsa keski savrulur, piston yorulur — bu parça denge demek.',
      metaDescription:
        'Hidrolik kırıcı üst ve alt burçları: sürtünmeye dayanıklı, ölçülü tolerans. Doğru burç keskiyi dengede tutar, pistonu korur. Marka ve modele göre.',
    },
    en: {
      name: 'Bushing',
      tagline: 'The quiet hero. Holds balance between piston and chisel.',
      body: 'Upper and lower variants. Wear-resistant, measured tolerance. The wrong bushing throws the chisel and tires the piston — this part is balance.',
      metaDescription:
        'Upper and lower hydraulic breaker bushings: wear-resistant, measured tolerance. The right bushing keeps the chisel true and protects the piston.',
    },
  },
  {
    slug: 'tie-rod',
    image: `${PARCA}/tie-rod-1536-v2.webp`,
    imageSrcSet: `${PARCA}/tie-rod-1024-v2.webp 1024w, ${PARCA}/tie-rod-1536-v2.webp 1536w`,
    ogImage: `${PARCA}/og-tie-rod-v3.jpg`,
    illustrative: true,
    tr: {
      name: 'Tie Rod (Gergi çubuğu)',
      tagline: 'Üst ve alt gövdeyi tek beden tutar.',
      body: "Kırıcının iskeletini sıkıştıran çubuk. Yüksek çekme dayanımı, doğru ön gerilme. Aşırı yüklenmiş veya yorulmuş tie rod'u zamanında değiştirmek, gövdeyi de korur.",
      metaDescription:
        'Hidrolik kırıcı tie rod (gergi çubuğu): üst ve alt gövdeyi bir arada tutar. Yüksek çekme dayanımı; zamanında değişim gövdeleri de korur.',
    },
    en: {
      name: 'Tie Rod',
      tagline: 'Holds the upper and lower body as one.',
      body: 'The skeleton-fastening rod. High tensile strength, correct preload. Replacing a fatigued tie rod in time also protects the housings.',
      metaDescription:
        'Hydraulic breaker tie rods hold the upper and lower body together. High tensile strength; replacing a fatigued rod in time protects the housings.',
    },
  },
  {
    slug: 'tamir-kiti',
    image: '/photos/kit/conta-setleri-01-w1280.webp',
    imageSrcSet:
      '/photos/kit/conta-setleri-01-w640.webp 640w, /photos/kit/conta-setleri-01-w1280.webp 1280w',
    detailImage: '/photos/kit/conta-setleri-detay-01-w1000.webp',
    detailImageSrcSet:
      '/photos/kit/conta-setleri-detay-01-w640.webp 640w, /photos/kit/conta-setleri-detay-01-w1000.webp 1000w',
    tr: {
      name: 'Tamir Kiti',
      tagline: 'Sızdırmazlık ve bağlantı parçaları. Ayrıntıların tümü.',
      body: 'O-ring, conta, sızdırmazlık seti, küçük bağlantı elemanları — periyodik bakımda tek pakette. Marka ve model bazlı eşleştirilmiş içerik.',
      metaDescription:
        'Hidrolik kırıcı tamir kiti: o-ring, conta, sızdırmazlık seti ve küçük bağlantı elemanları tek pakette. Marka ve modele göre eşleştirilmiş içerik.',
    },
    en: {
      name: 'Repair Kit',
      tagline: 'Seals and fasteners. All the small things.',
      body: 'O-rings, gaskets, seal sets, small connectors — every consumable in one pack for periodic maintenance. Matched per brand and model.',
      metaDescription:
        'Hydraulic breaker repair kits: o-rings, gaskets, seal sets and small fasteners in one pack for periodic maintenance, matched per brand and model.',
    },
  },
  {
    slug: 'kama',
    image: `${PARCA}/kama-1536-v6.webp`,
    imageSrcSet: `${PARCA}/kama-1024-v6.webp 1024w, ${PARCA}/kama-1536-v6.webp 1536w`,
    ogImage: `${PARCA}/og-kama-v7.jpg`,
    illustrative: true,
    tr: {
      name: 'Kama (Wedge)',
      tagline: 'Keskiyi kilitleyen sessiz parça.',
      body: 'Keskinin gövde içinde sabit kalmasını sağlayan dayanıklı kama. Aşınma simetrik olmazsa keski darbeyi tek tarafta yer — kamayı zamanında çevirin veya değiştirin.',
      metaDescription:
        'Hidrolik kırıcı kaması: keskiyi gövde içinde sabit tutan sertleştirilmiş parça. Aşınma tek tarafta artarsa kamayı çevirin veya değiştirin.',
    },
    en: {
      name: 'Wedge',
      tagline: 'The quiet part that locks the chisel.',
      body: 'The hardened wedge that keeps the chisel in place inside the body. Asymmetric wear means lopsided strikes — rotate or replace in time.',
      metaDescription:
        'Hydraulic breaker wedges (retainer keys): the hardened part that keeps the chisel in place. Rotate or replace in time to avoid lopsided strikes.',
    },
  },
  {
    slug: 'alt-govde',
    // Real workshop photo (2026-11); the earlier render and its "temsili" preview are no longer linked.
    image: '/photos/govdeler/alt-govde-01-w1280.webp',
    imageSrcSet:
      '/photos/govdeler/alt-govde-01-w640.webp 640w, /photos/govdeler/alt-govde-01-w1280.webp 1280w',
    detailImage: '/photos/govdeler/alt-govde-detay-01-w1000.webp',
    detailImageSrcSet:
      '/photos/govdeler/alt-govde-detay-01-w640.webp 640w, /photos/govdeler/alt-govde-detay-01-w1000.webp 1000w',
    // 1200×630 link preview: the grid photo downscaled (no crop) and centred on the panel colour.
    ogImage: '/photos/govdeler/og-alt-govde-foto-01.jpg',
    tr: {
      name: 'Alt Gövde (Lower Housing)',
      tagline: 'Burçların ve keskinin yaşadığı yer.',
      body: 'Kırıcının dış kabuğunun alt yarısı. Burç yataklarını barındırır, sahaya çıkar, taşa çarpar. Çok aşınmadan değişimi kırıcının ömrünü uzatır.',
      metaDescription:
        'Hidrolik kırıcı alt gövdesi: burç yataklarını taşıyan, sahada taşa çarpan alt kabuk. Çok aşınmadan değiştirmek kırıcının ömrünü uzatır.',
    },
    en: {
      name: 'Lower Housing',
      tagline: 'Where the bushings and chisel live.',
      body: "The lower half of the breaker shell. Holds the bushing seats, takes the field abuse, hits stone. Replacing it before deep wear extends the whole machine's life.",
      metaDescription:
        'Hydraulic breaker lower housings (front heads): the lower shell that carries the bushing seats. Replacing it before heavy wear extends breaker life.',
    },
  },
  {
    slug: 'saplama',
    image: `${PARCA}/saplama-1536-v2.webp`,
    imageSrcSet: `${PARCA}/saplama-1024-v2.webp 1024w, ${PARCA}/saplama-1536-v2.webp 1536w`,
    ogImage: `${PARCA}/og-saplama-v3.jpg`,
    illustrative: true,
    tr: {
      name: 'Saplama (Stud)',
      tagline: 'Kırıcı gövdesini bir arada tutan saplamalar.',
      body: 'Kırıcının gövdesini bir arada tutan boy saplamalar ve yan saplamalar. Takımlar somunlarıyla, çizimde varsa pullarıyla birlikte gelir; marka ve modele göre eşleştirilir.',
      metaDescription:
        'Hidrolik kırıcı saplamaları: gövdeyi bir arada tutan boy ve yan saplamalar. Takımlar somunlarıyla gelir, marka ve modele göre eşleştirilir.',
    },
    en: {
      name: 'Stud',
      tagline: 'The studs that hold the breaker body together.',
      body: 'Tie rods and side bolts that hold the breaker body together. Sets come with their nuts, and with washers where the drawing calls for them; matched per brand and model.',
      metaDescription:
        'Hydraulic breaker studs: tie rods and side bolts that hold the body together. Sets come with their nuts and are matched per brand and model.',
    },
  },
  {
    slug: 'yan-saplama',
    image: `${PARCA}/yan-saplama-1536-v6.webp`,
    imageSrcSet: `${PARCA}/yan-saplama-1024-v6.webp 1024w, ${PARCA}/yan-saplama-1536-v6.webp 1536w`,
    ogImage: `${PARCA}/og-yan-saplama-v7.jpg`,
    illustrative: true,
    tr: {
      name: 'Yan Saplama (Side Stud)',
      tagline: 'Yan yüzeyleri kilitleyen sabitleyici.',
      body: 'Kırıcının yan paneli ve gövde arasındaki sıkı kavramayı sağlayan saplama. Eşit aşınma için periyodik kontrol ve sıralı değişim önerilir.',
      metaDescription:
        'Hidrolik kırıcı yan saplaması: yan paneli gövdeye sıkı bağlar. Eşit aşınma için periyodik kontrol ve sıralı değişim önerilir.',
    },
    en: {
      name: 'Side Stud',
      tagline: 'The fastener that locks the side panels.',
      body: 'The stud that holds the side panel against the breaker body. Periodic inspection and sequenced replacement keep wear even.',
      metaDescription:
        'Hydraulic breaker side studs hold the side panel tight against the body. Periodic inspection and sequenced replacement keep the wear even.',
    },
  },
];

/** Map for O(1) slug lookups. */
export const PRODUCT_BY_SLUG: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((p) => [p.slug, p]),
);
