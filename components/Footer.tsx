'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { KingLogo } from './KingLogo';

export function Footer() {
  const footerReveal = useScrollReveal<HTMLDivElement>({ threshold: 0.1, once: true });
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });

  // Scroll-linked parallax & copper light sweep on giant edge-to-edge brand wordmark (zero React re-renders)
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;

    const updateWordmark = () => {
      rafId = 0;
      const footerEl = footerRef.current;
      const wordmarkEl = wordmarkRef.current;
      if (!footerEl || !wordmarkEl) return;

      const rect = footerEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // Progress 0 as footer enters bottom of viewport -> 1 when footer bottom reaches viewport bottom
      const raw = (vh - rect.top) / Math.max(1, rect.height + vh * 0.25);
      const progress = Math.min(1, Math.max(0, raw));

      const parallaxY = (1 - progress) * 28;
      const sweepPercent = 120 - progress * 140; // Sweeps copper specular highlight cleanly across letters

      wordmarkEl.style.transform = `translate3d(0, ${parallaxY.toFixed(1)}px, 0)`;
      wordmarkEl.style.backgroundPosition = `${sweepPercent.toFixed(1)}% 50%`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateWordmark);
      }
    };

    updateWordmark();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMagnetMove = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 14;
    const dy = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 10;
    setMagnet({ x: dx, y: dy });
  }, []);

  const handleMagnetLeave = useCallback(() => {
    setMagnet({ x: 0, y: 0 });
  }, []);

  return (
    <footer
      ref={footerRef}
      style={{ touchAction: 'pan-y' }}
      className="relative overflow-hidden border-t border-[#262626] bg-[#050505] pt-16 pb-6 text-[#A3A3A3]"
    >
      {/* Subtle Top Copper Architectural Beam */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF5A]/65 to-transparent"
      />

      <div ref={footerReveal.ref} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column + Animated Live Storm Dispatch Indicator */}
          <div
            style={{ transitionDelay: '0ms' }}
            className={`scroll-reveal ${footerReveal.isVisible ? 'is-visible' : ''} md:col-span-5`}
          >
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#roof-lab"
                aria-label="King of Roofing — Back to top"
                className="transition-opacity hover:opacity-90"
              >
                <KingLogo variant="stacked" />
              </a>
              <span className="inline-flex items-center gap-2 rounded-sm border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                <span className="dispatch-online-dot h-2 w-2 rounded-full bg-emerald-400" />
                <span>24/7 Storm Dispatch Online</span>
              </span>
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A3A3A3]">
              Architectural residential and commercial roof engineering. Built with verified
              five-layer waterproofing, custom metalwork, and transferable 25-year workmanship
              protection.
            </p>
          </div>

          {/* Navigation Column */}
          <div
            style={{ transitionDelay: '90ms' }}
            className={`scroll-reveal ${footerReveal.isVisible ? 'is-visible' : ''} md:col-span-3`}
          >
            <h3 className="text-xs font-semibold tracking-wide text-[#FFFFFF]">Navigation</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="#roof-lab" className="transition-colors hover:text-[#FFFFFF]">
                  3D Roof Lab
                </a>
              </li>
              <li>
                <a href="#services" className="transition-colors hover:text-[#FFFFFF]">
                  Roofing Services
                </a>
              </li>
              <li>
                <a href="#estimator" className="transition-colors hover:text-[#FFFFFF]">
                  Instant Estimator
                </a>
              </li>
              <li>
                <a href="#projects" className="transition-colors hover:text-[#FFFFFF]">
                  Before & After Projects
                </a>
              </li>
              <li>
                <a href="#inspection" className="transition-colors hover:text-[#FFFFFF]">
                  Free Inspection
                </a>
              </li>
            </ul>
          </div>

          {/* Dispatch & Headquarters Column */}
          <div
            style={{ transitionDelay: '180ms' }}
            className={`scroll-reveal ${footerReveal.isVisible ? 'is-visible' : ''} md:col-span-4`}
          >
            <h3 className="text-xs font-semibold tracking-wide text-[#FFFFFF]">
              Dispatch & Headquarters
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#D4AF5A]" aria-hidden="true" />
                <a
                  href="tel:+18005550194"
                  className="font-mono text-[#FFFFFF] tabular-nums transition-colors hover:text-[#D4AF5A]"
                >
                  (800) 555-0194 · 24/7 Emergency
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF5A]" aria-hidden="true" />
                <span>1420 Industrial Ridge Blvd, Suite 200, Denver, CO 80202</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#D4AF5A]" aria-hidden="true" />
                <span>Licensed, Bonded & $5M Insured · License #CO-RFG-88412</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal Strip + Magnetic Spring-Animated Back to Roof Lab Button */}
        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#262626] pt-6 text-xs sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
            <p>© {new Date().getFullYear()} King of Roofing LLC. All rights reserved.</p>
            <p className="text-slate-500">
              GAF Master Elite · Owens Corning Platinum Preferred · NRCA Member
            </p>
          </div>

          <button
            type="button"
            data-testid="footer-back-to-top"
            onClick={handleBackToTop}
            onPointerMove={handleMagnetMove}
            onPointerLeave={handleMagnetLeave}
            style={{
              transform: `translate3d(${magnet.x}px, ${magnet.y}px, 0)`,
              transition:
                magnet.x === 0 && magnet.y === 0
                  ? 'transform 460ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 200ms ease, color 200ms ease'
                  : 'transform 110ms linear, border-color 200ms ease, color 200ms ease',
            }}
            className="group inline-flex items-center gap-2.5 rounded-sm border border-[#D4AF5A]/45 bg-[#D4AF5A]/10 px-4 py-2.5 text-xs font-bold tracking-wide text-[#FFFFFF] shadow-[0_8px_24px_rgba(212,175,90,0.16)] hover:border-[#D4AF5A] hover:bg-[#D4AF5A] hover:text-[#050505] active:scale-95 whitespace-nowrap shrink-0"
          >
            <span>Back to Roof Lab</span>
            <ArrowUp
              className="h-3.5 w-3.5 text-[#E6C775] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:text-white"
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Oversized Edge-to-Edge Scroll-Scrubbed Giant Brand Wordmark */}
      <div
        aria-hidden="true"
        className="mt-10 w-full select-none overflow-hidden border-t border-white/[0.06] pt-4 text-center"
      >
        <div
          ref={wordmarkRef}
          style={{
            fontSize: 'clamp(2.25rem, 9.2vw, 10rem)',
            backgroundImage:
              'linear-gradient(105deg, rgba(163,163,163,0.14) 0%, rgba(163,163,163,0.22) 34%, rgba(212,175,90,0.92) 48%, rgba(230,199,117,0.98) 52%, rgba(212,175,90,0.78) 56%, rgba(163,163,163,0.18) 70%, rgba(163,163,163,0.12) 100%)',
            backgroundSize: '240% 100%',
            backgroundPosition: '100% 50%',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            willChange: 'transform, background-position',
          }}
          className="font-display mx-auto leading-[0.88] font-black tracking-[-0.04em] whitespace-nowrap px-2"
        >
          KING OF ROOFING
        </div>
      </div>
    </footer>
  );
}
