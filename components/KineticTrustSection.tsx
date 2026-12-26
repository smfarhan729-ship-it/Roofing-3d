'use client';

import { useCallback, useState } from 'react';
import { Award, Shield, ShieldCheck } from 'lucide-react';
import { useCountUp, useScrollReveal } from '@/hooks/useScrollReveal';

const MARQUEE_ROW_1 = [
  '160 MPH WIND-RATED',
  '2,400+ ROOFS INSTALLED',
  'GAF MASTER ELITE®',
  '25-YR WORKMANSHIP GUARANTEE',
  '4.9★ VERIFIED HOMEOWNERS',
];

const MARQUEE_ROW_2 = [
  'UL 2218 CLASS 4 HAIL SHIELD',
  'OWENS CORNING PLATINUM',
  '$5M INSURED & BONDED',
  'FLIR THERMAL DIAGNOSTICS',
  '99.4% LEAK-FREE RECORD',
];

interface HoloCardSpec {
  id: string;
  metricTarget: number;
  metricDecimals?: number;
  metricSuffix: string;
  ringPercent: number;
  ringLabel: string;
  title: string;
  credential: string;
  detail: string;
  icon: 'award' | 'shield' | 'check';
}

const HOLO_CARDS: HoloCardSpec[] = [
  {
    id: 'leak-free',
    metricTarget: 994,
    metricDecimals: 1,
    metricSuffix: '%',
    ringPercent: 99.4,
    ringLabel: 'Leak-Free Score',
    title: 'GAF Master Elite® Certified',
    credential: 'Top 2% North American Contractors',
    detail:
      'Factory-audited five-layer waterproofing with Golden Pledge 50-year material protection across 2,400+ installations.',
    icon: 'award',
  },
  {
    id: 'wind-certified',
    metricTarget: 160,
    metricSuffix: ' MPH',
    ringPercent: 94,
    ringLabel: 'Wind-Uplift Rated',
    title: '160 MPH Storm Armor',
    credential: 'ASTM D7158 · UL 2218 Class 4 Hail',
    detail:
      'Mechanically locked standing ribs, ring-shank structural decking fasteners, and hand-soldered 16-oz copper valleys.',
    icon: 'shield',
  },
  {
    id: 'workmanship-warranty',
    metricTarget: 25,
    metricSuffix: '-Yr',
    ringPercent: 100,
    ringLabel: 'Transferable Warranty',
    title: '25-Yr Transferable Warranty',
    credential: 'Licensed, Bonded & $5M General Liability',
    detail:
      'Written, property-transferable workmanship guarantee covering flashing, skylights, ridge vents, and synthetic underlayment.',
    icon: 'check',
  },
];

