/**
 * Site copy in English and Arabic.
 * Facts and figures are taken from the current solbmisr.com site.
 */

const phones = {
  sales: [
    { label: '0111 771 1099', tel: '+201117711099' },
    { label: '02 2813 9800', tel: '+20228139800' },
    { label: '02 2813 9801', tel: '+20228139801' },
    { label: '02 2813 9802', tel: '+20228139802' },
  ],
  factory: [
    { label: '062 323 0811', tel: '+20623230811' },
    { label: '062 323 0808', tel: '+20623230808' },
    { label: '062 323 0805', tel: '+20623230805' },
    { label: '062 323 0809', tel: '+20623230809' },
    { label: '062 323 0817', tel: '+20623230817' },
  ],
}

const email = 'info@suezsteel.com'
const mapUrl = 'https://www.google.com/maps/search/?api=1&query=Suez+Steel+Company+Attaka+Suez'

const en = {
  meta: { title: 'Suez Steel — Website Concept' },

  /* Short labels shown inside the cursor. */
  ui: { view: 'View', play: 'Play' },

  nav: {
    links: [
      { id: '#about', label: 'About' },
      { id: '#process', label: 'Process' },
      { id: '#products', label: 'Products' },
      { id: '#story', label: 'Our story' },
      { id: '#certificates', label: 'Certificates' },
    ],
    cta: 'Contact us',
    lang: 'العربية',
    menu: 'Menu',
    close: 'Close',
  },

  hero: {
    eyebrow: 'Solb Misr Group · Suez Steel Company',
    title: ['Forged in Suez.'],
    accent: 'Built to last.',
    text: 'An integrated steel complex that turns iron ore into finished steel — 2.2 million tons of rebars, wire rods and billets every year, made to international standards.',
    primary: 'Explore our products',
    secondary: 'Watch the RM3 opening',
    facts: [
      { k: 'Established', v: '1997' },
      { k: 'Location', v: 'Attaka, Suez' },
      { k: 'Certified', v: 'ISO · CARES' },
    ],
    scroll: 'Scroll',
  },

  marquee: ['Rebars', 'Wire rod coils', 'Billets', 'Spools', 'Cut & bend', 'DRI', 'Dolomite'],

  about: {
    label: 'Who we are',
    statement:
      'Solb Misr is an Egyptian steel group producing a wide range of steel products to international standards. It operates through Suez Steel Company — an integrated complex that makes steel from raw material.',
    p1: 'Through its collaboration with top-notch equipment and raw material suppliers, Solb Misr offers infallible quality to its customers. Steel is a demanding and competitive industry, so the company invests continuously in its plants and its people to keep pace with evolving market demands.',
    p2: 'That commitment to continuous improvement has made Solb Misr the go-to steel supplier for local and regional clients — a company of dedicated professionals committed to quality products, efficient processes and continuous development.',
    caption: 'Rolling Mill 3 — Suez governorate',
    groupTitle: 'One group. Three names.',
    group: [
      {
        key: 'solbmisr',
        role: 'Holding group',
        name: 'Solb Misr',
        text: 'Holding group and owner of Suez Steel Co., producing all types of steel products including rebars, wire rods, spools and a cut & bend portfolio.',
      },
      {
        key: 'suezsteel',
        role: 'Integrated complex',
        name: 'Suez Steel Co.',
        text: 'An integrated steel complex comprising a DRI plant, two melting shops and three rolling mills, plus the supporting factories that complete the production cycle.',
      },
      {
        key: 'hadidna',
        role: 'Our trademark',
        name: 'Hadidna',
        text: 'The trademark for all our steel products, ensuring the best world-class quality standards.',
      },
    ],
  },

  capacity: {
    label: 'Capacity',
    title: 'An integrated complex, measured in millions of tons.',
    unit: 'tons / year',
    items: [
      {
        value: 2.1,
        decimals: 1,
        suffix: 'M',
        title: 'Direct reduction',
        note: 'One direct reduction plant feeding hot and cold DRI to the melt shops.',
      },
      {
        value: 2.1,
        decimals: 1,
        suffix: 'M',
        title: 'Steel melting',
        note: 'Two melting shops with electric arc furnaces and continuous casting.',
      },
      {
        value: 2.2,
        decimals: 1,
        suffix: 'M',
        title: 'Rolling',
        note: 'Three rolling mills producing rebars, wire rod coils and spools.',
      },
      {
        value: 300,
        decimals: 0,
        suffix: 'K',
        title: 'Cut & bend',
        note: 'Cut and bent bars, delivered just in time to the construction site.',
      },
    ],
    foot: 'All plants are located in Suez governorate, Egypt.',
  },

  process: {
    label: 'Plants & process',
    title: 'From iron ore to finished steel.',
    hint: 'Keep scrolling',
    steps: [
      {
        key: 'reduction',
        title: 'Direct reduction',
        text: 'Steelmaking starts here. Natural gas is reformed into carbon monoxide and hydrogen, which react with iron ore inside the reactor and reduce it to direct reduced iron. Hot DRI is fed straight to the melt shop to save energy.',
        facts: [
          { k: 'Output', v: 'Hot & cold DRI' },
          { k: 'Commissioned', v: '2013 – 2014' },
        ],
      },
      {
        key: 'melting',
        title: 'Melting & refining',
        text: 'DRI and scrap are charged into electric arc furnaces and melted with electric and chemical energy. The molten steel is tapped into a ladle and refined in the ladle furnace, where ferroalloys bring it to the exact grade required.',
        facts: [
          { k: 'Melt shops', v: '2' },
          { k: 'Capacity', v: '2.1M t / year' },
        ],
      },
      {
        key: 'casting',
        title: 'Continuous casting',
        text: 'The ladle moves to the continuous casting machine, where the steel is cast through moulds into billets — the semi-finished product that feeds the rolling mills.',
        facts: [
          { k: 'Square billets', v: '130 – 200 mm' },
          { k: 'Round billets', v: '220 – 400 mm' },
        ],
      },
      {
        key: 'rolling',
        title: 'Rolling',
        text: 'Billets are reheated to 1,100 °C, then pass through vertical and horizontal stands that roll them into rebars, wire rod coils and spools.',
        facts: [
          { k: 'Rolling mills', v: '3' },
          { k: 'Capacity', v: '2.2M t / year' },
        ],
      },
      {
        key: 'cutbend',
        title: 'Cut & bend',
        text: 'Supplied by MEP Group of Italy, the cut and bend plant shapes bars to contractors’ blueprints and delivers them just in time to the construction site.',
        facts: [
          { k: 'Bar sizes', v: '6 – 40 mm' },
          { k: 'Capacity', v: '300K t / year' },
        ],
      },
    ],
  },

  products: {
    label: 'Products',
    title: 'Steel for every structure.',
    intro: 'Six product lines, all keeping pace with Egyptian and international standards.',
    view: 'View details',
    specs: 'Specifications',
    quote: 'Request a quote',
    close: 'Close',
    items: [
      {
        key: 'rebars',
        name: 'Rebars',
        short: 'Hot-rolled reinforcing bars for concrete.',
        chip: '8 – 40 mm',
        desc: 'Rolling Mill 3 produces reinforcing bars up to 40 mm using advanced techniques that reduce production cost — including endless rolling with an integrated billet welding machine.',
        specs: [
          { k: 'Sizes', v: 'R8 – R40' },
          { k: 'Lengths', v: '6 – 24 m' },
          { k: 'Bundle weight', v: '2,000 kg' },
          { k: 'Features', v: 'Weldable · High stress · High ductility · Earthquake resistant' },
        ],
        listTitle: 'Common standards',
        list: ['ES 262-2:2015', 'ISO 6935-2:2007', 'BS 4449:2005', 'ASTM A615', 'ASTM A706', 'DIN 488:2009', 'JIS G 3112:2010', 'SASO 02:1992'],
      },
      {
        key: 'coils',
        name: 'Wire rod coils',
        short: 'Plain wire rod, supplied in coils.',
        chip: '5.5 – 16 mm',
        desc: 'Plain wire rod coils from 5.5 to 16 mm, produced to Egyptian and international standards with tight dimensional tolerances.',
        specs: [
          { k: 'Sizes', v: 'P5.5 – P16' },
          { k: 'Diameter tolerance', v: '± 0.4 mm' },
          { k: 'Coil weight', v: '1,500 – 2,000 kg' },
          { k: 'Tying', v: '4 tying wires of 7 mm' },
        ],
        listTitle: 'Common standards',
        list: ['ES 262-1:2015', 'ISO 6935-1:2007', 'ASTM A510', 'DIN 17100', 'GOST 380:2005', 'JIS G 3112:2010'],
      },
      {
        key: 'spool',
        name: 'Spools',
        short: 'Rebar wound in compact spools.',
        chip: '8 – 16 mm',
        desc: 'Rebar in compact spools, wound to European and international standards in diameters from 8 to 16 mm.',
        specs: [
          { k: 'Spool weight', v: '1,500 – 2,000 kg' },
          { k: 'Inner diameter', v: '850 mm' },
          { k: 'Height', v: '800 mm' },
          { k: 'Tying', v: '4 steel straps of 30 mm' },
        ],
        listTitle: 'Common standards',
        list: ['ES 262-2:2015', 'ISO 6935-2:2007', 'BS 4449:2005', 'ASTM A615', 'ASTM A706', 'DIN 488:2009'],
      },
      {
        key: 'billets',
        name: 'Billets',
        short: 'Continuously cast square and round billets.',
        chip: '130 – 200 mm',
        desc: 'Molten steel from ultra-high-power electric arc furnaces is cast on multi-strand continuous casting machines into low, medium and high carbon billets.',
        specs: [
          { k: 'Square sections', v: '130 · 150 · 165 · 200 mm' },
          { k: 'Round sections', v: '220 · 280 · 350 · 400 mm' },
          { k: 'Lengths', v: '4 – 14 m' },
          { k: 'Grades', v: 'AISI 1006 – 1045 · St3 – St6' },
        ],
        listTitle: 'Common standards',
        list: ['AISI / SAE', 'GOST 380-2005'],
      },
      {
        key: 'cutbend',
        name: 'Cut & bend',
        short: 'Cut and bent bars, delivered just in time.',
        chip: '6 – 40 mm',
        desc: 'Shapes and stirrups in the required lengths and bends, produced on automated lines and delivered to site according to the contractor’s blueprints and schedule.',
        specs: [
          { k: 'Bar sizes', v: '6 – 40 mm' },
          { k: 'Delivery', v: 'Just in time, to site' },
          { k: 'Equipment', v: 'MEP Group, Italy' },
          { k: 'Capacity', v: '300,000 tons / year' },
        ],
        listTitle: 'Advantages to contractors',
        list: ['Exact steel consumption known upfront', 'Delivery dates chosen to need', 'Deliveries can be rescheduled', 'No on-site processing or storage'],
      },
      {
        key: 'dolomite',
        name: 'Dolomitic quicklime',
        short: 'Burnt dolomite for steelmaking and beyond.',
        chip: '0 – 50 mm',
        desc: 'Lime made from high-quality dolomitic limestone containing 40% to 44% magnesium carbonate, burnt in a high-technology kiln.',
        specs: [
          { k: 'Magnesium oxide (MgO)', v: 'Typical 32%' },
          { k: 'Calcium oxide (CaO)', v: 'Typical 54%' },
          { k: 'Silicon oxide (SiO₂)', v: '1% max' },
          { k: 'Size', v: 'Bulk, 0 – 50 mm' },
        ],
        listTitle: 'Applications',
        list: ['Iron and steel making', 'Environmental applications', 'Wastewater treatment', 'Heat refractories', 'Magnesium production'],
      },
    ],
  },

  milestone: {
    label: 'Milestone',
    date: '5 November 2019',
    title: 'The biggest rolling mill in the Middle East.',
    text: 'Rolling Mill 3 was inaugurated by President Abdel Fattah El-Sisi during a full tour of the complex. With an annual capacity of 1.4 million tons, it lifted the group’s total to 2.2 million tons of rebars, wire rods and billets — making it the second-biggest integrated steel complex in Egypt.',
    stats: [
      { v: '1.4M', k: 'tons / year — Rolling Mill 3' },
      { v: '2.2M', k: 'tons / year — group total' },
      { v: 'No. 2', k: 'integrated steel complex in Egypt' },
    ],
    cta: 'Watch the inauguration',
  },

  history: {
    label: 'Our story',
    title: 'Built stage by stage.',
    intro: 'From a single melt shop to a fully integrated steel complex.',
    items: [
      { year: '1997', title: 'Founded in Suez', text: 'Suez Steel Company is established in the Attaka Industrial Zone, Suez.' },
      { year: '2006', title: 'A new direction', text: 'New ownership sets out to transform the melt shop into a fully integrated steel complex.' },
      { year: '2008', title: 'Solb Misr is formed', text: 'The holding company — previously Red Sea Steel — is established and the transformation begins.' },
      { year: '2009', title: 'Rolling Mill 1', text: 'Rolling Mill 1 is commissioned and a melt shop revamp lifts capacity from 600,000 to 800,000 tons a year.' },
      { year: '2011', title: 'Rolling Mill 2', text: 'Rolling Mill 2 starts up with a capacity of 450,000 tons a year.' },
      { year: '2013', title: 'Fully integrated', text: 'The Direct Reduction Plant and Steel Melting Plant 2 come on stream — capacity reaches 2 million tons of steel a year.' },
      { year: '2018', title: 'Cut & bend', text: 'The cut and bend division launches, producing shapes and stirrups to order.' },
      { year: '2019', title: 'Rolling Mill 3', text: 'Presidential inauguration of Rolling Mill 3, with a capacity of 1.4 million tons a year.' },
      { year: '2021', title: 'CARES certified', text: 'Suez Steel earns CARES certification for its billets, bars and coils.' },
    ],
  },

  vision: {
    label: 'Vision & mission',
    quote:
      'Sustainable growth in the steel industry, in the region and globally — through fully integrated, environment-friendly and advanced steel manufacturing.',
    pillars: [
      { title: 'People', text: 'Continuous investment in human capital and development.' },
      { title: 'Excellence', text: 'Relentless improvement in processes, systems, quality and efficiency.' },
      { title: 'Partnership', text: 'Long-term relationships with stakeholders, built on fairness and transparency.' },
      { title: 'Community', text: 'Social responsibility programmes and a lasting commitment to the environment.' },
    ],
  },

  certs: {
    label: 'Certificates',
    title: 'Certified at every stage.',
    intro: 'An integrated management system certified by SGS and EGAC, with product certification from CARES.',
    isoBy: 'SGS · EGAC',
    iso: [
      { code: 'ISO 9001:2015', name: 'Quality management system' },
      { code: 'ISO 14001:2015', name: 'Environmental management system' },
      { code: 'ISO 45001:2018', name: 'Safety management system' },
      { code: 'ISO 50001:2018', name: 'Energy management system' },
      { code: 'ISO/IEC 17025', name: 'Testing and calibration laboratories' },
    ],
    caresTitle: 'CARES certified',
    caresSince: 'Since 2021',
    cares: [
      { code: 'ISO 9001:2015', text: 'Quality management for continuously cast billets, and hot rolled bar and wire rod for the reinforcement of concrete.' },
      { code: 'BS 4449:2005', text: 'Grade B500B bars 10 – 32 mm, grade B500C bars 8 – 40 mm, and plain round coil 6 – 12 mm.' },
      { code: 'ASTM A615 / A706', text: 'Grade 60 bars from 10 to 32 mm.' },
    ],
  },

  contact: {
    label: 'Contact',
    title: ['Let’s talk', 'steel.'],
    text: 'Have a question about our products or a project in mind? Our sales team is one call away.',
    sales: 'Sales department',
    factory: 'Factory office',
    emailLabel: 'Email',
    hoursLabel: 'Opening hours',
    hours: 'Sunday – Thursday\n8:00 AM – 4:30 PM',
    addressLabel: 'Address',
    address: 'Attaka Industrial Zone\nSuez, Egypt',
    emailCta: 'Email us',
    mapCta: 'Find us on the map',
  },

  footer: {
    tagline: 'An integrated steel complex in Suez, Egypt — part of Solb Misr Group.',
    wordmark: 'Suez Steel',
    explore: 'Explore',
    productsTitle: 'Products',
    contactTitle: 'Contact',
    rights: '© 2026 Suez Steel. All rights reserved.',
    concept: 'Unofficial design concept — not the company’s official website.',
    top: 'Back to top',
  },
}

