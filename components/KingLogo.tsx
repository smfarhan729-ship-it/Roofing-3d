import React from 'react';

interface KingCrownMarkProps {
  className?: string;
}

/**
 * Vector recreation of the King of Roofing crown-and-roofline crest.
 * Transparent background so it blends seamlessly on Obsidian Black (#050505) surfaces.
 */
export function KingCrownMark({ className = 'h-8 w-8' }: KingCrownMarkProps) {
  return (
    <svg
      viewBox="0 0 160 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Main symmetric 5-point royal crown forming the upper roofline */}
      <path
        d="M34 83
           L49 81
           L80 54
           L111 81
           L126 83
           L137 49
           Q121 63 111 66
           Q109 49 110 31
           Q96 52 88 57
           Q84 40 82 22
           L80 20
           L78 22
           Q76 40 72 57
           Q64 52 50 31
           Q51 49 49 66
           Q39 63 23 49
           Z"
        fill="#D4AF5A"
      />
      {/* 5 crisp diamond crown finials matching the reference crest */}
      <polygon points="80,2 90,12 80,23 70,12" fill="#D4AF5A" />
      <polygon points="48,18 56,25 50,33 42,26" fill="#D4AF5A" />
      <polygon points="112,18 118,26 110,33 104,25" fill="#D4AF5A" />
      <polygon points="17,39 24,41 25,49 18,47" fill="#D4AF5A" />
      <polygon points="143,39 142,47 135,49 136,41" fill="#D4AF5A" />
      {/* Thin lower roofline ribbon separated by crisp dark architectural gap */}
      <path
        d="M35.5 89 L52 87 L80 62 L108 87 L124.5 89"
        stroke="#D4AF5A"
        strokeWidth="3.6"
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      {/* Centered 4-pane window inside the gable */}
      <g fill="#D4AF5A">
        <rect x="74" y="75" width="5" height="5" />
        <rect x="81" y="75" width="5" height="5" />
        <rect x="74" y="82" width="5" height="5" />
        <rect x="81" y="82" width="5" height="5" />
      </g>
    </svg>
  );
}

interface KingLogoProps {
  variant?: 'horizontal' | 'stacked';
  className?: string;
}

/**
 * Full King of Roofing brand lockup (crest + crisp geometric wordmark).
 */
export function KingLogo({ variant = 'horizontal', className = '' }: KingLogoProps) {
  if (variant === 'stacked') {
    return (
      <div className={`inline-flex flex-col items-center select-none ${className}`}>
        <KingCrownMark className="h-14 w-auto sm:h-16" />
        <span className="font-display mt-1.5 text-[28px] leading-none font-bold tracking-[0.22em] text-white sm:text-[32px]">
          KING
        </span>
        <span className="font-display mt-1 text-[10px] leading-none font-semibold tracking-[0.42em] text-white/95 sm:text-[11px]">
          OF ROOFING
        </span>
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <KingCrownMark className="h-7 w-auto shrink-0 sm:h-8" />
      <div className="flex flex-col leading-none">
        <span className="font-display text-[17px] font-bold tracking-[0.18em] text-white sm:text-[19px]">
          KING
        </span>
        <span className="font-display mt-[2px] text-[7.5px] font-semibold tracking-[0.34em] text-[#D4AF5A] sm:text-[8.5px]">
          OF ROOFING
        </span>
      </div>
    </div>
  );
}
