export type RoofMaterialId =
  | 'standing-seam'
  | 'asphalt-shingle'
  | 'clay-tile'
  | 'natural-slate';

export type WeatherMode = 'clear' | 'rain';

export interface RoofMaterialSpec {
  id: RoofMaterialId;
  name: string;
  shortName: string;
  tagline: string;
  swatchHex: string;
  accentHex: string;
  warrantyYears: number;
  windRatingMph: number;
  energyEfficiency: string;
  sriIndex: number;
  hailRating: string;
  lifespanYears: string;
  pricePerSqFtMin: number;
  pricePerSqFtMax: number;
  installDaysFactor: number;
  warrantyTier: string;
  description: string;
}

export const ROOF_MATERIALS: Record<RoofMaterialId, RoofMaterialSpec> = {
  'standing-seam': {
    id: 'standing-seam',
    name: 'Standing Seam Metal',
    shortName: 'Standing Seam',
    tagline: '24-gauge Kynar-coated architectural steel with concealed fasteners',
    swatchHex: '#1E293B',
    accentHex: '#B45309',
    warrantyYears: 50,
    windRatingMph: 160,
    energyEfficiency: 'Cool Roof · +34% Solar Reflectance',
    sriIndex: 68,
    hailRating: 'UL 2218 Class 4',
    lifespanYears: '50–70 yrs',
    pricePerSqFtMin: 12.5,
    pricePerSqFtMax: 16.5,
    installDaysFactor: 1.25,
    warrantyTier: '50-Year Structural + 25-Year Workmanship',
    description:
      'Mechanically locked 1.75-inch standing ribs eliminate exposed penetrations, paired with brushed copper valley flashing and thermal expansion clips.',
  },
  'asphalt-shingle': {
    id: 'asphalt-shingle',
    name: 'Architectural Shingle',
    shortName: 'Arch. Shingle',
    tagline: 'Heavyweight SBS polymer-modified dimensional fiberglass laminate',
    swatchHex: '#334155',
    accentHex: '#64748B',
    warrantyYears: 35,
    windRatingMph: 130,
    energyEfficiency: 'Reflective Granules · +18% Cooling',
    sriIndex: 32,
    hailRating: 'UL 2218 Class 4',
    lifespanYears: '30–35 yrs',
    pricePerSqFtMin: 6.2,
    pricePerSqFtMax: 8.4,
    installDaysFactor: 0.85,
    warrantyTier: 'GAF Golden Pledge 35-Year System',
    description:
      'Dual-layer architectural definition with basalt ceramic granules, algae-resistant copper shielding, and reinforced wind-lock nailing strips.',
  },
  'clay-tile': {
    id: 'clay-tile',
    name: 'Clay Terracotta Tile',
    shortName: 'Clay Tile',
    tagline: 'Kiln-fired barrel terracotta with natural convective air channels',
    swatchHex: '#9A3412',
    accentHex: '#D4AF5A',
    warrantyYears: 50,
    windRatingMph: 150,
    energyEfficiency: 'Thermal Mass · +41% Attic Cooling',
    sriIndex: 56,
    hailRating: 'Class 4 High-Density',
    lifespanYears: '60–80 yrs',
    pricePerSqFtMin: 15.0,
    pricePerSqFtMax: 21.0,
    installDaysFactor: 1.5,
    warrantyTier: '50-Year Kiln Tile + 25-Year Workmanship',
    description:
      'High-fired Mediterranean barrel profile creates a ventilated thermal break over the deck, naturally regulating interior temperatures under intense UV load.',
  },
  'natural-slate': {
    id: 'natural-slate',
    name: 'Natural Slate',
    shortName: 'Natural Slate',
    tagline: 'Hand-split S1-grade quarried stone anchored with copper nails',
    swatchHex: '#3B4252',
    accentHex: '#C26A3A',
    warrantyYears: 75,
    windRatingMph: 160,
    energyEfficiency: 'Zero-Fade Stone · +26% Thermal Buffer',
    sriIndex: 44,
    hailRating: 'ASTM C406 S1 Unfading',
    lifespanYears: '80–100+ yrs',
    pricePerSqFtMin: 19.5,
    pricePerSqFtMax: 27.0,
    installDaysFactor: 1.85,
    warrantyTier: '75-Year Century Stone + 25-Year Workmanship',
    description:
      'True quarried cleft stone impervious to freeze-thaw cycles, fire, and UV degradation—finished with 16-oz solid copper ridge caps and snow guards.',
  },
};

export const ROOF_MATERIAL_LIST: RoofMaterialSpec[] = [
  ROOF_MATERIALS['standing-seam'],
  ROOF_MATERIALS['asphalt-shingle'],
  ROOF_MATERIALS['clay-tile'],
  ROOF_MATERIALS['natural-slate'],
];

