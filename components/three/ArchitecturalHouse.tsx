'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { ROOF_ANATOMY_LAYERS } from '@/lib/roofData';
import type { RoofMaterialId, WeatherMode } from '@/lib/roofData';
import { createProceduralTextures } from './proceduralTextures';
import {
  RoofMaterialPresets,
  ROOF_EAVE_Y,
  ROOF_HALF_SPAN,
  ROOF_LENGTH,
  ROOF_PITCH_ANGLE,
  ROOF_RIDGE_Y,
  ROOF_RISE,
  ROOF_SLOPE_LEN,
} from './RoofMaterialPresets';
import { LandscapedYard } from './LandscapedYard';

interface ArchitecturalHouseProps {
  materialId: RoofMaterialId;
  explodedProgress: number;
  weatherMode: WeatherMode;
  isSoftwareGl: boolean;
  selectedHotspot: string | null;
  onSelectHotspot: (id: string) => void;
}

const TRUSS_Z_POSITIONS = [-4.2, -3.15, -2.1, -1.05, 0, 1.05, 2.1, 3.15, 4.2];
const PERGOLA_RAFTER_X = [-0.45, -0.02, 0.41, 0.84, 1.27, 1.7, 2.13, 2.56, 2.99, 3.42];
const PERGOLA_PURLIN_Z = [4.58, 4.92, 5.26, 5.6, 5.94, 6.22];

