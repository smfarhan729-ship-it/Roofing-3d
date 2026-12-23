export type DragIntent = 'undecided' | 'horizontal-orbit' | 'vertical-scroll';

export const DEFAULT_GESTURE_THRESHOLD_PX = 8;
export const HORIZONTAL_LOCK_RATIO = 1.35;

/**
 * Classifies a single-finger touch or pointer drag into either horizontal 3D
 * orbit or vertical native page scrolling. Vertical/diagonal swipes always
 * yield to native page scrolling so users never get trapped on the 3D hero.
 */
export function classifyDragIntent(
  dx: number,
  dy: number,
  thresholdPx: number = DEFAULT_GESTURE_THRESHOLD_PX,
): DragIntent {
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  const distance = Math.hypot(absX, absY);

  if (distance < thresholdPx) {
    return 'undecided';
  }

  if (absX > absY * HORIZONTAL_LOCK_RATIO) {
    return 'horizontal-orbit';
  }

  return 'vertical-scroll';
}

/**
 * Maps horizontal drag pixels to an azimuth angle delta (radians) for
 * single-finger horizontal turntable inspection without vertical tilt hijack.
 */
export function computeAzimuthDelta(deltaX: number, viewportWidth: number): number {
  const safeWidth = Math.max(240, viewportWidth);
  const raw = -(deltaX / safeWidth) * Math.PI * 1.45;
  return Math.max(-0.45, Math.min(0.45, raw));
}

/**
 * Returns the CSS `touch-action` value for the WebGL canvas element.
 * Default scroll-first mode uses `pan-y` so vertical swipes scroll the page;
 * explicit 3D Rotate mode uses `none` for full multi-axis orbit.
 */
export function resolveCanvasTouchAction(is3DInteractMode: boolean): 'pan-y' | 'none' {
  return is3DInteractMode ? 'none' : 'pan-y';
}
