'use client';

import { useCallback, useMemo, useState } from 'react';
import { Check, Crosshair, Navigation, Phone, Radio } from 'lucide-react';
import {
  InspectionBookingForm,
  type DispatchTelemetrySnapshot,
} from './InspectionBookingForm';
import { useScrollReveal } from '@/hooks/useScrollReveal';

interface RoofZonePin {
  id: string;
  label: string;
  x: number; // % in 0..100
  y: number; // % in 0..100
  focusDetail: string;
}

const ROOF_ZONES: RoofZonePin[] = [
  {
    id: 'ridge',
    label: 'Primary Ridge & Vent',
    x: 50,
    y: 38,
    focusDetail: 'Ridge cap baffle airflow & fastener seal check',
  },
  {
    id: 'valley',
    label: 'South Copper Valley',
    x: 68,
    y: 58,
    focusDetail: 'W-valley solder joints & ice-dam membrane scan',
  },
  {
    id: 'chimney',
    label: 'Chimney & Skylight Curb',
    x: 34,
    y: 48,
    focusDetail: 'Step-flashing counter-seal & FLIR moisture sweep',
  },
  {
    id: 'eaves',
    label: 'Perimeter Eaves & Drip',
    x: 26,
    y: 72,
    focusDetail: 'Soffit intake balance & gutter apron integrity',
  },
];

function computePinFromInput(address: string, serviceNeeded: string): {
  x: number;
  y: number;
  etaMinutes: number;
  unitCode: string;
  sectorLabel: string;
} {
  const trimmed = address.trim();
  const isEmergency = serviceNeeded.toLowerCase().includes('emergency');

  if (!trimmed) {
    // Map service selection deterministically to architectural roof coordinates
    const serviceCoords: Record<string, { x: number; y: number; unit: string; eta: number }> = {
      'Full Roof Replacement': { x: 50, y: 40, unit: 'V-04', eta: 14 },
      '24/7 Emergency Storm & Leak Repair': { x: 68, y: 56, unit: 'STORM-01', eta: 9 },
      'Commercial & Flat Roofing': { x: 56, y: 52, unit: 'COM-07', eta: 18 },
      'Gutter, Flashing & Skylight Integration': { x: 34, y: 48, unit: 'FAB-03', eta: 15 },
      'Free Drone & Thermal Inspection': { x: 44, y: 44, unit: 'DRONE-02', eta: 12 },
    };
    const match = serviceCoords[serviceNeeded] ?? { x: 50, y: 40, unit: 'V-04', eta: 14 };
    return {
      x: match.x,
      y: match.y,
      etaMinutes: match.eta,
      unitCode: match.unit,
      sectorLabel: 'DENVER METRO GRID · STANDBY',
    };
  }

  // Deterministic lightweight hash so crosshair glides smoothly to a unique roof coordinate as user types
  let hash = 0;
  for (let i = 0; i < trimmed.length; i++) {
    hash = (hash * 31 + trimmed.charCodeAt(i)) % 997;
  }

  const x = 24 + (hash % 54);
  const y = 26 + ((hash * 7) % 48);
  const etaMinutes = isEmergency ? 8 + (hash % 6) : 11 + (hash % 9);
  const zipMatch = trimmed.match(/\b(\d{5})\b/);
  const sectorLabel = zipMatch
    ? `SECTOR ZIP ${zipMatch[1]} · LOCKED`
    : `PARCEL VECTOR ${trimmed.slice(0, 16).toUpperCase()}`;

  return {
    x,
    y,
    etaMinutes,
    unitCode: isEmergency ? 'STORM-01' : 'DRONE-04',
    sectorLabel,
  };
}

