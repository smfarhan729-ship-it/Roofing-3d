'use client';

import { useEffect, useRef } from 'react';

interface ServiceEngineeringCanvasProps {
  activeIndex: number;
  scrollProgress: number;
  isInView: boolean;
}

/**
 * High-FPS HTML5 Canvas engineering simulation stage running 5 continuous,
 * architectural physics & telemetry visualizations (pauses cleanly when off-screen):
 *  0: Full Roof Replacement — Live 4-Layer Assembly & 160 MPH Wind-Tunnel Streamlines
 *  1: 24/7 Emergency Storm & Leak Repair — Live 360° Copper Doppler Radar & GPS Dispatch
 *  2: Commercial & Flat Roofing — Live Solar Ray Reflection & TPO Thermal Drop (148°F -> 74°F)
 *  3: Gutter, Flashing & Skylight — Live Hydro-Flow Water Particle Channel Physics
 *  4: Drone & Thermal Inspections — Autonomous Figure-Eight LiDAR Mesh & FLIR Moisture Scan
 */
export function ServiceEngineeringCanvas({
  activeIndex,
  scrollProgress,
  isInView,
}: ServiceEngineeringCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeIdxRef = useRef(activeIndex);
  const scrollProgRef = useRef(scrollProgress);

  useEffect(() => {
    activeIdxRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    scrollProgRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(220, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Pre-seeded deterministic particle pools (zero GC allocation in animation loop)
    const rainDrops = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      speed: 0.45 + ((i * 19) % 10) * 0.055,
      len: 14 + (i % 4) * 5,
    }));

    const hydroParticles = Array.from({ length: 46 }, (_, i) => ({
      t: i / 46,
      lane: (i % 5) - 2,
      speed: 0.24 + (i % 4) * 0.028,
      size: 2 + (i % 3) * 0.75,
    }));

    // Subtle animated architectural coordinate grid + laser ticks
    const drawBlueprintBackdrop = (t: number, prog: number) => {
      ctx.clearRect(0, 0, width, height);

      // Deep blueprint slate radial atmosphere
      const bgGrad = ctx.createRadialGradient(
        width * 0.52,
        height * 0.48,
        20,
        width * 0.52,
        height * 0.48,
        Math.max(width, height) * 0.72,
      );
      bgGrad.addColorStop(0, '#161616');
      bgGrad.addColorStop(0.6, '#0A0A0A');
      bgGrad.addColorStop(1, '#050505');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural blueprint grid
      const step = width < 520 ? 32 : 42;
      const offsetX = (prog * 64) % step;
      ctx.strokeStyle = 'rgba(163, 163, 163, 0.075)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = -offsetX; x < width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Moving laser measurement ruler ticks along top and left edges
      const laserX = ((t * 48 + prog * width * 0.8) % (width - 40)) + 20;
      const laserY = ((t * 32 + prog * height * 0.6) % (height - 40)) + 20;

      ctx.strokeStyle = 'rgba(212, 175, 90, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(laserX, 0);
      ctx.lineTo(laserX, 12);
      ctx.moveTo(0, laserY);
      ctx.lineTo(12, laserY);
      ctx.stroke();

      ctx.fillStyle = 'rgba(212, 175, 90, 0.65)';
      ctx.beginPath();
      ctx.arc(laserX, 12, 2, 0, Math.PI * 2);
      ctx.arc(12, laserY, 2, 0, Math.PI * 2);
      ctx.fill();
    };

    // ================= 01: FULL ROOF REPLACEMENT (LIVE 4-LAYER ASSEMBLY & 160 MPH WIND TUNNEL) =================
    const drawFullReplacement = (t: number) => {
      const cx = width * 0.5;
      const cy = height * 0.56;
      const scale = Math.min(width / 560, height / 360);

      // Smooth periodic assembly wave: open -> lock tightly together -> hold -> separate
      const cycle = Math.sin(t * 1.15);
      const explode = Math.max(0, Math.min(1, (cycle + 0.55) / 1.45));

      const drawIsoLayer = (
        yOffset: number,
        fillTop: string,
        fillLeft: string,
        fillRight: string,
        strokeColor: string,
        thickness: number,
        label: string,
        seams?: boolean,
        dashed?: boolean,
      ) => {
        const w = 158 * scale;
        const h = 64 * scale;
        const y = cy + yOffset * scale;
        const th = thickness * scale;

        ctx.save();
        if (dashed) ctx.setLineDash([5, 4]);

        // Left thickness edge
        ctx.beginPath();
        ctx.moveTo(cx - w, y);
        ctx.lineTo(cx, y + h);
        ctx.lineTo(cx, y + h + th);
        ctx.lineTo(cx - w, y + th);
        ctx.closePath();
        ctx.fillStyle = fillLeft;
        ctx.fill();

        // Right thickness edge
        ctx.beginPath();
        ctx.moveTo(cx + w, y);
        ctx.lineTo(cx, y + h);
        ctx.lineTo(cx, y + h + th);
        ctx.lineTo(cx + w, y + th);
        ctx.closePath();
        ctx.fillStyle = fillRight;
        ctx.fill();

        // Top isometric diamond plane
        ctx.beginPath();
        ctx.moveTo(cx, y - h);
        ctx.lineTo(cx + w, y);
        ctx.lineTo(cx, y + h);
        ctx.lineTo(cx - w, y);
        ctx.closePath();
        ctx.fillStyle = fillTop;
        ctx.fill();
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // Standing-seam raised metal ribs on top weather armor layer
        if (seams) {
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.lineWidth = 1.25;
          for (let i = -3; i <= 3; i++) {
            const f = i / 4;
            const sx = cx + f * w * 0.85;
            const sy = y - h + Math.abs(f) * h * 0.85;
            ctx.beginPath();
            ctx.moveTo(cx + f * w * 0.5 - w * 0.5, y + f * h * 0.5);
            ctx.lineTo(cx + f * w * 0.5 + w * 0.5, y + f * h * 0.5);
            ctx.stroke();
            // Highlight center ridge
            if (i === 0) {
              ctx.strokeStyle = '#D4AF5A';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(sx - w * 0.5, sy + h * 0.5);
              ctx.lineTo(sx + w * 0.5, sy + h * 0.5);
              ctx.stroke();
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
              ctx.lineWidth = 1.1;
            }
          }
        }
        ctx.restore();

        // Callout line + engineering layer label
        if (width > 360) {
          const lx = cx + w * 0.88;
          const ly = y + 2;
          ctx.strokeStyle = 'rgba(212, 175, 90, 0.65)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + 24 * scale, ly);
          ctx.stroke();

          ctx.fillStyle = '#D4AF5A';
          ctx.beginPath();
          ctx.arc(lx, ly, 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = `600 ${Math.max(9, Math.round(10 * scale))}px ui-monospace, monospace`;
          ctx.fillStyle = '#D4D4D4';
          ctx.fillText(label, lx + 28 * scale, ly + 3.5);
        }
      };

      // 4 Continuously Assembling & Locking Layers
      drawIsoLayer(
        48 + explode * 26,
        '#475569',
        '#334155',
        '#1F1F1F',
        '#A3A3A3',
        12,
        '04 · OSB DECKING',
      );
      drawIsoLayer(
        26 + explode * 6,
        'rgba(30, 58, 138, 0.82)',
        '#1E3A8A',
        '#172554',
        '#60A5FA',
        5,
        '03 · SYNTHETIC MEMBRANE',
        false,
        true,
      );
      drawIsoLayer(
        6 - explode * 16,
        'rgba(212, 175, 90, 0.28)',
        '#7A6024',
        '#594519',
        '#D4AF5A',
        6,
        '02 · ICE & WATER SHIELD',
      );
      drawIsoLayer(
        -16 - explode * 42,
        '#1F1F1F',
        '#050505',
        '#090E1A',
        '#FFFFFF',
        10,
        '01 · 24-GA STANDING SEAM',
        true,
      );

      // Animated Laminar Wind-Tunnel Airflow Streamlines (160 MPH) sweeping over the roof pitch
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const baseY = cy - (86 - i * 16) * scale;
        const phase = (t * 1.45 + i * 0.22) % 1;
        const grad = ctx.createLinearGradient(0, baseY, width, baseY);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(Math.max(0.05, phase - 0.18), 'rgba(56, 189, 248, 0.08)');
        grad.addColorStop(phase, 'rgba(125, 211, 252, 0.85)');
        grad.addColorStop(Math.min(0.98, phase + 0.14), 'rgba(212, 175, 90, 0.45)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = i === 2 ? 2.1 : 1.35;
        ctx.beginPath();
        for (let x = 20; x <= width - 20; x += 14) {
          const distFromCenter = (x - cx) / (190 * scale);
          const ridgeLift = Math.exp(-distFromCenter * distFromCenter * 1.9) * (36 + (5 - i) * 6) * scale;
          const ripple = Math.sin(x * 0.025 - t * 5 + i) * 2.5;
          const py = baseY - ridgeLift + ripple;
          if (x === 20) ctx.moveTo(x, py);
          else ctx.lineTo(x, py);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Top-left live wind-tunnel HUD readout
      ctx.font = '600 11px ui-monospace, monospace';
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('WIND TUNNEL SIM · LAMINAR UPLIFT TEST', 24, 34);
      ctx.fillStyle = '#D4AF5A';
      ctx.fillText(
        `STATUS: ${explode < 0.15 ? 'LOCKED · 160 MPH SEAL' : 'EXPLODED INSPECTION'}`,
        24,
        52,
      );
    };

    // ================= 02: 24/7 EMERGENCY STORM & LEAK REPAIR (DOPPLER RADAR & GPS DISPATCH) =================
    const drawEmergencyRadar = (t: number) => {
      const cx = width * 0.48;
      const cy = height * 0.52;
      const maxR = Math.min(width, height) * 0.39;

      // Diagonal animated storm rain streaks across stage
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
      ctx.lineWidth = 1.25;
      for (let i = 0; i < rainDrops.length; i++) {
        const d = rainDrops[i];
        const rx = ((d.x * width - t * 140 * d.speed) % width + width) % width;
        const ry = ((d.y * height + t * 320 * d.speed) % height + height) % height;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - d.len * 0.38, ry + d.len);
        ctx.stroke();
      }
      ctx.restore();

      // Concentric tactical radar range rings
      ctx.strokeStyle = 'rgba(163, 163, 163, 0.22)';
      ctx.lineWidth = 1;
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (maxR * r) / 4, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Crosshair axes
      ctx.beginPath();
      ctx.moveTo(cx - maxR - 14, cy);
      ctx.lineTo(cx + maxR + 14, cy);
      ctx.moveTo(cx, cy - maxR - 14);
      ctx.lineTo(cx, cy + maxR + 14);
      ctx.stroke();

      // Continuously rotating 360° copper sonar sweep wedge
      const angle = (t * 1.45) % (Math.PI * 2);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      const wedgeSpan = 0.72;
      const steps = 18;
      for (let s = 0; s < steps; s++) {
        const a0 = -wedgeSpan * (s / steps);
        const a1 = -wedgeSpan * ((s + 1) / steps);
        const alpha = (1 - s / steps) * 0.26;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, maxR, a1, a0);
        ctx.closePath();
        ctx.fillStyle = `rgba(212, 175, 90, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Crisp leading radar beam line
      ctx.strokeStyle = '#E6C775';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(maxR, 0);
      ctx.stroke();
      ctx.restore();

      // Pulsing storm cell cluster
      const stormX = cx - maxR * 0.46;
      const stormY = cy - maxR * 0.28;
      const stormPulse = (t * 0.85) % 1;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - stormPulse) * 0.65})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(stormX, stormY, 10 + stormPulse * 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.beginPath();
      ctx.arc(stormX, stormY, 22, 0, Math.PI * 2);
      ctx.fill();

      // Flashing Roof-Leak Waypoint Target
      const targetX = cx + maxR * 0.48;
      const targetY = cy - maxR * 0.22;
      const hqX = cx - maxR * 0.24;
      const hqY = cy + maxR * 0.48;

      // Animated GPS Dispatch Route Polyline locking onto target
      const routePts: [number, number][] = [
        [hqX, hqY],
        [cx - maxR * 0.05, cy + maxR * 0.24],
        [cx + maxR * 0.18, cy + maxR * 0.18],
        [cx + maxR * 0.26, cy - maxR * 0.1],
        [targetX, targetY],
      ];

      ctx.save();
      ctx.strokeStyle = 'rgba(212, 175, 90, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      routePts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
      ctx.stroke();

      // Glowing dispatch vehicle packet traveling along GPS route
      const routeProg = (((t * 0.38) % 1) + 1) % 1;
      const segTotal = routePts.length - 1;
      const segFloat = routeProg * segTotal;
      const segIdx = Math.max(0, Math.min(segTotal - 1, Math.floor(segFloat)));
      const segT = Math.max(0, Math.min(1, segFloat - segIdx));
      const vx = routePts[segIdx][0] + (routePts[segIdx + 1][0] - routePts[segIdx][0]) * segT;
      const vy = routePts[segIdx][1] + (routePts[segIdx + 1][1] - routePts[segIdx][1]) * segT;

      ctx.setLineDash([]);
      ctx.strokeStyle = '#D4AF5A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(routePts[0][0], routePts[0][1]);
      for (let i = 1; i <= segIdx; i++) ctx.lineTo(routePts[i][0], routePts[i][1]);
      ctx.lineTo(vx, vy);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(vx, vy, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#D4AF5A';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // HQ Dispatch Origin Pin
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(hqX, hqY, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '600 9.5px ui-monospace, monospace';
      ctx.fillStyle = '#A3A3A3';
      ctx.fillText('DISPATCH HQ', hqX - 30, hqY + 17);

      // Flashing Roof-Leak Target Reticle
      const ping = (t * 1.4) % 1;
      ctx.strokeStyle = `rgba(212, 175, 90, ${(1 - ping) * 0.9})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(targetX, targetY, 6 + ping * 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#D4AF5A';
      ctx.beginPath();
      ctx.arc(targetX, targetY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E6C775';
      ctx.fillText('LEAK WAYPOINT', targetX - 34, targetY - 14);

      // Live Countdown Telemetry HUD
      const etaMins = Math.max(18, Math.round(112 - routeProg * 86));
      ctx.font = '600 11px ui-monospace, monospace';
      ctx.fillStyle = '#D4AF5A';
      ctx.fillText('DOPPLER STORM RADAR · ACTIVE', 24, 34);
      ctx.fillStyle = '#E5E5E5';
      ctx.fillText(`CREW #04 EN ROUTE · ETA 01:${String(etaMins % 60).padStart(2, '0')} HR`, 24, 52);
    };

    // ================= 03: COMMERCIAL & FLAT ROOFING (SOLAR THERMAL RAY REFLECTION) =================
    const drawCommercialThermal = (t: number) => {
      const marginX = Math.max(28, width * 0.09);
      const roofW = width - marginX * 2;
      const tpoY = height * 0.56;

      // Glowing Sun Disc top-left
      const sunX = marginX + roofW * 0.14;
      const sunY = height * 0.19;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 52);
      sunGlow.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
      sunGlow.addColorStop(0.45, 'rgba(212, 175, 90, 0.4)');
      sunGlow.addColorStop(1, 'rgba(212, 175, 90, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 13, 0, Math.PI * 2);
      ctx.fill();

      // Architectural Flat-Roof Cutaway Layers
      // 1. White Cool-Roof TPO Membrane (glows crisply where solar beams reflect)
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(marginX, tpoY, roofW, 11);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(marginX, tpoY, roofW, 11);

      // 2. Tapered Polyiso Thermal Insulation Layer
      const insGrad = ctx.createLinearGradient(0, tpoY + 11, 0, tpoY + 46);
      insGrad.addColorStop(0, '#475569');
      insGrad.addColorStop(1, '#1F1F1F');
      ctx.fillStyle = insGrad;
      ctx.fillRect(marginX, tpoY + 11, roofW, 34);
      ctx.strokeStyle = 'rgba(163, 163, 163, 0.25)';
      ctx.strokeRect(marginX, tpoY + 11, roofW, 34);

      // 3. Corrugated Structural Steel Deck
      ctx.strokeStyle = '#A3A3A3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const ribW = 24;
      for (let x = marginX; x <= marginX + roofW - ribW; x += ribW) {
        ctx.moveTo(x, tpoY + 46);
        ctx.lineTo(x + 6, tpoY + 56);
        ctx.lineTo(x + 18, tpoY + 56);
        ctx.lineTo(x + ribW, tpoY + 46);
      }
      ctx.stroke();

      // Animated Golden Solar Heat Beams Striking TPO & Bouncing Upward as Cool Cyan Waves
      const rayCount = 5;
      for (let i = 0; i < rayCount; i++) {
        const hitX = marginX + roofW * (0.24 + i * 0.145);
        const startX = hitX - 78;
        const startY = height * 0.16;
        const bounceX = hitX + 78;
        const bounceY = height * 0.15;

        // Incoming golden solar beam
        ctx.save();
        ctx.strokeStyle = 'rgba(230, 199, 117, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -t * 78;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(hitX, tpoY - 2);
        ctx.stroke();

        // Specular reflection spark on TPO membrane
        const spark = 0.55 + 0.45 * Math.sin(t * 4.5 + i * 1.2);
        ctx.setLineDash([]);
        ctx.fillStyle = `rgba(125, 211, 252, ${spark.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(hitX, tpoY, 4.5, 0, Math.PI * 2);
        ctx.fill();

        // Upward reflected cool-roof wave
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.92)';
        ctx.lineWidth = 2.1;
        ctx.setLineDash([8, 7]);
        ctx.lineDashOffset = -t * 86;
        ctx.beginPath();
        ctx.moveTo(hitX, tpoY - 2);
        ctx.quadraticCurveTo(
          hitX + 36,
          tpoY - 64 + Math.sin(t * 4 + i) * 6,
          bounceX,
          bounceY,
        );
        ctx.stroke();

        // Reflected arrow head
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(bounceX - 9, bounceY + 2);
        ctx.lineTo(bounceX, bounceY);
        ctx.lineTo(bounceX - 3, bounceY + 10);
        ctx.stroke();
        ctx.restore();
      }

      // Animated Interior Temperature Drop Heat-Map Bar (148°F -> 74°F)
      const barY = tpoY + 78;
      const barW = roofW;
      const coolRatio = 0.5 + 0.5 * Math.sin(t * 0.85);
      const currentTemp = Math.round(148 - coolRatio * 74); // oscillates smoothly 148°F -> 74°F

      const barGrad = ctx.createLinearGradient(marginX, barY, marginX + barW, barY);
      barGrad.addColorStop(0, '#D4AF5A');
      barGrad.addColorStop(0.5, '#D4AF5A');
      barGrad.addColorStop(1, '#38BDF8');

      ctx.fillStyle = 'rgba(38, 38, 38, 0.85)';
      ctx.fillRect(marginX, barY, barW, 12);
      ctx.fillStyle = barGrad;
      ctx.fillRect(marginX, barY, barW * (0.28 + coolRatio * 0.72), 12);

      // Indicator knob
      const knobX = marginX + barW * (0.28 + coolRatio * 0.72);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(knobX - 2, barY - 4, 4, 20);

      ctx.font = '600 11px ui-monospace, monospace';
      ctx.fillStyle = '#E6C775';
      ctx.fillText('MEMBRANE SURFACE: 148°F', marginX, barY + 29);
      ctx.fillStyle = '#38BDF8';
      const rightLabel = `INTERIOR DECK: ${currentTemp}°F (-${148 - currentTemp}°F)`;
      const textW = ctx.measureText(rightLabel).width;
      ctx.fillText(rightLabel, marginX + barW - textW, barY + 29);

      ctx.fillStyle = '#38BDF8';
      ctx.fillText('COOL-ROOF TPO · 94% SOLAR REFLECTANCE', 24, 34);
    };

    // ================= 04: GUTTER, FLASHING & SKYLIGHT (HYDRO-FLOW PARTICLE PHYSICS) =================
    const drawHydroFlow = (t: number) => {
      const roofStartX = width * 0.08;
      const roofStartY = height * 0.24;
      const eaveX = width * 0.62;
      const eaveY = height * 0.56;
      const gutterCx = eaveX + 22;
      const gutterCy = eaveY + 14;
      const pipeX = gutterCx + 42;
      const pipeBottomY = height * 0.9;

      // Sloped Roof Structure & Timber Eave Cutaway
      ctx.beginPath();
      ctx.moveTo(roofStartX, roofStartY);
      ctx.lineTo(eaveX, eaveY);
      ctx.lineTo(eaveX, eaveY + 24);
      ctx.lineTo(roofStartX, roofStartY + 24);
      ctx.closePath();
      ctx.fillStyle = '#1F1F1F';
      ctx.fill();
      ctx.strokeStyle = '#737373';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Curb-Mounted Architectural Skylight + Copper Cricket Flashing on Slope
      const skyX = roofStartX + (eaveX - roofStartX) * 0.44;
      const skyY = roofStartY + (eaveY - roofStartY) * 0.44;
      const slopeAngle = Math.atan2(eaveY - roofStartY, eaveX - roofStartX);
      ctx.save();
      ctx.translate(skyX, skyY);
      ctx.rotate(slopeAngle);
      ctx.fillStyle = '#050505';
      ctx.fillRect(-38, -22, 76, 22);
      ctx.strokeStyle = '#D4AF5A';
      ctx.lineWidth = 2;
      ctx.strokeRect(-38, -22, 76, 22);
      // Skylight Glass Glazing Sheen
      const glassGrad = ctx.createLinearGradient(-34, -20, 34, -14);
      glassGrad.addColorStop(0, 'rgba(56, 189, 248, 0.75)');
      glassGrad.addColorStop(0.5, 'rgba(224, 242, 254, 0.9)');
      glassGrad.addColorStop(1, 'rgba(56, 189, 248, 0.4)');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(-34, -20, 68, 6);
      ctx.restore();

      // Custom-Bent Copper Drip Edge Flashing
      ctx.strokeStyle = '#D4AF5A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(roofStartX, roofStartY - 1);
      ctx.lineTo(eaveX + 4, eaveY + 1);
      ctx.lineTo(eaveX + 4, eaveY + 16);
      ctx.stroke();

      // Seamless Half-Round 16-oz Copper Gutter Profile
      ctx.beginPath();
      ctx.arc(gutterCx, gutterCy, 20, 0, Math.PI, false);
      ctx.fillStyle = 'rgba(212, 175, 90, 0.22)';
      ctx.fill();
      ctx.strokeStyle = '#D4AF5A';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Oversized Copper Downspout Gooseneck & Vertical Pipe
      ctx.strokeStyle = 'rgba(212, 175, 90, 0.28)';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(gutterCx, gutterCy + 19);
      ctx.lineTo(gutterCx, gutterCy + 34);
      ctx.lineTo(pipeX, gutterCy + 52);
      ctx.lineTo(pipeX, pipeBottomY);
      ctx.stroke();

      ctx.strokeStyle = '#D4AF5A';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(gutterCx - 8, gutterCy + 18);
      ctx.lineTo(gutterCx - 8, gutterCy + 37);
      ctx.lineTo(pipeX - 8, gutterCy + 55);
      ctx.lineTo(pipeX - 8, pipeBottomY);
      ctx.moveTo(gutterCx + 8, gutterCy + 18);
      ctx.lineTo(gutterCx + 8, gutterCy + 30);
      ctx.lineTo(pipeX + 8, gutterCy + 48);
      ctx.lineTo(pipeX + 8, pipeBottomY);
      ctx.stroke();

      // Continuous Glowing Hydro-Flow Water Stream Particles (Roof -> Gutter -> Downspout)
      for (let i = 0; i < hydroParticles.length; i++) {
        const p = hydroParticles[i];
        const u = (p.t + t * p.speed) % 1;
        let px = 0;
        let py = 0;

        if (u < 0.56) {
          // Gliding down roof valley & neatly around skylight flashing
          const s = u / 0.56;
          px = roofStartX + (eaveX + 4 - roofStartX) * s;
          py = roofStartY - 4 + (eaveY - roofStartY) * s + p.lane * 1.4;
          // Slight upward hydro-deflection over skylight cricket
          if (s > 0.34 && s < 0.54) {
            py -= Math.sin(((s - 0.34) / 0.2) * Math.PI) * 14;
          }
        } else if (u < 0.68) {
          // Arcing cleanly into the half-round copper gutter with zero overflow
          const s = (u - 0.56) / 0.12;
          px = eaveX + 4 + (gutterCx - (eaveX + 4)) * s;
          py = eaveY + s * s * (gutterCy + 12 - eaveY) + p.lane * 0.8;
        } else if (u < 0.8) {
          // Channeling through copper gooseneck elbow
          const s = (u - 0.68) / 0.12;
          px = gutterCx + (pipeX - gutterCx) * s + p.lane * 1.1;
          py = gutterCy + 14 + s * 38;
        } else {
          // Streaming smoothly down oversized vertical downspout
          const s = (u - 0.8) / 0.2;
          px = pipeX + p.lane * 1.5;
          py = gutterCy + 52 + s * (pipeBottomY - (gutterCy + 52));
        }

        ctx.fillStyle = i % 3 === 0 ? '#E0F2FE' : '#38BDF8';
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Live Telemetry Labels
      ctx.font = '600 11px ui-monospace, monospace';
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('HYDRO-FLOW CHANNEL SIM · ZERO OVERFLOW', 24, 34);
      ctx.fillStyle = '#D4AF5A';
      ctx.fillText('16-OZ SEAMLESS COPPER + VELUX CRICKET FLASHING', 24, 52);
    };

    // ================= 05: DRONE & THERMAL MOISTURE INSPECTIONS (AUTONOMOUS LIDAR & FLIR) =================
    const drawDroneLidar = (t: number) => {
      const cx = width * 0.5;
      const baseY = height * 0.78;
      const houseW = Math.min(width * 0.56, 310);
      const halfW = houseW * 0.5;
      const ridgeY = height * 0.45;
      const eaveY = height * 0.62;

      // Isometric Wireframe Architectural House Silhouette
      ctx.strokeStyle = 'rgba(163, 163, 163, 0.48)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      // Left & right roof slopes
      ctx.moveTo(cx - halfW, eaveY);
      ctx.lineTo(cx, ridgeY);
      ctx.lineTo(cx + halfW, eaveY);
      // House walls & foundation line
      ctx.lineTo(cx + halfW * 0.86, eaveY);
      ctx.lineTo(cx + halfW * 0.86, baseY);
      ctx.lineTo(cx - halfW * 0.86, baseY);
      ctx.lineTo(cx - halfW * 0.86, eaveY);
      ctx.closePath();
      ctx.stroke();

      // Internal truss wireframe ribs
      ctx.strokeStyle = 'rgba(163, 163, 163, 0.2)';
      ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i++) {
        const px = cx + (i / 4) * halfW * 0.85;
        const slopeY = ridgeY + Math.abs(i / 4) * (eaveY - ridgeY);
        ctx.beginPath();
        ctx.moveTo(px, slopeY);
        ctx.lineTo(px, eaveY);
        ctx.stroke();
      }

      // Autonomous Figure-Eight Lissajous Drone Flight Path
      const droneX = cx + Math.sin(t * 0.95) * (halfW * 0.78);
      const droneY = height * 0.24 + Math.sin(t * 1.9) * 18;

      // Faint figure-8 patrol path preview
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.15) {
        const fx = cx + Math.sin(a) * (halfW * 0.78);
        const fy = height * 0.24 + Math.sin(a * 2) * 18;
        if (a === 0) ctx.moveTo(fx, fy);
        else ctx.lineTo(fx, fy);
      }
      ctx.stroke();
      ctx.restore();

      // Sweeping Infrared FLIR Thermal Cone + Cyan LiDAR Mesh Scan Lines
      const beamHalfW = 72;
      const coneGrad = ctx.createLinearGradient(droneX, droneY + 8, droneX, eaveY + 18);
      coneGrad.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
      coneGrad.addColorStop(0.55, 'rgba(212, 175, 90, 0.24)');
      coneGrad.addColorStop(1, 'rgba(212, 175, 90, 0)');

      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(droneX, droneY + 8);
      ctx.lineTo(droneX - beamHalfW, eaveY + 18);
      ctx.lineTo(droneX + beamHalfW, eaveY + 18);
      ctx.closePath();
      ctx.fill();

      // Dynamic Cyan LiDAR Point-Cloud Mesh dots illuminated directly inside scan cone
      for (let gx = -5; gx <= 5; gx++) {
        const px = cx + (gx / 5.5) * halfW;
        const py = ridgeY + Math.abs(gx / 5.5) * (eaveY - ridgeY);
        const dist = Math.abs(px - droneX);
        if (dist < beamHalfW * 0.92) {
          const intensity = 1 - dist / (beamHalfW * 0.92);
          ctx.fillStyle = `rgba(56, 189, 248, ${(0.25 + intensity * 0.75).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(px, py, 2.4 + intensity * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Two Hidden Sub-Surface Moisture Pockets Dynamically Illuminated by FLIR Beam
      const pockets = [
        { x: cx - halfW * 0.42, y: ridgeY + (eaveY - ridgeY) * 0.45, label: 'H2O 19%' },
        { x: cx + halfW * 0.36, y: ridgeY + (eaveY - ridgeY) * 0.39, label: 'H2O 24%' },
      ];

      pockets.forEach((pk) => {
        const proximity = Math.max(0, 1 - Math.abs(pk.x - droneX) / (beamHalfW * 1.1));
        const glowAlpha = 0.22 + proximity * 0.78;
        const rad = 18 + proximity * 14;

        const thermalGrad = ctx.createRadialGradient(pk.x, pk.y, 2, pk.x, pk.y, rad);
        thermalGrad.addColorStop(0, `rgba(239, 68, 68, ${glowAlpha.toFixed(2)})`);
        thermalGrad.addColorStop(0.55, `rgba(212, 175, 90, ${(glowAlpha * 0.65).toFixed(2)})`);
        thermalGrad.addColorStop(1, 'rgba(212, 175, 90, 0)');
        ctx.fillStyle = thermalGrad;
        ctx.beginPath();
        ctx.arc(pk.x, pk.y, rad, 0, Math.PI * 2);
        ctx.fill();

        // Locking Target Crosshair Reticle
        ctx.strokeStyle = `rgba(230, 199, 117, ${glowAlpha.toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(pk.x, pk.y, 9 + proximity * 4, 0, Math.PI * 2);
        ctx.stroke();

        if (proximity > 0.25) {
          ctx.font = '600 9.5px ui-monospace, monospace';
          ctx.fillStyle = '#E6C775';
          ctx.fillText(pk.label, pk.x - 18, pk.y - 16);
        }
      });

      // Crisp Quadcopter Drone Silhouette
      ctx.save();
      ctx.translate(droneX, droneY);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.lineTo(20, 0);
      ctx.stroke();

      // Spinning rotor blur arcs
      const rotorW = 10 + Math.sin(t * 40) * 2;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-20 - rotorW, -5);
      ctx.lineTo(-20 + rotorW, -5);
      ctx.moveTo(20 - rotorW, -5);
      ctx.lineTo(20 + rotorW, -5);
      ctx.stroke();

      // Central sensor pod
      ctx.fillStyle = '#D4AF5A';
      ctx.fillRect(-7, -4, 14, 8);
      ctx.fillStyle = '#38BDF8';
      ctx.beginPath();
      ctx.arc(0, 7, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Top-left FLIR HUD telemetry
      ctx.font = '600 11px ui-monospace, monospace';
      ctx.fillStyle = '#38BDF8';
      ctx.fillText('AUTONOMOUS LIDAR + FLIR THERMAL PATROL', 24, 34);
      ctx.fillStyle = '#D4AF5A';
      ctx.fillText('SUB-DECK MOISTURE ANOMALY DETECTION: ACTIVE', 24, 52);
    };

    let rafId = 0;
    const startTime = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = reducedMotion ? 1.2 : Math.max(0, (now - startTime) / 1000);
      drawBlueprintBackdrop(elapsed, scrollProgRef.current);

      switch (activeIdxRef.current) {
        case 0:
          drawFullReplacement(elapsed);
          break;
        case 1:
          drawEmergencyRadar(elapsed);
          break;
        case 2:
          drawCommercialThermal(elapsed);
          break;
        case 3:
          drawHydroFlow(elapsed);
          break;
        case 4:
          drawDroneLidar(elapsed);
          break;
        default:
          drawFullReplacement(elapsed);
      }

      if (isInView && !reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    if (isInView) {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [isInView]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ touchAction: 'pan-y' }}
      className="h-full w-full touch-pan-y block"
    />
  );
}
