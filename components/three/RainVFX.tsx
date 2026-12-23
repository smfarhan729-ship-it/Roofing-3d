'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import type { WeatherMode } from '@/lib/roofData';

const RAIN_COUNT = 260;
const RUNOFF_COUNT = 140;

const _dummy = new THREE.Object3D();

interface RainDrop {
  x: number;
  y: number;
  z: number;
  speed: number;
  len: number;
}

interface RunoffBead {
  side: 1 | -1;
  z: number;
  progress: number; // 0 (ridge) -> 1 (eave) -> 1.45 (drip down to ground)
  speed: number;
}

interface RainVFXProps {
  weatherMode: WeatherMode;
  explodedProgress: number;
  isSoftwareGl: boolean;
}

export function RainVFX({ weatherMode, explodedProgress, isSoftwareGl }: RainVFXProps) {
  const rainRef = useRef<THREE.InstancedMesh>(null);
  const runoffRef = useRef<THREE.InstancedMesh>(null);
  const { invalidate } = useThree();

  const rainGeo = useMemo(() => new THREE.CylinderGeometry(0.008, 0.008, 0.65, 4), []);
  const rainMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#CBD5E1',
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    [],
  );

  const beadGeo = useMemo(() => new THREE.SphereGeometry(0.042, 6, 6), []);
  const beadMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#E0F2FE',
        roughness: 0.08,
        metalness: 0.2,
        transparent: true,
        opacity: 0.85,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      rainGeo.dispose();
      rainMat.dispose();
      beadGeo.dispose();
      beadMat.dispose();
    };
  }, [rainGeo, rainMat, beadGeo, beadMat]);

  const dropsRef = useRef<RainDrop[] | null>(null);
  if (dropsRef.current === null) {
    const arr: RainDrop[] = [];
    for (let i = 0; i < RAIN_COUNT; i++) {
      const s = (i * 9301 + 49297) % 233280;
      const r1 = s / 233280;
      const r2 = ((s * 17) % 233280) / 233280;
      const r3 = ((s * 31) % 233280) / 233280;
      arr.push({
        x: (r1 - 0.5) * 20,
        y: r2 * 14 + 0.5,
        z: (r3 - 0.5) * 18,
        speed: 13 + (i % 7) * 1.4,
        len: 0.75 + (i % 5) * 0.14,
      });
    }
    dropsRef.current = arr;
  }

  const beadsRef = useRef<RunoffBead[] | null>(null);
  if (beadsRef.current === null) {
    const arr: RunoffBead[] = [];
    for (let i = 0; i < RUNOFF_COUNT; i++) {
      arr.push({
        side: i % 2 === 0 ? 1 : -1,
        z: ((i / RUNOFF_COUNT) - 0.5) * 8.6,
        progress: (i * 0.173) % 1.45,
        speed: 0.55 + (i % 5) * 0.09,
      });
    }
    beadsRef.current = arr;
  }

  // Paced demand rendering for rain on software WebGL (never starves main thread)
  useEffect(() => {
    if (weatherMode !== 'rain' || !isSoftwareGl) return;
    const timer = window.setInterval(() => {
      invalidate();
    }, 140);
    return () => window.clearInterval(timer);
  }, [weatherMode, isSoftwareGl, invalidate]);

  useFrame((_, delta) => {
    if (weatherMode !== 'rain') return;
    const dt = Math.min(delta, 0.08);
    const drops = dropsRef.current;
    const beads = beadsRef.current;
    if (!drops || !beads) return;

    const rainMesh = rainRef.current;
    if (rainMesh) {
      for (let i = 0; i < RAIN_COUNT; i++) {
        const d = drops[i];
        d.y -= d.speed * dt;
        d.x -= 2.2 * dt; // Slight storm wind slant
        if (d.y < 0.1) {
          d.y = 13.5 + (i % 4) * 0.6;
          d.x = ((i * 37) % 200) / 10 - 10;
        }
        _dummy.position.set(d.x, d.y, d.z);
        _dummy.rotation.set(0, 0, -0.16);
        _dummy.scale.set(1, d.len, 1);
        _dummy.updateMatrix();
        rainMesh.setMatrixAt(i, _dummy.matrix);
      }
      rainMesh.instanceMatrix.needsUpdate = true;
    }

    const runoffMesh = runoffRef.current;
    if (runoffMesh) {
      const roofOffset = explodedProgress * 3.1;
      const ridgeY = 5.42 + roofOffset;
      const eaveY = 3.35 + roofOffset;
      const halfSpan = 3.95;

      for (let i = 0; i < RUNOFF_COUNT; i++) {
        const b = beads[i];
        b.progress += b.speed * dt;
        if (b.progress > 1.45) {
          b.progress = 0;
        }
        if (b.progress <= 1.0) {
          // Sliding & beading cleanly down the 28-degree roof slope
          const t = b.progress;
          const x = b.side * (0.18 + t * halfSpan);
          const y = THREE.MathUtils.lerp(ridgeY, eaveY, t) + 0.09;
          _dummy.position.set(x, y, b.z);
          _dummy.rotation.set(0, 0, 0);
          _dummy.scale.set(1.2, 0.55, 1.6);
        } else {
          // Shedding off the gutter/eave into crisp falling droplets
          const fallT = (b.progress - 1.0) / 0.45;
          const x = b.side * (halfSpan + 0.24 + fallT * 0.18);
          const y = Math.max(0.08, eaveY - fallT * fallT * 3.5);
          _dummy.position.set(x, y, b.z);
          _dummy.rotation.set(0, 0, 0);
          _dummy.scale.set(0.65, 1.85, 0.65);
        }
        _dummy.updateMatrix();
        runoffMesh.setMatrixAt(i, _dummy.matrix);
      }
      runoffMesh.instanceMatrix.needsUpdate = true;
    }
  });

  if (weatherMode !== 'rain') return null;

  return (
    <group name="weather-rain-vfx">
      <instancedMesh
        ref={rainRef}
        args={[rainGeo, rainMat, RAIN_COUNT]}
        frustumCulled={false}
      />
      <instancedMesh
        ref={runoffRef}
        args={[beadGeo, beadMat, RUNOFF_COUNT]}
        frustumCulled={false}
      />
    </group>
  );
}
