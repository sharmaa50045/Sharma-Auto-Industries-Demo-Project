// Central site configuration & product catalogue data (Pure JavaScript)
export const SITE_CONFIG = {
  brandName: 'Sharma Auto Industries',
  // Replace with live WhatsApp business number (country code + digits, no + or spaces)
  whatsappNumber: '91XXXXXXXXXX',
  phoneDisplay: '+91 XXXXX XXXXX',
  email: 'info@companydomain.com',
  address: 'Factory Address, Industrial Area, City, State — PIN Code',
  hours: 'Mon – Sat · Business Hours (Placeholder)',
  cityRegion: 'City, State (Placeholder)',
};

export const CATEGORIES = [
  { id: 'All', label: 'All Products' },
  { id: 'Wiring Harnesses', label: 'Wiring Harnesses' },
  { id: 'Bulb Holder Assemblies and Brackets', label: 'Bulb Holders & Brackets' },
  { id: 'LED Lamps', label: 'LED Lamps' },
  { id: 'Horns, Hooters and Sirens', label: 'Horns, Hooters & Sirens' },
  { id: 'Connectors, Terminals and Leads', label: 'Connectors & Terminals' },
  { id: 'Sheet Metal Pressed Parts', label: 'Sheet Metal Parts' },
];

export const CATEGORY_SHOWCASE = [
  {
    id: 'Wiring Harnesses',
    title: 'Wiring Harnesses',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.58.54_AM_1c6b84fa.jpeg',
    imageFit: 'cover',
    imageBg: 'bg-[#F4F6FB]',
    alt: 'Coiled automotive wiring harnesses in black sleeve and yellow/white wire bundles',
  },
  {
    id: 'Bulb Holder Assemblies and Brackets',
    title: 'Bulb Holders & Brackets',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.59.08_AM_52cbaef7.jpeg',
    imageFit: 'cover',
    imageBg: 'bg-[#F4F6FB]',
    alt: 'Pre-wired automotive bulb holder assemblies on stamped metal brackets',
  },
  {
    id: 'LED Lamps',
    title: 'LED Lamps',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.59.00_AM_684afea8.jpeg',
    imageFit: 'cover',
    imageBg: 'bg-[#E5E7EB]',
    alt: 'Round white, amber, and red automotive LED lamps with attached leads',
  },
  {
    id: 'Horns, Hooters and Sirens',
    title: 'Horns, Hooters & Sirens',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.59.09_AM_cf855f51.jpeg',
    imageFit: 'cover',
    imagePosition: 'object-[center_42%]',
    imageBg: 'bg-[#F4F6FB]',
    alt: 'Multi-tone horn assembly with chrome trumpets and 9-wire multi-pin connector',
  },
  {
    id: 'Connectors, Terminals and Leads',
    title: 'Connectors & Terminals',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.58.59_AM_dc90a9ac.jpeg',
    imageFit: 'cover',
    imageBg: 'bg-[#F4F6FB]',
    alt: 'Translucent multi-pin automotive connector plug populated with seven color-coded wires',
  },
  {
    id: 'Sheet Metal Pressed Parts',
    title: 'Sheet Metal Parts',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.58.52_AM_863b33ce.jpeg',
    imageFit: 'cover',
    imageBg: 'bg-[#F4F6FB]',
    alt: 'Stamped and plated sheet metal dual-socket bulb holder bracket',
  },
];