export function ArchitecturalHouse({
  materialId,
  explodedProgress,
  weatherMode,
  isSoftwareGl,
  selectedHotspot,
  onSelectHotspot,
}: ArchitecturalHouseProps) {
  const { gl, invalidate } = useThree();
  const maxAniso = useMemo(() => gl.capabilities.getMaxAnisotropy(), [gl]);
  const textures = useMemo(() => createProceduralTextures(maxAniso), [maxAniso]);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  // Refs for the 5 exploding roof layers
  const layerRefs = useRef<(THREE.Group | null)[]>([null, null, null, null, null]);
  const currentExplodeRef = useRef(explodedProgress);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const prev = currentExplodeRef.current;
    let next = THREE.MathUtils.damp(prev, explodedProgress, 7.5, dt);
    if (Math.abs(next - explodedProgress) < 0.01) {
      next = explodedProgress;
    }
    currentExplodeRef.current = next;

    for (let i = 0; i < ROOF_ANATOMY_LAYERS.length; i++) {
      const grp = layerRefs.current[i];
      if (grp) {
        grp.position.y = ROOF_ANATOMY_LAYERS[i].explodeOffset * next;
      }
    }

    if (next !== explodedProgress) {
      invalidate();
    }
  });

  // Reusable photorealistic procedural PBR materials
  const mats = useMemo(() => {
    const stucco = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.stuccoMap,
      bumpMap: textures.stuccoBump,
      bumpScale: 0.03,
      roughnessMap: textures.stuccoRoughness,
      roughness: 0.88,
      metalness: 0.02,
    });
    const cedar = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.cedarMap,
      bumpMap: textures.cedarBump,
      bumpScale: 0.038,
      roughnessMap: textures.cedarRoughness,
      roughness: 0.65,
      metalness: 0.03,
    });
    const concrete = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.concreteMap,
      bumpMap: textures.concreteBump,
      bumpScale: 0.032,
      roughness: 0.9,
      metalness: 0.02,
    });
    const brick = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.brickMap,
      bumpMap: textures.brickBump,
      bumpScale: 0.048,
      roughness: 0.92,
      metalness: 0.02,
    });
    const darkMetal = new THREE.MeshStandardMaterial({
      color: '#1C1E21',
      roughness: 0.34,
      metalness: 0.68,
    });
    const hardwareBronze = new THREE.MeshStandardMaterial({
      color: '#3A322C',
      roughness: 0.32,
      metalness: 0.82,
    });
    const timber = new THREE.MeshStandardMaterial({
      color: '#C98A4B',
      roughness: 0.76,
      metalness: 0.02,
    });
    const gussetSteel = new THREE.MeshStandardMaterial({
      color: '#94A3B8',
      roughness: 0.35,
      metalness: 0.85,
    });
    const osb = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.osbMap,
      bumpMap: textures.osbBump,
      bumpScale: 0.03,
      roughness: 0.88,
      metalness: 0.02,
    });
    const underlayment = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.underlaymentMap,
      roughness: 0.68,
      metalness: 0.08,
    });
    const iceShield = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      map: textures.iceShieldMap,
      roughness: 0.34,
      metalness: 0.14,
    });
    const windowGlass = new THREE.MeshPhysicalMaterial({
      color: '#D2E2F2',
      roughness: 0.08,
      metalness: 0.1,
      reflectivity: 0.9,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.65,
    });
    const interiorWall = new THREE.MeshStandardMaterial({
      color: '#EBE2D4',
      roughness: 0.92,
      metalness: 0.0,
    });
    const interiorFloor = new THREE.MeshStandardMaterial({
      color: '#8F6642',
      roughness: 0.62,
      metalness: 0.04,
    });
    const sofaFabric = new THREE.MeshStandardMaterial({
      color: '#C7BEB0',
      roughness: 0.94,
      metalness: 0.0,
    });
    const pillowAccent = new THREE.MeshStandardMaterial({
      color: '#8C6244',
      roughness: 0.9,
      metalness: 0.0,
    });
    const woodAccent = new THREE.MeshStandardMaterial({
      color: '#5B402B',
      roughness: 0.58,
      metalness: 0.04,
    });
    const rugFabric = new THREE.MeshStandardMaterial({
      color: '#D8CFC2',
      roughness: 0.96,
      metalness: 0.0,
    });
    const lampGlow = new THREE.MeshStandardMaterial({
      color: '#FFF1D8',
      emissive: '#FFB95E',
      emissiveIntensity: 2.0,
      roughness: 0.2,
      metalness: 0.02,
    });
    const sconceGlow = new THREE.MeshStandardMaterial({
      color: '#FFF2DA',
      emissive: '#FFBD66',
      emissiveIntensity: 2.2,
      roughness: 0.18,
      metalness: 0.02,
    });

    return {
      stucco,
      cedar,
      concrete,
      brick,
      darkMetal,
      hardwareBronze,
      timber,
      gussetSteel,
      osb,
      underlayment,
      iceShield,
      windowGlass,
      interiorWall,
      interiorFloor,
      sofaFabric,
      pillowAccent,
      woodAccent,
      rugFabric,
      lampGlow,
      sconceGlow,
    };
  }, [textures]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  const lampGlowRef = useRef<THREE.MeshStandardMaterial>(mats.lampGlow);
  const sconceGlowRef = useRef<THREE.MeshStandardMaterial>(mats.sconceGlow);

  useEffect(() => {
    lampGlowRef.current = mats.lampGlow;
    sconceGlowRef.current = mats.sconceGlow;
  }, [mats.lampGlow, mats.sconceGlow]);

  // Warm interior lamp and exterior sconce glow subtly brighter during overcast storm mode
  useEffect(() => {
    const isRain = weatherMode === 'rain';
    lampGlowRef.current.emissiveIntensity = isRain ? 2.8 : 2.0;
    sconceGlowRef.current.emissiveIntensity = isRain ? 2.9 : 2.2;
  }, [weatherMode]);

  // Gable triangle extrusion for front & back upper wall peaks
  const gableGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-3.475, 0);
    shape.lineTo(3.475, 0);
    shape.lineTo(0, 1.88);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false });
  }, []);

  useEffect(() => {
    return () => gableGeo.dispose();
  }, [gableGeo]);

  const showHotspots = explodedProgress > 0.24;
  const isRain = weatherMode === 'rain';

  return (
    <group name="vanguard-architectural-residence" position={[0, 0, 0]}>
      {/* ================= LANDSCAPED RESIDENTIAL LAWN & HARDCAPE YARD ================= */}
      <LandscapedYard
        textures={textures}
        weatherMode={weatherMode}
        isSoftwareGl={isSoftwareGl}
        concreteMaterial={mats.concrete}
        cedarMaterial={mats.cedar}
        darkMetalMaterial={mats.darkMetal}
      />

      {/* ================= PRIMARY ARCHITECTURAL HOUSE BODY ================= */}
      <group name="house-structure" position={[0, 0.28, 0]}>
        {/* Weathered Poured-Concrete Foundation Stem Wall */}
        <mesh position={[0, 0.24, 0]} material={mats.concrete} castShadow receiveShadow>
          <boxGeometry args={[7.15, 0.48, 8.75]} />
        </mesh>

        {/* ================= FURNISHED INTERIOR ROOM (VISIBLE THROUGH REFLECTIVE GLASS) ================= */}
        <group name="furnished-interior-room">
          {/* Warm Oiled-Oak Hardwood Interior Floor */}
          <mesh position={[0, 0.51, 0]} material={mats.interiorFloor} receiveShadow>
            <boxGeometry args={[6.52, 0.04, 8.12]} />
          </mesh>
          {/* Warm Interior Plaster Ceiling */}
          <mesh position={[0, 2.92, 0]} material={mats.interiorWall}>
            <boxGeometry args={[6.52, 0.04, 8.12]} />
          </mesh>
          {/* Interior Feature Partition Wall (creates layered room depth behind glazing) */}
          <mesh position={[-0.35, 1.72, -1.55]} material={mats.interiorWall} receiveShadow>
            <boxGeometry args={[4.4, 2.4, 0.14]} />
          </mesh>
          <mesh position={[-2.95, 1.72, -1.8]} material={mats.interiorWall} receiveShadow>
            <boxGeometry args={[0.14, 2.4, 4.4]} />
          </mesh>
          <mesh position={[0.1, 1.72, 2.85]} material={mats.interiorWall} receiveShadow>
            <boxGeometry args={[0.14, 2.4, 2.4]} />
          </mesh>

          {/* Woven Cream Living Room Area Rug */}
          <mesh position={[0.45, 0.54, 0.3]} material={mats.rugFabric} receiveShadow>
            <boxGeometry args={[3.4, 0.02, 2.8]} />
          </mesh>

          {/* Low-Profile Modern Linen Sectional Sofa Silhouette */}
          <group position={[-0.75, 0.54, 0.65]}>
            {/* Main seat base */}
            <mesh position={[0, 0.22, 0]} material={mats.sofaFabric} receiveShadow>
              <boxGeometry args={[0.92, 0.36, 2.55]} />
            </mesh>
            {/* Sofa backrest */}
            <mesh position={[-0.36, 0.52, 0]} material={mats.sofaFabric} receiveShadow>
              <boxGeometry args={[0.22, 0.56, 2.55]} />
            </mesh>
            {/* Chaise extension */}
            <mesh position={[0.72, 0.22, -0.82]} material={mats.sofaFabric} receiveShadow>
              <boxGeometry args={[0.92, 0.36, 0.92]} />
            </mesh>
            {/* Warm throw pillows */}
            <mesh position={[-0.18, 0.54, -0.78]} rotation={[0, 0.2, 0.18]} material={mats.pillowAccent}>
              <boxGeometry args={[0.14, 0.32, 0.36]} />
            </mesh>
            <mesh position={[-0.18, 0.54, 0.72]} rotation={[0, -0.18, 0.16]} material={mats.pillowAccent}>
              <boxGeometry args={[0.14, 0.32, 0.36]} />
            </mesh>
          </group>

          {/* Minimalist Walnut Coffee Table */}
          <group position={[0.85, 0.54, 0.55]}>
            <mesh position={[0, 0.32, 0]} material={mats.woodAccent}>
              <boxGeometry args={[0.88, 0.06, 1.35]} />
            </mesh>
            <mesh position={[-0.34, 0.16, -0.52]} material={mats.darkMetal}>
              <boxGeometry args={[0.04, 0.32, 0.04]} />
            </mesh>
            <mesh position={[0.34, 0.16, -0.52]} material={mats.darkMetal}>
              <boxGeometry args={[0.04, 0.32, 0.04]} />
            </mesh>
            <mesh position={[-0.34, 0.16, 0.52]} material={mats.darkMetal}>
              <boxGeometry args={[0.04, 0.32, 0.04]} />
            </mesh>
            <mesh position={[0.34, 0.16, 0.52]} material={mats.darkMetal}>
              <boxGeometry args={[0.04, 0.32, 0.04]} />
            </mesh>
          </group>

          {/* Warm 2700K Architectural Standing Floor Lamp (visible through both front & east glazing) */}
          <group position={[-0.65, 0.54, 2.25]}>
            <mesh position={[0, 0.02, 0]} material={mats.darkMetal}>
              <cylinderGeometry args={[0.18, 0.2, 0.04, 14]} />
            </mesh>
            <mesh position={[0, 0.82, 0]} material={mats.darkMetal}>
              <cylinderGeometry args={[0.02, 0.02, 1.6, 8]} />
            </mesh>
            <mesh position={[0, 1.62, 0]} material={mats.lampGlow}>
              <cylinderGeometry args={[0.18, 0.24, 0.34, 16]} />
            </mesh>
          </group>

          {/* Secondary Warm Credenza Table Lamp near East Sliding Doors */}
          <group position={[1.45, 0.54, -1.12]}>
            <mesh position={[0, 0.36, 0]} material={mats.woodAccent}>
              <boxGeometry args={[1.65, 0.72, 0.45]} />
            </mesh>
            <mesh position={[0.42, 0.94, 0]} material={mats.lampGlow}>
              <cylinderGeometry args={[0.13, 0.17, 0.28, 14]} />
            </mesh>
          </group>

          {/* Warm 2700K Interior Ambient Fill Light */}
          <pointLight
            position={[0.4, 2.15, 0.85]}
            intensity={isRain ? 3.2 : 2.1}
            distance={9.5}
            decay={2}
            color="#FFC278"
          />
        </group>

        {/* ================= EXTERIOR STUCCO & CEDAR WALL SHELL (ZERO OVERLAP / ZERO Z-FIGHTING) ================= */}
        {/* Rear Solid Stucco Wall (full width x ∈ [-3.475, +3.475], z ∈ [-4.275, -4.035]) */}
        <mesh position={[0, 1.72, -4.155]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[6.95, 2.48, 0.24]} />
        </mesh>

        {/* Front Stucco Wall Segments (full width x ∈ [-3.475, +3.475], z ∈ [+4.035, +4.275]) */}
        {/* Left pier */}
        <mesh position={[-3.1475, 1.72, 4.155]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[0.655, 2.48, 0.24]} />
        </mesh>
        {/* Continuous solid stucco backing behind & beside cedar entry cladding (x ∈ [-0.48, +3.475]) */}
        <mesh position={[1.4975, 1.72, 4.155]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[3.955, 2.48, 0.24]} />
        </mesh>
        {/* Front window sill wall */}
        <mesh position={[-1.65, 0.56, 4.155]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[2.34, 0.16, 0.24]} />
        </mesh>
        {/* Front window header wall */}
        <mesh position={[-1.65, 2.77, 4.155]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[2.34, 0.38, 0.24]} />
        </mesh>

        {/* Front & Rear Stucco Gable End Wall Triangles (flush butt joint at y = 2.96, zero coplanar overlap) */}
        <mesh position={[0, 2.96, 4.035]} geometry={gableGeo} material={mats.stucco} castShadow receiveShadow />
        <mesh position={[0, 2.96, -4.275]} geometry={gableGeo} material={mats.stucco} castShadow receiveShadow />

        {/* Proud Vertical Natural Cedar Front Cladding (z ∈ [4.265, 4.325], embedded 1cm into stucco, proud 5cm forward) */}
        <mesh position={[1.57, 1.72, 4.295]} material={mats.cedar} castShadow receiveShadow>
          <boxGeometry args={[3.78, 2.46, 0.06]} />
        </mesh>

        {/* Dark Architectural Flashing & Reveal Trim Strips Sealing Cedar-to-Stucco Transitions */}
        {/* Vertical matte-black J-channel transition trim between front stucco & cedar siding (x = -0.32) */}
        <mesh position={[-0.33, 1.72, 4.298]} material={mats.darkMetal} castShadow receiveShadow>
          <boxGeometry args={[0.05, 2.48, 0.072]} />
        </mesh>
        {/* Horizontal matte-black drip-cap flashing along top edge of front cedar cladding */}
        <mesh position={[1.57, 2.96, 4.302]} material={mats.darkMetal} castShadow>
          <boxGeometry args={[3.86, 0.036, 0.082]} />
        </mesh>
        {/* Crisp matte-black architectural corner angle trim wrapping the front-east cedar corner */}
        <mesh position={[3.49, 1.72, 4.295]} material={mats.darkMetal} castShadow receiveShadow>
          <boxGeometry args={[0.085, 2.48, 0.085]} />
        </mesh>
        {/* Crisp matte-black rear-east corner transition trim where east cedar meets rear stucco */}
        <mesh position={[3.49, 1.72, -4.275]} material={mats.darkMetal} castShadow receiveShadow>
          <boxGeometry args={[0.08, 2.48, 0.08]} />
        </mesh>

        {/* East / Right Structural Wall (strictly between front & rear walls: z ∈ [-4.035, +4.035], zero corner overlap) */}
        <mesh position={[3.355, 1.72, -3.2925]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[0.24, 2.48, 1.485]} />
        </mesh>
        <mesh position={[3.355, 1.72, 2.8925]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[0.24, 2.48, 2.285]} />
        </mesh>
        <mesh position={[3.355, 2.78, -0.4]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.36, 4.3]} />
        </mesh>

        {/* Proud Vertical Natural Cedar Cladding on Full East Facade (x ∈ [3.465, 3.52], proud of structural core) */}
        {/* East rear cedar cladding */}
        <mesh position={[3.4925, 1.72, -3.4075]} material={mats.cedar} castShadow receiveShadow>
          <boxGeometry args={[0.055, 2.46, 1.715]} />
        </mesh>
        {/* East front cedar cladding (tucks cleanly into front-east dark metal corner trim) */}
        <mesh position={[3.4925, 1.72, 3.0075]} material={mats.cedar} castShadow receiveShadow>
          <boxGeometry args={[0.055, 2.46, 2.515]} />
        </mesh>
        {/* East cedar header cladding above sliding glass doors */}
        <mesh position={[3.4925, 2.775, -0.4]} material={mats.cedar} castShadow receiveShadow>
          <boxGeometry args={[0.055, 0.35, 4.3]} />
        </mesh>

        {/* West / Left Stucco Wall Segments (strictly between front & rear walls: z ∈ [-4.035, +4.035], zero corner overlap) */}
        <mesh position={[-3.355, 1.72, -2.5425]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[0.24, 2.48, 2.985]} />
        </mesh>
        <mesh position={[-3.355, 1.72, 3.1425]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[0.24, 2.48, 1.785]} />
        </mesh>
        {/* West window sill wall */}
        <mesh position={[-3.355, 0.58, 0.6]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.2, 3.3]} />
        </mesh>
        {/* West window header wall */}
        <mesh position={[-3.355, 2.75, 0.6]} material={mats.stucco} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.42, 3.3]} />
        </mesh>

        {/* ================= DETAILED CEDAR TIMBER PERGOLA OVER FRONT ENTRY ================= */}
        <group name="cedar-entry-pergola">
          {/* Two Square Cedar Timber Support Posts */}
          {[-0.22, 3.12].map((px) => (
            <group key={`pergola-post-${px}`} position={[px, 0, 5.95]}>
              {/* Square cedar post */}
              <mesh position={[0, 1.32, 0]} material={mats.cedar} castShadow receiveShadow>
                <boxGeometry args={[0.18, 2.54, 0.18]} />
              </mesh>

              {/* Black Powder-Coated Steel Base L-Bracket Shoe + Anchor Bolts */}
              <mesh position={[0, 0.03, 0]} material={mats.darkMetal} receiveShadow>
                <boxGeometry args={[0.26, 0.04, 0.26]} />
              </mesh>
              <mesh position={[-0.1, 0.14, 0]} material={mats.darkMetal}>
                <boxGeometry args={[0.025, 0.22, 0.18]} />
              </mesh>
              <mesh position={[0.1, 0.14, 0]} material={mats.darkMetal}>
                <boxGeometry args={[0.025, 0.22, 0.18]} />
              </mesh>
              {/* Visible Steel Hex Bolts on Base Bracket */}
              {[-0.045, 0.045].map((bz) => (
                <mesh
                  key={`base-bolt-${bz}`}
                  position={[0, 0.15, bz]}
                  rotation={[0, 0, Math.PI / 2]}
                  material={mats.darkMetal}
                >
                  <cylinderGeometry args={[0.014, 0.014, 0.24, 6]} />
                </mesh>
              ))}

              {/* Black Powder-Coated Steel Top Beam L-Bracket Gusset + Bolts */}
              <mesh position={[0, 2.52, -0.04]} material={mats.darkMetal}>
                <boxGeometry args={[0.22, 0.22, 0.26]} />
              </mesh>
              <mesh position={[0, 2.46, 0.1]} material={mats.darkMetal}>
                <boxGeometry args={[0.2, 0.05, 0.06]} />
              </mesh>
              {[-0.05, 0.05].map((bx) => (
                <mesh
                  key={`top-bolt-${bx}`}
                  position={[bx, 2.55, 0.1]}
                  rotation={[Math.PI / 2, 0, 0]}
                  material={mats.darkMetal}
                >
                  <cylinderGeometry args={[0.013, 0.013, 0.04, 6]} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Front Twin Cedar Carry Beam & Flush Wall Ledger Beam */}
          <mesh position={[1.45, 2.58, 5.95]} material={mats.cedar} castShadow receiveShadow>
            <boxGeometry args={[3.95, 0.22, 0.16]} />
          </mesh>
          <mesh position={[1.45, 2.58, 4.38]} material={mats.cedar} castShadow receiveShadow>
            <boxGeometry args={[3.85, 0.22, 0.12]} />
          </mesh>

          {/* 10 Deep Cedar Pergola Rafters */}
          {PERGOLA_RAFTER_X.map((rx) => (
            <mesh
              key={`pergola-rafter-${rx}`}
              position={[rx, 2.74, 5.33]}
              material={mats.cedar}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.085, 0.16, 2.1]} />
            </mesh>
          ))}

          {/* Overhead Cedar Shade Purlin Slats */}
          {PERGOLA_PURLIN_Z.map((pz) => (
            <mesh
              key={`pergola-purlin-${pz}`}
              position={[1.48, 2.845, pz]}
              material={mats.cedar}
              castShadow
            >
              <boxGeometry args={[4.12, 0.05, 0.065]} />
            </mesh>
          ))}
        </group>

        {/* ================= ARCHITECTURAL CEDAR FRONT DOOR & WARM EXTERIOR WALL SCONCE ================= */}
        <group position={[1.42, 1.38, 4.35]}>
          {/* Matte-black door jamb frame anchored cleanly into cedar cladding */}
          <mesh position={[0, 0, -0.02]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[1.28, 2.26, 0.1]} />
          </mesh>
          {/* Vertical cedar plank door leaf */}
          <mesh position={[0, 0, 0.02]} material={mats.cedar} receiveShadow>
            <boxGeometry args={[1.12, 2.16, 0.06]} />
          </mesh>
          {/* Architectural vertical matte-black pull handle */}
          <mesh position={[0.4, 0.02, 0.085]} material={mats.hardwareBronze}>
            <boxGeometry args={[0.036, 0.92, 0.04]} />
          </mesh>
          <mesh position={[0.4, 0.36, 0.06]} material={mats.darkMetal}>
            <boxGeometry args={[0.028, 0.028, 0.05]} />
          </mesh>
          <mesh position={[0.4, -0.32, 0.06]} material={mats.darkMetal}>
            <boxGeometry args={[0.028, 0.028, 0.05]} />
          </mesh>
        </group>

        {/* Warm Glowing Black Metal Exterior Wall Sconce Mounted Flush on Cedar Wall */}
        <group name="exterior-entry-sconce" position={[2.46, 1.78, 4.365]}>
          {/* Wall mounting backplate */}
          <mesh position={[0, 0, -0.03]} material={mats.darkMetal}>
            <boxGeometry args={[0.11, 0.34, 0.04]} />
          </mesh>
          {/* Sleek matte-black architectural sconce housing */}
          <mesh position={[0, 0, 0.035]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[0.12, 0.36, 0.11]} />
          </mesh>
          {/* Top & Bottom Warm 2700K Up/Down Glowing Lenses */}
          <mesh position={[0, 0.185, 0.035]} material={mats.sconceGlow}>
            <boxGeometry args={[0.095, 0.025, 0.085]} />
          </mesh>
          <mesh position={[0, -0.185, 0.035]} material={mats.sconceGlow}>
            <boxGeometry args={[0.095, 0.025, 0.085]} />
          </mesh>
          {/* Warm front vertical slit glow */}
          <mesh position={[0, 0, 0.092]} material={mats.sconceGlow}>
            <boxGeometry args={[0.018, 0.24, 0.01]} />
          </mesh>
        </group>

        {/* ================= RECESSED BLACK-FRAMED WINDOWS & SLIDING GLASS DOORS ================= */}
        {/* 1. Front-Left Recessed Living Room Window */}
        <group name="front-living-window" position={[-1.65, 1.61, 4.155]}>
          {/* Deep matte-black perimeter frame (top, bottom, left, right) */}
          <mesh position={[0, 0.96, 0]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[2.38, 0.07, 0.26]} />
          </mesh>
          <mesh position={[0, -0.96, 0]} material={mats.darkMetal} receiveShadow>
            <boxGeometry args={[2.38, 0.07, 0.28]} />
          </mesh>
          <mesh position={[-1.16, 0, 0]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[0.07, 1.98, 0.26]} />
          </mesh>
          <mesh position={[1.16, 0, 0]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[0.07, 1.98, 0.26]} />
          </mesh>
          {/* Recessed vertical center mullion */}
          <mesh position={[0, 0, 0.02]} material={mats.darkMetal}>
            <boxGeometry args={[0.055, 1.92, 0.12]} />
          </mesh>
          {/* Realistic Reflective Physical Glass Pane */}
          <mesh position={[0, 0, 0.01]} material={mats.windowGlass}>
            <planeGeometry args={[2.26, 1.86]} />
          </mesh>
        </group>

        {/* 2. East-Facing Recessed Black-Framed 3-Panel Sliding Glass Doors */}
        <group name="east-sliding-doors" position={[3.38, 1.56, -0.4]} rotation={[0, Math.PI / 2, 0]}>
          {/* Deep matte-black door perimeter frame & bottom sliding track */}
          <mesh position={[0, 1.03, 0]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[4.34, 0.07, 0.34]} />
          </mesh>
          <mesh position={[0, -1.03, 0]} material={mats.darkMetal} receiveShadow>
            <boxGeometry args={[4.34, 0.06, 0.36]} />
          </mesh>
          <mesh position={[-2.14, 0, 0]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[0.07, 2.1, 0.34]} />
          </mesh>
          <mesh position={[2.14, 0, 0]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[0.07, 2.1, 0.34]} />
          </mesh>
          {/* 3-panel sliding sash mullions (staggered slightly in depth like real sliding tracks) */}
          <mesh position={[-0.72, 0, 0.035]} material={mats.darkMetal}>
            <boxGeometry args={[0.065, 2.02, 0.09]} />
          </mesh>
          <mesh position={[0.72, 0, -0.02]} material={mats.darkMetal}>
            <boxGeometry args={[0.065, 2.02, 0.09]} />
          </mesh>
          {/* Brushed black vertical sliding door pull handle */}
          <mesh position={[-0.58, -0.04, 0.085]} material={mats.hardwareBronze}>
            <boxGeometry args={[0.03, 0.42, 0.035]} />
          </mesh>
          {/* Realistic Reflective Sliding Glass Panes */}
          <mesh position={[-1.42, 0, 0.035]} material={mats.windowGlass}>
            <planeGeometry args={[1.38, 1.98]} />
          </mesh>
          <mesh position={[0, 0, -0.015]} material={mats.windowGlass}>
            <planeGeometry args={[1.4, 1.98]} />
          </mesh>
          <mesh position={[1.42, 0, 0.035]} material={mats.windowGlass}>
            <planeGeometry args={[1.38, 1.98]} />
          </mesh>
        </group>

        {/* 3. West-Facing Recessed Studio Window */}
        <group name="west-studio-window" position={[-3.355, 1.61, 0.6]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0, 0.92, 0]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[3.34, 0.07, 0.26]} />
          </mesh>
          <mesh position={[0, -0.92, 0]} material={mats.darkMetal} receiveShadow>
            <boxGeometry args={[3.34, 0.07, 0.28]} />
          </mesh>
          <mesh position={[-1.64, 0, 0]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[0.07, 1.9, 0.26]} />
          </mesh>
          <mesh position={[1.64, 0, 0]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[0.07, 1.9, 0.26]} />
          </mesh>
          <mesh position={[0, 0, 0.02]} material={mats.darkMetal}>
            <boxGeometry args={[0.055, 1.84, 0.12]} />
          </mesh>
          <mesh position={[0, 0, 0.01]} material={mats.windowGlass}>
            <planeGeometry args={[3.22, 1.78]} />
          </mesh>
        </group>

        {/* ================= TEXTURED RED-BROWN MASONRY BRICK CHIMNEY ================= */}
        <group name="brick-masonry-chimney" position={[-2.1, 2.6, -2.1]}>
          {/* Brick masonry chimney stack */}
          <mesh position={[0, 0, 0]} material={mats.brick} castShadow receiveShadow>
            <boxGeometry args={[1.04, 5.2, 1.04]} />
          </mesh>
          {/* Stepped cast-concrete chimney crown cap */}
          <mesh position={[0, 2.66, 0]} material={mats.concrete} castShadow receiveShadow>
            <boxGeometry args={[1.2, 0.14, 1.2]} />
          </mesh>
          {/* Matte-black metal flue collar & rain cap */}
          <mesh position={[0, 2.86, 0]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[0.68, 0.24, 0.68]} />
          </mesh>
          <mesh position={[0, 3.04, 0]} material={mats.darkMetal} castShadow>
            <boxGeometry args={[0.84, 0.05, 0.84]} />
          </mesh>
        </group>

        {/* ================= CEDAR ROOF SOFFIT UNDERSIDES, EXPOSED RAFTER TAILS & DARK ALUMINUM GUTTERS ================= */}
        {([-1, 1] as const).map((side) => (
          <group key={`eave-assembly-${side}`}>
            {/* Warm Natural Cedar Sloped Soffit Underside */}
            <mesh
              position={[side * 3.79, ROOF_EAVE_Y - 0.18, 0]}
              rotation={[0, 0, side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE]}
              material={mats.cedar}
              receiveShadow
            >
              <boxGeometry args={[0.76, 0.045, ROOF_LENGTH - 0.06]} />
            </mesh>

            {/* Exposed Natural Cedar Rafter Tails projecting along Eave */}
            {TRUSS_Z_POSITIONS.map((zPos, rIdx) => (
              <mesh
                key={`rafter-tail-${side}-${rIdx}`}
                position={[side * 3.82, ROOF_EAVE_Y - 0.26, zPos]}
                rotation={[0, 0, side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE]}
                material={mats.cedar}
                castShadow
              >
                <boxGeometry args={[0.74, 0.12, 0.095]} />
              </mesh>
            ))}

            {/* Crisp Matte-Black Aluminum Fascia Board */}
            <mesh
              position={[side * (ROOF_HALF_SPAN - 0.02), ROOF_EAVE_Y - 0.34, 0]}
              material={mats.darkMetal}
              castShadow
            >
              <boxGeometry args={[0.08, 0.22, ROOF_LENGTH]} />
            </mesh>

            {/* Dark Aluminum Half-Round / Box Gutter */}
            <mesh
              position={[side * (ROOF_HALF_SPAN + 0.11), ROOF_EAVE_Y - 0.36, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.darkMetal}
              castShadow
            >
              <cylinderGeometry args={[0.085, 0.085, ROOF_LENGTH + 0.12, 10, 1, false, 0, Math.PI]} />
            </mesh>

            {/* Upper Elbow Return + Vertical Dark Aluminum Downspout + Lower Splash Elbow */}
            <mesh
              position={[side * 3.86, ROOF_EAVE_Y - 0.44, 4.18]}
              rotation={[0, 0, side * 0.45]}
              material={mats.darkMetal}
            >
              <boxGeometry args={[0.56, 0.08, 0.08]} />
            </mesh>
            <mesh
              position={[side * 3.59, 1.44, 4.18]}
              material={mats.darkMetal}
              castShadow
            >
              <boxGeometry args={[0.082, 2.86, 0.082]} />
            </mesh>
            {/* Bottom downspout outlet discharging toward patio edge */}
            <mesh
              position={[side * 3.72, 0.08, 4.18]}
              rotation={[0, 0, side * -0.32]}
              material={mats.darkMetal}
            >
              <boxGeometry args={[0.32, 0.08, 0.082]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ================= 5-LAYER EXPLODED CUTAWAY ROOF ASSEMBLY ================= */}

      {/* LAYER 5: Heavy-Timber Truss System */}
      <group
        ref={(el) => {
          layerRefs.current[4] = el;
        }}
        name="layer-5-timber-trusses"
      >
        {/* Continuous Structural Ridge Beam */}
        <mesh position={[0, ROOF_RIDGE_Y - 0.26, 0]} material={mats.timber} castShadow>
          <boxGeometry args={[0.16, 0.24, ROOF_LENGTH - 0.4]} />
        </mesh>

        {/* 9 Triangulated Engineered Trusses */}
        {TRUSS_Z_POSITIONS.map((zPos, i) => (
          <group key={`truss-${i}`} position={[0, 0, zPos]}>
            {/* Bottom Horizontal Tie Beam */}
            <mesh position={[0, ROOF_EAVE_Y - 0.08, 0]} material={mats.timber} castShadow>
              <boxGeometry args={[7.4, 0.14, 0.11]} />
            </mesh>
            {/* Sloped Top Chords */}
            {([-1, 1] as const).map((side) => (
              <mesh
                key={`chord-${side}`}
                position={[
                  side * (ROOF_HALF_SPAN * 0.48),
                  ROOF_EAVE_Y + ROOF_RISE * 0.47 - 0.12,
                  0,
                ]}
                rotation={[0, 0, side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE]}
                material={mats.timber}
                castShadow
              >
                <boxGeometry args={[ROOF_SLOPE_LEN - 0.15, 0.14, 0.11]} />
              </mesh>
            ))}
            {/* Central King Post */}
            <mesh position={[0, ROOF_EAVE_Y + ROOF_RISE * 0.46, 0]} material={mats.timber}>
              <boxGeometry args={[0.12, ROOF_RISE - 0.22, 0.1]} />
            </mesh>
            {/* Diagonal W-Web Struts */}
            {([-1, 1] as const).map((side) => (
              <mesh
                key={`web-${side}`}
                position={[side * 1.15, ROOF_EAVE_Y + 0.56, 0]}
                rotation={[0, 0, side * 0.62]}
                material={mats.timber}
              >
                <boxGeometry args={[0.1, 1.55, 0.09]} />
              </mesh>
            ))}
            {/* Galvanized Steel Gusset Connector Plate at Apex */}
            <mesh position={[0, ROOF_RIDGE_Y - 0.34, 0]} material={mats.gussetSteel}>
              <boxGeometry args={[0.42, 0.24, 0.14]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* LAYER 4: Structural OSB Decking & Balanced Ridge Ventilation */}
      <group
        ref={(el) => {
          layerRefs.current[3] = el;
        }}
        name="layer-4-osb-decking"
      >
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`osb-${side}`}
            position={[side * (ROOF_HALF_SPAN * 0.5), ROOF_EAVE_Y + ROOF_RISE * 0.5 - 0.08, 0]}
            rotation={[0, 0, side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE]}
            material={mats.osb}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[ROOF_SLOPE_LEN - 0.08, 0.075, ROOF_LENGTH - 0.08]} />
          </mesh>
        ))}
        {/* Continuous Baffled Ridge Exhaust Vent Channel */}
        <mesh position={[0, ROOF_RIDGE_Y - 0.01, 0]} material={mats.darkMetal}>
          <boxGeometry args={[0.44, 0.1, ROOF_LENGTH - 0.3]} />
        </mesh>
      </group>

      {/* LAYER 3: Synthetic Underlayment Membrane */}
      <group
        ref={(el) => {
          layerRefs.current[2] = el;
        }}
        name="layer-3-synthetic-underlayment"
      >
        {([-1, 1] as const).map((side) => (
          <mesh
            key={`under-${side}`}
            position={[side * (ROOF_HALF_SPAN * 0.5), ROOF_EAVE_Y + ROOF_RISE * 0.5 - 0.02, 0]}
            rotation={[0, 0, side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE]}
            material={mats.underlayment}
            receiveShadow
          >
            <boxGeometry args={[ROOF_SLOPE_LEN - 0.04, 0.032, ROOF_LENGTH - 0.04]} />
          </mesh>
        ))}
      </group>

      {/* LAYER 2: Ice & Water Shield Self-Adhering Barrier */}
      <group
        ref={(el) => {
          layerRefs.current[1] = el;
        }}
        name="layer-2-ice-water-shield"
      >
        {/* Full Lower-Eave & Ridge Perimeter Protection Strips */}
        {([-1, 1] as const).map((side) => (
          <group key={`ice-side-${side}`}>
            {/* Lower 6-ft Eave Ice-Dam Barrier */}
            <mesh
              position={[
                side * (ROOF_HALF_SPAN * 0.72),
                ROOF_EAVE_Y + ROOF_RISE * 0.28 + 0.02,
                0,
              ]}
              rotation={[0, 0, side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE]}
              material={mats.iceShield}
            >
              <boxGeometry args={[ROOF_SLOPE_LEN * 0.56, 0.036, ROOF_LENGTH - 0.02]} />
            </mesh>
            {/* Upper Ridge & Valley Seal Band */}
            <mesh
              position={[
                side * (ROOF_HALF_SPAN * 0.2),
                ROOF_EAVE_Y + ROOF_RISE * 0.8 + 0.02,
                0,
              ]}
              rotation={[0, 0, side === 1 ? -ROOF_PITCH_ANGLE : ROOF_PITCH_ANGLE]}
              material={mats.iceShield}
            >
              <boxGeometry args={[ROOF_SLOPE_LEN * 0.36, 0.036, ROOF_LENGTH - 0.02]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* LAYER 1: Swappable Outer Weather Armor (Shingle / Standing Seam / Clay Tile / Slate) */}
      <group
        ref={(el) => {
          layerRefs.current[0] = el;
        }}
        name="layer-1-outer-armor-group"
      >
        <RoofMaterialPresets
          materialId={materialId}
          weatherMode={weatherMode}
          textures={textures}
        />
      </group>

      {/* ================= INTERACTIVE 3D HOTSPOTS (ACT 3 EXPLODED VIEW) ================= */}
      {showHotspots &&
        ROOF_ANATOMY_LAYERS.map((layer) => {
          const isSelected = selectedHotspot === layer.id;
          const yPos = layer.anchorBase[1] + layer.explodeOffset * explodedProgress;
          return (
            <Html
              key={layer.id}
              position={[layer.anchorBase[0], yPos, layer.anchorBase[2]]}
              center
              zIndexRange={[20, 0]}
            >
              <button
                type="button"
                data-testid={`hotspot-${layer.id}`}
                aria-label={`Inspect layer ${layer.index}: ${layer.name}`}
                aria-pressed={isSelected}
                onClick={() => onSelectHotspot(layer.id)}
                className={`pointer-events-auto group flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF5A] ${
                  isSelected
                    ? 'scale-105 border-[#D4AF5A] bg-[#D4AF5A] font-semibold text-[#050505] shadow-[0_0_18px_rgba(212,175,90,0.45)]'
                    : 'border-[#262626] bg-[#050505]/92 text-white hover:scale-105 hover:border-[#D4AF5A]'
                }`}
              >
                <span className="font-mono text-[11px] font-semibold tabular-nums">
                  0{layer.index}
                </span>
                <span className="hidden sm:inline">{layer.name}</span>
              </button>
            </Html>
          );
        })}
    </group>
  );
}
