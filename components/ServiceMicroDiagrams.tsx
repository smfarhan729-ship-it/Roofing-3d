'use client';

interface DiagramProps {
  isActive: boolean;
}

/**
 * 01. Full Roof Replacement — Isometric 3-layer roof cross-section that smoothly separates
 * vertically on hover/tap/focus with glowing copper 160 MPH uplift dimension callouts.
 */
export function RoofAssemblyDiagram({ isActive }: DiagramProps) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-sm border border-slate-200/80 bg-slate-50/80 px-3 sm:h-36 sm:w-64 sm:shrink-0"
    >
      {/* Blueprint drafting micro-grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(163, 163, 163,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(163, 163, 163,0.22) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      />

      <svg
        viewBox="0 0 220 128"
        fill="none"
        className="relative z-10 h-full w-full max-w-[220px]"
      >
        {/* Layer 3: Structural OSB Decking & Rafter Edge */}
        <g
          style={{
            transform: isActive ? 'translate3d(0, 8px, 0)' : 'translate3d(0, 0, 0)',
            transition: 'transform 560ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <polygon
            points="92,66 154,84 92,102 30,84"
            fill="#D4D4D4"
            stroke="#475569"
            strokeWidth="1.2"
          />
          <polygon
            points="30,84 92,102 92,108 30,90"
            fill="#A3A3A3"
            stroke="#475569"
            strokeWidth="1"
          />
          <polygon
            points="154,84 92,102 92,108 154,90"
            fill="#737373"
            stroke="#475569"
            strokeWidth="1"
          />
        </g>

        {/* Layer 2: Synthetic Underlayment & Ice/Water Barrier */}
        <g
          style={{
            transform: isActive ? 'translate3d(0, -4px, 0)' : 'translate3d(0, 0, 0)',
            transition: 'transform 560ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <polygon
            points="92,52 154,70 92,88 30,70"
            fill="#1F1F1F"
            fillOpacity="0.9"
            stroke="#D4AF5A"
            strokeWidth="1.1"
            strokeDasharray="4 3"
          />
          <line x1="61" y1="61" x2="123" y2="79" stroke="#D4AF5A" strokeOpacity="0.55" strokeWidth="0.9" />
          <line x1="61" y1="79" x2="123" y2="61" stroke="#D4AF5A" strokeOpacity="0.35" strokeWidth="0.9" />
        </g>

        {/* Layer 1: Architectural Weather Armor (Standing Seam / Shingle Courses) */}
        <g
          style={{
            transform: isActive ? 'translate3d(0, -18px, 0)' : 'translate3d(0, 0, 0)',
            transition: 'transform 560ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <polygon
            points="92,38 154,56 92,74 30,56"
            fill="#050505"
            stroke="#FFFFFF"
            strokeWidth="1.15"
          />
          {/* Crisp isometric standing seam ribs */}
          <line x1="50" y1="50" x2="112" y2="68" stroke="#A3A3A3" strokeWidth="1" />
          <line x1="71" y1="44" x2="133" y2="62" stroke="#A3A3A3" strokeWidth="1" />
          <line x1="92" y1="38" x2="154" y2="56" stroke="#D4AF5A" strokeWidth="1.5" />
          <polygon
            points="30,56 92,74 92,78 30,60"
            fill="#334155"
          />
        </g>

        {/* Glowing Copper Dimension Callout Lines + 160 MPH Uplift Badge */}
        <g
          style={{
            opacity: isActive ? 1 : 0.48,
            transform: isActive ? 'translate3d(0, 0, 0)' : 'translate3d(4px, 0, 0)',
            transition: 'opacity 420ms ease, transform 480ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Vertical measurement bracket */}
          <line
            x1="166"
            y1="38"
            x2="166"
            y2="104"
            stroke="#D4AF5A"
            strokeWidth="1.2"
            strokeDasharray="66"
            strokeDashoffset={isActive ? 0 : 28}
            style={{ transition: 'stroke-dashoffset 520ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
          <line x1="162" y1="38" x2="170" y2="38" stroke="#D4AF5A" strokeWidth="1.2" />
          <line x1="162" y1="68" x2="170" y2="68" stroke="#D4AF5A" strokeWidth="1" />
          <line x1="162" y1="104" x2="170" y2="104" stroke="#D4AF5A" strokeWidth="1.2" />

          {/* Leader callout badge */}
          <rect
            x="173"
            y="55"
            width="43"
            height="22"
            rx="2"
            fill="#050505"
            stroke="#D4AF5A"
            strokeWidth="1"
          />
          <text
            x="194.5"
            y="65"
            textAnchor="middle"
            fill="#D4AF5A"
            fontSize="7.5"
            fontWeight="700"
            fontFamily="monospace"
          >
            160 MPH
          </text>
          <text
            x="194.5"
            y="73"
            textAnchor="middle"
            fill="#D4D4D4"
            fontSize="5.5"
            fontFamily="monospace"
          >
            UPLIFT
          </text>
        </g>
      </svg>
    </div>
  );
}

/**
 * 02. 24/7 Emergency Storm & Leak Repair — Animated radar-pulse alert beacon,
 * rotating dispatch sweep line, and subtle diagonal storm rain streaks.
 */
export function StormRadarDiagram({ isActive }: DiagramProps) {
  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-between gap-3 rounded-sm border border-[#262626] bg-[#080808]/90 px-3 py-2.5"
    >
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D4AF5A] opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#D4AF5A]" />
          </span>
          <span className="font-mono text-[10px] font-semibold tracking-wider text-[#D4AF5A] uppercase">
            Dispatch Radar Active
          </span>
        </div>
        <p className="mt-1 font-mono text-[10px] text-[#A3A3A3] tabular-nums">
          {isActive ? 'ALERT LOCKED · ETA < 4 HR' : '24/7 STORM TRIAGE READY'}
        </p>
      </div>

      {/* Concentric Copper Radar Pulse Beacon + Sweep */}
      <svg viewBox="0 0 64 64" fill="none" className="h-14 w-14 shrink-0">
        <circle cx="32" cy="32" r="28" stroke="#334155" strokeWidth="1" />
        <circle cx="32" cy="32" r="19" stroke="#334155" strokeWidth="0.9" strokeDasharray="3 3" />
        <circle cx="32" cy="32" r="10" stroke="#475569" strokeWidth="0.9" />
        <line x1="32" y1="4" x2="32" y2="60" stroke="#1F1F1F" strokeWidth="0.9" />
        <line x1="4" y1="32" x2="60" y2="32" stroke="#1F1F1F" strokeWidth="0.9" />

        {/* Expanding copper pulse rings */}
        <circle
          cx="32"
          cy="32"
          r="14"
          stroke="#D4AF5A"
          strokeWidth={isActive ? '1.6' : '1.1'}
          className="animate-radar-ring"
        />
        <circle
          cx="32"
          cy="32"
          r="14"
          stroke="#E6C775"
          strokeWidth={isActive ? '1.3' : '0.9'}
          className="animate-radar-ring-delay"
        />

        {/* Rotating radar sweep arm */}
        <g className="animate-radar-sweep">
          <path
            d="M32 32 L32 6 A26 26 0 0 1 54 19 Z"
            fill="url(#radarSweepGrad)"
            opacity={isActive ? 0.8 : 0.45}
          />
          <line x1="32" y1="32" x2="32" y2="6" stroke="#D4AF5A" strokeWidth="1.5" />
        </g>

        <circle cx="32" cy="32" r="3" fill="#D4AF5A" />
        <defs>
          <linearGradient id="radarSweepGrad" x1="32" y1="6" x2="54" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D4AF5A" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#D4AF5A" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

/**
 * Diagonal GPU-composited rain streaks overlay for the dark Emergency Repair card.
 */
export function StormRainOverlay({ isActive }: DiagramProps) {
  const streaks = [
    { left: '14%', top: '8%', delay: '0s', h: '28px' },
    { left: '31%', top: '16%', delay: '0.35s', h: '34px' },
    { left: '52%', top: '4%', delay: '0.7s', h: '26px' },
    { left: '68%', top: '20%', delay: '0.2s', h: '32px' },
    { left: '84%', top: '10%', delay: '0.95s', h: '30px' },
    { left: '42%', top: '35%', delay: '0.55s', h: '24px' },
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300 ${
        isActive ? 'opacity-75' : 'opacity-35'
      }`}
    >
      {streaks.map((s, i) => (
        <span
          key={i}
          className="animate-storm-rain absolute w-[1.5px] rounded-full bg-gradient-to-b from-transparent via-sky-300/75 to-transparent"
          style={{
            left: s.left,
            top: s.top,
            height: s.h,
            animationDelay: s.delay,
            transform: 'rotate(18deg)',
          }}
        />
      ))}
    </div>
  );
}

/**
 * 03. Commercial & Flat Roofing Systems — Thermal-reflection SVG showing incoming solar rays
 * bouncing cleanly off a cool-roof white TPO membrane with animated wave arrows.
 */
export function ThermalReflectDiagram({ isActive }: DiagramProps) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-sm border border-slate-200/80 bg-slate-50/90 px-2"
    >
      <svg viewBox="0 0 210 92" fill="none" className="h-full w-full max-w-[210px]">
        {/* Tapered Polyiso Insulation & Steel Deck Base */}
        <rect x="14" y="64" width="182" height="10" fill="#D4D4D4" stroke="#737373" strokeWidth="1" />
        <path
          d="M14 74 L24 82 L36 82 L46 74 L58 74 L68 82 L80 82 L90 74 L102 74 L112 82 L124 82 L134 74 L146 74 L156 82 L168 82 L178 74 L196 74"
          stroke="#475569"
          strokeWidth="1.2"
        />

        {/* High-Reflectance White Cool-Roof TPO Membrane */}
        <rect
          x="14"
          y="57"
          width="182"
          height="7"
          rx="1.5"
          fill="#FFFFFF"
          stroke={isActive ? '#D4AF5A' : '#050505'}
          strokeWidth="1.4"
          style={{ transition: 'stroke 300ms ease' }}
        />

        {/* Sun Source Indicator */}
        <circle
          cx="32"
          cy="18"
          r="7"
          fill="#D4AF5A"
          fillOpacity={isActive ? 0.95 : 0.65}
          style={{ transition: 'fill-opacity 300ms ease' }}
        />
        <circle cx="32" cy="18" r="11" stroke="#D4AF5A" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 2" />

        {/* Incoming Solar Rays + Upward Reflected Cool-Roof Waves */}
        {[0, 1, 2].map((idx) => {
          const hitX = 72 + idx * 34;
          return (
            <g key={`ray-${idx}`}>
              {/* Incoming ray */}
              <path
                d={`M${hitX - 24} 16 L${hitX} 55`}
                stroke="#E6C775"
                strokeWidth="1.5"
                strokeLinecap="round"
                className={isActive ? 'animate-dash-flow' : ''}
                strokeOpacity={isActive ? 0.95 : 0.55}
              />
              {/* Reflected upward wave */}
              <path
                d={`M${hitX} 55 Q${hitX + 12} 36 ${hitX + 24} 15`}
                stroke="#0EA5E9"
                strokeWidth="1.65"
                strokeLinecap="round"
                className={isActive ? 'animate-dash-flow' : ''}
                strokeOpacity={isActive ? 1 : 0.6}
              />
              {/* Upward arrow tip */}
              <path
                d={`M${hitX + 19} 17 L${hitX + 24.5} 14 L${hitX + 25.5} 20`}
                stroke="#0EA5E9"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={isActive ? 1 : 0.65}
              />
            </g>
          );
        })}

        {/* SRI Thermal Callout */}
        <rect x="148" y="6" width="52" height="17" rx="2" fill="#050505" />
        <text
          x="174"
          y="17"
          textAnchor="middle"
          fill="#38BDF8"
          fontSize="7.5"
          fontWeight="700"
          fontFamily="monospace"
        >
          SRI 104 · TPO
        </text>
      </svg>
    </div>
  );
}

/**
 * 04. Gutter, Flashing & Skylight Integration — Seamless copper gutter channel & downspout
 * with glowing blue-silver water droplets tracing cleanly without overflow.
 */
export function GutterFlowDiagram({ isActive }: DiagramProps) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-sm border border-slate-200/80 bg-slate-50/90 px-2"
    >
      <svg viewBox="0 0 210 92" fill="none" className="h-full w-full max-w-[210px]">
        {/* Architectural Sloped Roof Eave & Fascia */}
        <path
          d="M16 18 L124 44 L124 54 L16 28 Z"
          fill="#050505"
          stroke="#334155"
          strokeWidth="1"
        />
        {/* Custom-Bent Copper Drip Edge Flashing */}
        <path d="M16 18 L126 44 L126 52" stroke="#D4AF5A" strokeWidth="2" strokeLinecap="round" />

        {/* Half-Round Seamless Copper Gutter Channel */}
        <path
          d="M122 46 L122 56 C122 63 142 63 142 56 L142 46"
          fill="#D4AF5A"
          fillOpacity="0.18"
          stroke="#D4AF5A"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Downspout Elbow & Vertical Copper Pipe */}
        <path
          d="M132 61 L132 67 L154 73 L154 88"
          stroke="#B59240"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.24"
        />
        <path
          d="M132 61 L132 67 L154 73 L154 88"
          stroke="#D4AF5A"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Animated Glowing Blue-Silver Water Flow Path (Roof -> Gutter -> Downspout) */}
        <path
          d="M22 16 L126 41 C131 43 132 50 132 57 L132 67 L154 73 L154 88"
          stroke="#38BDF8"
          strokeWidth={isActive ? '2.4' : '1.7'}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={isActive ? 'animate-water-flow' : ''}
          strokeOpacity={isActive ? 1 : 0.65}
        />
        <path
          d="M22 16 L126 41 C131 43 132 50 132 57 L132 67 L154 73 L154 88"
          stroke="#E0F2FE"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={isActive ? 'animate-water-flow' : ''}
          style={{ animationDelay: '0.45s' }}
          strokeOpacity={isActive ? 0.95 : 0.45}
        />

        {/* Technical Spec Tag */}
        <rect x="148" y="10" width="52" height="17" rx="2" fill="#050505" />
        <text
          x="174"
          y="21"
          textAnchor="middle"
          fill="#E6C775"
          fontSize="7.2"
          fontWeight="700"
          fontFamily="monospace"
        >
          16-OZ CU
        </text>
      </svg>
    </div>
  );
}

/**
 * 05. Drone & Thermal Moisture Inspections — Live scanning HUD overlay with sweeping drone
 * silhouette, infrared thermal beam gradient, and pulsing moisture hotspot reticle.
 */
export function DroneThermalDiagram({ isActive }: DiagramProps) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-sm border border-slate-200/80 bg-[#0E0E0E] px-2"
    >
      <svg viewBox="0 0 210 92" fill="none" className="h-full w-full max-w-[210px]">
        {/* HUD Corner Brackets */}
        <path d="M8 16 V8 H16" stroke="#475569" strokeWidth="1.2" />
        <path d="M202 16 V8 H194" stroke="#475569" strokeWidth="1.2" />
        <path d="M8 76 V84 H16" stroke="#475569" strokeWidth="1.2" />
        <path d="M202 76 V84 H194" stroke="#475569" strokeWidth="1.2" />

        {/* Architectural Wireframe Roof Profile */}
        <polygon
          points="32,78 105,46 178,78"
          stroke="#737373"
          strokeWidth="1.2"
          fill="#1F1F1F"
          fillOpacity="0.45"
        />
        <line x1="68" y1="62" x2="142" y2="62" stroke="#334155" strokeWidth="0.9" strokeDasharray="3 3" />
        <line x1="105" y1="46" x2="105" y2="78" stroke="#334155" strokeWidth="0.9" />

        {/* Hidden Moisture Hotspot Thermal Reticle */}
        <g
          className={isActive ? 'animate-reticle-pulse' : ''}
          style={{ opacity: isActive ? 1 : 0.6 }}
        >
          <circle cx="126" cy="65" r="9" fill="#D4AF5A" fillOpacity="0.25" stroke="#D4AF5A" strokeWidth="1.2" />
          <circle cx="126" cy="65" r="3" fill="#E6C775" />
          <line x1="126" y1="53" x2="126" y2="58" stroke="#D4AF5A" strokeWidth="1" />
          <line x1="126" y1="72" x2="126" y2="77" stroke="#D4AF5A" strokeWidth="1" />
          <line x1="114" y1="65" x2="119" y2="65" stroke="#D4AF5A" strokeWidth="1" />
          <line x1="133" y1="65" x2="138" y2="65" stroke="#D4AF5A" strokeWidth="1" />
        </g>

        {/* Sweeping Quadcopter Drone + Infrared Thermal Scan Cone */}
        <g className={isActive ? 'animate-drone-sweep' : ''}>
          {/* Infrared Scan Beam */}
          <polygon
            points="105,23 82,76 128,76"
            fill="url(#thermalScanBeam)"
            opacity={isActive ? 0.72 : 0.35}
          />
          {/* Drone Silhouette */}
          <line x1="92" y1="18" x2="118" y2="18" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="100" y="15" width="10" height="6" rx="1.5" fill="#D4AF5A" />
          <line x1="88" y1="14" x2="96" y2="14" stroke="#A3A3A3" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="114" y1="14" x2="122" y2="14" stroke="#A3A3A3" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="105" cy="22" r="1.8" fill="#38BDF8" />
        </g>

        {/* Live FLIR HUD Readout */}
        <text x="16" y="19" fill="#A3A3A3" fontSize="6.8" fontFamily="monospace">
          FLIR IR-SCAN
        </text>
        <text x="150" y="19" fill="#D4AF5A" fontSize="6.8" fontWeight="700" fontFamily="monospace">
          H2O LOCK
        </text>

        <defs>
          <linearGradient id="thermalScanBeam" x1="105" y1="23" x2="105" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D4AF5A" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#D4AF5A" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#D4AF5A" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
