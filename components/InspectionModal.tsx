'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useRoofStore } from '@/store/useRoofStore';
import { InspectionBookingForm } from './InspectionBookingForm';

export function InspectionModal() {
  const isOpen = useRoofStore((s) => s.isInspectionModalOpen);
  const closeModal = useRoofStore((s) => s.closeInspectionModal);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeModal]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspection-modal-title"
      data-testid="inspection-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050505]/80 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-sm border border-[#262626] bg-[#050505] p-6 shadow-2xl sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#262626] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#D4AF5A]">
              Complimentary Structural Assessment
            </p>
            <h2
              id="inspection-modal-title"
              className="font-display mt-1 text-xl font-bold text-[#FFFFFF] sm:text-2xl"
            >
              Schedule Your Free Roof Inspection
            </h2>
          </div>

          <button
            type="button"
            data-testid="close-inspection-modal"
            aria-label="Close inspection booking modal"
            onClick={closeModal}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#262626] text-[#A3A3A3] transition-colors hover:border-white/35 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <InspectionBookingForm idPrefix="modal" />
      </div>
    </div>
  );
}
