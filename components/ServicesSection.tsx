'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  Droplets,
  Home,
  Phone,
  ScanLine,
  ShieldAlert,
} from 'lucide-react';
import { ROOFING_SERVICES } from '@/lib/roofData';
import { useRoofStore } from '@/store/useRoofStore';
import { ServiceEngineeringCanvas } from './ServiceEngineeringCanvas';

interface ServiceEngineeringSpec {
  id: string;
  tag: string;
  stageLabel: string;
  stats: { value: string; label: string }[];
  highlights: string[];
}

const SERVICE_SPECS: ServiceEngineeringSpec[] = [
  {
    id: 'full-replacement',
    tag: 'Wind-Tunnel Certified Assembly',
    stageLabel: 'SIM 01 · 5-LAYER INTERLOCK & UPLIFT VECTORING',
    stats: [
      { value: '160 MPH', label: 'Wind Rating' },
      { value: '5-LAYER', label: 'Armor Stack' },
      { value: '25 YR', label: 'Workmanship' },
    ],
    highlights: [
      'Full tear-off to structural OSB decking with laser deflection check',
      '60-mil self-sealing ice & water barrier at eaves, valleys, and ridges',
      'Custom shop-bent perimeter metal flashing and balanced ridge exhaust',
    ],
  },
  {
    id: 'emergency-repair',
    tag: 'Active Storm Dispatch Network',
    stageLabel: 'SIM 02 · LIVE DOPPLER RADAR & GPS DISPATCH',
    stats: [
      { value: '< 2 HR', label: 'Dispatch Lock' },
      { value: '24 / 7', label: 'Storm Triage' },
      { value: '100%', label: 'Claim Docs' },
    ],
    highlights: [
      'Immediate waterproof stabilization & emergency tarping in severe weather',
      'Infrared moisture mapping to halt hidden structural deck saturation',
      'Carrier-ready Xactimate photo & line-item documentation included',
    ],
  },
  {
    id: 'commercial-flat',
    tag: 'High-Albedo Cool-Roof Envelope',
    stageLabel: 'SIM 03 · SOLAR REFLECTANCE & THERMAL DROP',
    stats: [
      { value: '94% SRI', label: 'Solar Bounce' },
      { value: '-74°F', label: 'Deck Cooling' },
      { value: '20 YR', label: 'NDL Warranty' },
    ],
    highlights: [
      'Heat-welded TPO & PVC single-ply seams engineered for zero ponding',
      'Tapered polyiso insulation channeling drainage directly to scuppers',
      'Phased installation keeping retail and office tenants fully operational',
    ],
  },
  {
    id: 'gutters-skylights',
    tag: 'Precision Metalwork & Drainage',
    stageLabel: 'SIM 04 · SEAMLESS HYDRO-FLOW CHANNEL PHYSICS',
    stats: [
      { value: '16-OZ', label: 'Solid Copper' },
      { value: '0 CAULK', label: 'Flashing Seal' },
      { value: '3× FLOW', label: 'Downspouts' },
    ],
    highlights: [
      'Custom-fabricated copper chimney crickets and valley counter-flashing',
      'Seamless half-round gutters sized for cloudburst runoff without overflow',
      'Curb-mounted Velux architectural skylights with mechanical step-flashing',
    ],
  },
  {
    id: 'drone-thermal',
    tag: 'Autonomous Aerial Diagnostics',
    stageLabel: 'SIM 05 · LIDAR MESH & FLIR MOISTURE DETECTION',
    stats: [
      { value: '42-PT', label: 'Audit Report' },
      { value: '±1 MM', label: 'LiDAR Accuracy' },
      { value: 'FLIR IR', label: 'Thermal Scan' },
    ],
    highlights: [
      'Autonomous aerial photogrammetry without risking brittle tile or slate',
      'High-sensitivity FLIR infrared sweep pinpoints trapped sub-deck water',
      'Complimentary digital roof report & fixed-price repair roadmap',
    ],
  },
];

const SERVICE_ICONS = [Home, ShieldAlert, Building2, Droplets, ScanLine];

