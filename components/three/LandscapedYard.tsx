'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import type { WeatherMode } from '@/lib/roofData';
import type { ProceduralTextureSet } from './proceduralTextures';

interface LandscapedYardProps {
  textures: ProceduralTextureSet;
  weatherMode: WeatherMode;
  isSoftwareGl: boolean;
  concreteMaterial: THREE.MeshStandardMaterial;
  cedarMaterial: THREE.MeshStandardMaterial;
  darkMetalMaterial: THREE.MeshStandardMaterial;
}

// Sculpted boxwood shrub positions grounded in perimeter mulch beds & yard corners
const BOXWOOD_SHRUBS: { x: number; y: number; z: number; scale: number; rot: number }[] = [
  // Front-left foundation mulch bed
  { x: -4.85, y: 0.06, z: 7.45, scale: 0.96, rot: 0.4 },
  { x: -3.55, y: 0.06, z: 7.48, scale: 0.78, rot: 1.2 },
  { x: -2.15, y: 0.06, z: 7.44, scale: 0.9, rot: 2.1 },
  { x: -1.0, y: 0.06, z: 7.42, scale: 0.72, rot: 0.7 },
  // Front-right foundation mulch bed
  { x: 3.55, y: 0.06, z: 7.44, scale: 0.84, rot: 1.7 },
  { x: 4.95, y: 0.06, z: 7.46, scale: 0.98, rot: 2.8 },
  // East garden mulch bed (outside French-drain gravel border)
  { x: 6.72, y: 0.06, z: 5.5, scale: 0.88, rot: 0.9 },
  { x: 6.76, y: 0.06, z: 3.55, scale: 0.78, rot: 2.4 },
  { x: 6.7, y: 0.06, z: 1.65, scale: 0.94, rot: 1.1 },
  { x: 6.75, y: 0.06, z: -0.45, scale: 0.76, rot: 0.3 },
  { x: 6.72, y: 0.06, z: -2.45, scale: 0.9, rot: 1.9 },
  { x: 6.7, y: 0.06, z: -4.45, scale: 0.98, rot: 2.7 },
  // West bed alongside driveway
  { x: -6.68, y: 0.06, z: 4.8, scale: 0.82, rot: 1.3 },
  { x: -6.68, y: 0.06, z: 2.2, scale: 0.78, rot: 2.2 },
  { x: -6.7, y: 0.06, z: -0.5, scale: 0.9, rot: 0.6 },
  { x: -6.68, y: 0.06, z: -3.2, scale: 0.88, rot: 1.8 },
  { x: -6.65, y: 0.06, z: -5.2, scale: 0.96, rot: 2.9 },
  // Rear foundation border
  { x: -3.6, y: 0.06, z: -6.72, scale: 0.96, rot: 0.5 },
  { x: -1.1, y: 0.06, z: -6.74, scale: 0.84, rot: 1.6 },
  { x: 1.5, y: 0.06, z: -6.7, scale: 0.92, rot: 2.3 },
  { x: 4.1, y: 0.06, z: -6.74, scale: 0.88, rot: 0.9 },
  // Fence-line & yard accent boxwood clusters
  { x: -12.6, y: 0.0, z: 8.4, scale: 1.15, rot: 0.8 },
  { x: -12.4, y: 0.0, z: 10.1, scale: 0.88, rot: 2.1 },
  { x: 11.4, y: 0.0, z: 7.9, scale: 1.08, rot: 1.4 },
  { x: 12.6, y: 0.0, z: 6.5, scale: 0.86, rot: 2.6 },
  { x: 12.2, y: 0.0, z: -6.8, scale: 1.18, rot: 0.4 },
  { x: 9.8, y: 0.0, z: -9.8, scale: 1.05, rot: 1.5 },
  { x: -9.6, y: 0.0, z: -9.7, scale: 1.12, rot: 2.2 },
];