export function InspectionTerminalSection() {
  const [telemetry, setTelemetry] = useState<DispatchTelemetrySnapshot>({
    address: '',
    serviceNeeded: 'Full Roof Replacement',
    preferredDate: '',
    confirmedTicketId: null,
  });
  const [manualPin, setManualPin] = useState<RoofZonePin | null>(null);
  const [lockSeq, setLockSeq] = useState(0);

  const sectionReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.1, once: true });

  const handleTelemetryChange = useCallback((snapshot: DispatchTelemetrySnapshot) => {
    setTelemetry((prev) => {
      const changed =
        prev.address !== snapshot.address ||
        prev.serviceNeeded !== snapshot.serviceNeeded ||
        prev.confirmedTicketId !== snapshot.confirmedTicketId;
      if (changed) {
        setManualPin(null);
        setLockSeq((n) => n + 1);
      }
      return snapshot;
    });
  }, []);

  const computed = useMemo(
    () => computePinFromInput(telemetry.address, telemetry.serviceNeeded),
    [telemetry.address, telemetry.serviceNeeded]
  );

  const pinX = manualPin ? manualPin.x : computed.x;
  const pinY = manualPin ? manualPin.y : computed.y;
  const hasAddress = telemetry.address.trim().length >= 4;

  const latDisplay = (39.712 + (50 - pinY) * 0.0014).toFixed(4);
  const lngDisplay = (-104.962 + (pinX - 50) * 0.0018).toFixed(4);

  return (
    <section
      id="inspection"
      aria-labelledby="inspection-heading"
      className="scroll-mt-16 bg-[#050505] py-20 text-[#FFFFFF] sm:py-28"
    >
      <div
        ref={sectionReveal.ref}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        {/* Terminal Section Header */}
        <div
          className={`scroll-reveal ${sectionReveal.isVisible ? 'is-visible' : ''} mb-10 flex flex-col justify-between gap-4 border-b border-[#262626] pb-8 lg:flex-row lg:items-end`}
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#D4AF5A]">
              Live Roof Dispatch & Inspection Terminal <span aria-hidden="true">·</span> 42-Point Audit
            </p>
            <h2
              id="inspection-heading"
              className="font-display mt-2 text-3xl font-bold tracking-tight text-[#FFFFFF] sm:text-4xl"
            >
              Book Your Free 42-Point Roof & Thermal Inspection
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#D4D4D4]">
            <div className="inline-flex items-center gap-2 rounded-sm border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-[11px] font-semibold text-emerald-300">
              <span className="dispatch-online-dot h-2 w-2 rounded-full bg-emerald-400" />
              <span>Nearest Crew: {computed.etaMinutes} mins away · Drone Unit Ready</span>
            </div>
            <a
              href="tel:+18005550194"
              className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-[#FFFFFF] tabular-nums transition-colors hover:text-[#D4AF5A]"
            >
              <Phone className="h-4 w-4 text-[#D4AF5A]" aria-hidden="true" />
              <span>(800) 555-0194</span>
            </a>
          </div>
        </div>

        {/* Split-Screen Mission-Control Dispatch Terminal */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* LEFT / TOP: Interactive Visual Roof-Pin Selector & Satellite Radar Grid */}
          <div className="flex flex-col justify-between rounded-sm border border-[#262626] bg-[#0E0E0E] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.45)] sm:p-6 lg:col-span-5">
            <div>
              {/* Terminal HUD Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#262626] pb-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#FFFFFF]">
                  <Radio className="h-4 w-4 text-[#D4AF5A]" aria-hidden="true" />
                  <span>Architectural Roof Radar Grid</span>
                </div>
                <span className="font-mono text-[10px] font-semibold text-[#E6C775] tabular-nums">
                  {latDisplay}°N · {lngDisplay}°W
                </span>
              </div>

              {/* Interactive Top-Down Architectural Blueprint & Pulsing Radar Grid */}
              <div
                style={{ touchAction: 'pan-y' }}
                className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#262626] bg-[#070707]"
              >
                {/* Blueprint Technical Coordinate Grid */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(163, 163, 163,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(163, 163, 163,0.22) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />

                {/* Top-Down Architectural Roof Plan SVG */}
                <svg
                  viewBox="0 0 400 300"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  {/* Concentric Satellite Radar Range Rings */}
                  <circle
                    cx="200"
                    cy="150"
                    r="52"
                    fill="none"
                    stroke="rgba(212, 175, 90,0.22)"
                    strokeWidth="1"
                    strokeDasharray="3 5"
                  />
                  <circle
                    cx="200"
                    cy="150"
                    r="98"
                    fill="none"
                    stroke="rgba(163, 163, 163,0.18)"
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx="200"
                    cy="150"
                    r="138"
                    fill="none"
                    stroke="rgba(163, 163, 163,0.12)"
                    strokeWidth="1"
                  />

                  {/* Subtle Rotating Radar Sweep Beam */}
                  <g className="animate-radar-sweep" style={{ transformOrigin: '200px 150px' }}>
                    <path
                      d="M200 150 L200 12 A138 138 0 0 1 298 52 Z"
                      fill="url(#radarSweepGrad)"
                    />
                  </g>
                  <defs>
                    <linearGradient id="radarSweepGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(212, 175, 90,0.22)" />
                      <stop offset="100%" stopColor="rgba(212, 175, 90,0)" />
                    </linearGradient>
                  </defs>

                  {/* Top-Down Architectural Residence Roof Blueprint */}
                  <g stroke="rgba(255, 255, 255,0.42)" strokeWidth="1.25" fill="rgba(14, 14, 14,0.58)">
                    {/* Main Roof Footprint */}
                    <polygon points="88,78 312,78 312,216 230,216 230,238 118,238 118,216 88,216" />
                    {/* Primary Ridge Line */}
                    <line x1="126" y1="124" x2="274" y2="124" stroke="#D4AF5A" strokeWidth="1.8" />
                    {/* Secondary Cross-Gable Wing Ridge */}
                    <line x1="174" y1="124" x2="174" y2="238" stroke="rgba(212, 175, 90,0.75)" strokeWidth="1.4" />
                    {/* Hip & Valley Architectural Fold Lines */}
                    <line x1="88" y1="78" x2="126" y2="124" />
                    <line x1="88" y1="216" x2="126" y2="124" />
                    <line x1="312" y1="78" x2="274" y2="124" />
                    <line x1="312" y1="216" x2="274" y2="124" />
                    <line x1="118" y1="216" x2="174" y2="162" strokeDasharray="3 3" />
                    <line x1="230" y1="216" x2="174" y2="162" strokeDasharray="3 3" />
                    {/* Chimney Flashing Box */}
                    <rect x="128" y="138" width="18" height="14" fill="rgba(212, 175, 90,0.22)" stroke="#E6C775" />
                    {/* Architectural Skylight Bay */}
                    <rect x="218" y="92" width="26" height="16" fill="rgba(56,189,248,0.16)" stroke="rgba(125,211,252,0.6)" />
                  </g>

                  {/* Blueprint Dimension Ticks */}
                  <text x="92" y="68" fill="rgba(163, 163, 163,0.75)" fontSize="9" fontFamily="monospace">
                    PLAN VIEW · 48&apos;-0&quot; SPAN
                  </text>
                  <text x="342" y="28" fill="rgba(212, 175, 90,0.85)" fontSize="10" fontFamily="monospace">
                    N ↑
                  </text>
                </svg>

                {/* Interactive Roof Zone Pin Buttons */}
                {ROOF_ZONES.map((zone) => {
                  const isActiveZone = manualPin?.id === zone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => {
                        setManualPin(zone);
                        setLockSeq((n) => n + 1);
                      }}
                      aria-label={`Inspect ${zone.label} on roof blueprint`}
                      style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
                      className={`absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-full p-2 transition-transform hover:scale-125 focus-visible:outline-2 focus-visible:outline-[#D4AF5A]`}
                    >
                      <span
                        className={`block h-2.5 w-2.5 rounded-full border ${
                          isActiveZone
                            ? 'border-white bg-[#D4AF5A] shadow-[0_0_12px_#D4AF5A]'
                            : 'border-[#E6C775]/80 bg-[#050505]/90 hover:bg-[#D4AF5A]'
                        }`}
                      />
                    </button>
                  );
                })}

                {/* Live Animated Target Lock Crosshair */}
                <div
                  style={{
                    left: `${pinX}%`,
                    top: `${pinY}%`,
                    transition:
                      'left 480ms cubic-bezier(0.16, 1, 0.3, 1), top 480ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-1/2"
                >
                  {/* Pulsing Radar Target Rings */}
                  <span className="dispatch-ping-ring absolute top-1/2 left-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4AF5A]/75" />
                  <span className="dispatch-ping-ring-delay absolute top-1/2 left-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E6C775]/60" />

                  {/* Snapping Target Reticle */}
                  <div
                    key={lockSeq}
                    className="crosshair-target-lock relative flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF5A] bg-[#D4AF5A]/15 text-[#D4AF5A] shadow-[0_0_24px_rgba(212,175,90,0.55)]"
                  >
                    <Crosshair className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>

                {/* Live Telemetry HUD Overlay Bar at Bottom of Radar */}
                <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 z-20 flex items-center justify-between gap-2 rounded-sm border border-[#262626] bg-[#070707]/90 px-3 py-2 backdrop-blur-sm">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[10px] font-bold tracking-wider text-[#D4AF5A]">
                      {telemetry.confirmedTicketId
                        ? `DISPATCH LOCKED · #${telemetry.confirmedTicketId}`
                        : manualPin
                          ? `PIN LOCKED · ${manualPin.label.toUpperCase()}`
                          : computed.sectorLabel}
                    </p>
                    <p className="truncate text-[11px] text-[#D4D4D4]">
                      {manualPin
                        ? manualPin.focusDetail
                        : hasAddress
                          ? `Target locked for ${telemetry.address.trim()}`
                          : `Click a blueprint pin or enter your address to lock coordinates`}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] font-semibold text-emerald-300 tabular-nums">
                    {computed.unitCode}
                  </span>
                </div>
              </div>

              {/* Live Crew & Drone Dispatch Readout Strip */}
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-sm border border-[#262626] bg-[#141414] p-3">
                  <p className="font-mono text-[10px] text-[#A3A3A3]">NEAREST CREW ETA</p>
                  <p className="mt-1 flex items-center gap-1.5 font-mono text-sm font-bold text-[#FFFFFF] tabular-nums">
                    <Navigation className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
                    <span>{computed.etaMinutes} mins away</span>
                  </p>
                </div>
                <div className="rounded-sm border border-[#262626] bg-[#141414] p-3">
                  <p className="font-mono text-[10px] text-[#A3A3A3]">AERIAL DIAGNOSTICS</p>
                  <p className="mt-1 font-mono text-sm font-bold text-emerald-300">
                    Drone Unit Ready
                  </p>
                </div>
              </div>
            </div>

            {/* Compact 42-Point Deliverables List */}
            <ul className="mt-5 space-y-2.5 border-t border-[#262626] pt-5 text-xs text-[#D4D4D4]">
              {[
                'Millimeter-accurate aerial drone measurements & valley imagery',
                'FLIR infrared moisture scan for hidden sub-deck intrusion',
                'Fixed written quote honoring your locked online estimator scope',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D4AF5A]"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* RIGHT / BOTTOM: Validated Booking Form & Receipt Printer Pass */}
          <div className="rounded-sm border border-[#262626] bg-[#141414] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)] sm:p-8 lg:col-span-7">
            <InspectionBookingForm
              idPrefix="inline"
              onTelemetryChange={handleTelemetryChange}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
