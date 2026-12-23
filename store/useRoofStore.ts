'use client';

import { create } from 'zustand';
import type { RoofMaterialId, WeatherMode } from '@/lib/roofData';
import type { PropertyType, RoofPitch, QuoteEstimateResult } from '@/lib/estimator';
import { calculateRoofEstimate } from '@/lib/estimator';
import type { RoofLabAct } from '@/lib/timeline';

export interface QuoteEstimatorState {
  step: 1 | 2 | 3;
  propertyType: PropertyType;
  areaSqFt: number;
  pitch: RoofPitch;
}

export interface BookingReceipt {
  referenceId: string;
  fullName: string;
  preferredDate: string;
  serviceNeeded: string;
  submittedAt: string;
  estimateSummary?: string;
}

interface RoofStoreState {
  activeRoofMaterial: RoofMaterialId;
  scrollProgress: number;
  explodedViewProgress: number;
  manualExplodeValue: number | null;
  weatherMode: WeatherMode;
  is3DInteractMode: boolean;
  selectedHotspot: string | null;
  activeAct: RoofLabAct;
  cameraActRequest: { act: RoofLabAct; nonce: number } | null;
  quoteEstimatorState: QuoteEstimatorState;
  lockedEstimate: QuoteEstimateResult | null;
  preselectedService: string;
  isInspectionModalOpen: boolean;
  lastBookingReceipt: BookingReceipt | null;

  // Actions
  setActiveRoofMaterial: (material: RoofMaterialId) => void;
  setScrollProgress: (progress: number, timelineExploded: number, act: RoofLabAct) => void;
  setManualExplodeValue: (value: number | null) => void;
  setWeatherMode: (mode: WeatherMode) => void;
  toggleWeatherMode: () => void;
  set3DInteractMode: (active: boolean) => void;
  toggle3DInteractMode: () => void;
  setSelectedHotspot: (hotspotId: string | null) => void;
  requestActFocus: (act: RoofLabAct) => void;
  setEstimatorStep: (step: 1 | 2 | 3) => void;
  setEstimatorPropertyType: (propertyType: PropertyType) => void;
  setEstimatorArea: (areaSqFt: number) => void;
  setEstimatorPitch: (pitch: RoofPitch) => void;
  lockCurrentEstimateAndBook: () => void;
  openInspectionModal: (service?: string) => void;
  closeInspectionModal: () => void;
  setLastBookingReceipt: (receipt: BookingReceipt) => void;
}

export const useRoofStore = create<RoofStoreState>((set, get) => ({
  activeRoofMaterial: 'standing-seam',
  scrollProgress: 0,
  explodedViewProgress: 0,
  manualExplodeValue: null,
  weatherMode: 'clear',
  is3DInteractMode: false,
  selectedHotspot: null,
  activeAct: 1,
  cameraActRequest: null,
  quoteEstimatorState: {
    step: 1,
    propertyType: 'residential',
    areaSqFt: 2600,
    pitch: 'standard',
  },
  lockedEstimate: null,
  preselectedService: 'Full Roof Replacement',
  isInspectionModalOpen: false,
  lastBookingReceipt: null,

  setActiveRoofMaterial: (material) => set({ activeRoofMaterial: material }),

  setScrollProgress: (progress, timelineExploded, act) =>
    set((state) => ({
      scrollProgress: progress,
      activeAct: act,
      explodedViewProgress:
        state.manualExplodeValue !== null ? state.manualExplodeValue : timelineExploded,
    })),

  setManualExplodeValue: (value) =>
    set((state) => ({
      manualExplodeValue: value,
      explodedViewProgress: value !== null ? value : state.explodedViewProgress,
      selectedHotspot: value !== null && value < 0.2 ? null : state.selectedHotspot,
    })),

  setWeatherMode: (mode) => set({ weatherMode: mode }),

  toggleWeatherMode: () =>
    set((state) => ({
      weatherMode: state.weatherMode === 'clear' ? 'rain' : 'clear',
    })),

  set3DInteractMode: (active) => set({ is3DInteractMode: active }),

  toggle3DInteractMode: () =>
    set((state) => ({
      is3DInteractMode: !state.is3DInteractMode,
    })),

  setSelectedHotspot: (hotspotId) => set({ selectedHotspot: hotspotId }),

  requestActFocus: (act) =>
    set((state) => ({
      activeAct: act,
      manualExplodeValue: act === 3 ? 1 : act === 1 ? 0 : null,
      explodedViewProgress: act === 3 ? 1 : act === 1 ? 0 : 0.08,
      selectedHotspot: act === 3 ? state.selectedHotspot ?? 'layer-1' : null,
      cameraActRequest: { act, nonce: Date.now() },
    })),

  setEstimatorStep: (step) =>
    set((state) => ({
      quoteEstimatorState: { ...state.quoteEstimatorState, step },
    })),

  setEstimatorPropertyType: (propertyType) =>
    set((state) => ({
      quoteEstimatorState: { ...state.quoteEstimatorState, propertyType },
    })),

  setEstimatorArea: (areaSqFt) =>
    set((state) => ({
      quoteEstimatorState: {
        ...state.quoteEstimatorState,
        areaSqFt: Math.min(6000, Math.max(1000, Math.round(areaSqFt))),
      },
    })),

  setEstimatorPitch: (pitch) =>
    set((state) => ({
      quoteEstimatorState: { ...state.quoteEstimatorState, pitch },
    })),

  lockCurrentEstimateAndBook: () => {
    const state = get();
    const estimate = calculateRoofEstimate({
      propertyType: state.quoteEstimatorState.propertyType,
      areaSqFt: state.quoteEstimatorState.areaSqFt,
      pitch: state.quoteEstimatorState.pitch,
      material: state.activeRoofMaterial,
    });
    set({
      lockedEstimate: estimate,
      preselectedService: 'Full Roof Replacement',
      isInspectionModalOpen: true,
    });
  },

  openInspectionModal: (service) =>
    set((state) => ({
      isInspectionModalOpen: true,
      preselectedService: service ?? state.preselectedService,
    })),

  closeInspectionModal: () => set({ isInspectionModalOpen: false }),

  setLastBookingReceipt: (receipt) => set({ lastBookingReceipt: receipt }),
}));
