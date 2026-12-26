'use client';

import { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { useRoofStore } from '@/store/useRoofStore';
import { KingLogo } from './KingLogo';

const NAV_LINKS = [
  { href: '#roof-lab', label: '3D Roof Lab' },
  { href: '#services', label: 'Services' },
  { href: '#estimator', label: 'Estimator' },
  { href: '#projects', label: 'Projects' },
  { href: '#reviews', label: 'Reviews' },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const openInspectionModal = useRoofStore((s) => s.openInspectionModal);

  useEffect(() => {
    const onScroll = () => {
      const threshold = Math.max(240, window.innerHeight * 0.72);
      setPastHero(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 border-b transition-all duration-300 ${
        pastHero
          ? 'border-[#D4AF5A]/30 bg-[#050505]/88 shadow-[0_12px_36px_rgba(0,0,0,0.55)] backdrop-blur-xl'
          : 'border-[#262626] bg-[#050505]/82 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-6 sm:px-6 lg:gap-8 lg:px-8">
        {/* Zone 1: King of Roofing emblem & wordmark */}
        <a
          href="#roof-lab"
          aria-label="King of Roofing Home"
          className="inline-flex shrink-0 items-center transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF5A]"
        >
          <KingLogo variant="horizontal" />
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#A3A3A3] whitespace-nowrap shrink-0 transition-colors hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF5A]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Click-to-call phone link + Primary CTA with Light-Sheen Sweep */}
        <div className="flex items-center gap-2 shrink-0 sm:gap-4">
          <a
            href="tel:+18005550194"
            data-testid="nav-phone-link"
            aria-label="Call 24/7 emergency roofing line at 800-555-0194"
            className="hidden items-center gap-1.5 font-mono text-xs font-medium text-[#D4D4D4] tabular-nums whitespace-nowrap shrink-0 transition-colors hover:text-[#FFFFFF] lg:inline-flex"
          >
            <Phone className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
            <span>(800) 555-0194</span>
          </a>

          <button
            type="button"
            data-testid="nav-cta-inspection"
            onClick={() => openInspectionModal('Free Drone & Thermal Inspection')}
            className="group relative overflow-hidden rounded-sm bg-[#D4AF5A] px-3 py-2 text-xs font-bold text-[#050505] whitespace-nowrap shrink-0 shadow-[0_6px_20px_rgba(212,175,90,0.3)] transition-all duration-200 hover:bg-[#E6C775] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF] sm:px-4 sm:text-sm"
          >
            {/* Ambient & Hover Light-Sheen Sweep */}
            <span
              aria-hidden="true"
              className="cta-sheen-loop pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />
            <span className="relative z-10 sm:hidden">Free Inspection</span>
            <span className="relative z-10 hidden sm:inline">Get Free Inspection</span>
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            data-testid="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-[#262626] text-[#FFFFFF] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="kinetic-fade-up border-t border-[#262626] bg-[#050505]/98 px-4 pt-3 pb-5 backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[44px] items-center border-b border-white/5 text-sm font-medium text-[#E5E5E5] hover:text-[#D4AF5A]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="tel:+18005550194"
              className="mt-2 flex min-h-[44px] items-center gap-2 font-mono text-sm font-medium text-[#FFFFFF] tabular-nums"
            >
              <Phone className="h-4 w-4 text-[#D4AF5A]" aria-hidden="true" />
              <span>24/7 Emergency: (800) 555-0194</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
