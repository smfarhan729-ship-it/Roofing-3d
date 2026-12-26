'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Home,
  Layers,
  Loader2,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { useRoofStore } from '@/store/useRoofStore';
import { ROOF_MATERIAL_LIST, ROOF_MATERIALS, type RoofMaterialId } from '@/lib/roofData';
import {
  calculateRoofEstimate,
  formatCurrency,
  type PropertyType,
  type RoofPitch,
} from '@/lib/estimator';
import { trackEvent } from '@/lib/telemetry';
import { useScrollReveal } from '@/hooks/useScrollReveal';

/* ================= DOMAIN SPECS & TELEMETRY MAPS ================= */

const PROPERTY_OPTIONS: {
  id: PropertyType;
  label: string;
  multiplier: string;
  icon: typeof Home;
}[] = [
  { id: 'residential', label: 'Residential', multiplier: '1.00×', icon: Home },
  { id: 'commercial', label: 'Commercial', multiplier: '1.14×', icon: Building2 },
  { id: 'multi-family', label: 'Multi-Family', multiplier: '1.22×', icon: Layers },
];

const PITCH_OPTIONS: {
  id: RoofPitch;
  label: string;
  slope: string;
  angleDeg: number;
  multiplier: string;
}[] = [
  { id: 'low', label: 'Low', slope: '2/12 – 4/12', angleDeg: 18, multiplier: '0.96×' },
  { id: 'standard', label: 'Standard', slope: '5/12 – 7/12', angleDeg: 32, multiplier: '1.05×' },
  { id: 'steep', label: 'Steep', slope: '8/12 – 12/12+', angleDeg: 48, multiplier: '1.24×' },
];

interface MaterialRoiMetrics {
  energyDropPct: number;
  lifespanYearsNum: number;
  lifespanRingPct: number;
  insuranceDiscountPct: number;
  insuranceTierLabel: string;
  insuranceRingPct: number;
  unitLabel: string;
  unitsPer100SqFt: number;
  cadAccent: string;
  cadFill: string;
}

const MATERIAL_ROI: Record<RoofMaterialId, MaterialRoiMetrics> = {
  'standing-seam': {
    energyDropPct: 34,
    lifespanYearsNum: 60,
    lifespanRingPct: 75,
    insuranceDiscountPct: 24,
    insuranceTierLabel: 'Tier 1 · -24%',
    insuranceRingPct: 86,
    unitLabel: 'Seam Panels',
    unitsPer100SqFt: 5.4,
    cadAccent: '#D4AF5A',
    cadFill: '#1F1F1F',
  },
  'asphalt-shingle': {
    energyDropPct: 18,
    lifespanYearsNum: 35,
    lifespanRingPct: 48,
    insuranceDiscountPct: 18,
    insuranceTierLabel: 'Tier 2 · -18%',
    insuranceRingPct: 68,
    unitLabel: 'Shingle Bundles',
    unitsPer100SqFt: 3.1,
    cadAccent: '#A3A3A3',
    cadFill: '#262626',
  },
  'clay-tile': {
    energyDropPct: 41,
    lifespanYearsNum: 70,
    lifespanRingPct: 86,
    insuranceDiscountPct: 22,
    insuranceTierLabel: 'Tier 1 · -22%',
    insuranceRingPct: 82,
    unitLabel: 'Clay Barrel Tiles',
    unitsPer100SqFt: 95,
    cadAccent: '#D4AF5A',
    cadFill: '#594519',
  },
  'natural-slate': {
    energyDropPct: 26,
    lifespanYearsNum: 90,
    lifespanRingPct: 98,
    insuranceDiscountPct: 28,
    insuranceTierLabel: 'Tier 1+ · -28%',
    insuranceRingPct: 96,
    unitLabel: 'Quarried Slates',
    unitsPer100SqFt: 72,
    cadAccent: '#E6C775',
    cadFill: '#334155',
  },
};

/* ================= 60FPS SMOOTH INTERPOLATION HOOK ================= */

function useSmoothNumber(target: number, durationMs = 220): number {
  const [value, setValue] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      currentRef.current = target;
      const id = window.requestAnimationFrame(() => setValue(target));
      return () => window.cancelAnimationFrame(id);
    }

    const from = currentRef.current;
    if (Math.abs(from - target) < 0.01) return;

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / durationMs));
      // cubic-bezier-like smooth ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      const next = from + (target - from) * eased;
      currentRef.current = next;
      setValue(next);
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return value;
}

/* ================= SLOT-MACHINE ROLLING DIGIT ODOMETER ================= */

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

