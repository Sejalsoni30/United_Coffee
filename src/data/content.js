/**
 * UNITED COFFEE — Central Content & Business Configuration
 * ---------------------------------------------------------
 * Fill in empty fields (`""` or `[]`) when ready for launch.
 * Empty fields are automatically hidden in the UI and omitted from structured data.
 */

export const BUSINESS = {
  brand: 'UNITED COFFEE',
  tagline: 'A slow ritual, poured with intent.',
  // Leave blank until confirmed: e.g. 'Café & Roastery', 'Specialty Roastery', etc.
  businessType: '',
  email: '',
  phone: '',
  whatsapp: '',
  address: '',
  openingHours: '',
  googleMapsUrl: '',
  domain: '',
  currency: '',
  orderingUrl: '',
  socials: {
    instagram: '',
    facebook: '',
    x: '',
  },
  // Optional Blender pre-rendered fluid assets (transparent WebM + Safari HEVC .mov fallback)
  mediaOverrides: {
    heroSplashWebm: '',
    heroSplashMovSafari: '',
  },
};

export const NAVIGATION = {
  links: [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Process', href: '#process' },
    { label: 'Menu', href: '#brew' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Benefits', href: '/benefits' },
    { label: 'Contact', href: '#contact' },
  ],
  ctaLabel: 'Start brewing',
  ctaHref: '#brew',
};

export const HERO = {
  eyebrow: 'Craft Coffee Experience',
  headline: 'A slow ritual, poured with intent.',
  description:
    'Follow every gram from green harvest and drum roast to golden extraction and silky micro-foam — shaped in real time.',
  primaryCta: 'EXPLORE THE PROCESS',
  secondaryCta: 'DISCOVER OUR COFFEE',
};

export const ART_OF_COFFEE = {
  eyebrow: 'Interactive Craft Journey',
  heading: 'EVERY GREAT CUP HAS A JOURNEY.',
  subtitle: 'Discover the craftsmanship behind every pour.',
  stages: [
    {
      id: 'selection',
      number: '01',
      shortTitle: 'Selection',
      title: 'Coffee Bean Selection',
      caption:
        'High-elevation cherries are sorted by density and moisture before a single bean touches heat.',
      metrics: [
        { label: 'Sample Origin', value: 'Highland Arabica' },
        { label: 'Altitude', value: '1,800 – 2,100 masl' },
        { label: 'Process', value: 'Washed & Sun-Dried' },
        { label: 'Character', value: 'Jasmine, Bergamot, Cacao' },
      ],
    },
    {
      id: 'roasting',
      number: '02',
      shortTitle: 'Roasting',
      title: 'Roasting',
      caption:
        'Green seeds tumble inside a cast-iron drum, advancing through Maillard caramelization to first crack.',
      metrics: [
        { label: 'Charge Temp', value: '196 °C' },
        { label: 'First Crack', value: '201 °C' },
        { label: 'Development', value: '18% Time Ratio' },
      ],
    },
    {
      id: 'grinding',
      number: '03',
      shortTitle: 'Grinding',
      title: 'Grinding',
      caption:
        'Precision-aligned burrs shear roasted beans into uniform micro-particles for balanced extraction.',
      metrics: [
        { label: 'Burr Geometry', value: '64 mm Flat Steel' },
        { label: 'Dose', value: '18.5 g' },
        { label: 'Particle Target', value: '280 µm Espresso' },
      ],
    },
    {
      id: 'extraction',
      number: '04',
      shortTitle: 'Extraction',
      title: 'Espresso Extraction',
      caption:
        'Nine bars of heated water infuse the tamped puck, releasing dense tiger-striped crema.',
      metrics: [
        { label: 'Pressure', value: '9.0 bar' },
        { label: 'Brew Temp', value: '93.0 °C' },
        { label: 'Target Ratio', value: '1 : 2.0 (37 g)' },
      ],
    },
    {
      id: 'latte-art',
      number: '05',
      shortTitle: 'Latte Art',
      title: 'Milk Steaming & Latte Art',
      caption:
        'A fine steam vortex folds air into chilled milk until glossy micro-foam meets crema in a steady rosetta.',
      metrics: [
        { label: 'Milk Texture', value: 'Silky Micro-Foam' },
        { label: 'Target Temp', value: '60 °C' },
        { label: 'Pour Pattern', value: 'Rosetta' },
      ],
    },
    {
      id: 'perfect-cup',
      number: '06',
      shortTitle: 'Perfect Cup',
      title: 'The Perfect Cup',
      caption:
        'Balanced sweetness, lingering aroma, and tactile warmth — ready to linger over.',
      metrics: [
        { label: 'Drink', value: 'Signature Latte' },
        { label: 'Base', value: 'Double Espresso (37 g)' },
        { label: 'Finish', value: '160 ml Micro-Foam' },
      ],
    },
  ],
};

export const BREW_EXPERIENCE = {
  eyebrow: 'Interactive Brew Bar',
  heading: 'CREATE YOUR PERFECT CUP',
  subtitle:
    'Select a classic preparation and watch each layer build in sequence inside glass.',
  ctaLabel: 'START BREWING',
  replayLabel: 'BREW ANOTHER',
  drinks: [
    {
      id: 'espresso',
      name: 'Espresso',
      ratio: '37 g Double Shot',
      price: '',
      description: 'Concentrated, syrupy extraction crowned with dense hazelnut crema.',
      steps: [
        { id: 'shot', label: 'Extract double espresso shot (9 bar, 28s)' },
        { id: 'crema', label: 'Settle velvety golden crema crown' },
      ],
      layers: {
        chocolate: 0,
        espresso: 0.42,
        water: 0,
        milk: 0,
        foam: 0.08,
        art: 'none',
      },
    },
    {
      id: 'cappuccino',
      name: 'Cappuccino',
      ratio: '1 : 1 : 1 Classic Balance',
      price: '',
      description: 'Bright espresso cushioned in steamed milk and a plush dome of micro-foam.',
      steps: [
        { id: 'espresso', label: 'Pull rich double espresso base' },
        { id: 'milk', label: 'Pour warm textured steamed milk' },
        { id: 'foam', label: 'Layer thick pillowy milk foam' },
        { id: 'heart', label: 'Finish with a centered poured heart' },
      ],
      layers: {
        chocolate: 0,
        espresso: 0.28,
        water: 0,
        milk: 0.34,
        foam: 0.28,
        art: 'heart',
      },
    },
    {
      id: 'latte',
      name: 'Latte',
      ratio: 'Espresso + Silky Milk',
      price: '',
      description: 'Mellow, caramel-forward espresso folded into generous steamed milk and fine rosetta art.',
      steps: [
        { id: 'espresso', label: 'Extract smooth espresso foundation' },
        { id: 'milk', label: 'Swirl in generous velvety steamed milk' },
        { id: 'foam', label: 'Cap with a light gloss of micro-foam' },
        { id: 'rosetta', label: 'Draw progressive rosetta latte art' },
      ],
      layers: {
        chocolate: 0,
        espresso: 0.24,
        water: 0,
        milk: 0.56,
        foam: 0.12,
        art: 'rosetta',
      },
    },
    {
      id: 'mocha',
      name: 'Mocha',
      ratio: 'Cacao + Espresso + Milk',
      price: '',
      description: 'Dark cacao melted beneath fresh espresso, steamed milk, and a sweet heart.',
      steps: [
        { id: 'chocolate', label: 'Coat glass base with dark melted chocolate' },
        { id: 'espresso', label: 'Pull hot espresso over cacao' },
        { id: 'milk', label: 'Pour silky steamed milk' },
        { id: 'foam', label: 'Crown with smooth micro-foam' },
        { id: 'heart', label: 'Finish with a poured cocoa heart' },
      ],
      layers: {
        chocolate: 0.14,
        espresso: 0.24,
        water: 0,
        milk: 0.42,
        foam: 0.12,
        art: 'heart',
      },
    },
    {
      id: 'americano',
      name: 'Americano',
      ratio: 'Espresso + Hot Water',
      price: '',
      description: 'Full-bodied espresso lengthened with hot filtered water while preserving crema.',
      steps: [
        { id: 'espresso', label: 'Pull double espresso shot' },
        { id: 'water', label: 'Infuse gently with 92 °C filtered water' },
        { id: 'crema', label: 'Preserve delicate amber crema surface' },
      ],
      layers: {
        chocolate: 0,
        espresso: 0.28,
        water: 0.54,
        milk: 0,
        foam: 0.05,
        art: 'none',
      },
    },
  ],
};

export const ORIGINS = {
  eyebrow: 'Terroir & Provenance',
  heading: 'OUR COFFEE ORIGINS',
  subtitle:
    'Explore the belt regions that shape aroma, acidity, and body across the globe.',
  note: 'Select any origin to rotate the globe and inspect regional characteristics.',
  countries: [
    {
      id: 'ethiopia',
      name: 'Ethiopia',
      region: 'Yirgacheffe & Sidama',
      lat: 6.16,
      lng: 38.2,
      altitude: '1,850 – 2,200 masl',
      process: 'Washed & Natural',
      notes: 'Bergamot blossom, white peach, black tea clarity',
      description:
        'Birthplace of Coffea arabica, prized for heirloom varietals with delicate floral aromatics.',
    },
    {
      id: 'colombia',
      name: 'Colombia',
      region: 'Huila & Cauca',
      lat: 2.53,
      lng: -75.52,
      altitude: '1,650 – 2,000 masl',
      process: 'Washed',
      notes: 'Panela sweetness, red plum, toasted almond',
      description:
        'Andean mountain slopes yield balanced acidity and crisp stone-fruit sweetness year-round.',
    },
    {
      id: 'brazil',
      name: 'Brazil',
      region: 'Sul de Minas & Cerrado',
      lat: -21.55,
      lng: -45.43,
      altitude: '950 – 1,300 masl',
      process: 'Pulped Natural',
      notes: 'Roasted hazelnut, dark chocolate, velvety body',
      description:
        'Sun-ripened plateaus provide low-acidity structure and rich crema ideal for espresso blends.',
    },
    {
      id: 'guatemala',
      name: 'Guatemala',
      region: 'Antigua & Huehuetenango',
      lat: 14.55,
      lng: -90.73,
      altitude: '1,500 – 1,950 masl',
      process: 'Washed',
      notes: 'Cacao nib, Meyer lemon, spiced honey',
      description:
        'Volcanic pumice soils nurture dense beans with vibrant sweetness and cocoa depth.',
    },
    {
      id: 'india',
      name: 'India',
      region: 'Chikmagalur & Coorg',
      lat: 13.31,
      lng: 75.77,
      altitude: '1,100 – 1,500 masl',
      process: 'Washed & Monsooned',
      notes: 'Cardamom spice, caramelized sugar, syrupy mouthfeel',
      description:
        'Shade-grown beneath silver oak and pepper vines across the Western Ghats.',
    },
    {
      id: 'indonesia',
      name: 'Indonesia',
      region: 'Aceh Gayo & Sumatra',
      lat: 4.62,
      lng: 96.84,
      altitude: '1,200 – 1,600 masl',
      process: 'Wet-Hulled (Giling Basah)',
      notes: 'Cedar, dark fig, bittersweet baker’s chocolate',
      description:
        'Traditional wet-hulling builds unmistakable heavy body and earthy aromatic complexity.',
    },
  ],
};

// Populate with real products when available:
// { id, name, roast, origin, tastingNotes, weight, price, orderUrl }
export const COLLECTION = {
  eyebrow: 'Small-Batch Roasts',
  heading: 'SIGNATURE COLLECTION',
  subtitle: 'Roasted in small batches for clarity, sweetness, and ritual.',
  products: [],
};

// Editorial gallery images — original studio artwork stored in src/assets/gallery
export const GALLERY = {
  heading: 'Coffee gallery',
  subtitle: 'Moments of grain, heat, pressure, and quiet warmth.',
  filters: ['All', 'Beans', 'Roasting', 'Espresso', 'Milk', 'Served'],
  items: [
    {
      id: 'gal-1',
      title: 'First Pour at Dawn',
      description: 'Golden-amber crema folding into pre-warmed dark stoneware.',
      alt: 'Close-up of glossy espresso crema pouring into a warm ceramic cup in moody lighting',
      category: 'Espresso',
      hotDrink: true,
      stageIndex: 3,
      width: 896,
      height: 1200,
    },
    {
      id: 'gal-2',
      title: 'Roasted Arabica Grain',
      description: 'Rested whole-bean Arabica catching warm morning rim light on basalt.',
      alt: 'Macro study of freshly roasted dark-caramel coffee beans on warm basalt stone',
      category: 'Beans',
      hotDrink: false,
      stageIndex: 0,
      width: 1200,
      height: 896,
    },
    {
      id: 'gal-3',
      title: 'Drum Roast Heat',
      description: 'Small-batch seeds tumbling past first crack inside brushed copper.',
      alt: 'Warm copper and cast-iron coffee roaster glow during caramelization',
      category: 'Roasting',
      hotDrink: false,
      stageIndex: 1,
      width: 1024,
      height: 1024,
    },
    {
      id: 'gal-4',
      title: 'Micro-Foam Rosetta',
      description: 'Glossy textured milk poured steadily into tiger-striped espresso.',
      alt: 'Silky steamed milk pouring from a steel pitcher into espresso forming a rosetta',
      category: 'Milk',
      hotDrink: true,
      stageIndex: 4,
      width: 1200,
      height: 896,
    },
    {
      id: 'gal-5',
      title: 'Precision Extraction',
      description: 'Nine-bar bottomless pull glistening with dense caramel crema.',
      alt: 'Golden espresso stream pulling from a naked portafilter against dark wood',
      category: 'Espresso',
      hotDrink: true,
      stageIndex: 3,
      width: 1024,
      height: 1024,
    },
    {
      id: 'gal-6',
      title: 'Glass & Porcelain Ritual',
      description: 'Double-wall espresso beside a poured latte on oiled dark oak.',
      alt: 'Double-wall glass espresso and ceramic latte resting on warm oak counter',
      category: 'Served',
      hotDrink: true,
      stageIndex: 5,
      width: 896,
      height: 1200,
    },
  ],
};

// Fill `paragraphs` with your real brand story when ready.
export const STORY = {
  eyebrow: 'Philosophy',
  heading: 'OUR STORY',
  taglineQuote: '“A slow ritual, poured with intent.”',
  paragraphs: [],
};

// Populate with real, permissioned customer reviews:
// { id, name, role, quote }
export const TESTIMONIALS = {
  eyebrow: 'Guest Notes',
  heading: 'CUSTOMER EXPERIENCE',
  reviews: [],
};

export const CONTACT = {
  eyebrow: 'Get in Touch',
  heading: 'VISIT OR WRITE TO US',
  subtitle:
    'Questions about wholesale, brewing guidance, or private tastings? Send us a note.',
  formAction: '/api/contact',
};

export const SEASONAL_FLAVORS = [
  {
    id: 'spring',
    season: 'Spring',
    subtitle: 'Floral & Citrus Clarity',
    accent: '#D8B476',
    description:
      'Bright, aromatic infusions celebrating crisp morning light, bergamot blossom, and delicate stone-fruit sweetness.',
    flavors: [
      {
        slug: 'jasmine-bergamot',
        name: 'Jasmine & Bergamot',
        tagline: 'Delicate white floral lift over bright citrus espresso.',
        description:
          'Steeped botanical jasmine petals meet high-altitude washed espresso for an aromatic cup that finishes clean like steeped tea.',
        tastingNotes: ['White Jasmine', 'Bergamot Zest', 'Wild Honey'],
        roastProfile: 'Light City',
        servingStyle: 'Hot or Flash-Chilled',
        brewPairing: 'Double Espresso',
        recommendedDrinkId: 'espresso',
      },
      {
        slug: 'honey-orange-blossom',
        name: 'Honey Orange Blossom',
        tagline: 'Silky micro-foam kissed with raw blossom honey and sweet citrus peel.',
        description:
          'Warm orange blossom aroma folded into velvety steamed milk, balancing espresso caramelization with soft springtime sweetness.',
        tastingNotes: ['Orange Blossom', 'Raw Honey', 'Toasted Brioche'],
        roastProfile: 'Light-Medium',
        servingStyle: 'Hot or Iced',
        brewPairing: 'Signature Latte',
        recommendedDrinkId: 'latte',
      },
      {
        slug: 'lavender-oat',
        name: 'Lavender Oat',
        tagline: 'Culinary highland lavender balanced with creamy toasted grain.',
        description:
          'Lightly infused culinary lavender softens cocoa-toned espresso beneath a dense, velvety cap of micro-foam.',
        tastingNotes: ['Highland Lavender', 'Toasted Oat', 'Milk Chocolate'],
        roastProfile: 'Medium',
        servingStyle: 'Warm Silk',
        brewPairing: 'Cappuccino',
        recommendedDrinkId: 'cappuccino',
      },
    ],
  },
  {
    id: 'summer',
    season: 'Summer',
    subtitle: 'Crisp & Chilled Infusions',
    accent: '#C07A3E',
    description:
      'Refreshing slow-brewed pours and bright chilled pairings built for long sunlit afternoons.',
    flavors: [
      {
        slug: 'salted-caramel-tonic',
        name: 'Salted Caramel Tonic',
        tagline: 'Effervescent brightness cut with burnt sugar and sea salt.',
        description:
          'Freshly pulled espresso poured gently over chilled mineral tonic and a whisper of sea-salted caramel reduction.',
        tastingNotes: ['Burnt Caramel', 'Sparkling Citrus', 'Sea Salt'],
        roastProfile: 'Medium',
        servingStyle: 'Over Clear Ice',
        brewPairing: 'Iced Americano Base',
        recommendedDrinkId: 'americano',
      },
      {
        slug: 'madagascar-vanilla',
        name: 'Madagascar Vanilla',
        tagline: 'Whole-pod vanilla bean steep with creamy sweet body.',
        description:
          'Real vanilla bean caviar infused gently with warm espresso and chilled milk for a smooth, aromatic summer classic.',
        tastingNotes: ['Vanilla Bean', 'Sweet Cream', 'Roasted Almond'],
        roastProfile: 'Medium',
        servingStyle: 'Chilled or Over Ice',
        brewPairing: 'Silky Latte',
        recommendedDrinkId: 'latte',
      },
      {
        slug: 'toasted-coconut',
        name: 'Toasted Coconut',
        tagline: 'Warm caramelized coconut cream layered beneath espresso crema.',
        description:
          'Lightly toasted coconut meets nutty Brazilian-inspired roast notes for a tropical, velvety finish.',
        tastingNotes: ['Toasted Coconut', 'Cane Sugar', 'Hazelnut'],
        roastProfile: 'Medium-Dark',
        servingStyle: 'Iced Micro-Foam',
        brewPairing: 'Cappuccino',
        recommendedDrinkId: 'cappuccino',
      },
    ],
  },
  {
    id: 'autumn',
    season: 'Autumn',
    subtitle: 'Spiced & Roasted Warmth',
    accent: '#B96B32',
    description:
      'Nutty, browned-sugar depths and aromatic whole spices crafted for crisp mornings.',
    flavors: [
      {
        slug: 'cardamom-brown-butter',
        name: 'Cardamom Brown Butter',
        tagline: 'Freshly cracked green cardamom with caramelized browned butter.',
        description:
          'Fragrant green cardamom pods steeped into steamed milk alongside rich toasted butterscotch notes and double espresso.',
        tastingNotes: ['Green Cardamom', 'Brown Butter', 'Panela'],
        roastProfile: 'Medium',
        servingStyle: 'Hot Velvet',
        brewPairing: 'Signature Latte',
        recommendedDrinkId: 'latte',
      },
      {
        slug: 'maple-hazelnut',
        name: 'Maple Hazelnut',
        tagline: 'Amber maple syrup meets roasted Piedmont-style hazelnut.',
        description:
          'Deep woody sweetness and roasted nut character cushioned under a thick, warm cappuccino dome.',
        tastingNotes: ['Amber Maple', 'Roasted Hazelnut', 'Toffee'],
        roastProfile: 'Medium-Dark',
        servingStyle: 'Hot Micro-Foam',
        brewPairing: 'Cappuccino',
        recommendedDrinkId: 'cappuccino',
      },
      {
        slug: 'smoked-cinnamon',
        name: 'Smoked Cinnamon',
        tagline: 'Ceylon cinnamon bark warmth anchored by syrupy espresso.',
        description:
          'Warming Ceylon cinnamon spice folded directly into freshly extracted espresso for a bold, lingering finish.',
        tastingNotes: ['Ceylon Cinnamon', 'Dark Clove', 'Molasses'],
        roastProfile: 'Medium-Dark',
        servingStyle: 'Hot Short Pour',
        brewPairing: 'Double Espresso',
        recommendedDrinkId: 'espresso',
      },
    ],
  },
  {
    id: 'winter',
    season: 'Winter',
    subtitle: 'Deep Cacao & Fireside Spice',
    accent: '#E2B878',
    description:
      'Full-bodied, dark-roast comforts layered with single-origin cacao and warming winter botanicals.',
    flavors: [
      {
        slug: 'dark-cacao-velvet',
        name: 'Dark Cacao Velvet',
        tagline: 'Bittersweet dark ganache melted under rich winter espresso.',
        description:
          'Seventy-percent dark cacao melted slowly at the base of the glass, crowned with hot espresso and glossy micro-foam.',
        tastingNotes: ['70% Dark Cacao', 'Espresso Crema', 'Roasted Fig'],
        roastProfile: 'Dark Roast',
        servingStyle: 'Rich Hot',
        brewPairing: 'Signature Mocha',
        recommendedDrinkId: 'mocha',
      },
      {
        slug: 'roasted-chestnut',
        name: 'Roasted Chestnut',
        tagline: 'Fireside chestnut praline folded into silky winter milk.',
        description:
          'Nutty caramelized chestnut sweetness paired with low-acidity dark roast espresso for lingering winter warmth.',
        tastingNotes: ['Roasted Chestnut', 'Praline', 'Demerara'],
        roastProfile: 'Medium-Dark',
        servingStyle: 'Hot Latte',
        brewPairing: 'Signature Latte',
        recommendedDrinkId: 'latte',
      },
      {
        slug: 'peppermint-cacao',
        name: 'Peppermint Cacao',
        tagline: 'Crisp garden mint lifting deep chocolate espresso.',
        description:
          'Cool botanical peppermint leaf balanced against velvety dark chocolate ganache and bold espresso extraction.',
        tastingNotes: ['Garden Peppermint', 'Bittersweet Cacao', 'Sweet Cream'],
        roastProfile: 'Dark Roast',
        servingStyle: 'Hot Winter Pour',
        brewPairing: 'Signature Mocha',
        recommendedDrinkId: 'mocha',
      },
    ],
  },
];

export function findFlavorBySlug(slug) {
  for (const group of SEASONAL_FLAVORS) {
    const match = group.flavors.find((f) => f.slug === slug);
    if (match) return { seasonGroup: group, flavor: match };
  }
  return null;
}

export function getAllFlavorsFlat() {
  return SEASONAL_FLAVORS.flatMap((group) =>
    group.flavors.map((flavor) => ({ ...flavor, seasonGroup: group }))
  );
}

export const COFFEE_BENEFITS = {
  eyebrow: 'Ritual & Wellbeing',
  heading: 'Benefits of coffee',
  subtitle:
    'Beyond aroma and warmth, freshly roasted specialty coffee brings natural plant compounds, gentle mental clarity, and a grounding pause to your day.',
  highlights: [
    { label: 'Plant Compounds', value: 'Polyphenols & Chlorogenic Acids' },
    { label: 'Black Brew Profile', value: 'Virtually Zero Calories or Sugar' },
    { label: 'Daily Mindful Pace', value: 'Antioxidant-Rich Morning Ritual' },
  ],
  pillars: [
    {
      id: 'antioxidants',
      title: 'Rich in Natural Antioxidants',
      summary:
        'Coffee beans are naturally packed with polyphenols—especially chlorogenic acids—that help neutralize everyday oxidative stress.',
      detail:
        'Light-to-medium roasts retain high levels of these delicate plant compounds while developing sweet caramel aromatics.',
    },
    {
      id: 'focus',
      title: 'Calm, Sustained Alertness',
      summary:
        'Natural caffeine blocks adenosine fatigue signals, sharpening reaction time, memory recall, and sustained attention.',
      detail:
        'Enjoyed mid-morning after hydrating, a balanced pour lifts focus smoothly without heavy spikes.',
    },
    {
      id: 'movement',
      title: 'Pre-Movement & Endurance Support',
      summary:
        'A single shot of espresso before training can gently elevate perceived energy and support physical endurance.',
      detail:
        'Clean black espresso or an Americano delivers steady drive without unnecessary syrups or heavy additives.',
    },
    {
      id: 'micronutrients',
      title: 'Trace Minerals & B Vitamins',
      summary:
        'Every freshly brewed cup contributes small amounts of riboflavin (vitamin B2), niacin (B3), magnesium, and potassium.',
      detail:
        'Clean filtered water and fresh grinding extract soluble minerals cleanly without bitter over-extraction.',
    },
    {
      id: 'metabolic',
      title: 'Metabolic & Digestive Harmony',
      summary:
        'Moderate black coffee consumption is widely associated in nutrition research with healthy metabolic function.',
      detail:
        'Freshly roasted, defect-free specialty lots are gentler on the palate and easier to enjoy unsweetened.',
    },
    {
      id: 'ritual',
      title: 'A Grounding Slow Ritual',
      summary:
        'Taking five unhurried minutes to grind, pour, and savor a warm cup helps anchor morning mindfulness.',
      detail:
        'Aroma, tactile ceramic warmth, and unhurried pacing turn a daily habit into an intentional pause.',
    },
  ],
  craftNote: {
    heading: 'Why Roast & Freshness Matter',
    body: 'Thoughtful sourcing, clean drum roasting, and grinding just before extraction preserve delicate aromatics and natural polyphenols while keeping bitterness low—so your cup tastes balanced on its own.',
  },
  moderationNote:
    'Enjoy coffee mindfully alongside water and balanced meals. Sensitivity varies by person; if you are pregnant, nursing, or managing a medical condition, consult a qualified healthcare professional on daily caffeine intake.',
};

