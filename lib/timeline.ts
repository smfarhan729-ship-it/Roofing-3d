export type RoofLabAct = 1 | 2 | 3;

export interface CameraKeyframe {
  /** Normalized scroll progress [0..1] */
  t: number;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  exploded: number;
}

export interface TimelineSample {
  progress: number;
  act: RoofLabAct;
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  exploded: number;
}

/**
 * Theatre.js-style keyframed sequence for the 3-Act 3D Roof Lab scroll choreography.
 * Act 1 (0.00 -> 0.32): Dramatic Golden-Hour Architectural Hero Overview
 * Act 2 (0.33 -> 0.65): Elevated Oblique Material & Storm Durability Showcase
 * Act 3 (0.66 -> 1.00): Cutaway Isometric Exploded 5-Layer X-Ray Anatomy
 */
export const ROOF_LAB_SEQUENCE: CameraKeyframe[] = [
  {
    t: 0.0,
    position: [13.8, 5.4, 15.8],
    target: [-2.6, 2.6, 0.2],
    fov: 38,
    exploded: 0.0,
  },
  {
    t: 0.28,
    position: [11.6, 6.2, 13.4],
    target: [-1.2, 2.7, 0.0],
    fov: 37,
    exploded: 0.0,
  },
  {
    t: 0.52,
    position: [6.8, 8.8, 12.2],
    target: [0.0, 3.2, 0.0],
    fov: 35,
    exploded: 0.08,
  },
  {
    t: 0.72,
    position: [-8.6, 8.2, 13.8],
    target: [0.0, 4.4, 0.0],
    fov: 38,
    exploded: 0.72,
  },
  {
    t: 1.0,
    position: [-10.8, 9.2, 15.0],
    target: [0.0, 4.9, 0.0],
    fov: 40,
    exploded: 1.0,
  },
];

export const ACT_SCROLL_ANCHORS: Record<RoofLabAct, number> = {
  1: 0.0,
  2: 0.48,
  3: 0.92,
};

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function smootherStep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export function getActForProgress(progress: number): RoofLabAct {
  const p = clamp01(progress);
  if (p < 0.33) return 1;
  if (p < 0.66) return 2;
  return 3;
}

export function sampleRoofLabTimeline(rawProgress: number): TimelineSample {
  const progress = clamp01(rawProgress);
  const frames = ROOF_LAB_SEQUENCE;

  let prev = frames[0];
  let next = frames[frames.length - 1];

  for (let i = 0; i < frames.length - 1; i++) {
    if (progress >= frames[i].t && progress <= frames[i + 1].t) {
      prev = frames[i];
      next = frames[i + 1];
      break;
    }
  }

  const span = next.t - prev.t;
  const localT = span > 0 ? smootherStep((progress - prev.t) / span) : 0;

  return {
    progress,
    act: getActForProgress(progress),
    position: lerpVec3(prev.position, next.position, localT),
    target: lerpVec3(prev.target, next.target, localT),
    fov: lerp(prev.fov, next.fov, localT),
    exploded: lerp(prev.exploded, next.exploded, localT),
  };
}
