import { z } from 'zod';
import { ROOF_MATERIALS, type RoofMaterialId } from './roofData';

export type PropertyType = 'residential' | 'commercial' | 'multi-family';
export type RoofPitch = 'low' | 'standard' | 'steep';

export interface QuoteInput {
  propertyType: PropertyType;
  areaSqFt: number;
  pitch: RoofPitch;
  material: RoofMaterialId;
}

export interface QuoteLineItem {
  label: string;
  min: number;
  max: number;
  note: string;
}

export interface QuoteEstimateResult {
  input: QuoteInput;
  minTotal: number;
  maxTotal: number;
  installDaysMin: number;
  installDaysMax: number;
  warrantyTier: string;
  windRatingMph: number;
  energyEfficiency: string;
  lineItems: QuoteLineItem[];
  summaryText: string;
}

export const quoteRequestSchema = z.object({
  propertyType: z.enum(['residential', 'commercial', 'multi-family']),
  areaSqFt: z.number().min(1000, 'Minimum roof area is 1,000 sq. ft.').max(6000, 'Maximum roof area is 6,000 sq. ft.'),
  pitch: z.enum(['low', 'standard', 'steep']),
  material: z.enum(['standing-seam', 'asphalt-shingle', 'clay-tile', 'natural-slate']),
});

export const inspectionBookingSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name (at least 2 characters).').max(120),
  phone: z
    .string()
    .trim()
    .min(10, 'Please enter a valid 10-digit phone number.')
    .max(25)
    .regex(/^[0-9+().\-\s]{10,25}$/, 'Phone number may only include digits, spaces, parentheses, or dashes.'),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  address: z.string().trim().min(6, 'Please enter your street address and ZIP code.').max(220),
  serviceNeeded: z.string().trim().min(2, 'Please select the roofing service you need.').max(120),
  preferredDate: z
    .string()
    .trim()
    .min(8, 'Please select a preferred inspection date.')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Preferred date must be in YYYY-MM-DD format.'),
  notes: z.string().trim().max(1000).optional(),
  estimateSummary: z.string().trim().max(600).optional(),
});

export type InspectionBookingFormData = z.infer<typeof inspectionBookingSchema>;

const PROPERTY_MULTIPLIERS: Record<PropertyType, number> = {
  residential: 1.0,
  commercial: 1.14,
  'multi-family': 1.22,
};

const PITCH_MULTIPLIERS: Record<RoofPitch, number> = {
  low: 0.96,
  standard: 1.05,
  steep: 1.24,
};

const PITCH_LABELS: Record<RoofPitch, string> = {
  low: 'Low Pitch (2/12 – 4/12)',
  standard: 'Standard Pitch (5/12 – 7/12)',
  steep: 'Steep Architectural Pitch (8/12+)',
};

const PROPERTY_LABELS: Record<PropertyType, string> = {
  residential: 'Residential',
  commercial: 'Commercial',
  'multi-family': 'Multi-Family',
};

function roundToHundred(val: number): number {
  return Math.round(val / 100) * 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function calculateRoofEstimate(input: QuoteInput): QuoteEstimateResult {
  const clampedArea = Math.min(6000, Math.max(1000, Math.round(input.areaSqFt)));
  const materialSpec = ROOF_MATERIALS[input.material];
  const propertyFactor = PROPERTY_MULTIPLIERS[input.propertyType];
  const pitchFactor = PITCH_MULTIPLIERS[input.pitch];
  const combinedFactor = propertyFactor * pitchFactor;

  // Component-level pricing calculations
  const weatherArmorMin = roundToHundred(clampedArea * materialSpec.pricePerSqFtMin * 0.54 * combinedFactor);
  const weatherArmorMax = roundToHundred(clampedArea * materialSpec.pricePerSqFtMax * 0.54 * combinedFactor);

  const waterproofingMin = roundToHundred(clampedArea * 1.45 * pitchFactor);
  const waterproofingMax = roundToHundred(clampedArea * 1.95 * pitchFactor);

  const deckingVentMin = roundToHundred(clampedArea * 0.95 * propertyFactor);
  const deckingVentMax = roundToHundred(clampedArea * 1.35 * propertyFactor);

  const laborFlashingMin = roundToHundred(clampedArea * materialSpec.pricePerSqFtMin * 0.34 * combinedFactor);
  const laborFlashingMax = roundToHundred(clampedArea * materialSpec.pricePerSqFtMax * 0.34 * combinedFactor);

  const tearOffDisposalMin = roundToHundred(clampedArea * 0.75 * propertyFactor);
  const tearOffDisposalMax = roundToHundred(clampedArea * 1.05 * propertyFactor);

  const lineItems: QuoteLineItem[] = [
    {
      label: `${materialSpec.name} Field & Ridge System`,
      min: weatherArmorMin,
      max: weatherArmorMax,
      note: `${clampedArea.toLocaleString()} sq. ft. · ${materialSpec.hailRating}`,
    },
    {
      label: 'Ice & Water Shield + Synthetic Underlayment',
      min: waterproofingMin,
      max: waterproofingMax,
      note: 'ASTM D1970 eave/valley barrier & Type IV membrane',
    },
    {
      label: 'OSB Decking Prep & Balanced Ridge Ventilation',
      min: deckingVentMin,
      max: deckingVentMax,
      note: 'Allowance for decking re-nailing & intake/exhaust balance',
    },
    {
      label: 'Master Installation, Custom Flashing & Trim',
      min: laborFlashingMin,
      max: laborFlashingMax,
      note: `${PITCH_LABELS[input.pitch]} safety & precision metalwork`,
    },
    {
      label: 'Full Tear-Off, Magnetic Sweep & Site Disposal',
      min: tearOffDisposalMin,
      max: tearOffDisposalMax,
      note: 'Protected landscaping & haul-away recycling',
    },
  ];

  const minTotal = lineItems.reduce((sum, item) => sum + item.min, 0);
  const maxTotal = lineItems.reduce((sum, item) => sum + item.max, 0);

  const baseDays = (clampedArea / 1400) * materialSpec.installDaysFactor * (input.pitch === 'steep' ? 1.25 : 1);
  const installDaysMin = Math.max(2, Math.floor(baseDays));
  const installDaysMax = Math.max(installDaysMin + 1, Math.ceil(baseDays + 1.5));

  const summaryText = `${PROPERTY_LABELS[input.propertyType]} · ${clampedArea.toLocaleString()} sq. ft. · ${PITCH_LABELS[input.pitch]} · ${materialSpec.name} — Est. ${formatCurrency(minTotal)}–${formatCurrency(maxTotal)} (${installDaysMin}–${installDaysMax} days)`;

  return {
    input: { ...input, areaSqFt: clampedArea },
    minTotal,
    maxTotal,
    installDaysMin,
    installDaysMax,
    warrantyTier: materialSpec.warrantyTier,
    windRatingMph: materialSpec.windRatingMph,
    energyEfficiency: materialSpec.energyEfficiency,
    lineItems,
    summaryText,
  };
}