export interface RoofAnatomyLayer {
  id: string;
  index: number;
  name: string;
  shortLabel: string;
  thickness: string;
  standard: string;
  summary: string;
  engineeredDetail: string;
  /** Offset along Y when explodedViewProgress = 1 */
  explodeOffset: number;
  /** Approximate 3D anchor position [x, y, z] in house-local space (before explode offset) */
  anchorBase: [number, number, number];
}

export const ROOF_ANATOMY_LAYERS: RoofAnatomyLayer[] = [
  {
    id: 'layer-1',
    index: 1,
    name: 'Outer Weather Armor',
    shortLabel: '01. Weather Armor',
    thickness: '24-ga – 10mm',
    standard: 'UL 2218 Class 4 · ASTM D7158',
    summary:
      'Primary impact, UV, and wind-uplift barrier available in standing seam metal, architectural shingles, kiln clay tile, or quarried slate.',
    engineeredDetail:
      'Precision-interlocked field panels with custom-bent copper valley flashing, drip edge metalwork, and mechanically vented ridge cap.',
    explodeOffset: 3.1,
    anchorBase: [2.2, 4.65, 2.2],
  },
  {
    id: 'layer-2',
    index: 2,
    name: 'Ice & Water Shield Membrane',
    shortLabel: '02. Ice & Water Shield',
    thickness: '60 mil SBS',
    standard: 'ASTM D1970 Self-Sealing',
    summary:
      'Self-adhering rubberized bitumen barrier protecting eaves, valleys, rakes, and chimney penetrations against wind-driven rain and ice dams.',
    engineeredDetail:
      'Gaskets tightly around every fastener shank to prevent capillary water intrusion even under sub-zero freeze-thaw cycling.',
    explodeOffset: 2.35,
    anchorBase: [-3.1, 4.15, 2.8],
  },
  {
    id: 'layer-3',
    index: 3,
    name: 'Synthetic Underlayment',
    shortLabel: '03. Synthetic Underlayment',
    thickness: '12x Tear Strength',
    standard: 'ASTM D226 / D4869 Type IV',
    summary:
      'Woven polypropylene secondary moisture plane that sheds incidental condensation while remaining vapor-permeable for dry roof decks.',
    engineeredDetail:
      'Slip-resistant walk surface with laser-printed overlap guides and plastic cap fasteners rated for 180 days of UV exposure.',
    explodeOffset: 1.6,
    anchorBase: [2.6, 4.05, -2.2],
  },
  {
    id: 'layer-4',
    index: 4,
    name: 'Structural OSB Decking & Ventilation',
    shortLabel: '04. Decking & Ventilation',
    thickness: '5/8" Structural CDX/OSB',
    standard: 'APA PS 2 · 1:300 Balanced NFVA',
    summary:
      'Tongue-and-groove structural sheathing paired with continuous soffit intake and baffled ridge exhaust to prevent attic heat and moisture buildup.',
    engineeredDetail:
      'Laser-checked for deflection and fastened with ring-shank 8d structural nails at 6" edge / 12" field spacing for hurricane uplift resistance.',
    explodeOffset: 0.85,
    anchorBase: [-3.2, 3.65, -2.4],
  },
  {
    id: 'layer-5',
    index: 5,
    name: 'Heavy-Timber Truss System',
    shortLabel: '05. Timber Trusses',
    thickness: '2x6 Douglas Fir · 24" O.C.',
    standard: 'TPI 1 Engineered Load Rated',
    summary:
      'Triangulated kiln-dried timber framing distributing dead loads, 90 lb/sq.ft. snow loads, and lateral wind shear cleanly to perimeter walls.',
    engineeredDetail:
      'Galvanized steel gusset plates, continuous structural ridge beam, and hurricane tie-down straps inspected at every bearing wall.',
    explodeOffset: 0.15,
    anchorBase: [0.4, 3.45, 3.6],
  },
];

export interface RoofingServiceItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  metric: string;
  defaultServiceOption: string;
  featured?: boolean;
}

