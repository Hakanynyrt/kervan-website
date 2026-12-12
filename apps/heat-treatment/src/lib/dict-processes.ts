import type { Lang, ProcessPagesBlock } from '../types';

/* ═══════════════════════════════════════════════════════════════════════
   Process pages (/sertlestirme, /temperleme, …; /en/… in English): part of the dict
   (dict.ts imports it), split out only for length. Draft texts for the owner's review:
   general metallurgy plus the owner's own facts already on the site (pit furnaces,
   Ø1200 mm, 2,6 m, 2,5 t, two tempering pots, 42CrMo / 42CrMoA, a hardness report for
   every batch). No temperatures, times, hardness values, references or claims we cannot
   back. Slugs are permanent once live (Turkish in both languages, like kervanbreaker.com).
═══════════════════════════════════════════════════════════════════════ */

export const PROCESS_PAGES: Record<Lang, ProcessPagesBlock> = {
  tr: {
    crumbLabel: 'Sayfa yolu',
    crumbHome: 'Ana sayfa',
    whatTitle: 'Ne işe yarar?',
    whenTitle: 'Hangi parçalar için?',
    howTitle: 'Tesisimizde nasıl yapılır?',
    faqTitle: 'Sık sorulanlar',
    otherTitle: 'Diğer ısıl işlemler',
    cta: 'Teklif Al',
    faq: [
      {
        q: 'Teklif için ne göndermeliyim?',
        a: 'Parça çizimi veya fotoğrafı, malzeme (alaşım), istenen sertlik ve parti adedi yeterli. Aşağıdaki formdan çizim ekleyebilir ya da WhatsApp’tan yazabilirsiniz.',
      },
      {
        q: 'Hangi malzemeleri işliyorsunuz?',
        a: 'Standart olarak 42CrMo ve 42CrMoA; diğer alaşımlar talep üzerine. Yeni bir parçada önce numune, sonra seri çalışırız.',
      },
      {
        q: 'Sonuç nasıl belgelenir?',
        a: 'İşlenen her partinin sertliği ölçülür ve raporlanır.',
      },
    ],
    pages: [
      {
        slug: 'sertlestirme',
        name: 'Sertleştirme (su verme)',
        h1: 'Fason sertleştirme (su verme)',
        title: 'Fason Sertleştirme (Su Verme) · Kocaeli | Kervan Heat',
        description:
          'Kontrollü atmosfer pit-tip fırında fason sertleştirme (su verme): 42CrMo, 42CrMoA ve diğer alaşımlar, her partide sertlik raporu. Kartepe / Kocaeli.',
        lead: 'Parça pit-tip fırında sertleşme sıcaklığına ısıtılır, ardından yağ veya havada kontrollü soğutulur.',
        what: 'Sertleştirme, çeliği sertleşme sıcaklığına ısıtıp bu sıcaklıkta yeterince tuttuktan sonra hızlı soğutma işlemidir. Hızlı soğuma çeliğin iç yapısını sert bir yapıya dönüştürür; parçanın sertliği ve aşınma direnci artar. Su verilmiş parça gevrek olduğu için ardından mutlaka temperlenir.',
        when: [
          'Aşınmaya ve darbeye çalışan mil, pim, burç ve dişliler',
          'Yüksek dayanım istenen alaşımlı çelik parçalar (ör. 42CrMo4)',
          'Talaşlı işlemesi bitmiş, son sertliği verilecek parçalar',
        ],
        how: 'Parçalar fikstüre dizilip kontrollü atmosferli kuyu tipi (pit) fırına indirilir; kontrollü atmosfer, yüzeyde oksitlenmeyi ve karbon kaybını sınırlar. Sertleşme sıcaklığında tutulan parti, alaşıma uygun olarak yağda veya havada soğutulur ve ardından temperlemeye alınır.',
      },
      {
        slug: 'temperleme',
        name: 'Temperleme',
        h1: 'Fason temperleme',
        title: 'Fason Temperleme · Kocaeli | Kervan Heat',
        description:
          'Su verilmiş parçalara fason temperleme: iki temper potasıyla aynı gün paralel iki sıcaklık eğrisi, her partide sertlik ölçüm raporu. Kartepe / Kocaeli.',
        lead: 'Su verme sonrası gerilimi alır, tokluk kazandırır. İki temper potası sayesinde aynı gün iki ayrı sıcaklık eğrisi paralel çalışabilir.',
        what: 'Temperleme, su verilmiş çeliği sertleşme sıcaklığının altındaki bir sıcaklığa yeniden ısıtıp tutma ve ardından soğutma işlemidir. Su vermeden kalan iç gerilimi alır, gevrekliği azaltır ve parçaya tokluk kazandırır. Temper sıcaklığı, parçadan istenen sertlik ile tokluk dengesine göre seçilir.',
        when: [
          'Su verilmiş her parça: sertleştirmenin tamamlayıcısı',
          'Darbe alan parçalarda tokluğu artırmak için',
          'Parçayı istenen sertlik aralığına indirmek için',
        ],
        how: 'İki temper potamız sayesinde farklı sertlik istenen partiler birbirini beklemez; aynı gün iki ayrı sıcaklık eğrisi paralel çalışabilir. Her partinin sertliği temperleme sonrası ölçülür ve raporlanır.',
      },
      {
        slug: 'gerilim-giderme',
        name: 'Gerilim giderme',
        h1: 'Fason gerilim giderme',
        title: 'Fason Gerilim Giderme Tavlaması · Kocaeli | Kervan Heat',
        description:
          'Kaynak, talaşlı işleme ve şekillendirme sonrası fason gerilim giderme: pit-tip fırında 2,6 m boya ve Ø1200 mm çapa kadar parça. Kartepe / Kocaeli.',
        lead: 'Talaşlı işleme, kaynak veya şekillendirme sonrası parçadaki iç gerilimi azaltır.',
        what: 'Gerilim giderme, parçayı iç yapısını değiştirmeyecek bir sıcaklığa ısıtıp tutma ve yavaş soğutma işlemidir. Talaşlı işleme, kaynak veya şekillendirme sırasında biriken iç gerilimleri azaltır; böylece sonraki işlemlerde ya da kullanımda çarpılma ve çatlama riski düşer.',
        when: [
          'Kaynaklı konstrüksiyon ve gövdeler',
          'Kaba talaşlı işleme ile hassas işleme arasında',
          'Ölçü kararlılığı önemli, uzun veya ince kesitli parçalar',
        ],
        how: 'Kuyu tipi fırınlar uzun parçaları dik olarak işlemeye uygundur; 2,6 m’ye kadar boy ve Ø1200 mm’ye kadar çaptaki parçaları kabul ederiz. Isıtma ve soğutma hızı parçanın kesitine göre ayarlanır.',
      },
      {
        slug: 'normalizasyon',
        name: 'Normalizasyon',
        h1: 'Fason normalizasyon',
        title: 'Fason Normalizasyon · Kocaeli | Kervan Heat',
        description:
          'Dövme ve haddelenmiş çelik parçalara fason normalizasyon: iç yapıyı düzgünleştirir, talaşlı işleme ve sertleştirmeye hazırlar. Kartepe / Kocaeli.',
        lead: 'Dövme veya haddeleme sonrası iç yapıyı düzgünleştirir, sonraki işlemlere hazırlar.',
        what: 'Normalizasyon, çeliği dönüşüm sıcaklığının üzerine ısıtıp tuttuktan sonra durgun havada soğutma işlemidir. Dövme, haddeleme veya döküm sonrası iri ve düzensiz kalan tane yapısını inceltir ve düzgünleştirir; malzemeyi talaşlı işlemeye ve sonraki ısıl işlemlere daha öngörülebilir hâle getirir.',
        when: [
          'Dövme ve haddelenmiş ham parçalar',
          'Sertleştirme öncesi iç yapıyı homojen hâle getirmek için',
          'Mekanik özelliklerin parça boyunca dengeli olması istendiğinde',
        ],
        how: 'Parti kuyu tipi fırında ısıtılır, sıcaklıkta tutulur ve fırından alınıp havada soğutulur. Ø1200 mm çapa, 2,6 m boya ve 2,5 tona kadar parti tek seferde işlenir.',
      },
      {
        slug: 'yumusatma-tavlamasi',
        name: 'Yumuşatma tavlaması',
        h1: 'Fason yumuşatma tavlaması',
        title: 'Fason Yumuşatma Tavlaması · Kocaeli | Kervan Heat',
        description:
          'Sert gelen çeliğe fason yumuşatma tavlaması: sertliği düşürür, talaşlı işlemeyi ve soğuk şekillendirmeyi kolaylaştırır. 2,5 tona kadar parti. Kartepe / Kocaeli.',
        lead: 'Sertliği düşürür; parçanın talaşlı işlenmesini kolaylaştırır.',
        what: 'Yumuşatma tavlaması, çeliği uygun sıcaklıkta uzun süre tutup çok yavaş soğutarak sertliğini düşürme işlemidir. Sert ve işlenmesi zor malzemenin talaşlı işlenmesini kolaylaştırır, takım aşınmasını azaltır ve soğuk şekillendirmeye hazırlar.',
        when: [
          'Sert gelen hammaddeyi işlenebilir hâle getirmek için',
          'Talaşlı işleme öncesi takım aşınmasını azaltmak için',
          'Soğuk şekillendirme öncesi',
        ],
        how: 'Uzun tutma süresi ve kontrollü yavaş soğuma, kuyu tipi fırında parti hâlinde yapılır; 2,5 tona kadar parti tek seferde işlenir.',
      },
    ],
  },

  en: {
    crumbLabel: 'Breadcrumb',
    crumbHome: 'Home',
    whatTitle: 'What does it do?',
    whenTitle: 'Which parts need it?',
    howTitle: 'How we do it',
    faqTitle: 'Questions',
    otherTitle: 'Other heat treatments',
    cta: 'Get a Quote',
    faq: [
      {
        q: 'What should I send for a quote?',
        a: 'A drawing or photo of the part, the material (alloy), the hardness you need and the batch size. You can attach a drawing in the form below or write to us on WhatsApp.',
      },
      {
        q: 'Which materials do you treat?',
        a: '42CrMo and 42CrMoA as standard; other alloys on request. For a new part we run a sample first, then the series.',
      },
      {
        q: 'How is the result documented?',
        a: 'The hardness of every batch we treat is measured and reported.',
      },
    ],
    pages: [
      {
        slug: 'sertlestirme',
        name: 'Hardening (quenching)',
        h1: 'Contract hardening (quenching)',
        title: 'Contract Hardening (Quenching) · Kocaeli, Türkiye | Kervan Heat',
        description:
          'Contract hardening (quenching) in controlled-atmosphere pit furnaces: 42CrMo, 42CrMoA and other alloys, a hardness report for every batch. Kocaeli, Türkiye.',
        lead: 'The part is heated to hardening temperature in a pit furnace, then cooled under control in oil or air.',
        what: 'Hardening means heating steel to its hardening temperature, holding it there long enough and then cooling it fast. The fast cooling turns the steel’s structure into a hard one, so the part gains hardness and wear resistance. A quenched part is brittle, so it is always tempered afterwards.',
        when: [
          'Shafts, pins, bushings and gears that take wear and impact',
          'Alloy steel parts that need high strength (e.g. 42CrMo4)',
          'Machined parts that are to get their final hardness',
        ],
        how: 'The parts are set on fixtures and lowered into a controlled-atmosphere pit furnace; the atmosphere limits scaling and carbon loss at the surface. After holding at hardening temperature the batch is cooled in oil or air to suit the alloy, then tempered.',
      },
      {
        slug: 'temperleme',
        name: 'Tempering',
        h1: 'Contract tempering',
        title: 'Contract Tempering · Kocaeli, Türkiye | Kervan Heat',
        description:
          'Contract tempering of quenched parts: two tempering pots run two temperature curves in parallel on the same day, a hardness report for every batch. Kocaeli.',
        lead: 'Relieves the stress of quenching and adds toughness. With two tempering pots, two distinct temperature curves can run in parallel on the same day.',
        what: 'Tempering means reheating quenched steel to a temperature below its hardening temperature, holding it and cooling it again. It relieves the stress left by quenching, reduces brittleness and gives the part toughness. The tempering temperature is chosen for the balance of hardness and toughness the part needs.',
        when: [
          'Every quenched part: tempering completes hardening',
          'Parts that take impact and need more toughness',
          'Bringing a part down to a set hardness range',
        ],
        how: 'With our two tempering pots, batches that need different hardness do not wait for each other: two temperature curves can run in parallel on the same day. The hardness of every batch is measured and reported after tempering.',
      },
      {
        slug: 'gerilim-giderme',
        name: 'Stress relieving',
        h1: 'Contract stress relieving',
        title: 'Contract Stress Relieving · Kocaeli, Türkiye | Kervan Heat',
        description:
          'Contract stress relieving after welding, machining and forming: parts up to 2.6 m long and Ø1200 mm in pit furnaces. Kartepe, Kocaeli, Türkiye.',
        lead: 'Reduces the internal stress left in a part by machining, welding or forming.',
        what: 'Stress relieving means heating a part to a temperature that does not change its structure, holding it and cooling it slowly. It reduces the internal stress built up by machining, welding or forming, which lowers the risk of distortion and cracking in later steps or in service.',
        when: [
          'Welded fabrications and housings',
          'Between rough machining and finish machining',
          'Long or thin-walled parts where dimensional stability matters',
        ],
        how: 'Pit furnaces suit long parts treated upright; we take parts up to 2.6 m long and up to Ø1200 mm in diameter. Heating and cooling rates are set for the part’s section.',
      },
      {
        slug: 'normalizasyon',
        name: 'Normalising',
        h1: 'Contract normalising',
        title: 'Contract Normalising · Kocaeli, Türkiye | Kervan Heat',
        description:
          'Contract normalising of forged and rolled steel parts: evens out the structure and prepares the part for machining and hardening. Kocaeli, Türkiye.',
        lead: 'Evens out the structure after forging or rolling and prepares the part for the next steps.',
        what: 'Normalising means heating steel above its transformation temperature, holding it and cooling it in still air. It refines and evens out the coarse, uneven grain left by forging, rolling or casting, so the material behaves more predictably in machining and in later heat treatment.',
        when: [
          'Forged and rolled blanks',
          'Making the structure uniform before hardening',
          'Parts that need even mechanical properties throughout',
        ],
        how: 'The batch is heated and held in a pit furnace, then taken out and cooled in air. Batches up to Ø1200 mm, 2.6 m long and 2.5 t are treated in one load.',
      },
      {
        slug: 'yumusatma-tavlamasi',
        name: 'Soft annealing',
        h1: 'Contract soft annealing',
        title: 'Contract Soft Annealing · Kocaeli, Türkiye | Kervan Heat',
        description:
          'Contract soft annealing of hard steel: lowers hardness, makes machining and cold forming easier. Batches up to 2.5 t in pit furnaces. Kocaeli, Türkiye.',
        lead: 'Lowers hardness so the part is easier to machine.',
        what: 'Soft annealing means holding steel at a suitable temperature for a long time and cooling it very slowly to lower its hardness. It makes hard material easier to machine, reduces tool wear and prepares the steel for cold forming.',
        when: [
          'Making hard stock machinable',
          'Reducing tool wear before machining',
          'Before cold forming',
        ],
        how: 'The long hold and the slow, controlled cooling are done batch by batch in a pit furnace; batches up to 2.5 t are treated in one load.',
      },
    ],
  },
};