export const PRODUCTS = [
  {
    id: 'multi-harness-assembly-set',
    code: 'SAI-WH-01',
    name: 'Multi-Harness Assembly Set',
    category: 'Wiring Harnesses',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.58.54_AM_1c6b84fa.jpeg',
    imageFit: 'cover',
    alt: 'Set of four coiled automotive wiring harnesses in black sleeve and yellow/white wire bundles with multi-pin connectors',
    description:
      'Bundled automotive wiring loom assemblies supplied in protective black PVC sleeving or open multi-core layouts with translucent couplers.',
    specs: [
      { label: 'Outer Finish', value: 'Black sleeve / open bundle' },
      { label: 'Termination', value: 'Multi-pin coupler & spade lugs' },
      { label: 'Gauge & Length', value: 'Custom per sample / drawing' },
    ],
  },
  {
    id: 'yellow-white-wiring-harness',
    code: 'SAI-WH-02',
    name: 'Yellow & White Wiring Harness',
    category: 'Wiring Harnesses',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.58.57_AM_4a08b967.jpeg',
    imageFit: 'cover',
    alt: 'Long yellow and white automotive wiring harness with translucent multi-pin connector and blue insulated spade terminals',
    description:
      'Extended-length yellow and white multi-wire harness assembled with a translucent multi-cavity plug and blue-sleeved spade terminals.',
    specs: [
      { label: 'Wire Colors', value: 'Yellow, white, red & blue' },
      { label: 'End Fittings', value: 'Multi-pin block & spade boots' },
      { label: 'Fitment', value: 'Specified on enquiry' },
    ],
  },
  {
    id: 'heavy-sleeved-main-harness',
    code: 'SAI-WH-03',
    name: 'Heavy Sleeved Main Harness',
    category: 'Wiring Harnesses',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.59.04_AM_138802d3.jpeg',
    imageFit: 'cover',
    alt: 'Black sleeved automotive main wiring harness with ring terminals, yellow number markers, and translucent multi-pin coupler',
    description:
      'Heavy-duty sleeved main harness featuring color-coded insulated leads, numbered yellow markers, ring terminals, and a multi-pin housing.',
    specs: [
      { label: 'Protection', value: 'Full black outer sleeve' },
      { label: 'End Fittings', value: 'Ring lugs & multi-pin coupler' },
      { label: 'Rating & Length', value: 'Confirmed on enquiry' },
    ],
  },
  {
    id: 'compact-loom-harness',
    code: 'SAI-WH-04',
    name: 'Compact Loom Harness Assembly',
    category: 'Wiring Harnesses',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.59.05_AM_278c1256.jpeg',
    imageFit: 'cover',
    alt: 'Compact black sleeved wiring harness with translucent multi-pin connector and insulated spade leads',
    description:
      'Short-run sub-harness loom enclosed in black protective sleeve with color-coded branch wires, translucent connector, and female spade terminals.',
    specs: [
      { label: 'Configuration', value: 'Sleeved branch loom' },
      { label: 'Terminals', value: 'Insulated female spades' },
      { label: 'Custom Sizing', value: 'Bulk orders supported' },
    ],
  },
  {
    id: 'wired-bulb-holder-bracket',
    code: 'SAI-BH-01',
    name: 'Wired Bulb Holder Assembly & Bracket',
    category: 'Bulb Holder Assemblies and Brackets',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.59.08_AM_52cbaef7.jpeg',
    imageFit: 'cover',
    alt: 'Pre-wired automotive bulb holder assemblies mounted on metal brackets with rubber grommet and brass terminals',
    description:
      'Multi-socket metal bulb holder assemblies complete with stamped mounting brackets, color-coded wiring leads, rubber sealing grommet, and brass terminals.',
    specs: [
      { label: 'Assembly', value: 'Metal socket, bracket & leads' },
      { label: 'Sealing', value: 'Rubber grommet & PVC sleeve' },
      { label: 'Socket Fitment', value: 'Confirmed per sample' },
    ],
  },
  {
    id: 'round-led-lamps-set',
    code: 'SAI-LD-01',
    name: 'Round LED Lamps (White, Amber & Red)',
    category: 'LED Lamps',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.59.00_AM_684afea8.jpeg',
    imageFit: 'contain',
    imageBg: 'bg-[#E5E7EB]/60',
    alt: 'Three circular automotive LED lamps in white, amber, and red lenses with attached wires and plug connector',
    description:
      'Circular automotive LED lamps in white, amber, and red lenses, supplied with attached wire leads and translucent plug connector option.',
    specs: [
      { label: 'Lens Colors', value: 'White · Amber · Red' },
      { label: 'Lead Option', value: 'Pre-wired with plug' },
      { label: 'Voltage / Spec', value: 'Confirmed on enquiry' },
    ],
  },
  {
    id: 'compact-horn-hooter',
    code: 'SAI-HN-01',
    name: 'Compact Horn / Hooter Unit',
    category: 'Horns, Hooters and Sirens',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.59.07_AM_59979fa9.jpeg',
    imageFit: 'cover',
    alt: 'Red and black automotive horn hooter unit with red, green, and blue wire leads and bullet terminals',
    description:
      'Flare-style automotive horn, hooter, and siren housing in black and red finish, wired with color-coded leads and clear-booted bullet connectors.',
    specs: [
      { label: 'Housing', value: 'Black body, red acoustic cone' },
      { label: 'Wiring', value: 'Multi-color bullet leads' },
      { label: 'Voltage / Output', value: 'Confirmed on enquiry' },
    ],
  },
  {
    id: 'multi-tone-air-horn',
    code: 'SAI-HN-02',
    name: 'Multi-Tone Horn Assembly & Harness',
    category: 'Horns, Hooters and Sirens',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.59.09_AM_cf855f51.jpeg',
    imageFit: 'cover',
    imagePosition: 'object-[center_42%]',
    alt: 'Multi-trumpet horn assembly with brass manifold and black/red housings shown with a 9-wire translucent connector plug',
    description:
      'Multi-trumpet horn assembly featuring chrome-finish flares, red and black housings, brass manifold fittings, and a 9-wire translucent connector.',
    specs: [
      { label: 'Manifold', value: 'Multi-trumpet, brass line' },
      { label: 'Coupler', value: '9-wire multi-pin plug' },
      { label: 'Voltage / Spec', value: 'Confirmed on enquiry' },
    ],
  },
  {
    id: 'multi-pin-connector-plug',
    code: 'SAI-CT-01',
    name: 'Multi-Pin Automotive Connector Plug',
    category: 'Connectors, Terminals and Leads',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.58.59_AM_dc90a9ac.jpeg',
    imageFit: 'cover',
    alt: 'Close-up of translucent multi-pin automotive connector populated with seven color-coded wires',
    description:
      'Translucent multi-cavity connector housing populated with color-coded insulated wire leads for harness assembly and service replacements.',
    specs: [
      { label: 'Housing', value: 'Translucent multi-cavity' },
      { label: 'Shown Variant', value: '7 populated cavities' },
      { label: 'Custom Pinout', value: 'Available on bulk order' },
    ],
  },
  {
    id: 'spring-loaded-terminal-leads',
    code: 'SAI-CT-02',
    name: 'Spring-Loaded Terminal Lead Set',
    category: 'Connectors, Terminals and Leads',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.58.56_AM_6e0e4443.jpeg',
    imageFit: 'contain',
    imageBg: 'bg-[#E5E7EB]/45',
    alt: 'Three insulated blue automotive leads with black outer sleeve, coiled springs, rubber seals, and clear-sleeved brass spade lugs',
    description:
      'Sleeved single-core contact leads built with coiled springs, rubber sealing grommets, black protective sleeving, and clear-booted brass spade lugs.',
    specs: [
      { label: 'Construction', value: 'Spring plunger & sleeved lead' },
      { label: 'Terminal End', value: 'Brass spade with clear boot' },
      { label: 'Dimensions', value: 'Custom per requirement' },
    ],
  },
  {
    id: 'pressed-bulb-holder-bracket',
    code: 'SAI-SM-01',
    name: 'Pressed Sheet Metal Holder Bracket',
    category: 'Sheet Metal Pressed Parts',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.58.52_AM_863b33ce.jpeg',
    imageFit: 'cover',
    alt: 'Yellow-plated stamped sheet metal dual-socket bulb holder bracket with side locking collars and mounting holes',
    description:
      'Stamped and formed sheet metal dual-socket lamp bracket with side bayonet collars, mounting holes, and protective yellow-plated finish.',
    specs: [
      { label: 'Finish', value: 'Pressed metal, plated' },
      { label: 'Features', value: 'Dual socket & side collars' },
      { label: 'Sheet Thickness', value: 'Per sample / drawing' },
    ],
  },
];

