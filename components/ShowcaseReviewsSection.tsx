'use client';

import { useEffect, useRef, useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import { MoveHorizontal } from 'lucide-react';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { KineticReviewDeck } from './KineticReviewDeck';
import { KineticTrustSection } from './KineticTrustSection';
import beforeStormImg from '@/src/assets/images/before_storm_roof_1796751537463.jpg';
import afterStandingSeamImg from '@/src/assets/images/after_standing_seam_roof_1796751542279.jpg';
import beforeEstateImg from '@/src/assets/images/before_worn_estate_roof_1796751539035.jpg';
import afterShingleImg from '@/src/assets/images/after_shingle_roof_1797058218779.jpg';
import afterClayTileImg from '@/src/assets/images/after_clay_tile_roof_1797058219831.jpg';

interface ProjectComparison {
  id: string;
  tabLabel: string;
  title: string;
  location: string;
  system: string;
  area: string;
  duration: string;
  outcome: string;
  beforeImg: StaticImageData;
  afterImg: StaticImageData;
  beforeAlt: string;
  afterAlt: string;
}

const PROJECTS: ProjectComparison[] = [
  {
    id: 'hail-standing-seam',
    tabLabel: 'Hail Storm Restoration — Standing Seam',
    title: 'Cherry Creek Hail Storm Restoration',
    location: 'Denver, CO',
    system: '24-Ga Charcoal Standing Seam + Copper Flashings',
    area: '3,450 sq. ft.',
    duration: '4 Days',
    outcome: '160 MPH Wind Rating · -19°F Peak Attic Heat',
    beforeImg: beforeStormImg,
    afterImg: afterStandingSeamImg,
    beforeAlt: 'Storm-damaged roof with hail bruising and lifted ridge flashing before restoration',
    afterAlt: 'Newly installed matte charcoal standing seam metal roof with brushed copper valleys and gutters',
  },
  {
    id: 'shingle-upgrade',
    tabLabel: '25-Yr Shingle Upgrade — Architectural',
    title: 'Highlands 25-Yr Architectural Shingle Upgrade',
    location: 'Littleton, CO',
    system: 'Class 4 SBS Dimensional Architectural Shingles + Ridge Vent',
    area: '2,950 sq. ft.',
    duration: '2 Days',
    outcome: 'UL 2218 Class 4 Hail Shield · 35-Yr System Coverage',
    beforeImg: beforeEstateImg,
    afterImg: afterShingleImg,
    beforeAlt: 'Aging weathered residential roof with curled shingles prior to replacement',
    afterAlt: 'Brand-new charcoal architectural dimensional shingle roof with clean ridge vents and matte black gutters',
  },
  {
    id: 'historic-clay-tile',
    tabLabel: 'Historic Tile Replacement — Clay',
    title: 'Wash Park Historic Clay Tile Replacement',
    location: 'Denver Historic District, CO',
    system: 'Kiln-Fired Terracotta Barrel Clay Tile + 16-oz Copper Valleys',
    area: '4,200 sq. ft.',
    duration: '6 Days',
    outcome: '+41% Attic Cooling · 60-Year Kiln Terracotta Armor',
    beforeImg: beforeStormImg,
    afterImg: afterClayTileImg,
    beforeAlt: 'Storm-worn legacy residential roof requiring full structural tear-off and tile upgrade',
    afterAlt: 'Restored Mediterranean residence with brand-new kiln-fired terracotta barrel clay tile roof and copper valleys',
  },
];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function ShowcaseReviewsSection() {
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [sliderPercent, setSliderPercent] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const userInteractedRef = useRef(false);
  const peekPlayedRef = useRef(false);

  const headerReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.15, once: true });
  const comparisonReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.22, once: true });

  const project = PROJECTS[activeProjectIdx];

  // Automated one-time "peek" hint slide (50% -> 35% -> 65% -> 50% over 1.4s) when scrolling into view
  useEffect(() => {
    if (!comparisonReveal.isVisible || peekPlayedRef.current || userInteractedRef.current) return;
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      peekPlayedRef.current = true;
      return;
    }

    peekPlayedRef.current = true;
    let rafId = 0;
    const startDelay = 280;
    const startTime = performance.now() + startDelay;

    // 1.4s total: 50 -> 35 (350ms), 35 -> 65 (700ms), 65 -> 50 (350ms)
    const d1 = 350;
    const d2 = 700;
    const d3 = 350;
    const total = d1 + d2 + d3;

    const step = (now: number) => {
      if (userInteractedRef.current) return;
      const elapsed = now - startTime;
      if (elapsed < 0) {
        rafId = window.requestAnimationFrame(step);
        return;
      }

      if (elapsed < d1) {
        const p = easeInOutCubic(elapsed / d1);
        setSliderPercent(50 - 15 * p); // 50 -> 35
      } else if (elapsed < d1 + d2) {
        const p = easeInOutCubic((elapsed - d1) / d2);
        setSliderPercent(35 + 30 * p); // 35 -> 65
      } else if (elapsed < total) {
        const p = easeInOutCubic((elapsed - d1 - d2) / d3);
        setSliderPercent(65 - 15 * p); // 65 -> 50
      } else {
        setSliderPercent(50);
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [comparisonReveal.isVisible]);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    userInteractedRef.current = true;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setSliderPercent(Math.min(96, Math.max(4, Math.round(pct * 10) / 10)));
  };

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="scroll-mt-16 bg-[#FFFFFF] pt-20 pb-0 text-[#050505] sm:pt-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Before / After Project Showcase Header */}
        <div
          ref={headerReveal.ref}
          className={`scroll-reveal ${headerReveal.isVisible ? 'is-visible' : ''} flex flex-col justify-between gap-6 border-b border-slate-200 pb-8`}
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#D4AF5A]">
              Verified Field Installations <span aria-hidden="true">·</span> Before & After
            </p>
            <h2
              id="projects-heading"
              className="font-display mt-2 text-3xl font-bold tracking-tight text-[#050505] sm:text-4xl"
            >
              Storm Damage Transformed Into Architectural Armor
            </h2>
          </div>

          {/* 3 Quick-Switch Project Transformation Tabs */}
          <div
            role="tablist"
            aria-label="Project Before and After Showcase"
            className="grid grid-cols-1 gap-1.5 rounded-sm border border-slate-200 bg-white p-1.5 sm:inline-grid sm:grid-cols-3"
          >
            {PROJECTS.map((item, idx) => {
              const isSelected = idx === activeProjectIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`project-tab-${item.id}`}
                  onClick={() => {
                    setActiveProjectIdx(idx);
                    setSliderPercent(50);
                  }}
                  className={`rounded-sm px-3.5 py-2.5 text-left text-xs font-semibold transition-all duration-200 sm:text-center ${
                    isSelected
                      ? 'bg-[#050505] text-[#FFFFFF] shadow-sm ring-1 ring-[#D4AF5A]/40'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-[#050505]'
                  }`}
                >
                  {item.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Before / After Comparison Slider */}
        <div
          ref={comparisonReveal.ref}
          style={{ transitionDelay: '80ms' }}
          className={`scroll-reveal ${comparisonReveal.isVisible ? 'is-visible' : ''} mt-8 overflow-hidden rounded-sm border border-slate-200 bg-white shadow-sm`}
        >
          <div
            ref={containerRef}
            onPointerDown={(e) => {
              draggingRef.current = true;
              setIsDragging(true);
              updateFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
              setIsDragging(false);
            }}
            onPointerCancel={() => {
              draggingRef.current = false;
              setIsDragging(false);
            }}
            onPointerLeave={() => {
              draggingRef.current = false;
              setIsDragging(false);
            }}
            style={{ touchAction: 'pan-y' }}
            className="relative aspect-[16/9] w-full cursor-ew-resize touch-pan-y select-none overflow-hidden bg-[#050505]"
          >
            {/* AFTER IMAGE (Full Background) */}
            <Image
              key={`after-${project.id}`}
              src={project.afterImg}
              alt={project.afterAlt}
              fill
              sizes="(max-width: 1280px) 100vw, 1216px"
              referrerPolicy="no-referrer"
              className="object-cover transition-opacity duration-300"
            />

            {/* BEFORE IMAGE (Clipped Overlay) */}
            <div
              data-testid="before-clip-layer"
              style={{ clipPath: `inset(0 ${100 - sliderPercent}% 0 0)` }}
              className="absolute inset-0"
            >
              <Image
                key={`before-${project.id}`}
                src={project.beforeImg}
                alt={project.beforeAlt}
                fill
                sizes="(max-width: 1280px) 100vw, 1216px"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>

            {/* Scrimmed Corner Labels */}
            <span className="pointer-events-none absolute top-4 left-4 rounded-sm bg-[#050505]/88 px-3 py-1 text-xs font-semibold text-[#FFFFFF]">
              Before · Storm & Weather Wear
            </span>
            <span className="pointer-events-none absolute top-4 right-4 rounded-sm bg-[#D4AF5A]/95 px-3 py-1 text-xs font-bold text-[#050505]">
              After · King of Roofing 5-Layer System
            </span>

            {/* Glowing Gold-Accented Vertical Divider & Tactile Drag Handle */}
            <div
              aria-hidden="true"
              style={{ left: `${sliderPercent}%` }}
              className="pointer-events-none absolute top-0 bottom-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_16px_rgba(212,175,90,0.85)]"
            >
              <div
                className={`absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#D4AF5A] text-[#050505] shadow-[0_0_24px_rgba(212,175,90,0.75)] transition-transform duration-150 ${
                  isDragging
                    ? 'scale-115 ring-4 ring-[#D4AF5A]/45'
                    : 'scale-100 ring-4 ring-[#D4AF5A]/25'
                }`}
              >
                <MoveHorizontal className="h-5 w-5" />
              </div>
            </div>

            {/* Accessible Range Overlay for Keyboard & Touch Drag (preserves vertical page scroll) */}
            <input
              type="range"
              min={4}
              max={96}
              step={0.5}
              value={sliderPercent}
              data-testid="before-after-slider"
              aria-label={`Compare before and after roof photos for ${project.title}`}
              style={{ touchAction: 'pan-y' }}
              onChange={(e) => {
                userInteractedRef.current = true;
                setSliderPercent(Number(e.target.value));
              }}
              className="absolute inset-0 z-10 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
            />
          </div>

          {/* Quantified Project Metadata Strip */}
          <div
            key={`meta-${project.id}`}
            className="kinetic-fade-up grid grid-cols-1 gap-4 border-t border-slate-200 bg-white px-6 py-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div>
              <p className="text-xs text-slate-500">Project Location</p>
              <p className="font-display mt-0.5 text-sm font-semibold text-[#050505]">
                {project.title} · {project.location}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">System Installed</p>
              <p className="mt-0.5 text-sm font-semibold text-[#050505]">{project.system}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Footprint & Completion</p>
              <p className="font-mono mt-0.5 text-sm font-semibold text-[#050505] tabular-nums">
                {project.area} · {project.duration}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Measured Outcome</p>
              <p className="mt-0.5 text-sm font-semibold text-[#D4AF5A]">{project.outcome}</p>
            </div>
          </div>
        </div>

        {/* APPLE-STYLE 3D STACKED REVIEW DECK & AUDIO/INSPECTION CLIP VISUALIZER */}
        <KineticReviewDeck />
      </div>

      {/* FULL-BLEED DUAL-TRACK KINETIC MARQUEE & 3D HOLOGRAPHIC CERTIFICATION CARDS */}
      <KineticTrustSection />
    </section>
  );
}