function RollingDigitColumn({ digit, delayMs }: { digit: number; delayMs: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ height: '1.15em', lineHeight: '1.15em' }}
      className="relative inline-block w-[0.64em] overflow-hidden align-top tabular-nums"
    >
      <span
        style={{
          transform: `translate3d(0, -${(digit * 1.15).toFixed(4)}em, 0)`,
          transition: `transform 420ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
          willChange: 'transform',
        }}
        className="flex flex-col"
      >
        {DIGITS.map((d) => (
          <span
            key={d}
            style={{ height: '1.15em', lineHeight: '1.15em' }}
            className="flex shrink-0 items-center justify-center tabular-nums"
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

function RollingCurrencyOdometer({ amount }: { amount: number }) {
  const formatted = formatCurrency(amount);
  const chars = formatted.split('');
  let digitCol = 0;

  return (
    <span
      style={{ height: '1.15em', lineHeight: '1.15em' }}
      className="inline-flex items-center tabular-nums"
      aria-label={formatted}
    >
      {chars.map((ch, idx) => {
        const isNum = ch >= '0' && ch <= '9';
        if (!isNum) {
          return (
            <span
              key={`sep-${idx}-${ch}`}
              aria-hidden="true"
              style={{ height: '1.15em', lineHeight: '1.15em' }}
              className="inline-flex items-center justify-center"
            >
              {ch}
            </span>
          );
        }
        const delayMs = digitCol * 22;
        digitCol += 1;
        return (
          <RollingDigitColumn
            key={`col-${chars.length - idx}`}
            digit={Number(ch)}
            delayMs={delayMs}
          />
        );
      })}
    </span>
  );
}

/* ================= COMPACT SVG RADIAL ROI GAUGE ================= */

function RadialRoiGauge({
  percent,
  valueText,
  label,
  sublabel,
  strokeHex,
}: {
  percent: number;
  valueText: string;
  label: string;
  sublabel: string;
  strokeHex: string;
}) {
  const radius = 25;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(100, Math.max(0, percent));
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center rounded-sm border border-[#262626] bg-[#050505]/85 px-2.5 py-3 text-center">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <svg viewBox="0 0 62 62" className="h-16 w-16 -rotate-90" aria-hidden="true">
          <circle
            cx="31"
            cy="31"
            r={radius}
            fill="none"
            stroke="rgba(163, 163, 163, 0.16)"
            strokeWidth="4.5"
          />
          <circle
            cx="31"
            cy="31"
            r={radius}
            fill="none"
            stroke={strokeHex}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: 'stroke-dashoffset 650ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </svg>
        <span className="font-mono absolute text-xs font-bold text-[#FFFFFF] tabular-nums">
          {valueText}
        </span>
      </div>
      <p className="mt-2 text-[11px] font-semibold text-[#E5E5E5]">{label}</p>
      <p className="mt-0.5 font-mono text-[10px] text-[#A3A3A3] tabular-nums">{sublabel}</p>
    </div>
  );
}

/* ================= LIVE-MORPHING ARCHITECTURAL ROOF CAD BLUEPRINT ================= */

function LiveRoofCadBlueprint({
  areaSqFt,
  pitch,
  material,
  propertyType,
}: {
  areaSqFt: number;
  pitch: RoofPitch;
  material: RoofMaterialId;
  propertyType: PropertyType;
}) {
  const pitchSpec = PITCH_OPTIONS.find((p) => p.id === pitch) ?? PITCH_OPTIONS[1];
  const roi = MATERIAL_ROI[material];
  const matSpec = ROOF_MATERIALS[material];

  // Smooth 60fps interpolated geometry values
  const smoothArea = useSmoothNumber(areaSqFt, 220);
  const smoothAngle = useSmoothNumber(pitchSpec.angleDeg, 260);

  const areaNorm = (smoothArea - 1000) / 5000; // 0..1
  const cx = 240;
  const baseY = 178;
  const wallH = propertyType === 'commercial' ? 46 : 44;
  const eaveY = baseY - wallH; // 134

  // Footprint width scales smoothly between 154px (1,000 sq ft) and 308px (6,000 sq ft)
  const houseW = 154 + areaNorm * 154;
  const halfW = houseW / 2;
  const leftWallX = cx - halfW;
  const rightWallX = cx + halfW;
  const overhang = 18;
  const leftEaveX = leftWallX - overhang;
  const rightEaveX = rightWallX + overhang;

  // Exact roof peak height from live pitch angle (clamped to keep clean headroom inside SVG)
  const angleRad = (smoothAngle * Math.PI) / 180;
  const rawRise = Math.tan(angleRad) * (halfW * 0.56);
  const rise = Math.min(86, Math.max(20, rawRise));
  const peakY = eaveY - rise;

  // Isometric side wing depth projection (gives sleek 3D CAD perspective)
  const isoDx = 24 + areaNorm * 12;
  const isoDy = -12 - areaNorm * 5;

  // Architectural span feet & dynamic material unit count
  const spanFeet = Math.round(28 + areaNorm * 44);
  const pitchFactor = pitch === 'low' ? 1.04 : pitch === 'steep' ? 1.24 : 1.12;
  const estimatedUnits = Math.round((areaSqFt / 100) * roi.unitsPer100SqFt * pitchFactor);
  const roofSquares = (areaSqFt / 100).toFixed(1);

  // Angle arc geometry at left eave corner
  const arcR = 26;
  const arcStartX = leftEaveX + arcR;
  const arcStartY = eaveY;
  const slopeAngle = Math.atan2(eaveY - peakY, cx - leftEaveX);
  const arcEndX = leftEaveX + Math.cos(slopeAngle) * arcR;
  const arcEndY = eaveY - Math.sin(slopeAngle) * arcR;

  const patternId =
    material === 'standing-seam'
      ? 'cad-pat-seam'
      : material === 'asphalt-shingle'
        ? 'cad-pat-shingle'
        : material === 'clay-tile'
          ? 'cad-pat-clay'
          : 'cad-pat-slate';

  const frontRoofPoints = `${leftEaveX},${eaveY} ${cx},${peakY} ${rightEaveX},${eaveY}`;
  const isoRoofSlopePoints = `${cx},${peakY} ${cx + isoDx},${peakY + isoDy} ${rightEaveX + isoDx},${eaveY + isoDy} ${rightEaveX},${eaveY}`;
  const isoSideWallPoints = `${rightWallX},${eaveY} ${rightWallX + isoDx},${eaveY + isoDy} ${rightWallX + isoDx},${baseY + isoDy} ${rightWallX},${baseY}`;

  return (
    <div
      data-testid="live-roof-cad-blueprint"
      style={{ touchAction: 'pan-y' }}
      className="relative overflow-hidden rounded-sm border border-[#262626] bg-[#070707] p-4 sm:p-5"
    >
      {/* Blueprint Header Telemetry Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
          <span className="font-mono text-[11px] font-semibold tracking-wider text-[#D4D4D4]">
            LIVE ARCHITECTURAL ROOF CAD · {matSpec.shortName.toUpperCase()}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums">
          <span className="text-[#A3A3A3]">
            PITCH <strong className="text-[#D4AF5A]">{Math.round(smoothAngle)}°</strong> ({pitchSpec.multiplier})
          </span>
          <span aria-hidden="true" className="text-white/20">
            |
          </span>
          <span className="text-[#A3A3A3]">
            LOAD <strong className="text-[#FFFFFF]">{estimatedUnits.toLocaleString()}</strong> {roi.unitLabel}
          </span>
        </div>
      </div>

      {/* Isometric / Cross-Section CAD Viewport */}
      <div className="relative mt-3 w-full overflow-hidden rounded-sm border border-white/8 bg-[#050505]">
        {/* Technical Coordinate Grid Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(163, 163, 163,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(163, 163, 163,0.22) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        <svg
          viewBox="0 0 480 228"
          className="relative z-10 h-auto w-full"
          role="img"
          aria-label={`Live architectural roof blueprint: ${areaSqFt.toLocaleString()} sq ft, ${pitchSpec.label} pitch at ${pitchSpec.angleDeg} degrees, ${matSpec.name}`}
        >
          <defs>
            {/* 1. Standing Seam Vertical Ribs Pattern */}
            <pattern id="cad-pat-seam" width="12" height="12" patternUnits="userSpaceOnUse">
              <rect width="12" height="12" fill="#182338" />
              <line x1="2" y1="0" x2="2" y2="12" stroke="#D4AF5A" strokeWidth="1.25" strokeOpacity="0.85" />
              <line x1="3.5" y1="0" x2="3.5" y2="12" stroke="#FFFFFF" strokeWidth="0.45" strokeOpacity="0.25" />
            </pattern>

            {/* 2. Architectural Shingle Staggered Courses Pattern */}
            <pattern id="cad-pat-shingle" width="22" height="12" patternUnits="userSpaceOnUse">
              <rect width="22" height="12" fill="#222222" />
              <line x1="0" y1="6" x2="22" y2="6" stroke="#A3A3A3" strokeWidth="0.9" strokeOpacity="0.5" />
              <line x1="0" y1="12" x2="22" y2="12" stroke="#A3A3A3" strokeWidth="0.9" strokeOpacity="0.5" />
              <line x1="7" y1="0" x2="7" y2="6" stroke="#D4D4D4" strokeWidth="0.8" strokeOpacity="0.35" />
              <line x1="18" y1="6" x2="18" y2="12" stroke="#D4D4D4" strokeWidth="0.8" strokeOpacity="0.35" />
            </pattern>

            {/* 3. Clay Terracotta Scalloped Waves Pattern */}
            <pattern id="cad-pat-clay" width="16" height="12" patternUnits="userSpaceOnUse">
              <rect width="16" height="12" fill="#3D3012" />
              <path
                d="M0 6 Q4 11 8 6 Q12 11 16 6"
                fill="none"
                stroke="#D4AF5A"
                strokeWidth="1.35"
                strokeOpacity="0.9"
              />
              <path
                d="M0 12 Q4 17 8 12 Q12 17 16 12"
                fill="none"
                stroke="#E6C775"
                strokeWidth="0.9"
                strokeOpacity="0.55"
              />
            </pattern>

            {/* 4. Natural Slate Layered Stone Tiles Pattern */}
            <pattern id="cad-pat-slate" width="20" height="14" patternUnits="userSpaceOnUse">
              <rect width="20" height="14" fill="#242424" />
              <rect x="0.5" y="0.5" width="9" height="6" fill="none" stroke="#A3A3A3" strokeWidth="0.85" strokeOpacity="0.55" />
              <rect x="10.5" y="0.5" width="9" height="6" fill="none" stroke="#D4D4D4" strokeWidth="0.7" strokeOpacity="0.35" />
              <rect x="5.5" y="7.5" width="9" height="6" fill="none" stroke="#A3A3A3" strokeWidth="0.85" strokeOpacity="0.55" />
            </pattern>
          </defs>

          {/* Ground Elevation Baseline */}
          <line
            x1="28"
            y1={baseY}
            x2="452"
            y2={baseY}
            stroke="rgba(163, 163, 163,0.35)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Isometric Side Extrusion Wall */}
          <polygon
            points={isoSideWallPoints}
            fill="rgba(14, 14, 14, 0.9)"
            stroke="rgba(163, 163, 163, 0.42)"
            strokeWidth="1"
          />

          {/* Isometric Extruded Roof Plane (Material Patterned) */}
          <polygon
            points={isoRoofSlopePoints}
            fill={`url(#${patternId})`}
            stroke={roi.cadAccent}
            strokeWidth="1.25"
            strokeOpacity="0.9"
          />

          {/* Main Front House Elevation Wall */}
          <rect
            x={leftWallX}
            y={eaveY}
            width={houseW}
            height={wallH}
            fill="rgba(20, 20, 20, 0.95)"
            stroke="rgba(255, 255, 255, 0.5)"
            strokeWidth="1.2"
          />

          {/* Property-Type Architectural Facade Details */}
          {propertyType === 'residential' && (
            <g stroke="rgba(163, 163, 163,0.55)" strokeWidth="1" fill="rgba(7,13,25,0.75)">
              <rect x={cx - 10} y={baseY - 24} width="20" height="24" />
              <rect x={leftWallX + 18} y={eaveY + 12} width="22" height="16" />
              <rect x={rightWallX - 40} y={eaveY + 12} width="22" height="16" />
            </g>
          )}
          {propertyType === 'commercial' && (
            <g stroke="rgba(163, 163, 163,0.55)" strokeWidth="1" fill="rgba(56,189,248,0.12)">
              <rect x={leftWallX + 14} y={eaveY + 10} width={houseW - 28} height="18" />
              <line x1={cx} y1={eaveY + 10} x2={cx} y2={eaveY + 28} />
              <line x1={cx - houseW * 0.24} y1={eaveY + 10} x2={cx - houseW * 0.24} y2={eaveY + 28} />
              <line x1={cx + houseW * 0.24} y1={eaveY + 10} x2={cx + houseW * 0.24} y2={eaveY + 28} />
            </g>
          )}
          {propertyType === 'multi-family' && (
            <g stroke="rgba(163, 163, 163,0.55)" strokeWidth="1" fill="rgba(7,13,25,0.75)">
              <rect x={cx - halfW * 0.45 - 8} y={baseY - 22} width="16" height="22" />
              <rect x={cx + halfW * 0.45 - 8} y={baseY - 22} width="16" height="22" />
              <line x1={cx} y1={eaveY} x2={cx} y2={baseY} strokeDasharray="3 3" />
            </g>
          )}

          {/* Front Gable Roof Plane with Live Material Pattern */}
          <polygon
            points={frontRoofPoints}
            fill={`url(#${patternId})`}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />

          {/* Engineered Interior Timber Truss X-Ray Lines (Subtle Architectural Depth) */}
          <g stroke="rgba(230, 199, 117,0.28)" strokeWidth="0.9" strokeDasharray="3 3">
            <line x1={cx} y1={peakY + 4} x2={cx} y2={eaveY} />
            <line x1={cx} y1={eaveY} x2={(leftEaveX + cx) / 2} y2={(eaveY + peakY) / 2} />
            <line x1={cx} y1={eaveY} x2={(rightEaveX + cx) / 2} y2={(eaveY + peakY) / 2} />
          </g>

          {/* Highlighted Copper Ridge Cap & Eave Flashing Beam */}
          <line
            x1={cx}
            y1={peakY}
            x2={cx + isoDx}
            y2={peakY + isoDy}
            stroke="#D4AF5A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <line
            x1={leftEaveX}
            y1={eaveY}
            x2={rightEaveX}
            y2={eaveY}
            stroke={roi.cadAccent}
            strokeWidth="2"
          />

          {/* Live Animated Pitch Angle Arc Indicator at Left Eave */}
          <g>
            <line
              x1={leftEaveX}
              y1={eaveY}
              x2={leftEaveX + 38}
              y2={eaveY}
              stroke="#D4AF5A"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <path
              d={`M ${arcStartX} ${arcStartY} A ${arcR} ${arcR} 0 0 0 ${arcEndX} ${arcEndY}`}
              fill="none"
              stroke="#E6C775"
              strokeWidth="1.6"
            />
            <text
              x={leftEaveX + 34}
              y={eaveY - 8}
              fill="#E6C775"
              fontSize="10"
              fontFamily="monospace"
              fontWeight="700"
            >
              {Math.round(smoothAngle)}°
            </text>
          </g>

          {/* Vertical Peak Height Callout Marker */}
          <g opacity="0.85">
            <line
              x1={leftEaveX - 18}
              y1={peakY}
              x2={leftEaveX - 18}
              y2={eaveY}
              stroke="rgba(212, 175, 90,0.65)"
              strokeWidth="1"
            />
            <line x1={leftEaveX - 22} y1={peakY} x2={leftEaveX - 14} y2={peakY} stroke="#D4AF5A" strokeWidth="1" />
            <line x1={leftEaveX - 22} y1={eaveY} x2={leftEaveX - 14} y2={eaveY} stroke="#D4AF5A" strokeWidth="1" />
            <text
              x={leftEaveX - 24}
              y={(peakY + eaveY) / 2 + 3}
              textAnchor="end"
              fill="#A3A3A3"
              fontSize="8.5"
              fontFamily="monospace"
            >
              {pitchSpec.slope.split(' ')[0]}
            </text>
          </g>

          {/* Animated Horizontal Architectural Dimension Callout Line */}
          <g>
            <line
              x1={leftWallX}
              y1={baseY + 20}
              x2={rightWallX}
              y2={baseY + 20}
              stroke="#D4AF5A"
              strokeWidth="1.25"
            />
            {/* Left & Right Arrowheads + Extension Ticks */}
            <line x1={leftWallX} y1={baseY + 6} x2={leftWallX} y2={baseY + 26} stroke="rgba(212, 175, 90,0.55)" strokeWidth="1" />
            <line x1={rightWallX} y1={baseY + 6} x2={rightWallX} y2={baseY + 26} stroke="rgba(212, 175, 90,0.55)" strokeWidth="1" />
            <polygon points={`${leftWallX},${baseY + 20} ${leftWallX + 7},${baseY + 17} ${leftWallX + 7},${baseY + 23}`} fill="#D4AF5A" />
            <polygon points={`${rightWallX},${baseY + 20} ${rightWallX - 7},${baseY + 17} ${rightWallX - 7},${baseY + 23}`} fill="#D4AF5A" />

            {/* Dimension Label Pill Background */}
            <rect
              x={cx - 88}
              y={baseY + 11}
              width="176"
              height="18"
              rx="2"
              fill="#050505"
              stroke="rgba(212, 175, 90,0.45)"
              strokeWidth="0.9"
            />
            <text
              x={cx}
              y={baseY + 23}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="9.5"
              fontFamily="monospace"
              fontWeight="700"
            >
              {Math.round(smoothArea).toLocaleString()} SQ FT · {spanFeet}&apos;-0&quot; SPAN
            </text>
          </g>

          {/* Corner Blueprint Spec Callout */}
          <text x="14" y="20" fill="rgba(163, 163, 163,0.75)" fontSize="9" fontFamily="monospace">
            ELEVATION CAD · {roofSquares} SQUARES
          </text>
          <text x="466" y="20" textAnchor="end" fill="#D4AF5A" fontSize="9" fontFamily="monospace" fontWeight="700">
            {matSpec.windRatingMph} MPH RATED
          </text>
        </svg>
      </div>
    </div>
  );
}

/* ================= MAIN ESTIMATOR CONSOLE COMPONENT ================= */

type BreakdownKey = 'materials' | 'labor' | 'warranty';

export function EstimatorSection() {
  const [locking, setLocking] = useState(false);
  const [lockConfirmed, setLockConfirmed] = useState(false);
  const [isDraggingSlider, setIsDraggingSlider] = useState(false);
  const [sliderDetentPulse, setSliderDetentPulse] = useState(false);
  const [activeBreakdown, setActiveBreakdown] = useState<BreakdownKey | null>(null);
  const [ctaMagnet, setCtaMagnet] = useState({ x: 0, y: 0 });

  const detentTimerRef = useRef<number | null>(null);
  const headerReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.15, once: true });
  const bodyReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.1, once: true });

  const activeRoofMaterial = useRoofStore((s) => s.activeRoofMaterial);
  const setActiveRoofMaterial = useRoofStore((s) => s.setActiveRoofMaterial);
  const estimator = useRoofStore((s) => s.quoteEstimatorState);
  const setEstimatorPropertyType = useRoofStore((s) => s.setEstimatorPropertyType);
  const setEstimatorArea = useRoofStore((s) => s.setEstimatorArea);
  const setEstimatorPitch = useRoofStore((s) => s.setEstimatorPitch);

  const estimate = useMemo(
    () =>
      calculateRoofEstimate({
        propertyType: estimator.propertyType,
        areaSqFt: estimator.areaSqFt,
        pitch: estimator.pitch,
        material: activeRoofMaterial,
      }),
    [estimator.propertyType, estimator.areaSqFt, estimator.pitch, activeRoofMaterial]
  );

  // Exact headline totals derived directly from the sum of the displayed itemized 5-layer scope
  const itemizedMinTotal = useMemo(
    () => estimate.lineItems.reduce((sum, item) => sum + item.min, 0),
    [estimate.lineItems]
  );
  const itemizedMaxTotal = useMemo(
    () => estimate.lineItems.reduce((sum, item) => sum + item.max, 0),
    [estimate.lineItems]
  );

  // Stacked Cost Breakdown percentages & exact dollar splits summing 100% to itemizedMinTotal / itemizedMaxTotal
  const breakdown = useMemo(() => {
    const items = estimate.lineItems;
    const sumMin = (indices: number[]) =>
      indices.reduce((acc, i) => acc + (items[i]?.min ?? 0), 0);
    const sumMax = (indices: number[]) =>
      indices.reduce((acc, i) => acc + (items[i]?.max ?? 0), 0);

    const matMin = sumMin([0, 1]);
    const matMax = sumMax([0, 1]);
    const laborMin = sumMin([2, 3]);
    const laborMax = sumMax([2, 3]);
    const warMin = sumMin([4]);
    const warMax = sumMax([4]);

    const matMid = (matMin + matMax) * 0.5;
    const laborMid = (laborMin + laborMax) * 0.5;
    const warMid = (warMin + warMax) * 0.5;
    const totalMid = Math.max(1, matMid + laborMid + warMid);

    const laborPct = Math.round((laborMid / totalMid) * 100);
    const warrantyPct = Math.max(5, Math.round((warMid / totalMid) * 100));
    const materialsPct = Math.max(20, 100 - laborPct - warrantyPct);

    return {
      materials: {
        key: 'materials' as const,
        label: 'Materials & 5-Layer Armor',
        shortLabel: 'Materials',
        pct: materialsPct,
        min: matMin,
        max: matMax,
        colorClass: 'bg-[#D4AF5A]',
        textClass: 'text-[#D4AF5A]',
      },
      labor: {
        key: 'labor' as const,
        label: 'Certified Labor, Flashing & Decking',
        shortLabel: 'Certified Labor',
        pct: laborPct,
        min: laborMin,
        max: laborMax,
        colorClass: 'bg-sky-400',
        textClass: 'text-sky-300',
      },
      warranty: {
        key: 'warranty' as const,
        label: 'Tear-Off, Drone QA & 25-Yr Warranty',
        shortLabel: '25-Yr Warranty',
        pct: warrantyPct,
        min: warMin,
        max: warMax,
        colorClass: 'bg-emerald-400',
        textClass: 'text-emerald-300',
      },
    };
  }, [estimate.lineItems]);

  const currentMaterial = ROOF_MATERIALS[activeRoofMaterial];
  const currentRoi = MATERIAL_ROI[activeRoofMaterial];
  const sliderPct = ((estimator.areaSqFt - 1000) / 5000) * 100;

  // Trigger subtle scale-bounce detent feedback whenever square footage changes
  const handleSliderChange = (nextArea: number) => {
    setEstimatorArea(nextArea);
    setSliderDetentPulse(true);
    if (detentTimerRef.current) window.clearTimeout(detentTimerRef.current);
    detentTimerRef.current = window.setTimeout(() => setSliderDetentPulse(false), 160);
  };

  useEffect(() => {
    return () => {
      if (detentTimerRef.current) window.clearTimeout(detentTimerRef.current);
    };
  }, []);

  const handleCtaMagnetMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 8;
    const dy = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 6;
    setCtaMagnet({ x: dx, y: dy });
  }, []);

  const handleCtaMagnetLeave = useCallback(() => {
    setCtaMagnet({ x: 0, y: 0 });
  }, []);

  // Magnetic Lock In Launch Transition -> brief "Estimate Locked ✓" flash -> smooth scroll to Mission-Control Terminal
  const handleLockEstimate = async () => {
    if (locking) return;
    setLocking(true);
    try {
      await fetch('/api/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(estimate.input),
      });
      trackEvent('estimate_locked', {
        material: activeRoofMaterial,
        areaSqFt: estimator.areaSqFt,
        minTotal: estimate.minTotal,
      });
    } catch {
      // Local deterministic estimate remains valid if offline
    } finally {
      setLocking(false);
      setLockConfirmed(true);
      useRoofStore.setState({
        lockedEstimate: { ...estimate },
        preselectedService: 'Full Roof Replacement',
        isInspectionModalOpen: false,
      });

      window.setTimeout(() => {
        const bookingEl = document.getElementById('inspection');
        if (bookingEl) {
          bookingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        window.setTimeout(() => setLockConfirmed(false), 1200);
      }, 460);
    }
  };

  const activeSegmentInfo = activeBreakdown ? breakdown[activeBreakdown] : null;

  return (
    <section
      id="estimator"
      aria-labelledby="estimator-heading"
      className="scroll-mt-16 border-t border-[#262626] bg-[#050505] py-20 text-[#FFFFFF] sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Console Header */}
        <div
          ref={headerReveal.ref}
          className={`scroll-reveal ${headerReveal.isVisible ? 'is-visible' : ''} flex flex-col justify-between gap-6 border-b border-[#262626] pb-10 lg:flex-row lg:items-end`}
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#D4AF5A]">
              Architectural Roof-Sizer & Cost Telemetry Console <span aria-hidden="true">·</span> Synced with 3D Lab
            </p>
            <h2
              id="estimator-heading"
              className="font-display mt-2 text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl"
            >
              Configure Your Roof Geometry & Instant Itemized Price
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#A3A3A3] sm:text-base">
            Adjust footprint area, roof pitch, and weather armor material to watch the live CAD
            blueprint morph and calculate turnkey investment in real time.
          </p>
        </div>

        {/* 2-Column Interactive Console Split */}
        <div
          ref={bodyReveal.ref}
          className="mt-10 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12"
        >
          {/* LEFT COLUMN: Live-Morphing CAD Blueprint + Tactile Roof Configurator Controls */}
          <div
            style={{ transitionDelay: '70ms' }}
            className={`scroll-reveal ${bodyReveal.isVisible ? 'is-visible' : ''} flex flex-col justify-between gap-6 rounded-sm border border-[#262626] bg-[#141414] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.4)] sm:p-7 lg:col-span-7`}
          >
            {/* 1. Live-Morphing Architectural Roof Blueprint Visualizer */}
            <LiveRoofCadBlueprint
              areaSqFt={estimator.areaSqFt}
              pitch={estimator.pitch}
              material={activeRoofMaterial}
              propertyType={estimator.propertyType}
            />

            {/* 2. Property Classification Segmented Bar */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#D4D4D4]">01. Property Classification</span>
                <span className="font-mono text-[11px] text-[#A3A3A3]">
                  Code & staging factor synced
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {PROPERTY_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = estimator.propertyType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`property-${opt.id}`}
                      aria-pressed={isSelected}
                      onClick={() => setEstimatorPropertyType(opt.id)}
                      className={`flex items-center justify-center gap-2 rounded-sm border px-3 py-2.5 text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                        isSelected
                          ? 'border-[#D4AF5A] bg-[#D4AF5A]/16 text-[#FFFFFF] shadow-[0_0_16px_rgba(212,175,90,0.18)]'
                          : 'border-[#262626] bg-[#0E0E0E]/80 text-[#A3A3A3] hover:border-white/25 hover:text-[#FFFFFF]'
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isSelected ? 'text-[#D4AF5A]' : 'text-[#A3A3A3]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Tactile Roof Area Slider with Glowing Copper Fill & Floating Tooltip Pill */}
            <div
              style={{ touchAction: 'pan-y' }}
              className="rounded-sm border border-[#262626] bg-[#0E0E0E]/85 p-4 sm:p-5"
            >
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="estimator-area-input"
                  className="text-xs font-semibold text-[#D4D4D4]"
                >
                  02. Roof Surface Footprint
                </label>
                <span
                  data-testid="estimator-area-value"
                  style={{
                    transform: sliderDetentPulse ? 'scale(1.04)' : 'scale(1)',
                    transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="font-mono text-lg font-bold text-[#FFFFFF] tabular-nums"
                >
                  {estimator.areaSqFt.toLocaleString()} sq. ft.
                </span>
              </div>

              {/* Custom Glowing Copper Fill Track + Floating Live Value Tooltip */}
              <div className="relative mt-9 mb-2">
                {/* Floating Tooltip Pill above Thumb */}
                <div
                  aria-hidden="true"
                  style={{
                    left: `clamp(38px, ${sliderPct}%, calc(100% - 38px))`,
                    transform: `translateX(-50%) scale(${
                      isDraggingSlider || sliderDetentPulse ? 1.06 : 1
                    })`,
                    transition: 'transform 150ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="pointer-events-none absolute -top-8 rounded-sm border border-[#D4AF5A]/70 bg-[#D4AF5A] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#050505] shadow-[0_6px_18px_rgba(212,175,90,0.45)] whitespace-nowrap tabular-nums"
                >
                  {estimator.areaSqFt.toLocaleString()} ft²
                  <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-[#D4AF5A]" />
                </div>

                {/* Track Rail + Glowing Copper Fill */}
                <div className="relative h-2 w-full rounded-full bg-white/12">
                  <div
                    style={{ width: `${sliderPct}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#E6C775] via-[#D4AF5A] to-[#E6C775] shadow-[0_0_16px_rgba(212,175,90,0.65)]"
                  />
                </div>

                {/* Native Accessible Range Input (Preserves vertical mobile scroll via touch-action: pan-y) */}
                <input
                  id="estimator-area-input"
                  data-testid="estimator-area-slider"
                  type="range"
                  min={1000}
                  max={6000}
                  step={100}
                  value={estimator.areaSqFt}
                  style={{ touchAction: 'pan-y' }}
                  onPointerDown={() => setIsDraggingSlider(true)}
                  onPointerUp={() => setIsDraggingSlider(false)}
                  onPointerCancel={() => setIsDraggingSlider(false)}
                  onChange={(e) => handleSliderChange(Number(e.target.value))}
                  className="arch-slider absolute -top-2 left-0 h-6 w-full touch-pan-y"
                />
              </div>

              <div className="mt-2 flex justify-between font-mono text-[11px] text-[#A3A3A3] tabular-nums">
                <span>1,000 sq. ft.</span>
                <span>3,500 sq. ft.</span>
                <span>6,000 sq. ft.</span>
              </div>
            </div>

            {/* 4. Roof Pitch Tilt Selector (Low 18° / Standard 32° / Steep 48°) */}
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#D4D4D4]">03. Roof Pitch & Peak Angle</span>
                <span className="font-mono text-[11px] text-[#D4AF5A] tabular-nums">
                  Live CAD Tilt Active
                </span>
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2.5">
                {PITCH_OPTIONS.map((p) => {
                  const isSelected = estimator.pitch === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      data-testid={`pitch-${p.id}`}
                      aria-pressed={isSelected}
                      onClick={() => setEstimatorPitch(p.id)}
                      className={`flex flex-col items-start rounded-sm border p-3 text-left transition-all duration-200 ${
                        isSelected
                          ? 'border-[#D4AF5A] bg-[#D4AF5A]/16 shadow-[0_0_18px_rgba(212,175,90,0.18)]'
                          : 'border-[#262626] bg-[#0E0E0E]/80 hover:border-white/25'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-1">
                        <span className="font-display text-xs font-bold text-[#FFFFFF] sm:text-sm">
                          {p.label}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#D4AF5A] tabular-nums">
                          {p.angleDeg}°
                        </span>
                      </div>
                      <span className="mt-1 font-mono text-[10px] text-[#A3A3A3] tabular-nums">
                        {p.slope} · {p.multiplier}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Weather Armor Material Selector (Synced live with 3D Hero Model & CAD Pattern) */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#D4D4D4]">04. Weather Armor Material</span>
                <a
                  href="#roof-lab"
                  className="text-[11px] font-semibold text-[#D4AF5A] underline-offset-4 hover:underline"
                >
                  Synced live with 3D Roof Lab ↑
                </a>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {ROOF_MATERIAL_LIST.map((mat) => {
                  const isSelected = activeRoofMaterial === mat.id;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      data-testid={`estimator-material-${mat.id}`}
                      aria-pressed={isSelected}
                      onClick={() => setActiveRoofMaterial(mat.id)}
                      className={`flex flex-col items-start rounded-sm border p-3 text-left transition-all duration-200 ${
                        isSelected
                          ? 'border-[#D4AF5A] bg-[#D4AF5A]/16 shadow-[0_0_18px_rgba(212,175,90,0.18)]'
                          : 'border-[#262626] bg-[#0E0E0E]/80 hover:border-white/25'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          aria-hidden="true"
                          className="h-3.5 w-3.5 rounded-[2px] border border-white/35"
                          style={{ backgroundColor: mat.swatchHex }}
                        />
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
                        )}
                      </div>
                      <span className="font-display mt-2 text-xs font-bold text-[#FFFFFF]">
                        {mat.shortName}
                      </span>
                      <span className="mt-0.5 font-mono text-[10px] text-[#A3A3A3] tabular-nums">
                        {mat.windRatingMph} MPH
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Slot-Machine Price Odometer, Radial ROI Gauges & Interactive Breakdown */}
          <aside
            data-testid="estimator-summary-panel"
            aria-label="Itemized Roof Cost Estimate"
            style={{ transitionDelay: '140ms' }}
            className={`scroll-reveal ${bodyReveal.isVisible ? 'is-visible' : ''} flex flex-col justify-between rounded-sm border border-[#262626] bg-[#0E0E0E] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:p-7 lg:col-span-5`}
          >
            <div>
              {/* Odometer Header */}
              <div className="flex items-center justify-between text-xs text-[#A3A3A3]">
                <span className="font-semibold text-[#D4D4D4]">Estimated Turnkey Investment</span>
                <span className="font-mono text-[#D4AF5A] tabular-nums">
                  {estimate.installDaysMin}–{estimate.installDaysMax} Days Install
                </span>
              </div>

              {/* Slot-Machine Vertical Rolling Digit Odometer (Synced 100% with Itemized Scope Sum) */}
              <div
                data-testid="estimator-price-range"
                aria-live="polite"
                className="font-mono mt-3 flex flex-wrap items-center gap-x-2 text-3xl font-extrabold tracking-tight text-[#FFFFFF] tabular-nums sm:text-[2.15rem]"
              >
                <RollingCurrencyOdometer amount={itemizedMinTotal} />
                <span className="text-xl font-normal text-[#D4AF5A]">–</span>
                <RollingCurrencyOdometer amount={itemizedMaxTotal} />
              </div>

              {/* 3 Animated SVG Radial ROI & Energy-Savings Gauges */}
              <div className="mt-6 grid grid-cols-3 gap-2.5">
                <RadialRoiGauge
                  percent={currentRoi.energyDropPct * 2}
                  valueText={`-${currentRoi.energyDropPct}%`}
                  label="Energy Drop"
                  sublabel="Peak Cooling"
                  strokeHex="#38BDF8"
                />
                <RadialRoiGauge
                  percent={currentRoi.lifespanRingPct}
                  valueText={`${currentRoi.lifespanYearsNum} Yr`}
                  label="Lifespan"
                  sublabel={currentMaterial.lifespanYears}
                  strokeHex="#D4AF5A"
                />
                <RadialRoiGauge
                  percent={currentRoi.insuranceRingPct}
                  valueText={`-${currentRoi.insuranceDiscountPct}%`}
                  label="Insurance"
                  sublabel={currentRoi.insuranceTierLabel}
                  strokeHex="#34D399"
                />
              </div>

              {/* Interactive Animated Stacked Cost Breakdown Bar with Exact Dollar Split Tooltips */}
              <div className="mt-6" aria-label="Interactive cost breakdown proportions">
                <div className="flex items-center justify-between text-[11px] text-[#A3A3A3]">
                  <span className="font-semibold text-[#D4D4D4]">Stacked Investment Split</span>
                  <span>Hover or tap segment for dollars</span>
                </div>

                <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-white/10">
                  {([breakdown.materials, breakdown.labor, breakdown.warranty] as const).map(
                    (seg, idx) => {
                      const isHighlighted = activeBreakdown === seg.key;
                      return (
                        <button
                          key={seg.key}
                          type="button"
                          onMouseEnter={() => setActiveBreakdown(seg.key)}
                          onMouseLeave={() => setActiveBreakdown(null)}
                          onFocus={() => setActiveBreakdown(seg.key)}
                          onBlur={() => setActiveBreakdown(null)}
                          onClick={() =>
                            setActiveBreakdown((prev) => (prev === seg.key ? null : seg.key))
                          }
                          aria-label={`${seg.label}: ${seg.pct}% (${formatCurrency(seg.min)} to ${formatCurrency(seg.max)})`}
                          style={{ width: `${seg.pct}%` }}
                          className={`h-full transition-[width,opacity,filter] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            idx > 0 ? 'border-l border-[#0E0E0E]' : ''
                          } ${seg.colorClass} ${
                            activeBreakdown && !isHighlighted ? 'opacity-45' : 'opacity-100 brightness-110'
                          }`}
                        />
                      );
                    }
                  )}
                </div>

                {/* Interactive Legend Chips */}
                <div className="mt-2.5 grid grid-cols-3 gap-2 text-[11px]">
                  {([breakdown.materials, breakdown.labor, breakdown.warranty] as const).map(
                    (seg) => {
                      const isActive = activeBreakdown === seg.key;
                      return (
                        <button
                          key={`leg-${seg.key}`}
                          type="button"
                          onMouseEnter={() => setActiveBreakdown(seg.key)}
                          onMouseLeave={() => setActiveBreakdown(null)}
                          onClick={() =>
                            setActiveBreakdown((prev) => (prev === seg.key ? null : seg.key))
                          }
                          className={`flex items-center gap-1.5 rounded-sm px-1.5 py-1 text-left transition-colors ${
                            isActive ? 'bg-white/10' : 'hover:bg-white/[0.04]'
                          }`}
                        >
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${seg.colorClass}`}
                            aria-hidden="true"
                          />
                          <span className="truncate text-[#D4D4D4]">
                            {seg.shortLabel}{' '}
                            <strong className="font-mono text-white tabular-nums">{seg.pct}%</strong>
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>

                {/* Live Hover / Tap Exact Dollar Split Tooltip Readout */}
                <div className="mt-2.5 flex min-h-[38px] items-center justify-between gap-2 rounded-sm border border-[#262626] bg-[#070707] px-3 py-2 text-[11px]">
                  {activeSegmentInfo ? (
                    <>
                      <span className={`font-semibold ${activeSegmentInfo.textClass}`}>
                        {activeSegmentInfo.label} ({activeSegmentInfo.pct}%)
                      </span>
                      <span className="font-mono font-bold text-[#FFFFFF] tabular-nums">
                        {formatCurrency(activeSegmentInfo.min)} –{' '}
                        {formatCurrency(activeSegmentInfo.max)}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[#A3A3A3]">5-Layer Structural Envelope Scope</span>
                      <span className="font-mono font-semibold text-[#D4D4D4] tabular-nums">
                        {currentMaterial.hailRating}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Compact Itemized 5-Layer Scope Breakdown */}
              <div className="mt-5 border-t border-[#262626] pt-4">
                <h3 className="text-xs font-semibold tracking-wide text-[#A3A3A3]">
                  Itemized 5-Layer Scope
                </h3>
                <ul className="mt-2.5 divide-y divide-white/8">
                  {estimate.lineItems.map((item) => (
                    <li
                      key={item.label}
                      className="flex items-start justify-between gap-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#E5E5E5]">{item.label}</p>
                        <p className="mt-0.5 truncate text-[10px] text-[#A3A3A3]">{item.note}</p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold text-[#D4D4D4] tabular-nums">
                        {formatCurrency(item.min)}–{formatCurrency(item.max)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#262626] pt-2.5 text-xs">
                  <span className="font-semibold text-[#FFFFFF]">Total 5-Layer Turnkey Scope</span>
                  <span className="font-mono font-bold text-[#D4AF5A] tabular-nums">
                    {formatCurrency(itemizedMinTotal)}–{formatCurrency(itemizedMaxTotal)}
                  </span>
                </div>
              </div>
            </div>

            {/* Magnetic "Lock In This Estimate" Launch CTA */}
            <div className="mt-5 border-t border-[#262626] pt-5">
              <div className="mb-3.5 flex items-start gap-2 text-xs text-[#A3A3A3]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF5A]" aria-hidden="true" />
                <span>
                  Includes <strong className="font-medium text-[#E5E5E5]">{estimate.warrantyTier}</strong>{' '}
                  & complimentary FLIR drone verification.
                </span>
              </div>

              <div
                onPointerMove={handleCtaMagnetMove}
                onPointerLeave={handleCtaMagnetLeave}
              >
                <button
                  type="button"
                  data-testid="lock-estimate-cta"
                  disabled={locking}
                  onClick={handleLockEstimate}
                  style={{
                    transform: `translate3d(${ctaMagnet.x}px, ${ctaMagnet.y}px, 0)`,
                    transition:
                      ctaMagnet.x === 0 && ctaMagnet.y === 0
                        ? 'transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1), background-color 220ms ease'
                        : 'transform 100ms linear, background-color 220ms ease',
                  }}
                  className={`group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-sm px-5 py-3.5 text-sm font-bold shadow-[0_12px_32px_rgba(212,175,90,0.34)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF] disabled:opacity-85 ${
                    lockConfirmed
                      ? 'bg-emerald-600 text-white shadow-[0_12px_32px_rgba(16,185,129,0.4)]'
                      : 'bg-[#D4AF5A] text-[#050505] hover:bg-[#E6C775]'
                  }`}
                >
                  {/* Animated Copper Light-Sweep Sheen */}
                  {!lockConfirmed && (
                    <span
                      aria-hidden="true"
                      className="cta-sheen-loop pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    />
                  )}

                  {locking ? (
                    <>
                      <Loader2 className="relative z-10 h-4 w-4 animate-spin" aria-hidden="true" />
                      <span className="relative z-10">Locking Estimate...</span>
                    </>
                  ) : lockConfirmed ? (
                    <>
                      <CheckCircle2 className="relative z-10 h-4 w-4" aria-hidden="true" />
                      <span className="relative z-10">Estimate Locked ✓ — Opening Terminal</span>
                    </>
                  ) : (
                    <>
                      <Lock className="relative z-10 h-4 w-4" aria-hidden="true" />
                      <span className="relative z-10">Lock In This Estimate</span>
                      <ArrowRight
                        className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
