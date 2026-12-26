'use client';

import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShieldCheck,
  Star,
  Volume2,
} from 'lucide-react';
import { TESTIMONIALS } from '@/lib/roofData';
import { useScrollReveal } from '@/hooks/useScrollReveal';

interface ReviewAudioMeta {
  clipTitle: string;
  durationSec: number;
  stampCode: string;
  inspectedYear: string;
  sqFtLabel: string;
}

const REVIEW_META: Record<string, ReviewAudioMeta> = {
  'rev-1': {
    clipTitle: 'Homeowner Audio Walkthrough · Thermal Drone Review',
    durationSec: 42,
    stampCode: 'CERT #CO-3450-SS',
    inspectedYear: 'PASSED 2025 AUDIT',
    sqFtLabel: '3,450 SQ. FT.',
  },
  'rev-2': {
    clipTitle: 'Estate Inspection Clip · Custom Copper Valley Verification',
    durationSec: 38,
    stampCode: 'CERT #CO-4800-SL',
    inspectedYear: 'PASSED 2025 AUDIT',
    sqFtLabel: '4,800 SQ. FT.',
  },
  'rev-3': {
    clipTitle: 'Facilities Director Audio · Post-Storm Zero-Leak Log',
    durationSec: 51,
    stampCode: 'CERT #CO-14K-TPO',
    inspectedYear: 'PASSED 2025 AUDIT',
    sqFtLabel: '14,000 SQ. FT.',
  },
};

// Deterministic bar heights & animation timings for smooth 60fps CSS scaleY equalizer
const EQ_BARS = [
  { maxH: 22, dur: '0.88s', delay: '0ms' },
  { maxH: 32, dur: '1.12s', delay: '70ms' },
  { maxH: 18, dur: '0.94s', delay: '140ms' },
  { maxH: 36, dur: '1.22s', delay: '30ms' },
  { maxH: 28, dur: '0.84s', delay: '190ms' },
  { maxH: 38, dur: '1.08s', delay: '110ms' },
  { maxH: 24, dur: '0.96s', delay: '230ms' },
  { maxH: 34, dur: '1.18s', delay: '60ms' },
  { maxH: 20, dur: '0.86s', delay: '160ms' },
  { maxH: 36, dur: '1.04s', delay: '90ms' },
  { maxH: 30, dur: '1.26s', delay: '210ms' },
  { maxH: 22, dur: '0.92s', delay: '40ms' },
  { maxH: 34, dur: '1.14s', delay: '130ms' },
  { maxH: 26, dur: '0.90s', delay: '250ms' },
  { maxH: 32, dur: '1.10s', delay: '80ms' },
  { maxH: 18, dur: '0.82s', delay: '170ms' },
  { maxH: 28, dur: '1.02s', delay: '50ms' },
  { maxH: 20, dur: '0.95s', delay: '150ms' },
];