export const MANUFACTURING_STEPS = [
  {
    number: '01',
    title: 'Automated Sleeve & Wire Cutting',
    detail: 'Reel-fed digital cutting machines slice protective sleeving and leads to repeatable lengths across batch runs.',
  },
  {
    number: '02',
    title: 'Sheet Metal Pressing & Crimping',
    detail: 'Foot-operated terminal crimping and power press tooling form stamped brackets, collars, and firm terminal joints.',
  },
  {
    number: '03',
    title: 'Harness & Sub-Assembly Build',
    detail: 'Color-coded wiring looms, multi-pin couplers, bulb holder brackets, LED lamps, and horn leads assembled in-house.',
  },
  {
    number: '04',
    title: 'Inspection & Bulk Dispatch',
    detail: 'Visual and fitment checks covering terminal crimps, connector pin seating, and bracket alignment prior to packing.',
  },
];

export const OUTPUT_STAGES = [
  {
    label: 'Sleeve & Wire Preparation',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.59.04_AM_138802d3.jpeg',
    alt: 'Sleeved automotive main wiring harness with ring terminals and multi-pin coupler',
  },
  {
    label: 'Multi-Pin Termination',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.58.59_AM_dc90a9ac.jpeg',
    alt: 'Close-up of translucent multi-pin automotive connector plug with seven colored wires',
  },
  {
    label: 'Stamped Metal Brackets',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-22_at_10.58.52_AM_863b33ce.jpeg',
    alt: 'Yellow-plated stamped sheet metal bulb holder bracket',
  },
];
