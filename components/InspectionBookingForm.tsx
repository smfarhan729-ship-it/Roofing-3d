'use client';

import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, Loader2, Lock, ShieldCheck } from 'lucide-react';
import {
  calculateRoofEstimate,
  inspectionBookingSchema,
  type InspectionBookingFormData,
} from '@/lib/estimator';
import { useRoofStore, type BookingReceipt } from '@/store/useRoofStore';
import { trackEvent } from '@/lib/telemetry';
import { useScrollReveal } from '@/hooks/useScrollReveal';
import { KingCrownMark } from './KingLogo';

const SERVICE_OPTIONS = [
  'Full Roof Replacement',
  '24/7 Emergency Storm & Leak Repair',
  'Commercial & Flat Roofing',
  'Gutter, Flashing & Skylight Integration',
  'Free Drone & Thermal Inspection',
];

function getDefaultPreferredDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toISOString().split('T')[0];
}

export interface DispatchTelemetrySnapshot {
  address: string;
  serviceNeeded: string;
  preferredDate: string;
  confirmedTicketId: string | null;
}

interface InspectionBookingFormProps {
  idPrefix: string;
  onSuccess?: () => void;
  onTelemetryChange?: (snapshot: DispatchTelemetrySnapshot) => void;
}

export function InspectionBookingForm({
  idPrefix,
  onSuccess,
  onTelemetryChange,
}: InspectionBookingFormProps) {
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [localReceipt, setLocalReceipt] = useState<BookingReceipt | null>(null);
  const [badgeSeq, setBadgeSeq] = useState(0);
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });

  const formReveal = useScrollReveal<HTMLFormElement>({ threshold: 0.1, once: true });

  const lockedEstimate = useRoofStore((s) => s.lockedEstimate);
  const preselectedService = useRoofStore((s) => s.preselectedService);
  const activeRoofMaterial = useRoofStore((s) => s.activeRoofMaterial);
  const estimatorState = useRoofStore((s) => s.quoteEstimatorState);
  const setLastBookingReceipt = useRoofStore((s) => s.setLastBookingReceipt);

  const liveEstimateSummary =
    lockedEstimate?.summaryText ??
    calculateRoofEstimate({
      propertyType: estimatorState.propertyType,
      areaSqFt: estimatorState.areaSqFt,
      pitch: estimatorState.pitch,
      material: activeRoofMaterial,
    }).summaryText;

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<InspectionBookingFormData>({
    resolver: zodResolver(inspectionBookingSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      email: '',
      address: '',
      serviceNeeded: preselectedService || 'Full Roof Replacement',
      preferredDate: getDefaultPreferredDate(),
      notes: '',
      estimateSummary: liveEstimateSummary,
    },
  });

  const watchedAddress = watch('address');
  const watchedService = watch('serviceNeeded');
  const watchedDate = watch('preferredDate');

  useEffect(() => {
    if (!onTelemetryChange) return;
    onTelemetryChange({
      address: watchedAddress || '',
      serviceNeeded: watchedService || 'Full Roof Replacement',
      preferredDate: watchedDate || getDefaultPreferredDate(),
      confirmedTicketId: localReceipt?.referenceId ?? null,
    });
  }, [watchedAddress, watchedService, watchedDate, localReceipt?.referenceId, onTelemetryChange]);

  // Keep serviceNeeded and auto-attached estimate summary synchronized
  useEffect(() => {
    if (preselectedService) {
      setValue('serviceNeeded', preselectedService);
    }
  }, [preselectedService, setValue]);

  useEffect(() => {
    setValue('estimateSummary', liveEstimateSummary);
  }, [liveEstimateSummary, setValue]);

  // Replay copper slide-in animation whenever user clicks "Lock In This Estimate"
  useEffect(() => {
    if (!lockedEstimate) return;
    const id = window.requestAnimationFrame(() => setBadgeSeq((n) => n + 1));
    return () => window.cancelAnimationFrame(id);
  }, [lockedEstimate]);

  const handleMagneticMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 8;
    const dy = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 6;
    setMagnet({ x: dx, y: dy });
  }, []);

  const handleMagneticLeave = useCallback(() => {
    setMagnet({ x: 0, y: 0 });
  }, []);

  const onSubmit = async (data: InspectionBookingFormData) => {
    setSubmitting(true);
    setServerError(null);
    try {
      const response = await fetch('/api/inspections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await response.json();
      if (!response.ok || !json.ok) {
        setServerError(json.error || 'Please check your details and try again.');
        return;
      }

      const receipt: BookingReceipt = json.booking;
      setLocalReceipt(receipt);
      setLastBookingReceipt(receipt);
      trackEvent('inspection_booked', {
        referenceId: receipt.referenceId,
        serviceNeeded: receipt.serviceNeeded,
      });
      if (onSuccess) onSuccess();
    } catch {
      setServerError('Network interruption while scheduling your inspection. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (localReceipt) {
    return (
      <div
        data-testid={`${idPrefix}-booking-confirmation`}
        className="relative overflow-hidden pt-2"
      >
        {/* Printer Slot Top Hairline */}
        <div
          aria-hidden="true"
          className="mx-auto mb-1 h-1.5 w-11/12 rounded-full bg-[#050505] shadow-inner ring-1 ring-white/10"
        />

        {/* Laser-Etched Architectural Work-Order Pass */}
        <div className="receipt-printer-slide relative overflow-hidden rounded-sm border border-[#D4AF5A]/45 bg-[#0E0E0E] text-[#FFFFFF] shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
          {/* Top Laser-Etched Header Band */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#262626] bg-[#141414] px-6 py-4">
            <div className="flex items-center gap-3">
              <KingCrownMark className="h-7 w-auto shrink-0" />
              <div>
                <p className="font-mono text-[10px] font-semibold tracking-widest text-[#D4AF5A]">
                  KING OF ROOFING · WORK-ORDER PASS
                </p>
                <p className="mt-0.5 text-xs text-[#A3A3A3]">
                  42-Point Structural & FLIR Thermal Dispatch
                </p>
              </div>
            </div>
            <span className="appointment-badge-pulse inline-flex items-center gap-2 rounded-sm border border-emerald-400/45 bg-emerald-500/12 px-3 py-1 font-mono text-[11px] font-bold text-emerald-300 tabular-nums">
              <span className="dispatch-online-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
              TICKET #{localReceipt.referenceId}
            </span>
          </div>

          {/* Perforated Side Notches */}
          <span
            aria-hidden="true"
            className="absolute top-[66px] -left-2.5 h-5 w-5 rounded-full border border-[#262626] bg-[#141414]"
          />
          <span
            aria-hidden="true"
            className="absolute top-[66px] -right-2.5 h-5 w-5 rounded-full border border-[#262626] bg-[#141414]"
          />

          <div className="p-6 sm:p-7">
            <div className="flex items-start gap-4">
              {/* Animated SVG Checkmark Draw */}
              <div className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-500/10">
                <svg
                  viewBox="0 0 36 36"
                  fill="none"
                  className="h-9 w-9 text-emerald-400"
                  aria-hidden="true"
                >
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="svg-check-circle"
                  />
                  <path
                    d="M11.5 18.5L16 23L25 13.5"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="svg-check-mark"
                  />
                </svg>
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-[#FFFFFF]">
                  Inspection Crew & Drone Unit Locked
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#D4D4D4]">
                  Thank you, <strong className="text-white">{localReceipt.fullName}</strong>. A
                  senior King of Roofing project engineer will confirm your arrival window for{' '}
                  <span className="font-mono font-semibold text-white tabular-nums">
                    {localReceipt.preferredDate}
                  </span>{' '}
                  within 2 business hours.
                </p>
              </div>
            </div>

            {/* Laser-Etched Spec Table */}
            <div className="mt-6 space-y-2.5 border-y border-dashed border-[#262626] py-4 text-xs text-[#D4D4D4]">
              <div className="flex justify-between gap-4">
                <span className="text-[#A3A3A3]">Dispatch Reference</span>
                <span className="font-mono font-bold text-white tabular-nums">
                  {localReceipt.referenceId}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#A3A3A3]">Service Assigned</span>
                <span className="font-medium text-white">{localReceipt.serviceNeeded}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#A3A3A3]">Scheduled Date</span>
                <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                  {localReceipt.preferredDate}
                </span>
              </div>
              {localReceipt.estimateSummary && (
                <div className="flex flex-col gap-1 border-t border-[#262626] pt-2.5">
                  <span className="text-[#A3A3A3]">Attached Estimator Specification</span>
                  <span className="font-mono text-[11px] text-[#D4AF5A]">
                    {localReceipt.estimateSummary}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-[10px] tracking-wider text-slate-400">
                UNIT V-04 · FLIR THERMAL + 42-PT AUDIT
              </p>
              <button
                type="button"
                onClick={() => {
                  setLocalReceipt(null);
                  reset({
                    fullName: '',
                    phone: '',
                    email: '',
                    address: '',
                    serviceNeeded: preselectedService || 'Full Roof Replacement',
                    preferredDate: getDefaultPreferredDate(),
                    notes: '',
                    estimateSummary: liveEstimateSummary,
                  });
                }}
                className="rounded-sm border border-white/20 px-4 py-2 text-xs font-semibold text-[#FFFFFF] transition-colors hover:border-[#D4AF5A] hover:text-[#D4AF5A]"
              >
                Schedule Another Property
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeEstimate =
    lockedEstimate ??
    calculateRoofEstimate({
      propertyType: estimatorState.propertyType,
      areaSqFt: estimatorState.areaSqFt,
      pitch: estimatorState.pitch,
      material: activeRoofMaterial,
    });

  const pitchDisplay =
    activeEstimate.input.pitch === 'low'
      ? 'Low (2/12–4/12)'
      : activeEstimate.input.pitch === 'steep'
        ? 'Steep (8/12–12/12+)'
        : 'Standard (5/12–7/12)';

  const materialDisplay =
    activeEstimate.input.material === 'standing-seam'
      ? 'Standing Seam Metal'
      : activeEstimate.input.material === 'asphalt-shingle'
        ? 'Architectural Shingle'
        : activeEstimate.input.material === 'clay-tile'
          ? 'Clay Terracotta Tile'
          : 'Natural Slate';

  const priceRangeDisplay = `$${activeEstimate.minTotal.toLocaleString()} – $${activeEstimate.maxTotal.toLocaleString()}`;
  const estimateBadgeKey = lockedEstimate ? `locked-${badgeSeq}` : 'live-estimator';
  const isFormVisible = idPrefix === 'modal' || formReveal.isVisible;

  return (
    <form
      ref={formReveal.ref}
      noValidate
      data-testid={`${idPrefix}-inspection-form`}
      onSubmit={handleSubmit(onSubmit)}
      className={`${idPrefix === 'modal' ? '' : `scroll-reveal ${isFormVisible ? 'is-visible' : ''}`} space-y-4`}
    >
      {/* Animated Copper-Bordered Attached Roof Estimate Summary Badge */}
      <div
        key={estimateBadgeKey}
        data-testid={`${idPrefix}-estimate-summary-badge`}
        className={`estimate-badge-slide-in rounded-sm border p-4 transition-colors ${
          lockedEstimate
            ? 'border-[#D4AF5A] bg-[#D4AF5A]/14 shadow-[0_0_24px_rgba(212,175,90,0.22)]'
            : 'border-[#D4AF5A]/40 bg-[#D4AF5A]/10'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#FFFFFF]">
            {lockedEstimate ? (
              <Lock className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
            ) : (
              <FileText className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
            )}
            <span>Attached Roof Estimate Summary</span>
          </div>
          <span className="font-mono text-xs font-bold text-[#D4AF5A] tabular-nums">
            {priceRangeDisplay}
          </span>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-[#262626] pt-2.5 text-[11px]">
          <div>
            <span className="block text-[10px] text-[#A3A3A3]">Roof Area</span>
            <span className="font-mono font-semibold text-[#FFFFFF] tabular-nums">
              {activeEstimate.input.areaSqFt.toLocaleString()} sq. ft.
            </span>
          </div>
          <div>
            <span className="block text-[10px] text-[#A3A3A3]">Roof Pitch</span>
            <span className="font-mono font-semibold text-[#FFFFFF]">{pitchDisplay}</span>
          </div>
          <div>
            <span className="block text-[10px] text-[#A3A3A3]">Material</span>
            <span className="font-semibold text-[#FFFFFF]">{materialDisplay}</span>
          </div>
        </div>

        <p data-testid={`${idPrefix}-attached-estimate`} className="sr-only">
          {liveEstimateSummary}
        </p>
        <input type="hidden" {...register('estimateSummary')} />
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-sm border border-red-400/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200"
        >
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="group">
          <label
            htmlFor={`${idPrefix}-fullName`}
            className="block text-xs font-medium text-[#D4D4D4] transition-colors group-focus-within:text-[#D4AF5A]"
          >
            Full Name *
          </label>
          <input
            id={`${idPrefix}-fullName`}
            type="text"
            autoComplete="name"
            placeholder="Alex Morgan"
            data-testid={`${idPrefix}-input-name`}
            aria-invalid={Boolean(errors.fullName)}
            {...register('fullName')}
            className="mt-1.5 w-full rounded-sm border border-[#262626] bg-[#0E0E0E] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-slate-500 transition-all duration-200 focus:border-[#D4AF5A] focus:ring-2 focus:ring-[#D4AF5A]/25 focus:shadow-[0_0_16px_rgba(212,175,90,0.18)] focus:outline-none"
          />
          {errors.fullName && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div className="group">
          <label
            htmlFor={`${idPrefix}-phone`}
            className="block text-xs font-medium text-[#D4D4D4] transition-colors group-focus-within:text-[#D4AF5A]"
          >
            Phone Number *
          </label>
          <input
            id={`${idPrefix}-phone`}
            type="tel"
            autoComplete="tel"
            placeholder="(303) 555-0194"
            data-testid={`${idPrefix}-input-phone`}
            aria-invalid={Boolean(errors.phone)}
            {...register('phone')}
            className="mt-1.5 w-full rounded-sm border border-[#262626] bg-[#0E0E0E] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-slate-500 transition-all duration-200 focus:border-[#D4AF5A] focus:ring-2 focus:ring-[#D4AF5A]/25 focus:shadow-[0_0_16px_rgba(212,175,90,0.18)] focus:outline-none"
          />
          {errors.phone && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="group">
          <label
            htmlFor={`${idPrefix}-email`}
            className="block text-xs font-medium text-[#D4D4D4] transition-colors group-focus-within:text-[#D4AF5A]"
          >
            Email Address *
          </label>
          <input
            id={`${idPrefix}-email`}
            type="email"
            autoComplete="email"
            placeholder="alex@example.com"
            data-testid={`${idPrefix}-input-email`}
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
            className="mt-1.5 w-full rounded-sm border border-[#262626] bg-[#0E0E0E] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-slate-500 transition-all duration-200 focus:border-[#D4AF5A] focus:ring-2 focus:ring-[#D4AF5A]/25 focus:shadow-[0_0_16px_rgba(212,175,90,0.18)] focus:outline-none"
          />
          {errors.email && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="group">
          <label
            htmlFor={`${idPrefix}-preferredDate`}
            className="block text-xs font-medium text-[#D4D4D4] transition-colors group-focus-within:text-[#D4AF5A]"
          >
            Preferred Inspection Date *
          </label>
          <input
            id={`${idPrefix}-preferredDate`}
            type="date"
            data-testid={`${idPrefix}-input-date`}
            aria-invalid={Boolean(errors.preferredDate)}
            {...register('preferredDate')}
            className="mt-1.5 w-full rounded-sm border border-[#262626] bg-[#0E0E0E] px-3.5 py-2.5 font-mono text-sm text-[#FFFFFF] transition-all duration-200 focus:border-[#D4AF5A] focus:ring-2 focus:ring-[#D4AF5A]/25 focus:shadow-[0_0_16px_rgba(212,175,90,0.18)] focus:outline-none"
          />
          {errors.preferredDate && (
            <p role="alert" className="mt-1 text-xs text-red-400">
              {errors.preferredDate.message}
            </p>
          )}
        </div>
      </div>

      <div className="group">
        <label
          htmlFor={`${idPrefix}-address`}
          className="block text-xs font-medium text-[#D4D4D4] transition-colors group-focus-within:text-[#D4AF5A]"
        >
          Property Street Address & ZIP Code *
        </label>
        <input
          id={`${idPrefix}-address`}
          type="text"
          autoComplete="street-address"
          placeholder="418 Alpine Crest Rd, Denver, CO 80206"
          data-testid={`${idPrefix}-input-address`}
          aria-invalid={Boolean(errors.address)}
          {...register('address')}
          className="mt-1.5 w-full rounded-sm border border-[#262626] bg-[#0E0E0E] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-slate-500 transition-all duration-200 focus:border-[#D4AF5A] focus:ring-2 focus:ring-[#D4AF5A]/25 focus:shadow-[0_0_16px_rgba(212,175,90,0.18)] focus:outline-none"
        />
        {errors.address && (
          <p role="alert" className="mt-1 text-xs text-red-400">
            {errors.address.message}
          </p>
        )}
      </div>

      <div className="group">
        <label
          htmlFor={`${idPrefix}-serviceNeeded`}
          className="block text-xs font-medium text-[#D4D4D4] transition-colors group-focus-within:text-[#D4AF5A]"
        >
          Service Needed *
        </label>
        <select
          id={`${idPrefix}-serviceNeeded`}
          data-testid={`${idPrefix}-input-service`}
          aria-invalid={Boolean(errors.serviceNeeded)}
          {...register('serviceNeeded')}
          className="mt-1.5 w-full rounded-sm border border-[#262626] bg-[#0E0E0E] px-3.5 py-2.5 text-sm text-[#FFFFFF] transition-all duration-200 focus:border-[#D4AF5A] focus:ring-2 focus:ring-[#D4AF5A]/25 focus:shadow-[0_0_16px_rgba(212,175,90,0.18)] focus:outline-none"
        >
          {SERVICE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        {errors.serviceNeeded && (
          <p role="alert" className="mt-1 text-xs text-red-400">
            {errors.serviceNeeded.message}
          </p>
        )}
      </div>

      {/* Tactile Magnetic Submit Button with Rotating Copper Conic-Gradient Border Beam */}
      <div
        onPointerMove={handleMagneticMove}
        onPointerLeave={handleMagneticLeave}
        className="pt-2"
      >
        <div
          style={{
            transform: `translate3d(${magnet.x}px, ${magnet.y}px, 0)`,
            transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className="relative overflow-hidden rounded-sm p-[1.5px] shadow-[0_12px_32px_rgba(212,175,90,0.3)]"
        >
          {/* Rotating Conic Copper Beam Border */}
          <span aria-hidden="true" className="conic-beam-spinner pointer-events-none" />

          <button
            type="submit"
            data-testid={`${idPrefix}-submit-btn`}
            disabled={submitting}
            className="relative z-10 flex w-full items-center justify-center gap-2 overflow-hidden rounded-[2px] bg-[#D4AF5A] px-5 py-3.5 text-sm font-bold tracking-wide text-[#050505] transition-colors duration-200 hover:bg-[#E6C775] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFFFFF] disabled:opacity-90"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Dispatching Inspection Work-Order...</span>
                <span
                  aria-hidden="true"
                  className="submit-progress-sweep absolute right-0 bottom-0 left-0 h-1 bg-amber-200/90"
                />
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Lock In Free Inspection</span>
              </>
            )}
          </button>
        </div>

        <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#A3A3A3]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF5A]" aria-hidden="true" />
          <span>Zero obligation · 42-point digital photo & FLIR moisture report included</span>
        </p>
      </div>
    </form>
  );
}