export function ServicesSection() {
  const openInspectionModal = useRoofStore((s) => s.openInspectionModal);

  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isInView, setIsInView] = useState(false);

  // Pause HTML5 Canvas requestAnimationFrame loop cleanly whenever off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.01, rootMargin: '120px 0px 120px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Passive scroll-scrubbing across the 400vh track -> smoothly drives active chapter 01..05
  useEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || 1;
      const scrollable = Math.max(1, el.offsetHeight - viewportH);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));

      setScrollProgress(raw);
      const idx = Math.min(ROOFING_SERVICES.length - 1, Math.floor(raw * ROOFING_SERVICES.length));
      setActiveIndex(idx);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Direct chapter tab jump: scrolls smoothly to the chapter anchor in the 400vh track
  const jumpToChapter = useCallback((idx: number) => {
    setActiveIndex(idx);
    const el = sectionRef.current;
    if (!el) return;

    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    const viewportH = window.innerHeight || 1;
    const scrollable = Math.max(1, el.offsetHeight - viewportH);
    const targetProgress = (idx + 0.14) / ROOFING_SERVICES.length;
    const targetScrollY = sectionTop + targetProgress * scrollable;

    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  }, []);

  const activeService = ROOFING_SERVICES[activeIndex] ?? ROOFING_SERVICES[0];
  const activeSpec = SERVICE_SPECS[activeIndex] ?? SERVICE_SPECS[0];
  const ActiveIcon = SERVICE_ICONS[activeIndex % SERVICE_ICONS.length];
  const isEmergency = activeIndex === 1;

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      style={{ touchAction: 'pan-y' }}
      className="relative h-[400vh] touch-pan-y border-t border-[#262626] bg-[#050505] text-[#FFFFFF]"
    >
      {/* Pinned Full-Viewport 100dvh Dark Architectural Engineering Stage */}
      <div
        style={{ touchAction: 'pan-y' }}
        className="sticky top-0 flex h-[100dvh] w-full touch-pan-y flex-col justify-between overflow-hidden bg-[#050505] pt-16 sm:pt-20"
      >
        {/* Subtle Ambient Blueprint Hairline Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(163, 163, 163,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(163, 163, 163,0.08) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
          }}
        />

        {/* Top Engineering Stage Header & Live Progress Rail (01 / 05 .. 05 / 05) */}
        <div className="relative z-10 mx-auto w-full max-w-7xl shrink-0 px-4 pt-2 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#262626] pb-3 sm:pb-4">
            <div className="min-w-0">
              <p className="font-mono text-[10px] font-semibold tracking-wider text-[#D4AF5A] uppercase sm:text-xs">
                Core Capabilities <span aria-hidden="true">·</span> Live Engineering Lab
              </p>
              <h2
                id="services-heading"
                className="font-display mt-0.5 text-lg font-bold tracking-tight text-[#FFFFFF] sm:text-2xl lg:text-3xl"
              >
                Precision Roofing Built Like Structural Architecture
              </h2>
            </div>

            {/* Live Chapter Progress Counter & Scrubbed Rail */}
            <div className="flex items-center gap-3">
              <span
                data-testid="services-chapter-counter"
                className="font-mono text-xs font-semibold text-[#FFFFFF] tabular-nums sm:text-sm"
              >
                0{activeIndex + 1} <span className="text-[#737373]">/ 05</span>
              </span>
              <div
                aria-hidden="true"
                className="h-1.5 w-24 overflow-hidden rounded-full bg-white/10 sm:w-36"
              >
                <div
                  className="h-full origin-left bg-[#D4AF5A] transition-transform duration-150"
                  style={{
                    transform: `scaleX(${Math.max(0.08, Math.min(1, scrollProgress || (activeIndex + 1) / 5))})`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Center Full-Stage Split: Live Continuous Physics Stage + Synchronized Kinetic Copy */}
        <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-7xl flex-1 items-center px-4 py-3 sm:px-6 sm:py-5 lg:px-8">
          <div className="grid h-full max-h-[640px] w-full grid-cols-1 items-center gap-4 lg:grid-cols-12 lg:gap-8">
            {/* Left / Top: Large Continuously Animated Engineering Simulation Viewport */}
            <div className="relative h-[34dvh] min-h-[205px] w-full lg:col-span-7 lg:h-full lg:max-h-[540px]">
              {/* Architectural Corner Crosshairs (+) */}
              {[
                'top-0 left-0 -translate-x-1/2 -translate-y-1/2',
                'top-0 right-0 translate-x-1/2 -translate-y-1/2',
                'bottom-0 left-0 -translate-x-1/2 translate-y-1/2',
                'bottom-0 right-0 translate-x-1/2 translate-y-1/2',
              ].map((pos, idx) => (
                <span
                  key={`stage-ch-${idx}`}
                  aria-hidden="true"
                  className={`pointer-events-none absolute z-20 h-3 w-3 ${pos}`}
                >
                  <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-[#D4AF5A]/80" />
                  <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-[#D4AF5A]/80" />
                </span>
              ))}

              <div className="relative h-full w-full overflow-hidden rounded-sm border border-[#262626] bg-[#050505] shadow-[0_24px_64px_rgba(0,0,0,0.55)]">
                {/* Live 60fps Canvas Physics Engine (stays mounted for zero flicker) */}
                <div
                  key={`stage-morph-${activeService.id}`}
                  className="stage-morph-in h-full w-full"
                >
                  <ServiceEngineeringCanvas
                    activeIndex={activeIndex}
                    scrollProgress={scrollProgress}
                    isInView={isInView}
                  />
                </div>

                {/* Bottom Stage Telemetry Strip */}
                <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 flex items-center justify-between gap-2 border-t border-[#262626] pt-2">
                  <span className="truncate font-mono text-[10px] font-medium tracking-wide text-[#A3A3A3]">
                    {activeSpec.stageLabel}
                  </span>
                  <span className="hidden items-center gap-1.5 font-mono text-[10px] text-emerald-400 sm:inline-flex">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    LIVE 60FPS SIM
                  </span>
                </div>
              </div>
            </div>

            {/* Right / Bottom: Synchronized Kinetic Typography, Live Spec Counters & CTA */}
            <div
              key={`kinetic-copy-${activeService.id}`}
              data-testid={`service-card-${activeService.id}`}
              className="flex flex-col justify-center lg:col-span-5"
            >
              {/* Chapter Tag + Glowing Lucide Icon Badge */}
              <div className="kinetic-fade-up flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#D4AF5A]/45 bg-[#D4AF5A]/15 text-[#D4AF5A] shadow-[0_0_20px_rgba(212,175,90,0.22)]">
                  <ActiveIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-[#D4AF5A] uppercase">
                    {activeService.number}. {activeSpec.tag}
                  </span>
                  <p className="font-mono text-[11px] text-[#A3A3A3] tabular-nums">
                    {activeService.metric}
                  </p>
                </div>
              </div>

              {/* Split-Line Kinetic Display Title Reveal */}
              <div className="mt-3 overflow-hidden sm:mt-4">
                <h3 className="kinetic-split-line font-display text-xl font-bold tracking-tight text-[#FFFFFF] sm:text-3xl lg:text-[32px] lg:leading-[1.12]">
                  {activeService.title}
                </h3>
              </div>

              <p
                style={{ animationDelay: '70ms' }}
                className="kinetic-fade-up mt-1.5 text-xs font-medium text-[#D4D4D4] sm:mt-2 sm:text-sm"
              >
                {activeService.subtitle}
              </p>

              {/* 3 Live Animated Engineering Spec Counters */}
              <div
                style={{ animationDelay: '120ms' }}
                className="kinetic-fade-up mt-3 grid grid-cols-3 gap-2 border-y border-[#262626] py-2.5 sm:mt-5 sm:gap-3 sm:py-3.5"
              >
                {activeSpec.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-sm border border-white/8 bg-white/[0.03] px-2.5 py-1.5 sm:px-3 sm:py-2"
                  >
                    <p className="font-mono text-sm font-bold text-[#D4AF5A] tabular-nums sm:text-lg">
                      {stat.value}
                    </p>
                    <p className="text-[10px] text-[#A3A3A3] sm:text-[11px]">{stat.label}</p>
                  </div>
                ))}
              </div>

              {/* Concise Structural Engineering Highlights (compact on mobile, full 3 bullets on sm+) */}
              <ul
                style={{ animationDelay: '170ms' }}
                className="kinetic-fade-up mt-3 space-y-1.5 text-xs leading-relaxed text-[#D4D4D4] sm:mt-4 sm:space-y-2 sm:text-sm"
              >
                {activeSpec.highlights.map((item, hIdx) => (
                  <li
                    key={item}
                    className={`flex items-start gap-2 ${hIdx === 2 ? 'hidden sm:flex' : 'flex'}`}
                  >
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF5A] sm:h-4 sm:w-4"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* High-Contrast Conversion CTA */}
              <div
                style={{ animationDelay: '220ms' }}
                className="kinetic-fade-up mt-4 flex flex-wrap items-center gap-3 sm:mt-6"
              >
                <button
                  type="button"
                  data-testid={`service-cta-${activeService.id}`}
                  onClick={() => openInspectionModal(activeService.defaultServiceOption)}
                  className="group inline-flex items-center gap-2 rounded-sm bg-[#D4AF5A] px-5 py-2.5 text-xs font-bold text-[#050505] shadow-[0_10px_28px_rgba(212,175,90,0.3)] transition-all duration-200 hover:bg-[#E6C775] active:scale-[0.98] sm:px-6 sm:py-3 sm:text-sm"
                >
                  <span>Request Service Quote</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>

                {isEmergency && (
                  <a
                    href="tel:+18005550194"
                    className="inline-flex items-center gap-2 rounded-sm border border-white/20 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] transition-colors hover:border-[#D4AF5A] hover:text-[#D4AF5A] sm:py-3 sm:text-sm"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
                    <span className="font-mono tabular-nums">(800) 555-0194</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 5-Chapter Interactive Jump Rail (Scroll-Synced + Tap-to-Jump) */}
        <div className="relative z-10 mx-auto w-full max-w-7xl shrink-0 border-t border-[#262626] bg-[#080808]/90 px-4 py-2.5 backdrop-blur-sm sm:px-6 sm:py-3.5 lg:px-8">
          <div
            role="tablist"
            aria-label="Roofing Engineering Capabilities"
            className="grid grid-cols-5 gap-1.5 sm:gap-2.5"
          >
            {ROOFING_SERVICES.map((service, idx) => {
              const isCurrent = idx === activeIndex;
              const shortLabel =
                idx === 0
                  ? 'Replacement'
                  : idx === 1
                    ? 'Storm Repair'
                    : idx === 2
                      ? 'Commercial'
                      : idx === 3
                        ? 'Metal & Gutters'
                        : 'Drone FLIR';

              return (
                <button
                  key={service.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  data-testid={`service-chapter-tab-${service.id}`}
                  onClick={() => jumpToChapter(idx)}
                  className={`group relative flex flex-col items-start overflow-hidden rounded-sm border px-2 py-2 text-left transition-all duration-200 sm:px-3.5 sm:py-2.5 ${
                    isCurrent
                      ? 'border-[#D4AF5A] bg-[#D4AF5A]/14 text-[#FFFFFF]'
                      : 'border-[#262626] bg-white/[0.02] text-[#A3A3A3] hover:border-white/25 hover:text-[#FFFFFF]'
                  }`}
                >
                  {/* Top active copper progress indicator */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-0 left-0 h-[2px] w-full origin-left bg-[#D4AF5A] transition-transform duration-300 ${
                      isCurrent ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                  <span
                    className={`font-mono text-[10px] font-semibold tabular-nums sm:text-xs ${
                      isCurrent ? 'text-[#D4AF5A]' : 'text-[#737373] group-hover:text-[#A3A3A3]'
                    }`}
                  >
                    {service.number}
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-[10px] font-semibold sm:text-xs">
                    {shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
