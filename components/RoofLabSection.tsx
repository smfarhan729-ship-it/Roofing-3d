'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  Calculator,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CloudRain,
  Layers,
  Rotate3d,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';
import { useRoofStore } from '@/store/useRoofStore';
import {
  ROOF_ANATOMY_LAYERS,
  ROOF_MATERIAL_LIST,
  ROOF_MATERIALS,
} from '@/lib/roofData';
import {
  ACT_SCROLL_ANCHORS,
  sampleRoofLabTimeline,
  type RoofLabAct,
} from '@/lib/timeline';
import { trackEvent } from '@/lib/telemetry';
import { RoofSceneCanvas } from './three/RoofSceneCanvas';

const ACT_TABS: { act: RoofLabAct; label: string }[] = [
  { act: 1, label: '01. Overview' },
  { act: 2, label: '02. Materials & Storm' },
  { act: 3, label: '03. X-Ray Anatomy' },
];

export function RoofLabSection() {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const activeRoofMaterial = useRoofStore((s) => s.activeRoofMaterial);
  const explodedViewProgress = useRoofStore((s) => s.explodedViewProgress);
  const manualExplodeValue = useRoofStore((s) => s.manualExplodeValue);
  const weatherMode = useRoofStore((s) => s.weatherMode);
  const is3DInteractMode = useRoofStore((s) => s.is3DInteractMode);
  const selectedHotspot = useRoofStore((s) => s.selectedHotspot);
  const activeAct = useRoofStore((s) => s.activeAct);

  const setActiveRoofMaterial = useRoofStore((s) => s.setActiveRoofMaterial);
  const setScrollProgress = useRoofStore((s) => s.setScrollProgress);
  const setManualExplodeValue = useRoofStore((s) => s.setManualExplodeValue);
  const toggleWeatherMode = useRoofStore((s) => s.toggleWeatherMode);
  const toggle3DInteractMode = useRoofStore((s) => s.toggle3DInteractMode);
  const set3DInteractMode = useRoofStore((s) => s.set3DInteractMode);
  const setSelectedHotspot = useRoofStore((s) => s.setSelectedHotspot);
  const requestActFocus = useRoofStore((s) => s.requestActFocus);

  const currentMaterial = ROOF_MATERIALS[activeRoofMaterial];
  const activeLayerSpec = ROOF_ANATOMY_LAYERS.find((l) => l.id === selectedHotspot) ?? null;

  // Bind scroll progress cleanly to the 260dvh sticky container using locked sticky height
  useEffect(() => {
    let ticking = false;
    const updateFromScroll = () => {
      ticking = false;
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const stageHeight = stickyRef.current?.offsetHeight || window.innerHeight;
      const scrollable = Math.max(1, el.offsetHeight - stageHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      const sample = sampleRoofLabTimeline(raw);
      setScrollProgress(raw, sample.exploded, sample.act);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateFromScroll);
      }
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [setScrollProgress]);

  // Keyboard shortcut 'H' to toggle Cinema / Zen HUD dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const jumpToAct = (act: RoofLabAct) => {
    trackEvent('roof_lab_act_select', { act });
    requestActFocus(act);
    const el = trackRef.current;
    if (!el) return;
    const stageHeight = stickyRef.current?.offsetHeight || window.innerHeight;
    const scrollable = Math.max(1, el.offsetHeight - stageHeight);
    const targetScrollY = el.offsetTop + scrollable * ACT_SCROLL_ANCHORS[act];
    window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
  };

  const stepHotspot = (dir: -1 | 1) => {
    const currentIndex = ROOF_ANATOMY_LAYERS.findIndex((l) => l.id === selectedHotspot);
    const nextIdx =
      currentIndex === -1
        ? 0
        : (currentIndex + dir + ROOF_ANATOMY_LAYERS.length) % ROOF_ANATOMY_LAYERS.length;
    setSelectedHotspot(ROOF_ANATOMY_LAYERS[nextIdx].id);
  };

  return (
    <section
      id="roof-lab"
      ref={trackRef}
      aria-label="Interactive 3D Architectural Roof Lab"
      className="relative h-[260dvh] w-full touch-pan-y bg-[#050505]"
    >
      {/* Sticky 100dvh 3D Viewport (locked against mobile address-bar resize jumps) */}
      <div
        ref={stickyRef}
        data-testid="roof-lab-sticky-stage"
        className="sticky top-0 h-dvh w-full touch-pan-y overflow-hidden"
      >
        {/* Full-bleed WebGL Canvas */}
        <div className="absolute inset-0">
          <RoofSceneCanvas />
        </div>

        {/* Subtle Left-Edge Scrim for Act 1 Hero Typography Legibility */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050505]/88 via-[#050505]/35 to-transparent transition-opacity duration-300 ${
            activeAct === 1 ? 'opacity-100' : 'opacity-25'
          }`}
        />

        {/* ACT 1 HERO COPY OVERLAY (Clean top-left framing, collapses smoothly on scroll) */}
        <div
          className={`pointer-events-none absolute top-[4.5rem] right-3 left-3 z-10 mx-auto max-w-7xl transition-all duration-300 sm:top-24 sm:right-6 sm:left-6 lg:px-8 ${
            activeAct === 1
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none -translate-y-4 opacity-0'
          }`}
        >
          <div className="pointer-events-auto max-w-xl">
            <p className="text-[11px] font-medium tracking-wide text-[#D4D4D4] sm:text-sm">
              Architectural Roof Systems <span aria-hidden="true">·</span> 160 MPH Wind-Rated Assemblies
            </p>
            <h1 className="font-display mt-2 text-[clamp(1.9rem,4.2vw,3.75rem)] leading-[1.06] font-bold tracking-tight text-[#FFFFFF] sm:mt-3">
              Engineered to Outlast Every Storm.
            </h1>
            <p className="mt-2.5 max-w-lg text-xs leading-relaxed text-[#D4D4D4] sm:mt-4 sm:text-base">
              Inspect our five-layer waterproofing and structural roof envelope in interactive 3D,
              test storm shedding physics, and lock in an itemized replacement estimate in under a minute.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-6 sm:gap-3">
              <button
                type="button"
                data-testid="hero-explore-3d"
                onClick={() => jumpToAct(2)}
                className="inline-flex items-center gap-2 rounded-sm bg-[#D4AF5A] px-4 py-2 text-xs font-bold text-[#050505] whitespace-nowrap transition-colors duration-150 hover:bg-[#E6C775] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF] sm:px-5 sm:py-2.5 sm:text-sm"
              >
                <span>Explore 3D Roof System</span>
                <ArrowDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
              </button>

              <a
                href="#estimator"
                data-testid="hero-calculate-estimate"
                className="inline-flex items-center gap-2 rounded-sm border border-white/25 bg-[#050505]/85 px-4 py-2 text-xs font-semibold text-[#FFFFFF] whitespace-nowrap transition-colors duration-150 hover:border-white/50 hover:bg-[#1F1F1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF5A] sm:px-5 sm:py-2.5 sm:text-sm"
              >
                <Calculator className="h-3.5 w-3.5 text-[#D4AF5A] sm:h-4 sm:w-4" aria-hidden="true" />
                <span>Calculate Instant Estimate</span>
              </a>
            </div>
          </div>
        </div>

        {/* ACT 2 & 3 COMPACT TOP-LEFT CONTEXT HEADLINE (Non-obstructing) */}
        <div
          className={`pointer-events-none absolute top-20 left-4 z-10 max-w-md transition-all duration-300 sm:top-24 sm:left-8 ${
            activeAct !== 1 ? 'translate-y-0 opacity-100' : '-translate-y-3 opacity-0'
          }`}
        >
          <p className="font-mono text-xs font-medium text-[#D4AF5A] tabular-nums">
            {activeAct === 2 ? 'Act 02 · Material & Storm Configurator' : 'Act 03 · 5-Layer X-Ray Anatomy'}
          </p>
          <h2 className="font-display mt-1 text-xl font-bold tracking-tight text-[#FFFFFF] sm:text-2xl">
            {activeAct === 2
              ? `${currentMaterial.name} System`
              : 'Click Any Roof Layer to Inspect Specs'}
          </h2>
        </div>

        {/* UNIFIED COLLAPSIBLE BOTTOM CONTROL DOCK (Anchored inside 3D Roof Lab viewport) */}
        <div className="pointer-events-none absolute right-0 bottom-3 left-0 z-20 flex justify-center px-2.5 sm:bottom-5 sm:px-4">
          <div className="pointer-events-auto flex w-full max-w-[1040px] flex-col items-center">
            {/* Collapse / Expand Toggle + Active 3D Rotate Mode Exit Cue */}
            <div className="mb-1.5 flex flex-wrap items-center justify-center gap-2">
              {is3DInteractMode && (
                <div
                  data-testid="interact-mode-banner"
                  className="inline-flex items-center gap-2 rounded-sm border border-[#D4AF5A]/60 bg-[#050505]/95 px-2.5 py-1 text-[11px] font-medium text-[#FFFFFF] sm:text-xs"
                >
                  <Rotate3d className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
                  <span>3D Orbit Unlocked</span>
                  <button
                    type="button"
                    onClick={() => set3DInteractMode(false)}
                    className="rounded-sm bg-white/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#FFFFFF] hover:bg-white/20"
                  >
                    Done
                  </button>
                </div>
              )}

              <button
                type="button"
                data-testid="dock-collapse-toggle"
                aria-expanded={!dockCollapsed}
                onClick={() => setDockCollapsed((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#262626] bg-[#050505]/95 px-3 py-1 text-xs font-medium text-[#D4D4D4] transition-colors hover:border-white/30 hover:text-[#FFFFFF]"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
                    <span>Show 3D Roof Controls</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
                    <span>Hide Controls</span>
                  </>
                )}
              </button>
            </div>

            {!dockCollapsed && (
              <div
                data-testid="roof-control-dock"
                className="w-full rounded-sm border border-[#262626] bg-[#050505]/94 shadow-2xl"
              >
                {/* Selected Hotspot Engineering Spec Drawer (Act 3) */}
                {activeLayerSpec && (
                  <div
                    data-testid="hotspot-spec-drawer"
                    className="flex max-h-[30dvh] flex-col justify-between gap-2.5 overflow-y-auto border-b border-[#262626] bg-[#141414] px-3 py-2.5 sm:flex-row sm:items-center sm:px-4 sm:py-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#A3A3A3]">
                        <span className="font-mono font-semibold text-[#D4AF5A] tabular-nums">
                          Layer 0{activeLayerSpec.index} / 05
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{activeLayerSpec.thickness}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeLayerSpec.standard}</span>
                      </div>
                      <h3 className="font-display mt-0.5 text-sm font-bold text-[#FFFFFF]">
                        {activeLayerSpec.name}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#D4D4D4]">
                        {activeLayerSpec.summary} {activeLayerSpec.engineeredDetail}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label="Previous roof layer"
                        onClick={() => stepHotspot(-1)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#262626] text-[#D4D4D4] hover:border-white/35 hover:text-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next roof layer"
                        onClick={() => stepHotspot(1)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#262626] text-[#D4D4D4] hover:border-white/35 hover:text-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Close layer inspection details"
                        onClick={() => setSelectedHotspot(null)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#262626] text-[#D4D4D4] hover:border-white/35 hover:text-white"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Row 1: Act Navigation (wraps cleanly on < 640px) + Live Material Specs */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] px-3 py-2 sm:gap-3 sm:px-4 sm:py-2.5">
                  <div
                    role="tablist"
                    aria-label="3D Roof Lab Acts"
                    className="flex w-full flex-wrap items-center gap-1 rounded-sm bg-white/5 p-1 sm:w-auto"
                  >
                    {ACT_TABS.map((tab) => {
                      const isActive = activeAct === tab.act;
                      return (
                        <button
                          key={tab.act}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          data-testid={`act-tab-${tab.act}`}
                          onClick={() => jumpToAct(tab.act)}
                          className={`flex-1 rounded-sm px-2 py-1 text-center text-[11px] font-medium whitespace-nowrap transition-colors sm:flex-none sm:px-2.5 sm:text-xs ${
                            isActive
                              ? 'bg-[#D4AF5A] font-bold text-[#050505]'
                              : 'text-[#A3A3A3] hover:text-[#FFFFFF]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Spec Strip (Clean unboxed tabular metadata) */}
                  <div
                    data-testid="live-material-specs"
                    className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[#D4D4D4] sm:gap-x-3 sm:text-xs"
                  >
                    <span className="font-mono font-semibold text-[#FFFFFF] tabular-nums">
                      {currentMaterial.warrantyYears}-Yr Warranty
                    </span>
                    <span aria-hidden="true" className="text-white/25">
                      ·
                    </span>
                    <span className="font-mono font-semibold text-[#FFFFFF] tabular-nums">
                      {currentMaterial.windRatingMph} MPH Wind
                    </span>
                    <span aria-hidden="true" className="hidden text-white/25 sm:inline">
                      ·
                    </span>
                    <span className="hidden text-[#A3A3A3] sm:inline">
                      {currentMaterial.energyEfficiency}
                    </span>
                  </div>
                </div>

                {/* Row 2: Material Swatches + Storm/Rotate Toggles + Exploded X-Ray Slider */}
                <div className="flex flex-col gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3 lg:flex-row lg:items-center lg:justify-between">
                  {/* Material Selector */}
                  <div
                    role="group"
                    aria-label="Roofing Material Presets"
                    className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:items-center"
                  >
                    {ROOF_MATERIAL_LIST.map((mat) => {
                      const isSelected = activeRoofMaterial === mat.id;
                      return (
                        <button
                          key={mat.id}
                          type="button"
                          data-testid={`material-btn-${mat.id}`}
                          aria-pressed={isSelected}
                          onClick={() => {
                            setActiveRoofMaterial(mat.id);
                            trackEvent('material_selected', { material: mat.id });
                          }}
                          className={`inline-flex items-center justify-start gap-2 rounded-sm border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors sm:px-3 ${
                            isSelected
                              ? 'border-[#D4AF5A] bg-[#D4AF5A]/15 text-[#FFFFFF]'
                              : 'border-[#262626] bg-white/[0.03] text-[#D4D4D4] hover:border-white/30 hover:text-white'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-3 w-3 shrink-0 rounded-[2px] border border-white/30"
                            style={{ backgroundColor: mat.swatchHex }}
                          />
                          <span className="truncate">{mat.shortName}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Weather Simulation, Explicit 3D Rotate Mode & Exploded X-Ray Slider */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
                    <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-center sm:gap-2">
                      <button
                        type="button"
                        data-testid="weather-toggle"
                        aria-pressed={weatherMode === 'rain'}
                        onClick={() => {
                          toggleWeatherMode();
                          trackEvent('weather_toggled', {
                            nextMode: weatherMode === 'clear' ? 'rain' : 'clear',
                          });
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-3 ${
                          weatherMode === 'rain'
                            ? 'border-[#38BDF8] bg-[#0284C7]/25 text-[#E0F2FE]'
                            : 'border-[#262626] bg-white/[0.04] text-[#FFFFFF] hover:border-white/35'
                        }`}
                      >
                        {weatherMode === 'rain' ? (
                          <>
                            <CloudRain className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" aria-hidden="true" />
                            <span>Storm Active</span>
                          </>
                        ) : (
                          <>
                            <Sun className="h-3.5 w-3.5 shrink-0 text-[#D4AF5A]" aria-hidden="true" />
                            <span>Simulate Storm</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        data-testid="toggle-3d-interact"
                        aria-pressed={is3DInteractMode}
                        onClick={() => {
                          toggle3DInteractMode();
                          trackEvent('interact_3d_toggled', {
                            enabled: !is3DInteractMode,
                          });
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 rounded-sm border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors sm:px-3 ${
                          is3DInteractMode
                            ? 'border-[#D4AF5A] bg-[#D4AF5A]/20 text-[#FFFFFF]'
                            : 'border-[#262626] bg-white/[0.04] text-[#D4D4D4] hover:border-white/35 hover:text-[#FFFFFF]'
                        }`}
                      >
                        <Rotate3d
                          className={`h-3.5 w-3.5 shrink-0 ${
                            is3DInteractMode ? 'text-[#D4AF5A]' : 'text-[#A3A3A3]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="sm:hidden">
                          {is3DInteractMode ? 'Rotate 3D: On' : 'Rotate 3D'}
                        </span>
                        <span className="hidden sm:inline">
                          {is3DInteractMode ? 'Rotate 3D: On' : 'Interact / Rotate 3D'}
                        </span>
                      </button>
                    </div>

                    <div className="flex w-full items-center gap-2 sm:w-auto sm:gap-2.5 sm:border-l sm:border-[#262626] sm:pl-3">
                      <Layers className="h-3.5 w-3.5 shrink-0 text-[#A3A3A3]" aria-hidden="true" />
                      <label
                        htmlFor="exploded-slider"
                        className="text-xs font-medium text-[#D4D4D4] whitespace-nowrap"
                      >
                        X-Ray
                      </label>
                      <input
                        id="exploded-slider"
                        data-testid="exploded-view-slider"
                        type="range"
                        min={0}
                        max={100}
                        value={Math.round(explodedViewProgress * 100)}
                        onChange={(e) => {
                          const v = Number(e.target.value) / 100;
                          setManualExplodeValue(v);
                          if (v > 0.35 && !selectedHotspot) {
                            setSelectedHotspot('layer-1');
                          }
                        }}
                        aria-label="Roof exploded layers separation percentage"
                        className="arch-slider min-w-0 flex-1 sm:w-24 sm:flex-none"
                      />
                      <span className="w-8 shrink-0 text-right font-mono text-xs text-[#A3A3A3] tabular-nums">
                        {Math.round(explodedViewProgress * 100)}%
                      </span>
                      {manualExplodeValue !== null && (
                        <button
                          type="button"
                          aria-label="Sync exploded view back to page scroll"
                          onClick={() => setManualExplodeValue(null)}
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm text-[#A3A3A3] hover:bg-white/10 hover:text-white"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