function HolographicCertCard({
  card,
  index,
  isVisible,
}: {
  card: HoloCardSpec;
  index: number;
  isVisible: boolean;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  const animatedNum = useCountUp(isVisible ? card.metricTarget : 0, 1050 + index * 120);
  const formattedMetric = card.metricDecimals
    ? `${(animatedNum / 10).toFixed(1)}${card.metricSuffix}`
    : `${animatedNum}${card.metricSuffix}`;

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - (isVisible ? card.ringPercent : 0) / 100);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(1, rect.width);
    const py = (e.clientY - rect.top) / Math.max(1, rect.height);
    const ry = (px - 0.5) * 11;
    const rx = (0.5 - py) * 9;
    setTilt({
      rx,
      ry,
      mx: Math.round(px * 100),
      my: Math.round(py * 100),
      active: true,
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  }, []);

  const Icon =
    card.icon === 'award' ? Award : card.icon === 'shield' ? Shield : ShieldCheck;

  return (
    <div
      tabIndex={0}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onTouchStart={() => setTilt((prev) => ({ ...prev, mx: 68, my: 32, active: true }))}
      onTouchEnd={handlePointerLeave}
      style={{
        touchAction: 'pan-y',
        transitionDelay: isVisible ? `${index * 100}ms` : '0ms',
        transform: tilt.active
          ? `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate3d(0, -4px, 0)`
          : undefined,
      }}
      className={`scroll-reveal ${isVisible ? 'is-visible' : ''} group relative overflow-hidden rounded-sm border border-[#262626] bg-[#141414] p-6 text-[#FFFFFF] shadow-[0_18px_45px_rgba(0,0,0,0.45)] transition-[transform,border-color,box-shadow] duration-300 ease-out hover:border-[#D4AF5A]/65 focus-visible:border-[#D4AF5A] focus-visible:outline-none sm:p-7`}
    >
      {/* Pointer-Reactive Specular Copper Metallic Foil Shimmer */}
      <div
        aria-hidden="true"
        style={{
          background: `radial-gradient(380px circle at ${tilt.mx}% ${tilt.my}%, rgba(212, 175, 90, 0.24), rgba(230, 199, 117, 0.08) 38%, transparent 72%)`,
          opacity: tilt.active ? 1 : 0.4,
        }}
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
      />

      {/* Specular Diagonal Foil Refraction Layer */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${(tilt.mx - 50) * 0.45}%, ${(tilt.my - 50) * 0.25}%, 0) skewX(-20deg)`,
          opacity: tilt.active ? 0.85 : 0,
        }}
        className="pointer-events-none absolute -inset-y-12 left-1/4 w-1/3 bg-gradient-to-r from-transparent via-amber-200/15 to-transparent transition-opacity duration-300"
      />

      {/* One-time Viewport Entry Copper Foil Sweep */}
      {isVisible && (
        <span
          aria-hidden="true"
          style={{ animationDelay: `${260 + index * 150}ms` }}
          className="copper-sheen-entry pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#D4AF5A]/22 to-transparent"
        />
      )}

      {/* Card Inner Content */}
      <div className="relative z-10 flex flex-col justify-between gap-5">
        {/* Top Row: Live SVG Radial Progress Ring + Badge Icon */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <svg
              viewBox="0 0 92 92"
              className="h-24 w-24 -rotate-90"
              aria-hidden="true"
            >
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke="rgba(163, 163, 163, 0.18)"
                strokeWidth="5"
              />
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke="#D4AF5A"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={targetOffset}
                style={{
                  transition: `stroke-dashoffset 1200ms cubic-bezier(0.16, 1, 0.3, 1) ${120 + index * 120}ms`,
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-base font-bold tracking-tight text-[#FFFFFF] tabular-nums">
                {formattedMetric}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end text-right">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-[#D4AF5A]/40 bg-[#D4AF5A]/14 text-[#D4AF5A] transition-transform duration-300 group-hover:scale-110">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="mt-2 font-mono text-[11px] font-semibold tracking-wide text-[#E6C775]">
              {card.ringLabel}
            </span>
          </div>
        </div>

        {/* Title & Engineering Proof Copy */}
        <div className="border-t border-[#262626] pt-4">
          <h4 className="font-display text-lg font-bold text-[#FFFFFF]">{card.title}</h4>
          <p className="mt-0.5 font-mono text-xs text-[#D4D4D4]">{card.credential}</p>
          <p className="mt-2.5 text-xs leading-relaxed text-[#A3A3A3]">{card.detail}</p>
        </div>
      </div>
    </div>
  );
}

export function KineticTrustSection() {
  const trustReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.14, once: true });

  return (
    <div
      ref={trustReveal.ref}
      aria-label="Engineering Credentials and Certified Warranties"
      className="mt-20 overflow-hidden border-y border-[#262626] bg-[#050505] py-16 text-[#FFFFFF] sm:py-20"
    >
      {/* Full-Bleed Dual-Track Velocity Kinetic Marquee */}
      <div
        style={{ touchAction: 'pan-y' }}
        className="marquee-pause-zone marquee-edge-mask relative select-none space-y-3 overflow-hidden py-2"
      >
        {/* Row 1: Scrolls Left */}
        <div className="marquee-track-left flex items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {MARQUEE_ROW_1.map((item) => (
                <div key={`${dup}-${item}`} className="flex shrink-0 items-center">
                  <span className="font-display px-5 text-2xl font-extrabold tracking-tight text-[#FFFFFF] sm:px-7 sm:text-4xl">
                    {item}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 rotate-45 bg-[#D4AF5A]"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Row 2: Scrolls Right (Architectural Outline / Muted Copper Cadence) */}
        <div className="marquee-track-right flex items-center">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex shrink-0 items-center">
              {MARQUEE_ROW_2.map((item) => (
                <div key={`${dup}-${item}`} className="flex shrink-0 items-center">
                  <span className="font-mono px-5 text-sm font-semibold tracking-widest text-[#A3A3A3] sm:px-7 sm:text-base">
                    {item}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-xs font-bold text-[#D4AF5A]"
                  >
                    /
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 3 Interactive Holographic Warranty & Certification Cards */}
      <div className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#D4AF5A]">
              Factory-Audited Credentials <span aria-hidden="true">·</span> Verified Field Telemetry
            </p>
            <h3 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl">
              Certified Structural Protection Backed in Writing
            </h3>
          </div>
          <p className="font-mono text-xs text-[#A3A3A3]">
            NRCA Member · License #CO-RFG-88412 · $5M Insured
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {HOLO_CARDS.map((card, idx) => (
            <HolographicCertCard
              key={card.id}
              card={card}
              index={idx}
              isVisible={trustReveal.isVisible}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