// Feathery ornamental fountain-grass tufts placed rhythmically in mulch beds & walkway flanks
const ORNAMENTAL_GRASS_CLUMPS: { x: number; y: number; z: number; scale: number; rot: number }[] = [
  { x: -4.2, y: 0.06, z: 7.72, scale: 1.0, rot: 0.2 },
  { x: -2.8, y: 0.06, z: 7.75, scale: 0.92, rot: 1.1 },
  { x: -0.25, y: 0.06, z: 7.58, scale: 0.88, rot: 0.6 },
  { x: 3.05, y: 0.06, z: 7.58, scale: 0.92, rot: 1.9 },
  { x: 4.25, y: 0.06, z: 7.74, scale: 1.02, rot: 2.4 },
  { x: 6.82, y: 0.06, z: 4.5, scale: 0.95, rot: 0.8 },
  { x: 6.84, y: 0.06, z: 2.6, scale: 1.04, rot: 1.6 },
  { x: 6.82, y: 0.06, z: 0.65, scale: 0.92, rot: 2.5 },
  { x: 6.84, y: 0.06, z: -1.45, scale: 1.0, rot: 0.4 },
  { x: 6.82, y: 0.06, z: -3.45, scale: 0.96, rot: 1.3 },
  { x: 12.9, y: 0.0, z: 2.4, scale: 1.15, rot: 0.9 },
  { x: 12.8, y: 0.0, z: -2.2, scale: 1.12, rot: 2.1 },
  { x: -13.1, y: 0.0, z: -5.4, scale: 1.16, rot: 1.4 },
];

// Lush residential background trees behind the cedar privacy fence & far yard perimeter
const BACKGROUND_TREES: { x: number; z: number; scale: number; rot: number; tone: 0 | 1 | 2 }[] = [
  // Rear tree line framing the architectural roof silhouette against the daylight sky
  { x: -14.2, z: -14.6, scale: 1.32, rot: 0.4, tone: 0 },
  { x: -8.6, z: -15.4, scale: 1.45, rot: 1.7, tone: 1 },
  { x: -2.4, z: -16.2, scale: 1.18, rot: 2.5, tone: 2 },
  { x: 4.8, z: -15.6, scale: 1.38, rot: 0.9, tone: 0 },
  { x: 11.2, z: -14.8, scale: 1.52, rot: 1.3, tone: 1 },
  { x: 16.4, z: -12.6, scale: 1.28, rot: 2.2, tone: 2 },
  // East perimeter trees behind right fence
  { x: 17.8, z: -6.2, scale: 1.36, rot: 0.6, tone: 1 },
  { x: 18.2, z: 0.8, scale: 1.24, rot: 1.9, tone: 0 },
  { x: 17.6, z: 7.4, scale: 1.18, rot: 2.8, tone: 2 },
  // West perimeter trees behind left fence / driveway
  { x: -17.6, z: -8.4, scale: 1.42, rot: 1.1, tone: 1 },
  { x: -18.0, z: -1.4, scale: 1.28, rot: 2.3, tone: 0 },
  { x: -17.4, z: 6.2, scale: 1.16, rot: 0.5, tone: 2 },
];

const REAR_FENCE_POST_X = [-14.8, -12.3, -9.8, -7.4, -4.9, -2.5, 0, 2.5, 4.9, 7.4, 9.8, 12.3, 14.8];
const SIDE_FENCE_POST_Z = [-11.5, -8.8, -6.1, -3.4, -0.7, 2.0, 4.7, 7.4, 10.1];

function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Returns true if (x, z) lies inside the courtyard patio plinth, gravel French-drain border,
 * foundation mulch beds, concrete paver driveway, or cobblestone front walkway.
 */
function isHardscapeMasked(x: number, z: number): boolean {
  // House patio plinth + gravel French-drain border + wrapping foundation mulch beds
  if (x >= -7.35 && x <= 7.38 && z >= -7.32 && z <= 8.18) {
    const inFrontEntryCutout = z > 6.9 && x > 0.08 && x < 2.74;
    if (!inFrontEntryCutout) return true;
  }

  // Cobblestone front walkway + stone border curbs
  if (x >= 0.08 && x <= 2.74 && z >= 6.82 && z <= 19.2) {
    return true;
  }

  // Cobblestone connector path from driveway to front walkway
  if (x >= -7.45 && x <= 0.12 && z >= 10.1 && z <= 11.45) {
    return true;
  }

  // Concrete / stone paver driveway + flush side curbs on the west side
  if (x >= -11.58 && x <= -7.32 && z >= -2.35 && z <= 25.0) {
    return true;
  }

  return false;
}

/**
 * Computes subtle foundation & hardscape-edge ambient occlusion factor (0.68..1.0)
 * so grass blades near mulch borders, steel curbs, and cobblestone edges feel grounded.
 */