const ar = {
  meta: { title: 'السويس للصلب — تصوّر مقترح للموقع' },

  ui: { view: 'عرض', play: 'تشغيل' },

  nav: {
    links: [
      { id: '#about', label: 'من نحن' },
      { id: '#process', label: 'مراحل الإنتاج' },
      { id: '#products', label: 'المنتجات' },
      { id: '#story', label: 'مسيرتنا' },
      { id: '#certificates', label: 'الشهادات' },
    ],
    cta: 'اتصل بنا',
    lang: 'English',
    menu: 'القائمة',
    close: 'إغلاق',
  },

  hero: {
    eyebrow: 'مجموعة صلب مصر · شركة السويس للصلب',
    title: ['صُنع في السويس.'],
    accent: 'ليبقى لأجيال.',
    text: 'مجمع متكامل لصناعة الصلب يحوّل خام الحديد إلى منتج نهائي — 2.2 مليون طن سنويًا من حديد التسليح واللفائف والبيليت وفق المعايير الدولية.',
    primary: 'استكشف منتجاتنا',
    secondary: 'شاهد افتتاح مصنع الدرفلة 3',
    facts: [
      { k: 'التأسيس', v: '1997' },
      { k: 'الموقع', v: 'عتاقة، السويس' },
      { k: 'الاعتمادات', v: 'ISO · CARES' },
    ],
    scroll: 'مرّر للأسفل',
  },

  marquee: ['حديد التسليح', 'لفائف الصلب', 'البيليت', 'البكر', 'القطع والثني', 'الحديد المختزل', 'الدولوميت'],

  about: {
    label: 'من نحن',
    statement:
      'صلب مصر مجموعة مصرية تنتج تشكيلة واسعة من منتجات الصلب وفق المعايير الدولية، وتعمل من خلال شركة السويس للصلب — مجمع متكامل يصنع الصلب من المواد الخام.',
    p1: 'بتعاونها مع أفضل موردي المعدات والمواد الخام على مستوى العالم، توفّر صلب مصر لعملائها أعلى مستويات الجودة. ولأن صناعة الصلب شديدة التنافسية، تنتهج الشركة سياسة الاستثمار المستمر في مصانعها وفي العنصر البشري لتواكب متطلبات السوق المتنامية.',
    p2: 'بفضل هذا الالتزام بالتطوير المستمر أصبحت صلب مصر المورّد المفضّل للعملاء محليًا وإقليميًا — شركة تضم نخبة من المتخصصين الملتزمين بجودة المنتج وكفاءة عمليات الإنتاج والتطوير المستمر.',
    caption: 'مصنع الدرفلة 3 — محافظة السويس',
    groupTitle: 'مجموعة واحدة. ثلاثة أسماء.',
    group: [
      {
        key: 'solbmisr',
        role: 'المجموعة القابضة',
        name: 'صلب مصر',
        text: 'مجموعة مصرية مالكة لشركة السويس للصلب، تنتج كافة منتجات الصلب من الأطوال واللفائف والبكر ومنتجات القطع والثني.',
      },
      {
        key: 'suezsteel',
        role: 'المجمع المتكامل',
        name: 'السويس للصلب',
        text: 'مجمع متكامل لإنتاج الصلب يضم مصنعًا للاختزال المباشر ومصنعين للصهر وثلاثة مصانع للدرفلة، إضافة إلى المصانع المساعدة التي تُتمّ دورة الإنتاج.',
      },
      {
        key: 'hadidna',
        role: 'علامتنا التجارية',
        name: 'حديدنا',
        text: 'العلامة التجارية لمنتجات الشركة، وضمان الجودة العالمية لكل منتج يحمل هذه العلامة.',
      },
    ],
  },

  capacity: {
    label: 'الطاقة الإنتاجية',
    title: 'مجمع متكامل يُقاس بملايين الأطنان.',
    unit: 'طن / سنويًا',
    items: [
      {
        value: 2.1,
        decimals: 1,
        suffix: 'مليون',
        title: 'الاختزال المباشر',
        note: 'مصنع للاختزال المباشر يغذّي مصانع الصهر بالحديد المختزل الساخن والبارد.',
      },
      {
        value: 2.1,
        decimals: 1,
        suffix: 'مليون',
        title: 'صهر الصلب',
        note: 'مصنعان للصهر بأفران القوس الكهربائي وماكينات الصب المستمر.',
      },
      {
        value: 2.2,
        decimals: 1,
        suffix: 'مليون',
        title: 'الدرفلة',
        note: 'ثلاثة مصانع للدرفلة تنتج حديد التسليح واللفائف والبكر.',
      },
      {
        value: 300,
        decimals: 0,
        suffix: 'ألف',
        title: 'القطع والثني',
        note: 'حديد مقطوع ومشكّل يصل إلى موقع الإنشاء في موعده تمامًا.',
      },
    ],
    foot: 'جميع المصانع تقع في محافظة السويس، مصر.',
  },

  process: {
    label: 'المصانع ومراحل الإنتاج',
    title: 'من خام الحديد إلى الصلب.',
    hint: 'واصل التمرير',
    steps: [
      {
        key: 'reduction',
        title: 'الاختزال المباشر',
        text: 'من هنا تبدأ صناعة الصلب. يُحوَّل الغاز الطبيعي إلى أول أكسيد الكربون والهيدروجين ليتفاعلا مع خام الحديد داخل المفاعل ويحوّلاه إلى حديد مختزل. ويُنقل الحديد المختزل ساخنًا مباشرة إلى مصنع الصهر لتوفير الطاقة.',
        facts: [
          { k: 'المنتج', v: 'حديد مختزل ساخن وبارد' },
          { k: 'بدء التشغيل', v: '2013 – 2014' },
        ],
      },
      {
        key: 'melting',
        title: 'الصهر والتنقية',
        text: 'يُشحن الحديد المختزل والخردة في أفران القوس الكهربائي ويُصهران بالطاقة الكهربائية والكيميائية. ثم يُصب الصلب المنصهر في البوتقة ويُعالج في فرن البوتقة، حيث تُضاف السبائك الحديدية للوصول إلى التركيب الكيميائي المطلوب.',
        facts: [
          { k: 'مصانع الصهر', v: '2' },
          { k: 'الطاقة الإنتاجية', v: '2.1 مليون طن / سنويًا' },
        ],
      },
      {
        key: 'casting',
        title: 'الصب المستمر',
        text: 'تنتقل البوتقة إلى ماكينة الصب المستمر، حيث يُصب الصلب عبر القوالب ليتشكّل البيليت — المنتج نصف المصنّع الذي يغذّي مصانع الدرفلة.',
        facts: [
          { k: 'بيليت مربع', v: '130 – 200 مم' },
          { k: 'بيليت دائري', v: '220 – 400 مم' },
        ],
      },
      {
        key: 'rolling',
        title: 'الدرفلة',
        text: 'يُعاد تسخين البيليت حتى 1100 درجة مئوية، ثم يمر عبر الدرافيل الرأسية والأفقية ليخرج حديد تسليح ولفائف وبكرًا.',
        facts: [
          { k: 'مصانع الدرفلة', v: '3' },
          { k: 'الطاقة الإنتاجية', v: '2.2 مليون طن / سنويًا' },
        ],
      },
      {
        key: 'cutbend',
        title: 'القطع والثني',
        text: 'مصنع القطع والثني المورَّد من مجموعة MEP الإيطالية يشكّل الحديد وفق مخططات المقاول ويسلّمه إلى موقع الإنشاء في موعده تمامًا.',
        facts: [
          { k: 'الأقطار', v: '6 – 40 مم' },
          { k: 'الطاقة الإنتاجية', v: '300 ألف طن / سنويًا' },
        ],
      },
    ],
  },

  products: {
    label: 'المنتجات',
    title: 'صلب لكل منشأة.',
    intro: 'ستة خطوط إنتاج تواكب جميعها المواصفات المصرية والدولية.',
    view: 'عرض التفاصيل',
    specs: 'المواصفات',
    quote: 'اطلب عرض سعر',
    close: 'إغلاق',
    items: [
      {
        key: 'rebars',
        name: 'حديد التسليح',
        short: 'أسياخ تسليح الخرسانة المدرفلة على الساخن.',
        chip: '8 – 40 مم',
        desc: 'ينتج مصنع الدرفلة 3 حديد التسليح حتى قطر 40 مم بتقنيات متقدمة تخفّض تكلفة الإنتاج، منها الدرفلة المتصلة باستخدام ماكينة لحام البيليت المدمجة.',
        specs: [
          { k: 'الأقطار', v: 'R8 – R40' },
          { k: 'الأطوال', v: '6 – 24 مترًا' },
          { k: 'وزن الربطة', v: '2000 كجم' },
          { k: 'الخصائص', v: 'قابل للحام · عالي المقاومة · عالي الممطولية · مقاوم للزلازل' },
        ],
        listTitle: 'المواصفات القياسية الشائعة',
        list: ['ES 262-2:2015', 'ISO 6935-2:2007', 'BS 4449:2005', 'ASTM A615', 'ASTM A706', 'DIN 488:2009', 'JIS G 3112:2010', 'SASO 02:1992'],
      },
      {
        key: 'coils',
        name: 'لفائف الصلب',
        short: 'لفائف حديد التسليح الأملس.',
        chip: '5.5 – 16 مم',
        desc: 'لفائف حديد التسليح الأملس بأقطار من 5.5 إلى 16 مم، تُنتج وفق المواصفات المصرية والدولية وبتفاوتات أبعاد دقيقة.',
        specs: [
          { k: 'الأقطار', v: 'P5.5 – P16' },
          { k: 'تفاوت القطر', v: '± 0.4 مم' },
          { k: 'وزن اللفة', v: '1500 – 2000 كجم' },
          { k: 'الربط', v: '4 أسلاك ربط قطر 7 مم' },
        ],
        listTitle: 'المواصفات القياسية الشائعة',
        list: ['ES 262-1:2015', 'ISO 6935-1:2007', 'ASTM A510', 'DIN 17100', 'GOST 380:2005', 'JIS G 3112:2010'],
      },
      {
        key: 'spool',
        name: 'بكر حديد التسليح',
        short: 'حديد تسليح ملفوف على بكر مدمج.',
        chip: '8 – 16 مم',
        desc: 'حديد تسليح على هيئة بكر مدمج وفق المعايير الأوروبية والدولية، بأقطار من 8 إلى 16 مم.',
        specs: [
          { k: 'وزن البكرة', v: '1500 – 2000 كجم' },
          { k: 'القطر الداخلي', v: '850 مم' },
          { k: 'الارتفاع', v: '800 مم' },
          { k: 'الربط', v: '4 أشرطة صلب بعرض 30 مم' },
        ],
        listTitle: 'المواصفات القياسية الشائعة',
        list: ['ES 262-2:2015', 'ISO 6935-2:2007', 'BS 4449:2005', 'ASTM A615', 'ASTM A706', 'DIN 488:2009'],
      },
      {
        key: 'billets',
        name: 'البيليت',
        short: 'بيليت مربع ودائري بالصب المستمر.',
        chip: '130 – 200 مم',
        desc: 'يُنتج الصلب المنصهر في أفران القوس الكهربائي فائقة القدرة، ثم يُصب في ماكينات الصب المستمر متعددة الخطوط لإنتاج بيليت منخفض ومتوسط وعالي الكربون.',
        specs: [
          { k: 'المقاطع المربعة', v: '130 · 150 · 165 · 200 مم' },
          { k: 'المقاطع الدائرية', v: '220 · 280 · 350 · 400 مم' },
          { k: 'الأطوال', v: '4 – 14 مترًا' },
          { k: 'الرتب', v: 'AISI 1006 – 1045 · St3 – St6' },
        ],
        listTitle: 'المواصفات القياسية الشائعة',
        list: ['AISI / SAE', 'GOST 380-2005'],
      },
      {
        key: 'cutbend',
        name: 'القطع والثني',
        short: 'حديد مقطوع ومشكّل يصلك في موعده.',
        chip: '6 – 40 مم',
        desc: 'أشكال وكانات بالأطوال والانحناءات المطلوبة، تُنتج على خطوط آلية وتُسلَّم إلى الموقع وفق مخططات المقاول وجدوله الزمني.',
        specs: [
          { k: 'الأقطار', v: '6 – 40 مم' },
          { k: 'التسليم', v: 'في الموعد المحدد، إلى الموقع' },
          { k: 'المعدات', v: 'مجموعة MEP، إيطاليا' },
          { k: 'الطاقة الإنتاجية', v: '300,000 طن / سنويًا' },
        ],
        listTitle: 'المزايا للمقاولين',
        list: ['معرفة استهلاك الحديد بدقة منذ البداية', 'اختيار مواعيد التسليم حسب الحاجة', 'إمكانية إعادة جدولة التسليم', 'لا حاجة لمساحات تشغيل أو تخزين بالموقع'],
      },
      {
        key: 'dolomite',
        name: 'الجير الدولوميتي',
        short: 'دولوميت محروق لصناعة الصلب وغيرها.',
        chip: '0 – 50 مم',
        desc: 'جير يُصنع من حجر دولوميتي عالي الجودة يحتوي على 40% إلى 44% من كربونات الماغنسيوم، ويُحرق في فرن عالي التقنية.',
        specs: [
          { k: 'أكسيد الماغنسيوم (MgO)', v: 'نموذجيًا 32%' },
          { k: 'أكسيد الكالسيوم (CaO)', v: 'نموذجيًا 54%' },
          { k: 'أكسيد السيليكون (SiO₂)', v: '1% كحد أقصى' },
          { k: 'الحجم', v: 'سائب، 0 – 50 مم' },
        ],
        listTitle: 'الاستخدامات',
        list: ['صناعة الحديد والصلب', 'التطبيقات البيئية', 'معالجة مياه الصرف', 'إنتاج الحراريات', 'إنتاج الماغنسيوم'],
      },
    ],
  },

  milestone: {
    label: 'محطة فارقة',
    date: '5 نوفمبر 2019',
    title: 'أكبر مصنع لدرفلة الحديد في الشرق الأوسط.',
    text: 'افتتح السيد الرئيس عبد الفتاح السيسي مصنع الدرفلة 3 خلال جولة تفقدية شملت جميع مراحل الإنتاج. وبطاقة إنتاجية 1.4 مليون طن سنويًا، ارتفع إجمالي طاقة المجموعة إلى 2.2 مليون طن من حديد الأطوال واللفائف والبيليت — ليصبح ثاني أكبر مجمع متكامل للحديد والصلب في مصر.',
    stats: [
      { v: '1.4', k: 'مليون طن سنويًا — مصنع الدرفلة 3' },
      { v: '2.2', k: 'مليون طن سنويًا — إجمالي المجموعة' },
      { v: 'الثاني', k: 'بين مجمعات الصلب المتكاملة في مصر' },
    ],
    cta: 'شاهد فيديو الافتتاح',
  },

  history: {
    label: 'مسيرتنا',
    title: 'بُني مرحلة بعد مرحلة.',
    intro: 'من مصنع صهر واحد إلى مجمع متكامل لصناعة الصلب.',
    items: [
      { year: '1997', title: 'التأسيس في السويس', text: 'تأسيس شركة السويس للصلب في المنطقة الصناعية بعتاقة، السويس.' },
      { year: '2006', title: 'اتجاه جديد', text: 'بدء خطة تحويل مصنع الصهر إلى مجمع متكامل لصناعة الصلب.' },
      { year: '2008', title: 'تأسيس صلب مصر', text: 'تأسيس الشركة القابضة — البحر الأحمر للصلب سابقًا — وانطلاق أعمال التطوير.' },
      { year: '2009', title: 'مصنع الدرفلة 1', text: 'تشغيل مصنع الدرفلة 1 وتطوير مصنع الصهر لترتفع طاقته من 600 ألف إلى 800 ألف طن سنويًا.' },
      { year: '2011', title: 'مصنع الدرفلة 2', text: 'بدء تشغيل مصنع الدرفلة 2 بطاقة 450 ألف طن سنويًا.' },
      { year: '2013', title: 'تكامل الإنتاج', text: 'تشغيل مصنع الاختزال المباشر ومصنع الصهر 2 — والطاقة الإنتاجية تبلغ 2 مليون طن صلب سنويًا.' },
      { year: '2018', title: 'القطع والثني', text: 'انطلاق قسم القطع والثني لإنتاج الأشكال والكانات حسب الطلب.' },
      { year: '2019', title: 'مصنع الدرفلة 3', text: 'الافتتاح الرئاسي لمصنع الدرفلة 3 بطاقة 1.4 مليون طن سنويًا.' },
      { year: '2021', title: 'شهادات CARES', text: 'حصول السويس للصلب على شهادات CARES للبيليت والأسياخ واللفائف.' },
    ],
  },

  vision: {
    label: 'الرؤية والرسالة',
    quote:
      'نمو مستدام في صناعة الصلب إقليميًا وعالميًا — عبر تصنيع متكامل ومتطور وصديق للبيئة.',
    pillars: [
      { title: 'الإنسان', text: 'استثمار مستمر في رأس المال البشري وتنميته.' },
      { title: 'التميّز', text: 'تطوير لا يتوقف في العمليات والأنظمة والجودة والكفاءة.' },
      { title: 'الشراكة', text: 'علاقات طويلة الأمد مع أصحاب المصلحة أساسها العدالة والشفافية.' },
      { title: 'المجتمع', text: 'برامج للمسؤولية المجتمعية والتزام دائم بحماية البيئة.' },
    ],
  },

  certs: {
    label: 'الشهادات',
    title: 'اعتماد في كل مرحلة.',
    intro: 'نظام إدارة متكامل معتمد من SGS و EGAC، وشهادات مطابقة المنتج من منظمة CARES.',
    isoBy: 'SGS · EGAC',
    iso: [
      { code: 'ISO 9001:2015', name: 'نظام إدارة الجودة' },
      { code: 'ISO 14001:2015', name: 'نظام إدارة البيئة' },
      { code: 'ISO 45001:2018', name: 'نظام إدارة السلامة' },
      { code: 'ISO 50001:2018', name: 'نظام إدارة الطاقة' },
      { code: 'ISO/IEC 17025', name: 'اعتماد معامل الاختبار والمعايرة' },
    ],
    caresTitle: 'شهادات CARES',
    caresSince: 'منذ 2021',
    cares: [
      { code: 'ISO 9001:2015', text: 'نظام إدارة الجودة لإنتاج البيليت بالصب المستمر وأسياخ ولفائف تسليح الخرسانة المدرفلة على الساخن.' },
      { code: 'BS 4449:2005', text: 'أسياخ رتبة B500B بأقطار 10 – 32 مم، ورتبة B500C بأقطار 8 – 40 مم، ولفائف ملساء 6 – 12 مم.' },
      { code: 'ASTM A615 / A706', text: 'أسياخ رتبة Grade 60 بأقطار من 10 إلى 32 مم.' },
    ],
  },

  contact: {
    label: 'اتصل بنا',
    title: ['لنتحدث عن', 'الصلب.'],
    text: 'لديك سؤال عن منتجاتنا أو مشروع قادم؟ فريق المبيعات على بُعد مكالمة.',
    sales: 'قسم المبيعات',
    factory: 'مكتب المصنع',
    emailLabel: 'البريد الإلكتروني',
    hoursLabel: 'ساعات العمل',
    hours: 'الأحد – الخميس\n8:00 ص – 4:30 م',
    addressLabel: 'العنوان',
    address: 'المنطقة الصناعية بعتاقة\nالسويس، مصر',
    emailCta: 'راسلنا',
    mapCta: 'موقعنا على الخريطة',
  },

  footer: {
    tagline: 'مجمع متكامل لصناعة الصلب في السويس، مصر — إحدى شركات مجموعة صلب مصر.',
    wordmark: 'السويس للصلب',
    explore: 'استكشف',
    productsTitle: 'المنتجات',
    contactTitle: 'اتصل بنا',
    rights: '© 2026 السويس للصلب. جميع الحقوق محفوظة.',
    concept: 'تصوّر تصميمي مقترح غير رسمي — ليس الموقع الرسمي للشركة.',
    top: 'العودة للأعلى',
  },
}

export const content = { en, ar }
export const contact = { phones, email, mapUrl }