function formatSeconds(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function KineticReviewDeck() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isPausedByHover, setIsPausedByHover] = useState(false);
  const [isClipPlaying, setIsClipPlaying] = useState(true);
  const [clipElapsed, setClipElapsed] = useState(11);

  const deckReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.15, once: true });
  const total = TESTIMONIALS.length;

  const activeReview = TESTIMONIALS[activeIdx];
  const activeMeta = REVIEW_META[activeReview.id] ?? REVIEW_META['rev-1'];

  // Auto-advance deck every 7s unless paused or hovered
  useEffect(() => {
    if (!autoPlay || isPausedByHover || !deckReveal.isVisible) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % total);
      setClipElapsed(0);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [autoPlay, isPausedByHover, deckReveal.isVisible, total]);

  // Smooth 1s elapsed timer for the active audio/inspection clip visualizer
  useEffect(() => {
    if (!isClipPlaying || !deckReveal.isVisible) return;
    const tick = window.setInterval(() => {
      setClipElapsed((prev) => (prev + 1 >= activeMeta.durationSec ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(tick);
  }, [isClipPlaying, deckReveal.isVisible, activeMeta.durationSec]);

  const goTo = (nextIdx: number) => {
    setActiveIdx(((nextIdx % total) + total) % total);
    setClipElapsed(0);
  };

  return (
    <div id="reviews" ref={deckReveal.ref} className="mt-20 scroll-mt-20">
      {/* Section Header & Deck Controls */}
      <div
        className={`scroll-reveal ${deckReveal.isVisible ? 'is-visible' : ''} flex flex-col justify-between gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end`}
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#D4AF5A]">
            Verified Homeowner Reviews <span aria-hidden="true">·</span> 4.9 / 5.0 Across 342 Projects
          </p>
          <h3 className="font-display mt-1.5 text-2xl font-bold tracking-tight text-[#050505] sm:text-3xl">
            Proven Performance Through Hail, Snow & High Wind
          </h3>
        </div>

        {/* Interactive Deck Navigation & Auto-Advance Controls */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            aria-label={autoPlay ? 'Pause automatic review deck cycling' : 'Resume automatic review deck cycling'}
            className="inline-flex h-10 items-center gap-1.5 rounded-sm border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-[#D4AF5A] hover:text-[#050505] whitespace-nowrap shrink-0"
          >
            {autoPlay ? (
              <>
                <Pause className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
                <span>Auto</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
                <span>Paused</span>
              </>
            )}
          </button>

          <button
            type="button"
            data-testid="review-deck-prev"
            aria-label="Previous verified review"
            onClick={() => goTo(activeIdx - 1)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-slate-200 bg-white text-[#050505] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4AF5A] hover:text-[#D4AF5A] active:scale-95"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <span className="font-mono min-w-[48px] text-center text-xs font-semibold text-slate-600 tabular-nums">
            0{activeIdx + 1} / 0{total}
          </span>

          <button
            type="button"
            data-testid="review-deck-next"
            aria-label="Next verified review"
            onClick={() => goTo(activeIdx + 1)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm border border-slate-200 bg-white text-[#050505] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4AF5A] hover:text-[#D4AF5A] active:scale-95"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Apple-Style 3D Perspective Stacked Review Deck */}
      <div
        onMouseEnter={() => setIsPausedByHover(true)}
        onMouseLeave={() => setIsPausedByHover(false)}
        style={{ touchAction: 'pan-y', perspective: '1200px' }}
        className="relative mx-auto mt-10 max-w-4xl pb-14"
      >
        <div className="relative min-h-[430px] sm:min-h-[370px]">
          {TESTIMONIALS.map((review, idx) => {
            const offset = (idx - activeIdx + total) % total;
            const isFront = offset === 0;
            const meta = REVIEW_META[review.id] ?? REVIEW_META['rev-1'];

            // 3D stacked depth transforms (GPU composited only)
            const depthStyle: React.CSSProperties =
              offset === 0
                ? {
                    transform: 'translate3d(0, 0px, 0px) scale(1)',
                    opacity: 1,
                    zIndex: 30,
                  }
                : offset === 1
                  ? {
                      transform: 'translate3d(0, 22px, -36px) scale(0.945)',
                      opacity: 0.78,
                      zIndex: 20,
                    }
                  : {
                      transform: 'translate3d(0, 42px, -72px) scale(0.89)',
                      opacity: 0.45,
                      zIndex: 10,
                    };

            return (
              <article
                key={review.id}
                onClick={() => {
                  if (!isFront) goTo(idx);
                }}
                aria-hidden={!isFront}
                style={{
                  ...depthStyle,
                  touchAction: 'pan-y',
                  transition:
                    'transform 560ms cubic-bezier(0.16, 1, 0.3, 1), opacity 480ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className={`absolute inset-x-0 top-0 overflow-hidden rounded-sm border bg-white p-6 shadow-[0_24px_60px_rgba(14,14,14,0.12)] sm:p-8 ${
                  isFront
                    ? 'border-slate-200 ring-1 ring-[#D4AF5A]/20'
                    : 'cursor-pointer border-slate-200/80 hover:border-[#D4AF5A]/45'
                }`}
              >
                {/* Top Copper Accent Hairline on Active Card */}
                <div
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#050505] via-[#D4AF5A] to-[#E6C775] transition-opacity duration-300 ${
                    isFront ? 'opacity-100' : 'opacity-20'
                  }`}
                />

                {/* Header Row: 5-Star Sequential Burst + Slammed Roof Verification Stamp */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div
                      key={isFront ? `stars-${activeIdx}` : `stars-bg-${idx}`}
                      className="flex items-center gap-1 text-[#D4AF5A]"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: review.rating }).map((_, sIdx) => (
                        <Star
                          key={sIdx}
                          style={{ animationDelay: `${80 + sIdx * 55}ms` }}
                          className={`h-4 w-4 fill-current ${
                            isFront && deckReveal.isVisible ? 'star-pop-in' : ''
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                      <span className="ml-2 font-mono text-xs font-bold text-[#050505] tabular-nums">
                        5.0
                      </span>
                    </div>

                    <p className="mt-2 font-mono text-[11px] font-medium text-slate-500">
                      {review.location} <span aria-hidden="true">·</span> {meta.sqFtLabel}{' '}
                      <span aria-hidden="true">·</span> {review.systemInstalled}
                    </p>
                  </div>

                  {/* Animated Property Roof Verification Stamp */}
                  <div
                    key={isFront ? `stamp-${activeIdx}` : `stamp-bg-${idx}`}
                    className={`relative select-none rounded-sm border-2 border-[#D4AF5A]/75 bg-[#D4AF5A]/[0.06] px-3 py-1.5 text-right ${
                      isFront && deckReveal.isVisible ? 'verification-stamp-slam' : 'opacity-40'
                    }`}
                  >
                    <div className="flex items-center justify-end gap-1.5 text-[10px] font-bold tracking-wider text-[#D4AF5A]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>VERIFIED ROOF</span>
                    </div>
                    <p className="font-mono text-[10px] font-semibold text-[#050505] tabular-nums">
                      {meta.stampCode} · {meta.inspectedYear}
                    </p>
                  </div>
                </div>

                {/* Main Homeowner Quote */}
                <blockquote className="font-display mt-5 text-base leading-relaxed font-medium text-[#050505] sm:text-lg">
                  “{review.quote}”
                </blockquote>

                {/* Verified Homeowner Audio/Inspection Clip Visualizer */}
                <div className="mt-6 flex flex-col gap-3 rounded-sm border border-slate-200/90 bg-[#050505] px-4 py-3 text-[#FFFFFF] sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={!isFront}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsClipPlaying((p) => !p);
                      }}
                      aria-label={isClipPlaying ? 'Pause inspection audio clip' : 'Play inspection audio clip'}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D4AF5A] text-[#050505] shadow-[0_0_16px_rgba(212,175,90,0.45)] transition-transform duration-200 hover:scale-105 active:scale-95"
                    >
                      {isFront && isClipPlaying ? (
                        <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      ) : (
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#FFFFFF]">
                        <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#D4AF5A]" aria-hidden="true" />
                        <span className="truncate">{meta.clipTitle}</span>
                      </div>
                      <p className="mt-0.5 font-mono text-[10px] text-[#A3A3A3] tabular-nums">
                        {isFront ? formatSeconds(clipElapsed) : '0:00'} /{' '}
                        {formatSeconds(meta.durationSec)} · Verified Post-Install Recording
                      </p>
                    </div>
                  </div>

                  {/* Animated Equalizer Bars (GPU scaleY) */}
                  <div
                    aria-hidden="true"
                    className="flex h-9 items-end gap-[3px] self-start sm:self-center"
                  >
                    {EQ_BARS.map((bar, bIdx) => (
                      <span
                        key={bIdx}
                        style={
                          {
                            height: `${bar.maxH}px`,
                            '--eq-dur': bar.dur,
                            '--eq-delay': bar.delay,
                          } as React.CSSProperties
                        }
                        className={`w-[3px] rounded-full ${
                          bIdx % 3 === 0 ? 'bg-[#D4AF5A]' : 'bg-[#E6C775]/80'
                        } ${isFront && isClipPlaying ? 'eq-bar-live' : 'eq-bar-paused'}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Author Attribution & Quantified Outcome */}
                <div className="mt-5 flex flex-col justify-between gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-display text-sm font-bold text-[#050505]">{review.author}</p>
                    <p className="text-xs text-slate-500">{review.role}</p>
                  </div>
                  <p className="text-xs font-semibold text-[#D4AF5A]">
                    Measured Result: {review.outcome}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        {/* Auto-Advance Progress Rail & Card Selectors */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="grid flex-1 grid-cols-3 gap-2.5">
            {TESTIMONIALS.map((review, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={review.id}
                  type="button"
                  onClick={() => goTo(idx)}
                  aria-label={`View review from ${review.author}`}
                  className="group text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF5A]"
                >
                  <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200">
                    {isSelected ? (
                      <div
                        key={`prog-${activeIdx}-${autoPlay ? 'play' : 'pause'}-${isPausedByHover ? 'hov' : 'free'}`}
                        className={`h-full w-full bg-[#D4AF5A] ${
                          autoPlay && !isPausedByHover && deckReveal.isVisible
                            ? 'deck-progress-bar'
                            : ''
                        }`}
                      />
                    ) : (
                      <div className="h-full w-0 bg-slate-400 transition-all group-hover:w-1/2" />
                    )}
                  </div>
                  <p
                    className={`mt-1.5 truncate text-[11px] font-semibold transition-colors ${
                      isSelected ? 'text-[#050505]' : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  >
                    0{idx + 1}. {review.author.split(' ')[0]} · {review.location.split(',')[0]}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