function computeFoundationAO(x: number, z: number): number {
  const dxHouse = Math.max(0, Math.abs(x) - 7.38);
  const dzHouse = Math.max(0, Math.max(-7.32 - z, z - 8.18));
  const distHouse = Math.hypot(dxHouse, dzHouse);

  const dxDrive = x < -11.58 ? -11.58 - x : x > -7.32 ? x - -7.32 : 0;
  const dzDrive = z < -2.35 ? -2.35 - z : 0;
  const distDrive = Math.hypot(dxDrive, dzDrive);

  const dxWalk = x < 0.08 ? 0.08 - x : x > 2.74 ? x - 2.74 : 0;
  const dzWalk = z < 6.82 ? 6.82 - z : z > 19.2 ? z - 19.2 : 0;
  const distWalk = Math.hypot(dxWalk, dzWalk);

  const nearest = Math.min(distHouse, distDrive, distWalk);
  const t = Math.min(1, nearest / 1.45);
  return 0.68 + 0.32 * t;
}

/**
 * Builds a tapered, gently arched 3D grass blade geometry with baked root-to-tip
 * vertex colors (#1E3A12 root -> #659B38 sun-kissed tip).
 */
function createGrassBladeGeometry(): THREE.BufferGeometry {
  const positions = new Float32Array([
    -0.024, 0.0, 0.0,
     0.024, 0.0, 0.0,
    -0.015, 0.54, 0.028,
     0.015, 0.54, 0.028,
     0.0,   1.0,  0.095,
  ]);

  const indices = new Uint16Array([
    0, 1, 2,
    1, 3, 2,
    2, 3, 4,
  ]);

  const normals = new Float32Array([
    -0.18, 0.92, 0.34,
     0.18, 0.92, 0.34,
    -0.14, 0.88, 0.45,
     0.14, 0.88, 0.45,
     0.0,  0.78, 0.62,
  ]);

  const rootColor = new THREE.Color('#1E3A12');
  const midColor = new THREE.Color('#3F6E24');
  const tipColor = new THREE.Color('#659B38');

  const colors = new Float32Array([
    rootColor.r, rootColor.g, rootColor.b,
    rootColor.r, rootColor.g, rootColor.b,
    midColor.r,  midColor.g,  midColor.b,
    midColor.r,  midColor.g,  midColor.b,
    tipColor.r,  tipColor.g,  tipColor.b,
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(new THREE.BufferAttribute(indices, 1));
  return geo;
}

function createLawnTerrainGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CircleGeometry(56, 72);
  geo.rotateX(-Math.PI / 2);
  return geo;
}

export function LandscapedYard({
  textures,
  weatherMode,
  isSoftwareGl,
  concreteMaterial,
  cedarMaterial,
  darkMetalMaterial,
}: LandscapedYardProps) {
  const invalidate = useThree((s) => s.invalidate);
  const grassMeshRef = useRef<THREE.InstancedMesh>(null);
  const windUniformsRef = useRef<{
    uTime: { value: number };
    uWindStrength: { value: number };
    uWindSpeed: { value: number };
  } | null>(null);

  // 20,000 blades on GPU / mobile, scaled cleanly on CPU software WebGL
  const bladeCount = isSoftwareGl ? 4500 : 20000;

  const terrainGeo = useMemo(() => createLawnTerrainGeometry(), []);
  const bladeGeo = useMemo(() => createGrassBladeGeometry(), []);

  // Shared materials for landscaped yard hardscape, foliage & privacy fence
  const yardMats = useMemo(() => {
    const lawnTerrain = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.lawnMap,
      bumpMap: textures.lawnBump,
      bumpScale: 0.045,
      roughnessMap: textures.lawnRoughness,
      roughness: 0.94,
      metalness: 0.0,
    });

    const patioSlab = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.patioSlabMap,
      bumpMap: textures.patioSlabBump,
      bumpScale: 0.028,
      roughness: 0.85,
      metalness: 0.02,
    });

    const gravel = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.gravelMap,
      bumpMap: textures.gravelBump,
      bumpScale: 0.055,
      roughness: 0.94,
      metalness: 0.02,
    });

    const cobble = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.cobbleMap,
      bumpMap: textures.cobbleBump,
      bumpScale: 0.042,
      roughness: 0.87,
      metalness: 0.02,
    });

    const paverDriveway = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.paverMap,
      bumpMap: textures.paverBump,
      bumpScale: 0.035,
      roughness: 0.86,
      metalness: 0.03,
    });

    const mulch = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.mulchMap,
      bumpMap: textures.mulchBump,
      bumpScale: 0.05,
      roughness: 0.97,
      metalness: 0.0,
    });

    const fenceWood = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.fenceMap,
      bumpMap: textures.fenceBump,
      bumpScale: 0.036,
      roughness: 0.78,
      metalness: 0.02,
    });

    const boxwoodDark = new THREE.MeshStandardMaterial({
      color: '#2B4E22',
      roughness: 0.88,
      metalness: 0.02,
    });

    const boxwoodLight = new THREE.MeshStandardMaterial({
      color: '#416E30',
      roughness: 0.84,
      metalness: 0.02,
    });

    const ornamentalGrass = new THREE.MeshStandardMaterial({
      color: '#7B8A49',
      roughness: 0.86,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const ornamentalPlume = new THREE.MeshStandardMaterial({
      color: '#C7B888',
      roughness: 0.92,
      metalness: 0.0,
    });

    const treeBark = new THREE.MeshStandardMaterial({
      color: '#4A3B2F',
      roughness: 0.95,
      metalness: 0.0,
    });

    const canopyDeep = new THREE.MeshStandardMaterial({
      color: '#2B4D25',
      roughness: 0.9,
      metalness: 0.0,
    });

    const canopyMid = new THREE.MeshStandardMaterial({
      color: '#3D6832',
      roughness: 0.88,
      metalness: 0.0,
    });

    const canopySunlit = new THREE.MeshStandardMaterial({
      color: '#537E3D',
      roughness: 0.86,
      metalness: 0.0,
    });

    const grassBlades = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      vertexColors: true,
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });

    grassBlades.onBeforeCompile = (shader) => {
      const u = {
        uTime: { value: 0 },
        uWindStrength: { value: 0.068 },
        uWindSpeed: { value: 1.65 },
      };
      shader.uniforms.uTime = u.uTime;
      shader.uniforms.uWindStrength = u.uWindStrength;
      shader.uniforms.uWindSpeed = u.uWindSpeed;
      windUniformsRef.current = u;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uTime;
          uniform float uWindStrength;
          uniform float uWindSpeed;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          #ifdef USE_INSTANCING
            vec4 instPos = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            float tipFlex = clamp(position.y, 0.0, 1.0);
            tipFlex = tipFlex * tipFlex;
            float waveA = sin(instPos.x * 0.42 + instPos.z * 0.28 + uTime * uWindSpeed);
            float waveB = sin(instPos.x * 0.85 - instPos.z * 0.62 + uTime * (uWindSpeed * 1.65));
            float sway = (waveA * 0.68 + waveB * 0.32) * uWindStrength * tipFlex;
            transformed.x += sway;
            transformed.z += sway * 0.45;
            transformed.y -= abs(sway) * 0.14;
          #endif`,
        );
    };
    grassBlades.customProgramCacheKey = () => 'vanguard-grass-wind-v1';

    return {
      lawnTerrain,
      patioSlab,
      gravel,
      cobble,
      paverDriveway,
      mulch,
      fenceWood,
      boxwoodDark,
      boxwoodLight,
      ornamentalGrass,
      ornamentalPlume,
      treeBark,
      canopyDeep,
      canopyMid,
      canopySunlit,
      grassBlades,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      terrainGeo.dispose();
      bladeGeo.dispose();
      Object.values(yardMats).forEach((m) => m.dispose());
    };
  }, [terrainGeo, bladeGeo, yardMats]);

  // Populate single GPU-instanced grass blade field with natural masking, tinting & foundation AO
  useEffect(() => {
    const mesh = grassMeshRef.current;
    if (!mesh) return;

    const rand = seededRandom(2026);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();
    const palette = [
      new THREE.Color('#D6E8B8'),
      new THREE.Color('#BBD49E'),
      new THREE.Color('#A7C48B'),
      new THREE.Color('#E3DDA8'),
      new THREE.Color('#9EC084'),
    ];

    let placed = 0;
    let attempts = 0;
    const maxAttempts = bladeCount * 5;

    while (placed < bladeCount && attempts < maxAttempts) {
      attempts++;

      const isHeroZone = rand() < 0.78;
      let x: number;
      let z: number;

      if (isHeroZone) {
        x = (rand() - 0.5) * 34;
        z = -13 + rand() * 33;
      } else {
        const angle = rand() * Math.PI * 2;
        const radius = 14 + Math.sqrt(rand()) * 14;
        x = Math.cos(angle) * radius;
        z = Math.sin(angle) * radius + 1.5;
      }

      if (isHardscapeMasked(x, z)) continue;

      const ao = computeFoundationAO(x, z);
      const edgeTrim = 0.78 + 0.22 * Math.min(1, (ao - 0.68) / 0.32);
      const heightScale = (0.17 + rand() * 0.21) * edgeTrim;
      const widthScale = 0.8 + rand() * 0.55;

      dummy.position.set(x, 0.0, z);
      dummy.rotation.set(
        (rand() - 0.5) * 0.28,
        rand() * Math.PI * 2,
        (rand() - 0.5) * 0.24,
      );
      dummy.scale.set(widthScale, heightScale, widthScale);
      dummy.updateMatrix();
      mesh.setMatrixAt(placed, dummy.matrix);

      const patchWave = 0.5 + 0.5 * Math.sin(x * 0.32 + Math.cos(z * 0.27) * 1.8);
      const baseTint = palette[Math.floor(rand() * palette.length)];
      tint.copy(baseTint);
      const brightness = (0.86 + patchWave * 0.2) * ao;
      tint.multiplyScalar(brightness);
      mesh.setColorAt(placed, tint);

      placed++;
    }

    mesh.count = placed;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
    invalidate();
  }, [bladeCount, invalidate]);

  // Animate lightweight GPU wind-wave uniforms synced with Clear / Storm weather mode
  useFrame((_, delta) => {
    const u = windUniformsRef.current;
    if (!u) return;
    const dt = Math.min(delta, 0.08);
    const isStorm = weatherMode === 'rain';
    const targetStrength = isStorm ? 0.22 : 0.068;
    const targetSpeed = isStorm ? 4.35 : 1.65;

    u.uWindStrength.value = THREE.MathUtils.damp(u.uWindStrength.value, targetStrength, 3.2, dt);
    u.uWindSpeed.value = THREE.MathUtils.damp(u.uWindSpeed.value, targetSpeed, 3.2, dt);
    u.uTime.value += dt;
  });

  const canopyMaterials = [yardMats.canopyDeep, yardMats.canopyMid, yardMats.canopySunlit];

  return (
    <group name="architectural-landscaped-yard">
      {/* 1. Rich Multi-Toned Procedural Organic Lawn Terrain */}
      <mesh
        geometry={terrainGeo}
        material={yardMats.lawnTerrain}
        position={[0, 0, 0]}
        receiveShadow
      />

      {/* Soft Grounded Ambient Occlusion Shadow Disc beneath the residence */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0.4]}>
        <planeGeometry args={[18.8, 19.2]} />
        <meshBasicMaterial
          map={textures.contactShadowMap}
          transparent
          opacity={0.48}
          depthWrite={false}
        />
      </mesh>

      {/* 2. Single GPU-Instanced 3D Grass Blade Field (60fps mobile optimized) */}
      <instancedMesh
        ref={grassMeshRef}
        args={[bladeGeo, yardMats.grassBlades, bladeCount]}
        frustumCulled={false}
        castShadow={false}
        receiveShadow={true}
      />

      {/* 3. Large-Format Concrete Patio Slabs with Expansion Joints + Two Entry Steps */}
      <mesh position={[0, 0.14, 0.35]} material={yardMats.patioSlab} receiveShadow castShadow>
        <boxGeometry args={[10.8, 0.28, 11.7]} />
      </mesh>
      <mesh position={[0, 0.035, 0.35]} material={darkMetalMaterial} receiveShadow>
        <boxGeometry args={[10.94, 0.07, 11.84]} />
      </mesh>

      {/* Two Concrete Architectural Entry Steps Descending to Front Walkway */}
      <group name="concrete-entry-steps">
        <mesh position={[1.41, 0.095, 6.46]} material={yardMats.patioSlab} castShadow receiveShadow>
          <boxGeometry args={[2.76, 0.19, 0.56]} />
        </mesh>
        <mesh position={[1.41, 0.048, 6.82]} material={yardMats.patioSlab} castShadow receiveShadow>
          <boxGeometry args={[2.76, 0.096, 0.52]} />
        </mesh>
      </group>

      {/* 4. Crushed Gravel French-Drain Border Edged with Dark Steel Curbing */}
      <group name="french-drain-gravel-border">
        {/* East gravel apron */}
        <mesh position={[5.76, 0.03, 0.35]} material={yardMats.gravel} receiveShadow>
          <boxGeometry args={[0.64, 0.06, 13.0]} />
        </mesh>
        <mesh position={[6.09, 0.04, 0.35]} material={darkMetalMaterial}>
          <boxGeometry args={[0.045, 0.08, 13.08]} />
        </mesh>
        {/* West gravel apron */}
        <mesh position={[-5.76, 0.03, 0.35]} material={yardMats.gravel} receiveShadow>
          <boxGeometry args={[0.64, 0.06, 13.0]} />
        </mesh>
        <mesh position={[-6.09, 0.04, 0.35]} material={darkMetalMaterial}>
          <boxGeometry args={[0.045, 0.08, 13.08]} />
        </mesh>
        {/* Rear gravel apron */}
        <mesh position={[0, 0.03, -5.84]} material={yardMats.gravel} receiveShadow>
          <boxGeometry args={[12.16, 0.06, 0.64]} />
        </mesh>
        <mesh position={[0, 0.04, -6.17]} material={darkMetalMaterial}>
          <boxGeometry args={[12.22, 0.08, 0.045]} />
        </mesh>
        {/* Front-left gravel apron */}
        <mesh position={[-2.96, 0.03, 6.53]} material={yardMats.gravel} receiveShadow>
          <boxGeometry args={[5.98, 0.06, 0.64]} />
        </mesh>
        <mesh position={[-2.96, 0.04, 6.86]} material={darkMetalMaterial}>
          <boxGeometry args={[6.04, 0.08, 0.045]} />
        </mesh>
        {/* Front-right gravel apron */}
        <mesh position={[4.44, 0.03, 6.53]} material={yardMats.gravel} receiveShadow>
          <boxGeometry args={[3.28, 0.06, 0.64]} />
        </mesh>
        <mesh position={[4.44, 0.04, 6.86]} material={darkMetalMaterial}>
          <boxGeometry args={[3.34, 0.08, 0.045]} />
        </mesh>
      </group>

      {/* 5. Dark Bark Mulch Flower Beds Hugging the French-Drain Steel Curbing */}
      {/* Front-Left Mulch Bed */}
      <group position={[-3.02, 0, 7.5]}>
        <mesh position={[0, 0.035, 0]} material={yardMats.mulch} receiveShadow>
          <boxGeometry args={[6.18, 0.07, 1.24]} />
        </mesh>
        <mesh position={[0, 0.04, 0.64]} material={darkMetalMaterial}>
          <boxGeometry args={[6.24, 0.08, 0.045]} />
        </mesh>
      </group>

      {/* Front-Right Mulch Bed */}
      <group position={[4.46, 0, 7.5]}>
        <mesh position={[0, 0.035, 0]} material={yardMats.mulch} receiveShadow>
          <boxGeometry args={[3.42, 0.07, 1.24]} />
        </mesh>
        <mesh position={[0, 0.04, 0.64]} material={darkMetalMaterial}>
          <boxGeometry args={[3.48, 0.08, 0.045]} />
        </mesh>
      </group>

      {/* East Panoramic Garden Mulch Bed */}
      <group position={[6.72, 0, 0.42]}>
        <mesh position={[0, 0.035, 0]} material={yardMats.mulch} receiveShadow>
          <boxGeometry args={[1.22, 0.07, 15.4]} />
        </mesh>
        <mesh position={[0.63, 0.04, 0]} material={darkMetalMaterial}>
          <boxGeometry args={[0.045, 0.08, 15.48]} />
        </mesh>
      </group>

      {/* West Foundation Mulch Bed (between French-drain border & paver driveway) */}
      <group position={[-6.7, 0, 0.42]}>
        <mesh position={[0, 0.035, 0]} material={yardMats.mulch} receiveShadow>
          <boxGeometry args={[1.18, 0.07, 15.4]} />
        </mesh>
        <mesh position={[-0.61, 0.04, 0]} material={darkMetalMaterial}>
          <boxGeometry args={[0.045, 0.08, 15.48]} />
        </mesh>
      </group>

      {/* Rear Foundation Mulch Bed */}
      <group position={[0, 0, -6.74]}>
        <mesh position={[0, 0.035, 0]} material={yardMats.mulch} receiveShadow>
          <boxGeometry args={[12.22, 0.07, 1.1]} />
        </mesh>
        <mesh position={[0, 0.04, -0.57]} material={darkMetalMaterial}>
          <boxGeometry args={[12.3, 0.08, 0.045]} />
        </mesh>
      </group>

      {/* 6. Cobblestone Front Walkway & Garden Connector Path */}
      <group name="cobblestone-front-walkway">
        {/* Main cobblestone path from entry steps out through the front lawn */}
        <mesh position={[1.41, 0.036, 13.0]} material={yardMats.cobble} receiveShadow>
          <boxGeometry args={[2.32, 0.072, 12.1]} />
        </mesh>
        {/* Crisp light-concrete soldier curbs framing cobblestone path */}
        <mesh position={[0.19, 0.044, 13.0]} material={concreteMaterial} receiveShadow>
          <boxGeometry args={[0.12, 0.088, 12.1]} />
        </mesh>
        <mesh position={[2.63, 0.044, 13.0]} material={concreteMaterial} receiveShadow>
          <boxGeometry args={[0.12, 0.088, 12.1]} />
        </mesh>

        {/* Cobblestone garden link connecting paver driveway to entry walkway */}
        <mesh position={[-3.68, 0.036, 10.78]} material={yardMats.cobble} receiveShadow>
          <boxGeometry args={[7.56, 0.072, 1.12]} />
        </mesh>
        <mesh position={[-3.68, 0.042, 10.18]} material={concreteMaterial} receiveShadow>
          <boxGeometry args={[7.56, 0.084, 0.09]} />
        </mesh>
        <mesh position={[-3.68, 0.042, 11.38]} material={concreteMaterial} receiveShadow>
          <boxGeometry args={[7.56, 0.084, 0.09]} />
        </mesh>
      </group>

      {/* 7. Architectural Concrete / Stone Paver Driveway + Flush Curb Runners */}
      <group name="paver-driveway" position={[-9.45, 0, 11.2]}>
        <mesh position={[0, 0.035, 0]} material={yardMats.paverDriveway} receiveShadow>
          <boxGeometry args={[3.95, 0.07, 26.8]} />
        </mesh>
        <mesh position={[-2.04, 0.045, 0]} material={concreteMaterial} receiveShadow>
          <boxGeometry args={[0.14, 0.09, 26.8]} />
        </mesh>
        <mesh position={[2.04, 0.045, 0]} material={concreteMaterial} receiveShadow>
          <boxGeometry args={[0.14, 0.09, 26.8]} />
        </mesh>
      </group>

      {/* 8. Sculpted Boxwood Shrubs along Mulch Beds & Yard Perimeter */}
      {BOXWOOD_SHRUBS.map((shrub, idx) => (
        <group
          key={`boxwood-${idx}`}
          position={[shrub.x, shrub.y, shrub.z]}
          rotation={[0, shrub.rot, 0]}
          scale={shrub.scale}
        >
          <mesh
            position={[0, 0.34, 0]}
            material={yardMats.boxwoodDark}
            castShadow={!isSoftwareGl}
            receiveShadow
          >
            <dodecahedronGeometry args={[0.42, 1]} />
          </mesh>
          <mesh
            position={[0.24, 0.28, 0.16]}
            material={yardMats.boxwoodLight}
            castShadow={!isSoftwareGl}
            receiveShadow
          >
            <dodecahedronGeometry args={[0.31, 1]} />
          </mesh>
          <mesh
            position={[-0.22, 0.26, -0.14]}
            material={yardMats.boxwoodLight}
            receiveShadow
          >
            <dodecahedronGeometry args={[0.28, 1]} />
          </mesh>
        </group>
      ))}

      {/* 9. Ornamental Fountain-Grass Tufts in Mulch Beds & Perimeter */}
      {ORNAMENTAL_GRASS_CLUMPS.map((clump, idx) => (
        <group
          key={`ornamental-grass-${idx}`}
          position={[clump.x, clump.y, clump.z]}
          rotation={[0, clump.rot, 0]}
          scale={clump.scale}
        >
          {[0, 0.78, 1.57, 2.36, 3.14, 3.92, 4.71, 5.5].map((ang, bIdx) => (
            <mesh
              key={`tuft-${bIdx}`}
              position={[Math.cos(ang) * 0.12, 0.34, Math.sin(ang) * 0.12]}
              rotation={[Math.sin(ang) * 0.42, ang, -Math.cos(ang) * 0.42]}
              material={bIdx % 3 === 0 ? yardMats.ornamentalPlume : yardMats.ornamentalGrass}
            >
              <coneGeometry args={[0.048, 0.78, 4]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 10. Architectural Cedar Courtyard Accent Planters (grounded on patio plinth y=0.28) */}
      {[
        [-4.55, 0.28, 4.35],
        [4.55, 0.28, 4.05],
      ].map(([px, py, pz], idx) => (
        <group key={`deck-planter-${idx}`} position={[px, py, pz]}>
          <mesh position={[0, 0.22, 0]} material={cedarMaterial} castShadow receiveShadow>
            <boxGeometry args={[1.05, 0.44, 1.55]} />
          </mesh>
          <mesh position={[0, 0.45, 0]} material={yardMats.mulch}>
            <boxGeometry args={[0.92, 0.04, 1.42]} />
          </mesh>
          <mesh position={[0, 0.82, -0.25]} material={yardMats.boxwoodDark} castShadow>
            <dodecahedronGeometry args={[0.36, 1]} />
          </mesh>
          <mesh position={[0.1, 0.72, 0.32]} material={yardMats.boxwoodLight} castShadow>
            <dodecahedronGeometry args={[0.28, 1]} />
          </mesh>
        </group>
      ))}

      {/* 11. Wooden Cedar Privacy Fence Framing Rear & Side Property Lines */}
      <group name="cedar-privacy-fence">
        {/* Rear fence panels + top cap rail (z = -11.5) */}
        <mesh position={[0, 0.96, -11.5]} material={yardMats.fenceWood} castShadow={!isSoftwareGl} receiveShadow>
          <boxGeometry args={[29.6, 1.92, 0.08]} />
        </mesh>
        <mesh position={[0, 1.94, -11.5]} material={cedarMaterial} castShadow={!isSoftwareGl}>
          <boxGeometry args={[29.74, 0.07, 0.16]} />
        </mesh>
        {REAR_FENCE_POST_X.map((fx) => (
          <mesh key={`rfp-${fx}`} position={[fx, 0.98, -11.46]} material={cedarMaterial} receiveShadow>
            <boxGeometry args={[0.14, 1.98, 0.14]} />
          </mesh>
        ))}

        {/* East side fence (x = +14.8, z = -11.5 -> +10.1) */}
        <mesh position={[14.8, 0.96, -0.7]} material={yardMats.fenceWood} castShadow={!isSoftwareGl} receiveShadow>
          <boxGeometry args={[0.08, 1.92, 21.6]} />
        </mesh>
        <mesh position={[14.8, 1.94, -0.7]} material={cedarMaterial} castShadow={!isSoftwareGl}>
          <boxGeometry args={[0.16, 0.07, 21.74]} />
        </mesh>
        {SIDE_FENCE_POST_Z.map((fz) => (
          <mesh key={`efp-${fz}`} position={[14.76, 0.98, fz]} material={cedarMaterial} receiveShadow>
            <boxGeometry args={[0.14, 1.98, 0.14]} />
          </mesh>
        ))}

        {/* West side fence (x = -14.8, z = -11.5 -> +10.1) */}
        <mesh position={[-14.8, 0.96, -0.7]} material={yardMats.fenceWood} castShadow={!isSoftwareGl} receiveShadow>
          <boxGeometry args={[0.08, 1.92, 21.6]} />
        </mesh>
        <mesh position={[-14.8, 1.94, -0.7]} material={cedarMaterial} castShadow={!isSoftwareGl}>
          <boxGeometry args={[0.16, 0.07, 21.74]} />
        </mesh>
        {SIDE_FENCE_POST_Z.map((fz) => (
          <mesh key={`wfp-${fz}`} position={[-14.76, 0.98, fz]} material={cedarMaterial} receiveShadow>
            <boxGeometry args={[0.14, 1.98, 0.14]} />
          </mesh>
        ))}
      </group>

      {/* 12. Lush Background Residential Trees Framing the Horizon */}
      <group name="background-trees">
        {BACKGROUND_TREES.map((tree, idx) => {
          const primaryMat = canopyMaterials[tree.tone];
          const secondaryMat = canopyMaterials[(tree.tone + 1) % 3];
          return (
            <group
              key={`bg-tree-${idx}`}
              position={[tree.x, 0, tree.z]}
              rotation={[0, tree.rot, 0]}
              scale={tree.scale}
            >
              {/* Tapered Trunk */}
              <mesh position={[0, 1.85, 0]} material={yardMats.treeBark}>
                <cylinderGeometry args={[0.16, 0.28, 3.7, 7]} />
              </mesh>
              {/* Multi-Lobe Natural Foliage Canopy */}
              <mesh
                position={[0, 4.45, 0]}
                material={primaryMat}
                castShadow={!isSoftwareGl}
                receiveShadow
              >
                <dodecahedronGeometry args={[1.95, 1]} />
              </mesh>
              <mesh
                position={[1.18, 3.85, 0.65]}
                material={secondaryMat}
                receiveShadow
              >
                <dodecahedronGeometry args={[1.42, 1]} />
              </mesh>
              <mesh
                position={[-1.15, 3.92, -0.58]}
                material={secondaryMat}
                receiveShadow
              >
                <dodecahedronGeometry args={[1.38, 1]} />
              </mesh>
              <mesh
                position={[0.25, 5.65, -0.35]}
                material={yardMats.canopySunlit}
                receiveShadow
              >
                <dodecahedronGeometry args={[1.22, 1]} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}
