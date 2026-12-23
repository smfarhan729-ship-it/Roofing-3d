'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { WeatherMode } from '@/lib/roofData';

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uStormMix;
  uniform float uTime;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.52;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p *= 2.08;
      a *= 0.48;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldPos);
    float elev = clamp(dir.y, 0.0, 1.0);

    // Bright natural architectural daylight sky (#DCE6F0 horizon -> #B8CCE0 zenith)
    vec3 clearHorizon = vec3(0.863, 0.902, 0.941);
    vec3 clearMid = vec3(0.792, 0.855, 0.918);
    vec3 clearZenith = vec3(0.722, 0.800, 0.878);

    vec3 clearSky = mix(clearHorizon, clearMid, smoothstep(0.0, 0.28, elev));
    clearSky = mix(clearSky, clearZenith, smoothstep(0.24, 0.85, elev));

    // Soft overcast-to-golden-hour warm sunlit clouds
    vec2 cloudUv = dir.xz / (elev + 0.26) * 0.85 + vec2(uTime * 0.006, uTime * 0.003);
    float softClouds = fbm(cloudUv * 1.9);
    float cloudMask = smoothstep(0.46, 0.78, softClouds) * smoothstep(0.02, 0.25, elev);
    clearSky = mix(clearSky, vec3(0.96, 0.95, 0.93), cloudMask * 0.42);

    // Warm natural afternoon sun glow
    vec3 sunDir = normalize(vec3(0.62, 0.44, 0.56));
    float sunAmt = max(dot(dir, sunDir), 0.0);
    clearSky += vec3(1.0, 0.93, 0.82) * pow(sunAmt, 10.0) * 0.16;
    clearSky += vec3(1.0, 0.97, 0.9) * pow(sunAmt, 96.0) * 0.24;

    // Dramatic rainstorm overcast sky when Simulate Storm is active
    vec3 stormHorizon = vec3(0.36, 0.42, 0.49);
    vec3 stormZenith = vec3(0.21, 0.26, 0.33);
    vec3 stormSky = mix(stormHorizon, stormZenith, smoothstep(0.0, 0.72, elev));
    vec2 stormUv = dir.xz / (elev + 0.28) * 1.15 + vec2(uTime * 0.022, uTime * 0.01);
    float stormClouds = fbm(stormUv * 2.4);
    stormSky += vec3(0.11, 0.13, 0.16) * smoothstep(0.38, 0.8, stormClouds) * smoothstep(0.02, 0.22, elev);

    vec3 finalColor = mix(clearSky, stormSky, uStormMix);
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

const CLEAR_FOG_COLOR = new THREE.Color('#D8E3EE');
const STORM_FOG_COLOR = new THREE.Color('#4B5868');
const _tmpFogColor = new THREE.Color();

interface AtmosphericSkyProps {
  weatherMode: WeatherMode;
}

export function AtmosphericSky({ weatherMode }: AtmosphericSkyProps) {
  const getThree = useThree((s) => s.get);
  const invalidate = useThree((s) => s.invalidate);
  const stormMixRef = useRef(weatherMode === 'rain' ? 1 : 0);
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);

  const initialUniforms = useMemo(
    () => ({
      uStormMix: { value: 0 },
      uTime: { value: 0 },
    }),
    [],
  );

  // Zero-dependency procedural daylight IBL reflections via PMREMGenerator + RoomEnvironment
  useEffect(() => {
    const { gl, scene } = getThree();
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.78;
    scene.fog = new THREE.FogExp2(CLEAR_FOG_COLOR.getHex(), 0.0115);
    pmremGenerator.dispose();
    invalidate();

    return () => {
      scene.environment = null;
      envTarget.dispose();
    };
  }, [getThree, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1);
    const targetStorm = weatherMode === 'rain' ? 1 : 0;
    const prev = stormMixRef.current;
    let next = THREE.MathUtils.damp(prev, targetStorm, 3.2, dt);
    if (Math.abs(next - targetStorm) < 0.006) {
      next = targetStorm;
    }
    stormMixRef.current = next;

    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uStormMix.value = next;
      skyMatRef.current.uniforms.uTime.value += dt;
    }

    const currentFog = state.scene.fog;
    if (currentFog && currentFog instanceof THREE.FogExp2) {
      _tmpFogColor.copy(CLEAR_FOG_COLOR).lerp(STORM_FOG_COLOR, next);
      currentFog.color.copy(_tmpFogColor);
      currentFog.density = THREE.MathUtils.lerp(0.0115, 0.019, next);
    }

    if (next !== targetStorm) {
      state.invalidate();
    }
  });

  return (
    <mesh renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[85, 28, 18]} />
      <shaderMaterial
        ref={skyMatRef}
        uniforms={initialUniforms}
        vertexShader={SKY_VERTEX_SHADER}
        fragmentShader={SKY_FRAGMENT_SHADER}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}
