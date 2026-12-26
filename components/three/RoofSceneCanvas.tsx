'use client';

import React, { Component, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useRoofStore } from '@/store/useRoofStore';
import { ACT_SCROLL_ANCHORS, sampleRoofLabTimeline } from '@/lib/timeline';
import { resolveCanvasTouchAction } from '@/lib/touchGesture';
import { captureException } from '@/lib/telemetry';
import { detectSoftwareWebGL, isWebGLAvailable } from './webglUtils';
import { AtmosphericSky } from './AtmosphericSky';
import { ArchitecturalHouse } from './ArchitecturalHouse';
import { RainVFX } from './RainVFX';
import { KingCrownMark } from '../KingLogo';
import posterImage from '@/src/assets/images/architectural_house_poster_1796751543364.jpg';

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    captureException(error, { boundary: 'WebGLErrorBoundary' });
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function SceneCameraRig({
  isSoftwareGl,
  isVisible,
  is3DInteractMode,
}: {
  isSoftwareGl: boolean;
  isVisible: boolean;
  is3DInteractMode: boolean;
}) {
  const invalidate = useThree((s) => s.invalidate);
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const userInteractingRef = useRef(false);
  const lastScrollRef = useRef(-1);
  const lastActNonceRef = useRef(0);
  const activeGoalRef = useRef<{
    pos: [number, number, number];
    target: [number, number, number];
    fov: number;
  } | null>(null);

  const scrollProgress = useRoofStore((s) => s.scrollProgress);
  const cameraActRequest = useRoofStore((s) => s.cameraActRequest);

  // Trigger smooth camera choreography whenever scrollProgress or Act button changes
  useEffect(() => {
    if (!isVisible) return;

    if (cameraActRequest && cameraActRequest.nonce !== lastActNonceRef.current) {
      lastActNonceRef.current = cameraActRequest.nonce;
      userInteractingRef.current = false;
      const sample = sampleRoofLabTimeline(ACT_SCROLL_ANCHORS[cameraActRequest.act]);
      activeGoalRef.current = {
        pos: sample.position,
        target: sample.target,
        fov: sample.fov,
      };
      invalidate();
      return;
    }

    if (Math.abs(scrollProgress - lastScrollRef.current) > 0.005) {
      lastScrollRef.current = scrollProgress;
      userInteractingRef.current = false;
      const sample = sampleRoofLabTimeline(scrollProgress);
      activeGoalRef.current = {
        pos: sample.position,
        target: sample.target,
        fov: sample.fov,
      };
      invalidate();
    }
  }, [scrollProgress, cameraActRequest, isVisible, invalidate]);

  useFrame((state, delta) => {
    if (!isVisible) return;
    const dt = Math.min(delta, 0.1);
    const cam = state.camera;
    const goal = activeGoalRef.current;

    if (goal && !userInteractingRef.current) {
      _targetPos.set(goal.pos[0], goal.pos[1], goal.pos[2]);
      _targetLook.set(goal.target[0], goal.target[1], goal.target[2]);

      const lambda = isSoftwareGl ? 16 : 5.2;
      cam.position.x = THREE.MathUtils.damp(cam.position.x, _targetPos.x, lambda, dt);
      cam.position.y = THREE.MathUtils.damp(cam.position.y, _targetPos.y, lambda, dt);
      cam.position.z = THREE.MathUtils.damp(cam.position.z, _targetPos.z, lambda, dt);

      if (cam instanceof THREE.PerspectiveCamera) {
        cam.fov = THREE.MathUtils.damp(cam.fov, goal.fov, lambda, dt);
        cam.updateProjectionMatrix();
      }

      if (controlsRef.current) {
        controlsRef.current.target.x = THREE.MathUtils.damp(
          controlsRef.current.target.x,
          _targetLook.x,
          lambda,
          dt,
        );
        controlsRef.current.target.y = THREE.MathUtils.damp(
          controlsRef.current.target.y,
          _targetLook.y,
          lambda,
          dt,
        );
        controlsRef.current.target.z = THREE.MathUtils.damp(
          controlsRef.current.target.z,
          _targetLook.z,
          lambda,
          dt,
        );
        controlsRef.current.update();
      }

      const dist = cam.position.distanceTo(_targetPos);
      if (dist < (isSoftwareGl ? 0.18 : 0.04)) {
        cam.position.copy(_targetPos);
        if (controlsRef.current) {
          controlsRef.current.target.copy(_targetLook);
          controlsRef.current.update();
        }
        activeGoalRef.current = null;
      } else {
        state.invalidate();
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={is3DInteractMode}
      enableRotate={is3DInteractMode}
      enablePan={false}
      enableZoom={false}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.07}
      minDistance={8.5}
      maxDistance={23}
      minPolarAngle={0.32}
      maxPolarAngle={Math.PI / 2 - 0.08}
      onStart={() => {
        userInteractingRef.current = true;
        activeGoalRef.current = null;
      }}
      onChange={() => invalidate()}
    />
  );
}

function LightingRig({
  weatherMode,
  isSoftwareGl,
}: {
  weatherMode: 'clear' | 'rain';
  isSoftwareGl: boolean;
}) {
  const isRain = weatherMode === 'rain';
  return (
    <>
      {/* Natural Daylight Sky / Sunlit Lawn Bounce Hemisphere Fill */}
      <hemisphereLight
        args={[isRain ? '#8EA0B5' : '#D8E8F8', isRain ? '#2B362C' : '#4E633D', isRain ? 0.78 : 0.98]}
      />

      {/* Primary Natural Daylight / Soft Overcast Sun (single high-res shadow caster) */}
      <directionalLight
        position={isRain ? [10, 18, 11] : [15, 19, 13]}
        intensity={isRain ? 1.15 : 2.2}
        color={isRain ? '#C7D3E0' : '#FFF1DC'}
        castShadow={!isSoftwareGl}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={55}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />

      {/* Soft Cool Architectural Sky Fill Light to reveal shadow-side stucco & cedar detail */}
      <directionalLight
        position={[-14, 10, -10]}
        intensity={isRain ? 0.55 : 0.65}
        color="#C4D8EE"
      />

      {/* Warm 2700K Exterior Wall Sconce Accent Light next to Front Entry Door */}
      <pointLight
        position={[2.46, 2.04, 4.92]}
        intensity={isRain ? 2.4 : 1.5}
        distance={7.5}
        decay={2}
        color="#FFC278"
      />
    </>
  );
}

function RoofSceneContent({
  isSoftwareGl,
  isVisible,
  is3DInteractMode,
}: {
  isSoftwareGl: boolean;
  isVisible: boolean;
  is3DInteractMode: boolean;
}) {
  const activeRoofMaterial = useRoofStore((s) => s.activeRoofMaterial);
  const explodedViewProgress = useRoofStore((s) => s.explodedViewProgress);
  const weatherMode = useRoofStore((s) => s.weatherMode);
  const selectedHotspot = useRoofStore((s) => s.selectedHotspot);
  const setSelectedHotspot = useRoofStore((s) => s.setSelectedHotspot);
  const { invalidate } = useThree();

  // Trigger demand re-render whenever key store visuals update while visible
  useEffect(() => {
    if (isVisible) {
      invalidate();
    }
  }, [activeRoofMaterial, explodedViewProgress, weatherMode, selectedHotspot, isVisible, invalidate]);

  return (
    <>
      <AtmosphericSky weatherMode={weatherMode} />
      <LightingRig weatherMode={weatherMode} isSoftwareGl={isSoftwareGl} />
      <SceneCameraRig
        isSoftwareGl={isSoftwareGl}
        isVisible={isVisible}
        is3DInteractMode={is3DInteractMode}
      />

      <ArchitecturalHouse
        materialId={activeRoofMaterial}
        explodedProgress={explodedViewProgress}
        weatherMode={weatherMode}
        isSoftwareGl={isSoftwareGl}
        selectedHotspot={selectedHotspot}
        onSelectHotspot={setSelectedHotspot}
      />

      <RainVFX
        weatherMode={weatherMode}
        explodedProgress={explodedViewProgress}
        isSoftwareGl={isSoftwareGl}
      />

      {!isSoftwareGl && (
        <EffectComposer multisampling={0}>
          <Bloom
            intensity={0.18}
            luminanceThreshold={1.08}
            luminanceSmoothing={0.28}
            mipmapBlur
          />
          <Vignette eskil={false} offset={0.32} darkness={0.22} />
        </EffectComposer>
      )}
    </>
  );
}

function StaticRoofFallback({ reason }: { reason: string }) {
  return (
    <div
      data-testid="webgl-fallback"
      className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#050505]"
    >
      <Image
        src={posterImage}
        alt="Modern architectural residence with charcoal standing seam metal roof at golden hour"
        fill
        priority
        referrerPolicy="no-referrer"
        className="object-cover opacity-80"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/40 to-[#050505]/60" />
      <div className="relative z-10 mx-4 max-w-md border border-[#D4AF5A]/30 bg-[#050505]/92 p-6 text-center shadow-2xl">
        <KingCrownMark className="mx-auto mb-3 h-9 w-auto" />
        <p className="text-sm font-semibold text-[#FFFFFF]">
          Interactive 3D Preview Paused ({reason})
        </p>
        <p className="mt-1 text-xs text-[#A3A3A3]">
          All material specifications, cost calculations, and inspection bookings remain fully active below.
        </p>
      </div>
    </div>
  );
}

const emptySubscribe = () => () => {};
let cachedCapability: { supported: boolean; software: boolean } | null = null;
const SERVER_CAPABILITY = { supported: false, software: false };

function getClientCapability() {
  if (!cachedCapability) {
    const supported = isWebGLAvailable();
    cachedCapability = {
      supported,
      software: supported ? detectSoftwareWebGL() : false,
    };
  }
  return cachedCapability;
}

export function RoofSceneCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const capability = useSyncExternalStore(
    emptySubscribe,
    getClientCapability,
    () => SERVER_CAPABILITY,
  );
  const [contextLost, setContextLost] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const webglSupported = capability.supported;
  const isSoftwareGl = capability.software;

  const activeRoofMaterial = useRoofStore((s) => s.activeRoofMaterial);
  const weatherMode = useRoofStore((s) => s.weatherMode);
  const activeAct = useRoofStore((s) => s.activeAct);
  const isRotateMode = useRoofStore((s) => s.is3DInteractMode);
  const touchActionValue = resolveCanvasTouchAction(isRotateMode);
  const pointerEventsValue = isRotateMode ? 'auto' : 'none';

  useEffect(() => {
    if (!mounted || !containerRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [mounted]);

  // Explicitly force touchAction & pointerEvents on the WebGL canvas whenever Rotate 3D mode changes
  useEffect(() => {
    if (!mounted || !containerRef.current) return;
    const canvas = containerRef.current.querySelector('canvas');
    if (canvas) {
      canvas.style.touchAction = touchActionValue;
      canvas.style.pointerEvents = pointerEventsValue;
    }
  }, [mounted, touchActionValue, pointerEventsValue]);

  if (!mounted) {
    return (
      <div className="pointer-events-none relative h-full w-full touch-pan-y bg-[#050505]">
        <Image
          src={posterImage}
          alt="King of Roofing architectural residence preview"
          fill
          priority
          referrerPolicy="no-referrer"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505]/92 via-[#050505]/45 to-transparent" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex flex-col items-center gap-2 rounded-sm border border-[#D4AF5A]/25 bg-[#050505]/75 px-6 py-4 backdrop-blur-md">
            <KingCrownMark className="h-10 w-auto animate-pulse" />
            <span className="font-mono text-[10px] tracking-[0.28em] text-[#D4AF5A]">
              KING OF ROOFING · 3D LAB
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (!webglSupported || contextLost) {
    return (
      <StaticRoofFallback
        reason={contextLost ? 'Graphics context interrupted' : 'WebGL unavailable'}
      />
    );
  }

  return (
    <WebGLErrorBoundary fallback={<StaticRoofFallback reason="3D renderer recovered" />}>
      <div
        ref={containerRef}
        data-testid="roof-3d-canvas-container"
        data-material={activeRoofMaterial}
        data-weather={weatherMode}
        data-act={activeAct}
        data-interact-mode={isRotateMode ? 'true' : 'false'}
        style={{ touchAction: touchActionValue, pointerEvents: pointerEventsValue }}
        className={`relative h-full w-full ${isRotateMode ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none touch-pan-y'}`}
      >
        <Canvas
          shadows={!isSoftwareGl}
          dpr={isSoftwareGl ? 1 : [1, 2]}
          frameloop={isSoftwareGl ? 'demand' : 'always'}
          style={{ touchAction: touchActionValue, pointerEvents: pointerEventsValue }}
          camera={{ position: [13.8, 5.4, 15.8], fov: 38, near: 0.2, far: 160 }}
          gl={{
            antialias: !isSoftwareGl,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.02,
          }}
          onCreated={({ gl }) => {
            const dom = gl.domElement;
            const active = useRoofStore.getState().is3DInteractMode;
            dom.style.touchAction = resolveCanvasTouchAction(active);
            dom.style.pointerEvents = active ? 'auto' : 'none';
            const handleLost = (e: Event) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
            };
            dom.addEventListener('webglcontextlost', handleLost, false);
            dom.addEventListener('webglcontextrestored', handleRestored, false);
          }}
        >
          <RoofSceneContent
            isSoftwareGl={isSoftwareGl}
            isVisible={isVisible}
            is3DInteractMode={isRotateMode}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
