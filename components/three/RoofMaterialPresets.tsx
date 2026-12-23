'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { RoofMaterialId, WeatherMode } from '@/lib/roofData';
import type { ProceduralTextureSet } from './proceduralTextures';

// Roof geometry constants shared across all 5 layers
export const ROOF_LENGTH = 9.4; // Along Z
export const ROOF_HALF_SPAN = 4.1; // Horizontal run from ridge (x=0) to eave
export const ROOF_RISE = 2.18; // Vertical rise from eave to ridge
export const ROOF_SLOPE_LEN = Math.hypot(ROOF_HALF_SPAN, ROOF_RISE); // ~4.64
export const ROOF_PITCH_ANGLE = Math.atan2(ROOF_RISE, ROOF_HALF_SPAN); // ~28 deg
export const ROOF_EAVE_Y = 3.25;
export const ROOF_RIDGE_Y = ROOF_EAVE_Y + ROOF_RISE; // 5.43

interface RoofMaterialPresetsProps {
  materialId: RoofMaterialId;
  weatherMode: WeatherMode;
  textures: ProceduralTextureSet;
}

const _obj = new THREE.Object3D();
const _color = new THREE.Color();

export function RoofMaterialPresets({
  materialId,
  weatherMode,
  textures,
}: RoofMaterialPresetsProps) {
  const isWet = weatherMode === 'rain';

  // Instanced refs
  const seamRibsRef = useRef<THREE.InstancedMesh>(null);
  const shinglesRef = useRef<THREE.InstancedMesh>(null);
  const clayTilesRef = useRef<THREE.InstancedMesh>(null);
  const slateTilesRef = useRef<THREE.InstancedMesh>(null);
  const ridgeBarrelRef = useRef<THREE.InstancedMesh>(null);

  // Materials
  const materials = useMemo(() => {
    const copperMat = new THREE.MeshPhysicalMaterial({
      color: '#B86636',
      metalness: 0.86,
      roughness: 0.28,
      clearcoat: 0.22,
    });

    const standingSeamMat = new THREE.MeshPhysicalMaterial({
      color: '#FFFFFF',
      map: textures.metalSeamMap,
      roughnessMap: textures.metalSeamRoughness,
      metalness: 0.72,
      roughness: 0.34,
      clearcoat: 0.14,
      clearcoatRoughness: 0.32,
    });

    const shingleMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.shingleMap,
      bumpMap: textures.shingleBump,
      bumpScale: 0.045,
      roughness: 0.86,
      metalness: 0.03,
    });

    const clayMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.clayTileMap,
      bumpMap: textures.clayTileBump,
      bumpScale: 0.035,
      roughness: 0.7,
      metalness: 0.03,
    });

    const slateMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.slateMap,
      bumpMap: textures.slateBump,
      bumpScale: 0.04,
      roughness: 0.64,
      metalness: 0.08,
    });

    const trimDarkMat = new THREE.MeshStandardMaterial({
      color: '#1E2228',
      metalness: 0.68,
      roughness: 0.34,
    });

    return {
      copperMat,
      standingSeamMat,
      shingleMat,
      clayMat,
      slateMat,
      trimDarkMat,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  const materialsRef = useRef(materials);
  useEffect(() => {
    materialsRef.current = materials;
  }, [materials]);

  // Wet rainwater sheen response when weatherMode === 'rain'
  useEffect(() => {
    const m = materialsRef.current;
    m.standingSeamMat.roughness = isWet ? 0.14 : 0.34;
    m.standingSeamMat.clearcoat = isWet ? 0.88 : 0.14;
    m.shingleMat.roughness = isWet ? 0.34 : 0.86;
    m.clayMat.roughness = isWet ? 0.24 : 0.7;
    m.slateMat.roughness = isWet ? 0.2 : 0.64;
    m.copperMat.roughness = isWet ? 0.16 : 0.28;
  }, [isWet]);

  // Geometries
  const geos = useMemo(() => {
    const seamRib = new THREE.BoxGeometry(ROOF_SLOPE_LEN, 0.095, 0.048);
    const shingleTab = new THREE.BoxGeometry(0.48, 0.038, 0.84);
    // Half-cylinder Mediterranean barrel tile along X (slope direction)
    const clayBarrel = new THREE.CylinderGeometry(
      0.135,
      0.145,
      0.56,
      10,
      1,
      false,
      0,
      Math.PI,
    );
    clayBarrel.rotateZ(Math.PI / 2);

    const ridgeBarrel = new THREE.CylinderGeometry(
      0.15,
      0.15,
      0.46,
      10,
      1,
      false,
      0,
      Math.PI,
    );
    ridgeBarrel.rotateX(Math.PI / 2);

    const slateSlab = new THREE.BoxGeometry(0.56, 0.034, 0.62);

    return { seamRib, shingleTab, clayBarrel, ridgeBarrel, slateSlab };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geos).forEach((g) => g.dispose());
    };
  }, [geos]);

  // Populate Standing Seam Ribs (22 per side = 44)
  const seamCount = 44;
  useEffect(() => {
    if (materialId !== 'standing-seam' || !seamRibsRef.current) return;
    const mesh = seamRibsRef.current;
    const perSide = 22;
    let idx = 0;
    for (const side of [-1, 1] as const) {
      const slopeAngle = side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE;
      const midX = side * (ROOF_HALF_SPAN * 0.5);
      const midY = ROOF_EAVE_Y + ROOF_RISE * 0.5 + 0.065;
      for (let i = 0; i < perSide; i++) {
        const z = -ROOF_LENGTH / 2 + 0.2 + (i / (perSide - 1)) * (ROOF_LENGTH - 0.4);
        _obj.position.set(midX, midY, z);
        _obj.rotation.set(0, 0, slopeAngle);
        _obj.scale.set(1, 1, 1);
        _obj.updateMatrix();
        mesh.setMatrixAt(idx++, _obj.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [materialId]);

  // Populate Architectural Shingle Courses (10 rows x 11 cols x 2 sides = 220)
  const shingleCount = 220;
  useEffect(() => {
    if (materialId !== 'asphalt-shingle' || !shinglesRef.current) return;
    const mesh = shinglesRef.current;
    const rows = 10;
    const cols = 11;
    let idx = 0;
    for (const side of [-1, 1] as const) {
      const slopeAngle = side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE;
      for (let r = 0; r < rows; r++) {
        const t = (r + 0.5) / rows;
        const distFromRidge = t * ROOF_SLOPE_LEN;
        const x = side * distFromRidge * Math.cos(ROOF_PITCH_ANGLE);
        const y = ROOF_RIDGE_Y - distFromRidge * Math.sin(ROOF_PITCH_ANGLE) + 0.055 + (rows - r) * 0.002;
        const stagger = (r % 2) * 0.28;
        for (let c = 0; c < cols; c++) {
          const z =
            -ROOF_LENGTH / 2 +
            0.42 +
            (c / (cols - 1)) * (ROOF_LENGTH - 0.84) +
            (c < cols - 1 ? stagger * 0.35 : -stagger * 0.2);
          _obj.position.set(x, y, z);
          _obj.rotation.set(0, 0, slopeAngle + side * 0.03);
          _obj.scale.set(1, 1, 1);
          _obj.updateMatrix();
          mesh.setMatrixAt(idx, _obj.matrix);
          const shade = 0.78 + (((r * 13 + c * 7) % 10) / 10) * 0.26;
          _color.setRGB(shade, shade * 1.02, shade * 1.06);
          mesh.setColorAt(idx, _color);
          idx++;
        }
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [materialId]);

  // Populate Clay Terracotta Barrel Tiles (9 rows x 15 cols x 2 sides = 270)
  const clayCount = 270;
  const ridgeBarrelCount = 20;
  useEffect(() => {
    if (materialId !== 'clay-tile' || !clayTilesRef.current) return;
    const mesh = clayTilesRef.current;
    const rows = 9;
    const cols = 15;
    let idx = 0;
    for (const side of [-1, 1] as const) {
      const slopeAngle = side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE;
      for (let r = 0; r < rows; r++) {
        const t = (r + 0.5) / rows;
        const distFromRidge = t * (ROOF_SLOPE_LEN - 0.1);
        const x = side * distFromRidge * Math.cos(ROOF_PITCH_ANGLE);
        const y = ROOF_RIDGE_Y - distFromRidge * Math.sin(ROOF_PITCH_ANGLE) + 0.07;
        for (let c = 0; c < cols; c++) {
          const z = -ROOF_LENGTH / 2 + 0.32 + (c / (cols - 1)) * (ROOF_LENGTH - 0.64);
          _obj.position.set(x, y, z);
          _obj.rotation.set(0, 0, slopeAngle);
          _obj.scale.set(1, 1, 1);
          _obj.updateMatrix();
          mesh.setMatrixAt(idx, _obj.matrix);

          // Kiln-fired terracotta natural tonal richness (converted properly from sRGB hex)
          const clayPalette = ['#9A3412', '#B44318', '#C2410C', '#8C2F10', '#A83A14'];
          const pick = (r * 7 + c * 5 + (side === 1 ? 2 : 0)) % clayPalette.length;
          _color.set(clayPalette[pick]);
          mesh.setColorAt(idx, _color);
          idx++;
        }
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();

    if (ridgeBarrelRef.current) {
      const rMesh = ridgeBarrelRef.current;
      const ridgePalette = ['#9A3412', '#B44318', '#8C2F10'];
      for (let i = 0; i < ridgeBarrelCount; i++) {
        const z = -ROOF_LENGTH / 2 + 0.24 + (i / (ridgeBarrelCount - 1)) * (ROOF_LENGTH - 0.48);
        _obj.position.set(0, ROOF_RIDGE_Y + 0.11, z);
        _obj.rotation.set(0, 0, 0);
        _obj.scale.set(1, 1, 1);
        _obj.updateMatrix();
        rMesh.setMatrixAt(i, _obj.matrix);
        _color.set(ridgePalette[i % ridgePalette.length]);
        rMesh.setColorAt(i, _color);
      }
      rMesh.instanceMatrix.needsUpdate = true;
      if (rMesh.instanceColor) rMesh.instanceColor.needsUpdate = true;
      rMesh.computeBoundingSphere();
    }
  }, [materialId]);

  // Populate Natural Slate Slabs (9 rows x 14 cols x 2 sides = 252)
  const slateCount = 252;
  useEffect(() => {
    if (materialId !== 'natural-slate' || !slateTilesRef.current) return;
    const mesh = slateTilesRef.current;
    const rows = 9;
    const cols = 14;
    let idx = 0;
    for (const side of [-1, 1] as const) {
      const slopeAngle = side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE;
      for (let r = 0; r < rows; r++) {
        const t = (r + 0.5) / rows;
        const distFromRidge = t * (ROOF_SLOPE_LEN - 0.06);
        const x = side * distFromRidge * Math.cos(ROOF_PITCH_ANGLE);
        const y = ROOF_RIDGE_Y - distFromRidge * Math.sin(ROOF_PITCH_ANGLE) + 0.06 + (rows - r) * 0.0025;
        const stagger = (r % 2) * 0.16;
        for (let c = 0; c < cols; c++) {
          const z =
            -ROOF_LENGTH / 2 +
            0.35 +
            (c / (cols - 1)) * (ROOF_LENGTH - 0.7) +
            (c < cols - 1 ? stagger : -stagger * 0.5);
          _obj.position.set(x, y, z);
          _obj.rotation.set(0, 0, slopeAngle + side * 0.025);
          _obj.scale.set(1, 1, 1);
          _obj.updateMatrix();
          mesh.setMatrixAt(idx, _obj.matrix);

          // Quarried slate charcoal & blue-gray variation
          const h = ((r * 19 + c * 17) % 9) / 9;
          _color.setHSL(0.59 + h * 0.03, 0.16, 0.52 + h * 0.24);
          mesh.setColorAt(idx, _color);
          idx++;
        }
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [materialId]);

  const baseColor =
    materialId === 'standing-seam'
      ? '#262B31'
      : materialId === 'clay-tile'
        ? '#7C2D12'
        : materialId === 'natural-slate'
          ? '#2D3542'
          : '#262C36';

  return (
    <group name="layer-1-weather-armor">
      {/* Continuous Weather Armor Substrate Planes (Left & Right Pitches) */}
      {([-1, 1] as const).map((side) => (
        <mesh
          key={`armor-plane-${side}`}
          position={[side * (ROOF_HALF_SPAN * 0.5), ROOF_EAVE_Y + ROOF_RISE * 0.5 + 0.02, 0]}
          rotation={[0, 0, side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE]}
          material={materialId === 'standing-seam' ? materials.standingSeamMat : undefined}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[ROOF_SLOPE_LEN, 0.045, ROOF_LENGTH]} />
          {materialId !== 'standing-seam' && (
            <meshStandardMaterial
              color={baseColor}
              roughness={isWet ? 0.2 : 0.76}
              metalness={0.06}
            />
          )}
        </mesh>
      ))}

      {/* Swappable Instanced Outer Material Geometry */}
      {materialId === 'standing-seam' && (
        <instancedMesh
          ref={seamRibsRef}
          args={[geos.seamRib, materials.standingSeamMat, seamCount]}
          castShadow
          receiveShadow
        />
      )}

      {materialId === 'asphalt-shingle' && (
        <instancedMesh
          ref={shinglesRef}
          args={[geos.shingleTab, materials.shingleMat, shingleCount]}
          castShadow
          receiveShadow
        />
      )}

      {materialId === 'clay-tile' && (
        <>
          <instancedMesh
            ref={clayTilesRef}
            args={[geos.clayBarrel, materials.clayMat, clayCount]}
            castShadow
            receiveShadow
          />
          <instancedMesh
            ref={ridgeBarrelRef}
            args={[geos.ridgeBarrel, materials.clayMat, ridgeBarrelCount]}
            castShadow
          />
        </>
      )}

      {materialId === 'natural-slate' && (
        <instancedMesh
          ref={slateTilesRef}
          args={[geos.slateSlab, materials.slateMat, slateCount]}
          castShadow
          receiveShadow
        />
      )}

      {/* Precision Ridge Cap Flashing */}
      {materialId !== 'clay-tile' && (
        <mesh
          position={[0, ROOF_RIDGE_Y + 0.08, 0]}
          material={
            materialId === 'natural-slate'
              ? materials.copperMat
              : materials.trimDarkMat
          }
          castShadow
        >
          <boxGeometry args={[0.38, 0.1, ROOF_LENGTH + 0.08]} />
        </mesh>
      )}

      {/* Gable Rake Drip Edge Flashing */}
      {([-1, 1] as const).map((zSide) =>
        ([-1, 1] as const).map((xSide) => (
          <mesh
            key={`rake-${zSide}-${xSide}`}
            position={[
              xSide * (ROOF_HALF_SPAN * 0.5),
              ROOF_EAVE_Y + ROOF_RISE * 0.5 + 0.055,
              zSide * (ROOF_LENGTH * 0.5 + 0.02),
            ]}
            rotation={[0, 0, xSide === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE]}
            material={
              materialId === 'natural-slate'
                ? materials.copperMat
                : materials.trimDarkMat
            }
          >
            <boxGeometry args={[ROOF_SLOPE_LEN + 0.06, 0.09, 0.055]} />
          </mesh>
        )),
      )}

      {/* Architectural Step & Counter Chimney Collar Flashing */}
      <mesh
        position={[-2.1, ROOF_RIDGE_Y - 0.65, -2.1]}
        material={materialId === 'natural-slate' ? materials.copperMat : materials.trimDarkMat}
        castShadow
      >
        <boxGeometry args={[1.18, 0.24, 1.18]} />
      </mesh>
    </group>
  );
}