export const ROOFING_SERVICES: RoofingServiceItem[] = [
  {
    id: 'full-replacement',
    number: '01',
    title: 'Full Roof Replacement',
    subtitle: 'Complete 5-layer architectural envelope rebuilds',
    description:
      'Down-to-the-deck tear-off, structural OSB inspection, full synthetic waterproofing, and custom-fabricated metal flashings installed by factory-certified crews.',
    metric: '25-Year Workmanship Warranty',
    defaultServiceOption: 'Full Roof Replacement',
    featured: true,
  },
  {
    id: 'emergency-repair',
    number: '02',
    title: '24/7 Emergency Storm & Leak Repair',
    subtitle: 'Rapid tarping, hail triage, and insurance documentation',
    description:
      'Same-day dispatch during severe wind and hail events with moisture mapping, structural stabilization, and carrier-ready Xactimate photo reports.',
    metric: '< 4 Hour Storm Response',
    defaultServiceOption: '24/7 Emergency Storm & Leak Repair',
  },
  {
    id: 'commercial-flat',
    number: '03',
    title: 'Commercial & Flat Roofing Systems',
    subtitle: 'TPO, PVC, standing seam, and tapered polyiso insulation',
    description:
      'Heat-welded single-ply membranes and architectural metal retrofits engineered for zero ponding water and minimal tenant disruption.',
    metric: '20-Year NDL Membrane Coverage',
    defaultServiceOption: 'Commercial & Flat Roofing',
  },
  {
    id: 'gutters-skylights',
    number: '04',
    title: 'Gutter, Flashing & Skylight Integration',
    subtitle: 'Seamless copper, anodized aluminum, and Velux architectural glazing',
    description:
      'Shop-bent chimney crickets, half-round gutters with oversized downspouts, and curb-mounted skylights flashed with zero reliance on exposed caulk.',
    metric: '16-oz Copper & 0.032" Aluminum',
    defaultServiceOption: 'Gutter, Flashing & Skylight Integration',
  },
  {
    id: 'drone-thermal',
    number: '05',
    title: 'Drone & Thermal Moisture Inspections',
    subtitle: 'FLIR infrared diagnostics and millimeter-accurate roof measurements',
    description:
      'Non-invasive aerial photogrammetry and infrared thermal sweeps detect trapped sub-membrane moisture and compromised flashing before interior stains appear.',
    metric: 'Complimentary 42-Point Report',
    defaultServiceOption: 'Free Drone & Thermal Inspection',
  },
];

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  location: string;
  systemInstalled: string;
  outcome: string;
  rating: number;
}

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'rev-1',
    quote:
      'After a 75 MPH hailstorm shredded our old shingles, King of Roofing used thermal drone scans to uncover hidden decking rot our insurer initially missed. The new charcoal standing seam system survived last winter without a single ice dam.',
    author: 'Marcus & Elena Thornton',
    role: 'Homeowners · 3,450 sq. ft. Modern Residence',
    location: 'Cherry Creek, Denver',
    systemInstalled: 'Standing Seam Metal',
    outcome: 'Attic peak summer temps dropped 19°F',
    rating: 5,
  },
  {
    id: 'rev-2',
    quote:
      'Their crew fabricated every custom valley and chimney cricket on site. The itemized estimate matched our final invoice to the dollar, and our stone estate looks like it came straight out of an architectural monograph.',
    author: 'Dr. Katherine Linwood',
    role: 'Estate Owner · 4,800 sq. ft. Historic Stone Home',
    location: 'Boulder Foothills',
    systemInstalled: 'Natural Slate + Gold Trim',
    outcome: 'Completed 2 days ahead of 7-day schedule',
    rating: 5,
  },
  {
    id: 'rev-3',
    quote:
      'We hired King of Roofing for a 14,000 sq. ft. multi-family TPO and standing seam retrofit. Zero leaks across three spring storms, clean job sites every evening, and seamless coordination with our property board.',
    author: 'David Castellano',
    role: 'Director of Facilities · Ridgeview Properties',
    location: 'Golden, CO',
    systemInstalled: 'Commercial Hybrid Metal & TPO',
    outcome: '28% annual HVAC load reduction',
    rating: 5,
  },
];

export interface CertificationBadge {
  id: string;
  title: string;
  credential: string;
  detail: string;
}

export const CERTIFICATIONS: CertificationBadge[] = [
  {
    id: 'gaf',
    title: 'GAF Master Elite',
    credential: 'Top 2% North American Contractors',
    detail: 'Authorized to issue Golden Pledge 50-year material & 25-year workmanship warranties.',
  },
  {
    id: 'owens',
    title: 'Owens Corning Platinum',
    credential: 'Platinum Preferred Contractor',
    detail: 'Annual third-party installation audits and verified structural ventilation compliance.',
  },
  {
    id: 'workmanship',
    title: '25-Year Workmanship Seal',
    credential: 'Transferable Leak-Free Guarantee',
    detail: 'Backed in writing across flashing, penetrations, ridge vents, and underlayment seams.',
  },
  {
    id: 'licensed',
    title: 'Licensed, Bonded & Insured',
    credential: '$5M General Liability + Workers Comp',
    detail: 'NRCA Member · OSHA 30-Certified Foremen on every residential and commercial site.',
  },
];
