'use client';

import * as THREE from 'three';

export interface ProceduralTextureSet {
  stuccoMap: THREE.CanvasTexture;
  stuccoBump: THREE.CanvasTexture;
  stuccoRoughness: THREE.CanvasTexture;
  cedarMap: THREE.CanvasTexture;
  cedarBump: THREE.CanvasTexture;
  cedarRoughness: THREE.CanvasTexture;
  concreteMap: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  patioSlabMap: THREE.CanvasTexture;
  patioSlabBump: THREE.CanvasTexture;
  brickMap: THREE.CanvasTexture;
  brickBump: THREE.CanvasTexture;
  cobbleMap: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  gravelMap: THREE.CanvasTexture;
  gravelBump: THREE.CanvasTexture;
  metalSeamMap: THREE.CanvasTexture;
  metalSeamRoughness: THREE.CanvasTexture;
  clayTileMap: THREE.CanvasTexture;
  clayTileBump: THREE.CanvasTexture;
  osbMap: THREE.CanvasTexture;
  osbBump: THREE.CanvasTexture;
  underlaymentMap: THREE.CanvasTexture;
  iceShieldMap: THREE.CanvasTexture;
  shingleMap: THREE.CanvasTexture;
  shingleBump: THREE.CanvasTexture;
  slateMap: THREE.CanvasTexture;
  slateBump: THREE.CanvasTexture;
  lawnMap: THREE.CanvasTexture;
  lawnBump: THREE.CanvasTexture;
  lawnRoughness: THREE.CanvasTexture;
  paverMap: THREE.CanvasTexture;
  paverBump: THREE.CanvasTexture;
  mulchMap: THREE.CanvasTexture;
  mulchBump: THREE.CanvasTexture;
  fenceMap: THREE.CanvasTexture;
  fenceBump: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  anisotropy: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createProceduralTextures(maxAnisotropy = 4): ProceduralTextureSet {
  const anisotropy = Math.max(1, Math.min(8, maxAnisotropy));

  // 1. Warm Architectural Plaster / Stucco (#EAE6DF) with micro-grain + subtle eave/base AO
  const [stuccoC, sCtx] = makeCanvas(512, 512);
  const [stuccoBC, sbCtx] = makeCanvas(512, 512);
  const [stuccoRC, srCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#EAE6DF';
  sCtx.fillRect(0, 0, 512, 512);
  sbCtx.fillStyle = '#808080';
  sbCtx.fillRect(0, 0, 512, 512);
  srCtx.fillStyle = '#DFDFDF'; // ~0.88 roughness
  srCtx.fillRect(0, 0, 512, 512);

  const rand1 = seededRand(101);
  // Subtle mottled plaster trowel washes
  for (let i = 0; i < 45; i++) {
    const px = rand1() * 512;
    const py = rand1() * 512;
    const rad = 32 + rand1() * 72;
    const g = sCtx.createRadialGradient(px, py, 6, px, py, rad);
    const dark = rand1() > 0.5;
    g.addColorStop(0, dark ? 'rgba(182, 175, 162, 0.14)' : 'rgba(250, 248, 243, 0.16)');
    g.addColorStop(1, 'rgba(234, 230, 223, 0)');
    sCtx.fillStyle = g;
    sCtx.beginPath();
    sCtx.arc(px, py, rad, 0, Math.PI * 2);
    sCtx.fill();
  }
  // Fine stucco sand stipple grain
  for (let i = 0; i < 11000; i++) {
    const x = rand1() * 512;
    const y = rand1() * 512;
    const r = 1 + rand1() * 2.2;
    const v = 222 + Math.floor(rand1() * 24);
    sCtx.fillStyle = `rgb(${v},${v - 4},${v - 11})`;
    sCtx.fillRect(x, y, r, r);
    const bv = 90 + Math.floor(rand1() * 76);
    sbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    sbCtx.fillRect(x, y, r, r);
    const rv = 212 + Math.floor(rand1() * 34);
    srCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    srCtx.fillRect(x, y, r, r);
  }
  // Subtle ambient occlusion darkening near top eave and bottom foundation line
  const aoTop = sCtx.createLinearGradient(0, 0, 0, 90);
  aoTop.addColorStop(0, 'rgba(72, 66, 58, 0.22)');
  aoTop.addColorStop(1, 'rgba(72, 66, 58, 0)');
  sCtx.fillStyle = aoTop;
  sCtx.fillRect(0, 0, 512, 90);

  const aoBot = sCtx.createLinearGradient(0, 440, 0, 512);
  aoBot.addColorStop(0, 'rgba(65, 60, 52, 0)');
  aoBot.addColorStop(1, 'rgba(65, 60, 52, 0.24)');
  sCtx.fillStyle = aoBot;
  sCtx.fillRect(0, 440, 512, 72);

  // 2. Natural Vertical Western Red Cedar Siding & Soffits (#9E6B43)
  const [cedarC, cCtx] = makeCanvas(512, 512);
  const [cedarBC, cbCtx] = makeCanvas(512, 512);
  const [cedarRC, crCtx] = makeCanvas(512, 512);
  const rand2 = seededRand(202);
  const planks = 10;
  const plankW = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const x0 = p * plankW;
    const shift = Math.floor((rand2() - 0.5) * 34);
    const baseR = Math.min(205, Math.max(120, 158 + shift));
    const baseG = Math.min(148, Math.max(78, 107 + Math.floor(shift * 0.72)));
    const baseB = Math.min(96, Math.max(46, 67 + Math.floor(shift * 0.5)));
    cCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
    cCtx.fillRect(x0, 0, plankW, 512);
    cbCtx.fillStyle = '#929292';
    cbCtx.fillRect(x0, 0, plankW, 512);
    const rBase = 152 + Math.floor(rand2() * 32);
    crCtx.fillStyle = `rgb(${rBase},${rBase},${rBase})`; // ~0.65 satin sheen
    crCtx.fillRect(x0, 0, plankW, 512);

    // Fine vertical wood grain streaks & subtle cathedral waves
    for (let g = 0; g < 48; g++) {
      const gx = x0 + 3 + rand2() * (plankW - 6);
      const isDark = rand2() > 0.35;
      cCtx.fillStyle = isDark
        ? `rgba(62, 34, 16, ${0.07 + rand2() * 0.14})`
        : `rgba(218, 162, 112, ${0.06 + rand2() * 0.1})`;
      cCtx.fillRect(gx, 0, 1 + rand2() * 1.6, 512);
      cbCtx.fillStyle = isDark ? 'rgba(95,95,95,0.32)' : 'rgba(175,175,175,0.28)';
      cbCtx.fillRect(gx, 0, 1.2, 512);
    }
    // Occasional small organic wood knot
    if (rand2() > 0.55) {
      const kx = x0 + 10 + rand2() * (plankW - 20);
      const ky = 40 + rand2() * 432;
      cCtx.fillStyle = 'rgba(58, 30, 14, 0.45)';
      cCtx.beginPath();
      cCtx.ellipse(kx, ky, 3.2, 7.5, 0, 0, Math.PI * 2);
      cCtx.fill();
    }
    // Crisp tongue-and-groove shadow reveal seam
    cCtx.fillStyle = '#381E0F';
    cCtx.fillRect(x0, 0, 3, 512);
    cCtx.fillStyle = 'rgba(230, 180, 130, 0.22)';
    cCtx.fillRect(x0 + 3, 0, 1.5, 512);
    cbCtx.fillStyle = '#181818';
    cbCtx.fillRect(x0, 0, 3.5, 512);
    crCtx.fillStyle = '#F0F0F0';
    crCtx.fillRect(x0, 0, 3.5, 512);
  }

  // 3. Weathered Poured-Concrete Foundation (#8E918F)
  const [concC, conCtx] = makeCanvas(512, 512);
  const [concBC, conbCtx] = makeCanvas(512, 512);
  conCtx.fillStyle = '#8E918F';
  conCtx.fillRect(0, 0, 512, 512);
  conbCtx.fillStyle = '#808080';
  conbCtx.fillRect(0, 0, 512, 512);
  const rand3 = seededRand(303);
  for (let i = 0; i < 6500; i++) {
    const x = rand3() * 512;
    const y = rand3() * 512;
    const v = 124 + Math.floor(rand3() * 38);
    conCtx.fillStyle = `rgb(${v},${v + 1},${v})`;
    conCtx.fillRect(x, y, 2.2, 2.2);
    const bv = 92 + Math.floor(rand3() * 72);
    conbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    conbCtx.fillRect(x, y, 2.2, 2.2);
  }
  // Horizontal board-form lift lines + subtle weathering
  for (let y = 0; y < 512; y += 64) {
    conCtx.fillStyle = 'rgba(42, 46, 50, 0.22)';
    conCtx.fillRect(0, y, 512, 2);
    conbCtx.fillStyle = '#3A3A3A';
    conbCtx.fillRect(0, y, 512, 2.5);
  }

  // 4. Large-Format Concrete Patio Slabs with Expansion Joints
  const [patioC, ptCtx] = makeCanvas(512, 512);
  const [patioBC, ptbCtx] = makeCanvas(512, 512);
  ptCtx.fillStyle = '#C4C2BB';
  ptCtx.fillRect(0, 0, 512, 512);
  ptbCtx.fillStyle = '#929292';
  ptbCtx.fillRect(0, 0, 512, 512);
  const randPatio = seededRand(311);
  // Subtle slab-to-slab tonal variation (2x2 large slabs per tile)
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const tone = 188 + Math.floor(randPatio() * 14);
      ptCtx.fillStyle = `rgb(${tone + 2},${tone},${tone - 4})`;
      ptCtx.fillRect(c * 256 + 3, r * 256 + 3, 250, 250);
    }
  }
  for (let i = 0; i < 6000; i++) {
    const x = randPatio() * 512;
    const y = randPatio() * 512;
    const v = 166 + Math.floor(randPatio() * 44);
    ptCtx.fillStyle = `rgba(${v},${v - 1},${v - 4},0.35)`;
    ptCtx.fillRect(x, y, 2, 2);
    const bv = 112 + Math.floor(randPatio() * 48);
    ptbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    ptbCtx.fillRect(x, y, 2, 2);
  }
  // Crisp architectural expansion joints
  ptCtx.fillStyle = '#686A6E';
  ptCtx.fillRect(0, 0, 512, 4);
  ptCtx.fillRect(0, 254, 512, 4);
  ptCtx.fillRect(0, 0, 4, 512);
  ptCtx.fillRect(254, 0, 4, 512);
  ptbCtx.fillStyle = '#1E1E1E';
  ptbCtx.fillRect(0, 0, 512, 5);
  ptbCtx.fillRect(0, 253, 512, 5);
  ptbCtx.fillRect(0, 0, 5, 512);
  ptbCtx.fillRect(253, 0, 5, 512);

  // 5. Textured Red-Brown Masonry Brick Chimney with Mortar Joints
  const [brickC, brCtx] = makeCanvas(512, 512);
  const [brickBC, brbCtx] = makeCanvas(512, 512);
  brCtx.fillStyle = '#B8B1A6'; // Warm sand-gray mortar
  brCtx.fillRect(0, 0, 512, 512);
  brbCtx.fillStyle = '#242424'; // Recessed mortar
  brbCtx.fillRect(0, 0, 512, 512);
  const randBrick = seededRand(355);
  const bRows = 12;
  const bCols = 4;
  const bRowH = 512 / bRows;
  const bColW = 512 / bCols;
  const mortar = 5;
  for (let r = 0; r < bRows; r++) {
    const off = (r % 2) * (bColW * 0.5);
    for (let c = -1; c <= bCols; c++) {
      const x0 = c * bColW + off + mortar * 0.5;
      const y0 = r * bRowH + mortar * 0.5;
      const w = bColW - mortar;
      const h = bRowH - mortar;
      const pick = randBrick();
      const baseR = pick < 0.2 ? 96 + Math.floor(randBrick() * 24) : 134 + Math.floor(randBrick() * 34);
      const baseG = Math.floor(baseR * 0.48 + randBrick() * 14);
      const baseB = Math.floor(baseR * 0.36 + randBrick() * 10);
      brCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
      brCtx.fillRect(x0, y0, w, h);
      brbCtx.fillStyle = `rgb(${155 + Math.floor(randBrick() * 35)},165,165)`;
      brbCtx.fillRect(x0, y0, w, h);
      for (let s = 0; s < 55; s++) {
        const sx = x0 + randBrick() * w;
        const sy = y0 + randBrick() * h;
        brCtx.fillStyle =
          randBrick() > 0.5 ? 'rgba(42, 18, 12, 0.25)' : 'rgba(210, 145, 115, 0.16)';
        brCtx.fillRect(sx, sy, 3, 2);
      }
    }
  }

  // 6. Architectural Cobblestone Front Walkway
  const [cobbleC, cobCtx] = makeCanvas(512, 512);
  const [cobbleBC, cobbCtx] = makeCanvas(512, 512);
  cobCtx.fillStyle = '#4E4A42'; // Compacted polymeric sand joints
  cobCtx.fillRect(0, 0, 512, 512);
  cobbCtx.fillStyle = '#222222';
  cobbCtx.fillRect(0, 0, 512, 512);
  const randCob = seededRand(388);
  const cRows = 8;
  const cCols = 5;
  const cRowH = 512 / cRows;
  const cColW = 512 / cCols;
  for (let r = 0; r < cRows; r++) {
    const off = (r % 2) * (cColW * 0.45);
    for (let c = -1; c <= cCols; c++) {
      const x0 = c * cColW + off + 4;
      const y0 = r * cRowH + 4;
      const w = cColW - 8;
      const h = cRowH - 8;
      const tone = 104 + Math.floor(randCob() * 44);
      const warm = Math.floor((randCob() - 0.35) * 14);
      cobCtx.fillStyle = `rgb(${tone + warm},${tone + Math.floor(warm * 0.4)},${tone - Math.floor(warm * 0.4)})`;
      cobCtx.beginPath();
      cobCtx.roundRect(x0, y0, w, h, 8);
      cobCtx.fill();

      cobbCtx.fillStyle = `rgb(${150 + Math.floor(randCob() * 46)},170,170)`;
      cobbCtx.beginPath();
      cobbCtx.roundRect(x0, y0, w, h, 8);
      cobbCtx.fill();

      for (let k = 0; k < 28; k++) {
        cobCtx.fillStyle = randCob() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(25,25,30,0.18)';
        cobCtx.fillRect(x0 + 4 + randCob() * (w - 8), y0 + 4 + randCob() * (h - 8), 2.5, 2.5);
      }
    }
  }

  // 7. Crushed River-Pebble French-Drain Gravel
  const [gravC, grCtx] = makeCanvas(256, 256);
  const [gravBC, grbCtx] = makeCanvas(256, 256);
  grCtx.fillStyle = '#52565C';
  grCtx.fillRect(0, 0, 256, 256);
  grbCtx.fillStyle = '#505050';
  grbCtx.fillRect(0, 0, 256, 256);
  const randGrav = seededRand(399);
  for (let i = 0; i < 1600; i++) {
    const x = randGrav() * 256;
    const y = randGrav() * 256;
    const rx = 2.2 + randGrav() * 4.2;
    const ry = 1.8 + randGrav() * 3.4;
    const tone = 82 + Math.floor(randGrav() * 88);
    const tint = Math.floor((randGrav() - 0.4) * 18);
    grCtx.fillStyle = `rgb(${tone + tint},${tone},${tone - Math.floor(tint * 0.5)})`;
    grCtx.beginPath();
    grCtx.ellipse(x, y, rx, ry, randGrav() * Math.PI, 0, Math.PI * 2);
    grCtx.fill();
    const bv = 90 + Math.floor(randGrav() * 140);
    grbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    grbCtx.beginPath();
    grbCtx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    grbCtx.fill();
  }

  // 8. Brushed Standing Seam Metal Anisotropic Grain & Roughness (#262B31)
  const [metalC, mSeamCtx] = makeCanvas(256, 256);
  const [metalRC, mrCtx] = makeCanvas(256, 256);
  mSeamCtx.fillStyle = '#262B31';
  mSeamCtx.fillRect(0, 0, 256, 256);
  mrCtx.fillStyle = '#585858'; // ~0.34 roughness
  mrCtx.fillRect(0, 0, 256, 256);
  const randMet = seededRand(412);
  for (let i = 0; i < 650; i++) {
    const x = randMet() * 256;
    const v = 34 + Math.floor(randMet() * 16);
    mSeamCtx.fillStyle = `rgba(${v},${v + 5},${v + 11},0.35)`;
    mSeamCtx.fillRect(x, 0, 1.4, 256);
    const rv = 72 + Math.floor(randMet() * 32);
    mrCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    mrCtx.fillRect(x, 0, 1.5, 256);
  }

  // 9. Kiln-Fired Clay Terracotta Tile Surface & Bump
  const [clayC, clCtx] = makeCanvas(256, 256);
  const [clayBC, clbCtx] = makeCanvas(256, 256);
  clCtx.fillStyle = '#B8542C';
  clCtx.fillRect(0, 0, 256, 256);
  clbCtx.fillStyle = '#808080';
  clbCtx.fillRect(0, 0, 256, 256);
  const randClay = seededRand(444);
  for (let i = 0; i < 3600; i++) {
    const x = randClay() * 256;
    const y = randClay() * 256;
    const d = Math.floor((randClay() - 0.5) * 44);
    clCtx.fillStyle = `rgb(${182 + d},${86 + Math.floor(d * 0.5)},${46 + Math.floor(d * 0.3)})`;
    clCtx.fillRect(x, y, 2.2, 2.2);
    const bv = 95 + Math.floor(randClay() * 75);
    clbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    clbCtx.fillRect(x, y, 2.2, 2.2);
  }

  // 10. OSB Structural Decking
  const [osbC, oCtx] = makeCanvas(256, 256);
  const [osbBC, obCtx] = makeCanvas(256, 256);
  oCtx.fillStyle = '#C99B62';
  oCtx.fillRect(0, 0, 256, 256);
  obCtx.fillStyle = '#808080';
  obCtx.fillRect(0, 0, 256, 256);
  const rand4 = seededRand(404);
  for (let i = 0; i < 550; i++) {
    const x = rand4() * 256;
    const y = rand4() * 256;
    const w = 10 + rand4() * 24;
    const h = 4 + rand4() * 8;
    const tone = Math.floor(rand4() * 44) - 22;
    oCtx.save();
    oCtx.translate(x, y);
    oCtx.rotate((rand4() - 0.5) * 0.9);
    oCtx.fillStyle = `rgb(${198 + tone},${150 + tone},${92 + Math.floor(tone * 0.7)})`;
    oCtx.fillRect(-w / 2, -h / 2, w, h);
    oCtx.restore();

    obCtx.save();
    obCtx.translate(x, y);
    obCtx.rotate((rand4() - 0.5) * 0.9);
    const bv = 105 + Math.floor(rand4() * 60);
    obCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    obCtx.fillRect(-w / 2, -h / 2, w, h);
    obCtx.restore();
  }
  oCtx.strokeStyle = 'rgba(72, 46, 18, 0.5)';
  oCtx.lineWidth = 2;
  oCtx.strokeRect(1, 1, 254, 126);
  oCtx.strokeRect(1, 129, 254, 126);

  // 11. Synthetic Underlayment (Technical Woven Polymer)
  const [underC, uCtx] = makeCanvas(256, 256);
  uCtx.fillStyle = '#334155';
  uCtx.fillRect(0, 0, 256, 256);
  uCtx.strokeStyle = 'rgba(203, 213, 225, 0.28)';
  uCtx.lineWidth = 1;
  for (let i = 0; i < 256; i += 16) {
    uCtx.beginPath();
    uCtx.moveTo(i, 0);
    uCtx.lineTo(i, 256);
    uCtx.stroke();
    uCtx.beginPath();
    uCtx.moveTo(0, i);
    uCtx.lineTo(256, i);
    uCtx.stroke();
  }
  uCtx.strokeStyle = 'rgba(234, 88, 12, 0.65)';
  uCtx.lineWidth = 2;
  uCtx.setLineDash([8, 6]);
  uCtx.beginPath();
  uCtx.moveTo(0, 64);
  uCtx.lineTo(256, 64);
  uCtx.moveTo(0, 192);
  uCtx.lineTo(256, 192);
  uCtx.stroke();

  // 12. Ice & Water Shield Membrane (Cross-hatched SBS bitumen)
  const [iceC, iCtx] = makeCanvas(256, 256);
  iCtx.fillStyle = '#141B29';
  iCtx.fillRect(0, 0, 256, 256);
  iCtx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  iCtx.lineWidth = 1;
  for (let i = -256; i < 512; i += 14) {
    iCtx.beginPath();
    iCtx.moveTo(i, 0);
    iCtx.lineTo(i + 256, 256);
    iCtx.stroke();
    iCtx.beginPath();
    iCtx.moveTo(i + 256, 0);
    iCtx.lineTo(i, 256);
    iCtx.stroke();
  }

  // 13. Architectural Asphalt Shingle Granules
  const [shingC, shCtx] = makeCanvas(256, 256);
  const [shingBC, shbCtx] = makeCanvas(256, 256);
  shCtx.fillStyle = '#2A313C';
  shCtx.fillRect(0, 0, 256, 256);
  shbCtx.fillStyle = '#808080';
  shbCtx.fillRect(0, 0, 256, 256);
  const rand5 = seededRand(505);
  for (let i = 0; i < 6500; i++) {
    const x = rand5() * 256;
    const y = rand5() * 256;
    const v = 28 + Math.floor(rand5() * 48);
    shCtx.fillStyle = `rgb(${v},${v + 4},${v + 9})`;
    shCtx.fillRect(x, y, 1.8, 1.8);
    const bv = 70 + Math.floor(rand5() * 120);
    shbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    shbCtx.fillRect(x, y, 2, 2);
  }

  // 14. Natural Cleft Slate Stone
  const [slateC, slCtx] = makeCanvas(256, 256);
  const [slateBC, slbCtx] = makeCanvas(256, 256);
  slCtx.fillStyle = '#363E4D';
  slCtx.fillRect(0, 0, 256, 256);
  slbCtx.fillStyle = '#808080';
  slbCtx.fillRect(0, 0, 256, 256);
  const rand6 = seededRand(606);
  for (let y = 0; y < 256; y += 3) {
    const v = 46 + Math.floor(rand6() * 24);
    slCtx.fillStyle = `rgba(${v},${v + 6},${v + 16},0.5)`;
    slCtx.fillRect(0, y, 256, 2 + rand6() * 3);
    const bv = 90 + Math.floor(rand6() * 75);
    slbCtx.fillStyle = `rgba(${bv},${bv},${bv},0.6)`;
    slbCtx.fillRect(0, y, 256, 2);
  }

  // 15. Multi-Toned Organic Residential Lawn Turf + Bump + Roughness
  const [lawnC, lCtx] = makeCanvas(512, 512);
  const [lawnBC, lbCtx] = makeCanvas(512, 512);
  const [lawnRC, lrCtx] = makeCanvas(512, 512);
  lCtx.fillStyle = '#2D4F1E';
  lCtx.fillRect(0, 0, 512, 512);
  lbCtx.fillStyle = '#7A7A7A';
  lbCtx.fillRect(0, 0, 512, 512);
  lrCtx.fillStyle = '#E4E4E4';
  lrCtx.fillRect(0, 0, 512, 512);

  const randLawn = seededRand(707);
  for (let i = 0; i < 68; i++) {
    const px = randLawn() * 512;
    const py = randLawn() * 512;
    const radius = 38 + randLawn() * 96;
    const isSunlit = randLawn() > 0.4;
    const patchColor = isSunlit ? 'rgba(74, 124, 44, 0.30)' : 'rgba(30, 58, 18, 0.28)';
    for (const ox of [-512, 0, 512]) {
      for (const oy of [-512, 0, 512]) {
        const cx = px + ox;
        const cy = py + oy;
        if (cx + radius < 0 || cx - radius > 512 || cy + radius < 0 || cy - radius > 512) continue;
        const g = lCtx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius);
        g.addColorStop(0, patchColor);
        g.addColorStop(1, 'rgba(45, 79, 30, 0)');
        lCtx.fillStyle = g;
        lCtx.beginPath();
        lCtx.arc(cx, cy, radius, 0, Math.PI * 2);
        lCtx.fill();
      }
    }
  }
  for (let i = 0; i < 9500; i++) {
    const x = randLawn() * 512;
    const y = randLawn() * 512;
    const pick = randLawn();
    if (pick < 0.14) {
      lCtx.fillStyle = 'rgba(42, 33, 22, 0.42)';
      lCtx.fillRect(x, y, 2.2, 2.2);
      lbCtx.fillStyle = 'rgb(64, 64, 64)';
      lbCtx.fillRect(x, y, 2.5, 2.5);
      lrCtx.fillStyle = 'rgb(245, 245, 245)';
      lrCtx.fillRect(x, y, 2.5, 2.5);
    } else if (pick < 0.58) {
      const g = 74 + Math.floor(randLawn() * 34);
      lCtx.fillStyle = `rgba(${Math.floor(g * 0.54)}, ${g}, ${Math.floor(g * 0.32)}, 0.58)`;
      lCtx.fillRect(x, y, 1.8, 3.6);
      const bv = 115 + Math.floor(randLawn() * 70);
      lbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      lbCtx.fillRect(x, y, 2, 3);
    } else {
      const g = 108 + Math.floor(randLawn() * 44);
      lCtx.fillStyle = `rgba(${Math.floor(g * 0.62)}, ${g}, ${Math.floor(g * 0.35)}, 0.48)`;
      lCtx.fillRect(x, y, 1.6, 3.8);
      const rv = 205 + Math.floor(randLawn() * 35);
      lrCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      lrCtx.fillRect(x, y, 2, 2);
    }
  }

  // 16. Architectural Stone / Concrete Paver Driveway
  const [paverC, pCtx] = makeCanvas(512, 512);
  const [paverBC, pbCtx] = makeCanvas(512, 512);
  pCtx.fillStyle = '#505660';
  pCtx.fillRect(0, 0, 512, 512);
  pbCtx.fillStyle = '#2B2B2B';
  pbCtx.fillRect(0, 0, 512, 512);
  const randPaver = seededRand(808);
  const pRows = 4;
  const pCols = 2;
  const pRowH = 512 / pRows;
  const pColW = 512 / pCols;
  const joint = 5;
  for (let r = 0; r < pRows; r++) {
    const offset = (r % 2) * (pColW * 0.5);
    for (let c = -1; c <= pCols; c++) {
      const x0 = c * pColW + offset + joint * 0.5;
      const y0 = r * pRowH + joint * 0.5;
      const w = pColW - joint;
      const h = pRowH - joint;
      const tone = 152 + Math.floor(randPaver() * 24);
      const warm = Math.floor(randPaver() * 6);
      pCtx.fillStyle = `rgb(${tone + warm},${tone + 2},${tone - 2})`;
      pCtx.fillRect(x0, y0, w, h);
      pbCtx.fillStyle = `rgb(${150 + Math.floor(randPaver() * 24)},150,150)`;
      pbCtx.fillRect(x0, y0, w, h);
      for (let s = 0; s < 120; s++) {
        const sx = x0 + randPaver() * w;
        const sy = y0 + randPaver() * h;
        const sv = tone - 24 + Math.floor(randPaver() * 44);
        pCtx.fillStyle = `rgba(${sv},${sv},${sv + 2},0.34)`;
        pCtx.fillRect(sx, sy, 2.2, 2.2);
      }
    }
  }

  // 17. Dark Shredded Bark Mulch
  const [mulchC, mCtx] = makeCanvas(256, 256);
  const [mulchBC, mbCtx] = makeCanvas(256, 256);
  mCtx.fillStyle = '#261912';
  mCtx.fillRect(0, 0, 256, 256);
  mbCtx.fillStyle = '#606060';
  mbCtx.fillRect(0, 0, 256, 256);
  const randMulch = seededRand(909);
  for (let i = 0; i < 1100; i++) {
    const x = randMulch() * 256;
    const y = randMulch() * 256;
    const w = 5 + randMulch() * 14;
    const h = 2 + randMulch() * 4.5;
    const angle = randMulch() * Math.PI;
    const r = 42 + Math.floor(randMulch() * 34);
    const g = 27 + Math.floor(randMulch() * 22);
    const b = 18 + Math.floor(randMulch() * 14);
    mCtx.save();
    mCtx.translate(x, y);
    mCtx.rotate(angle);
    mCtx.fillStyle = `rgb(${r},${g},${b})`;
    mCtx.fillRect(-w / 2, -h / 2, w, h);
    mCtx.restore();

    mbCtx.save();
    mbCtx.translate(x, y);
    mbCtx.rotate(angle);
    const bv = 80 + Math.floor(randMulch() * 115);
    mbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    mbCtx.fillRect(-w / 2, -h / 2, w, h);
    mbCtx.restore();
  }

  // 18. Weathered Horizontal Cedar Privacy Fence
  const [fenceC, fCtx] = makeCanvas(256, 256);
  const [fenceBC, fbCtx] = makeCanvas(256, 256);
  const randFence = seededRand(955);
  const slats = 8;
  const slatH = 256 / slats;
  for (let s = 0; s < slats; s++) {
    const y0 = s * slatH;
    const shift = Math.floor((randFence() - 0.5) * 28);
    fCtx.fillStyle = `rgb(${132 + shift},${98 + Math.floor(shift * 0.7)},${68 + Math.floor(shift * 0.5)})`;
    fCtx.fillRect(0, y0, 256, slatH);
    fbCtx.fillStyle = '#909090';
    fbCtx.fillRect(0, y0, 256, slatH);
    for (let g = 0; g < 16; g++) {
      fCtx.fillStyle = `rgba(55, 34, 18, ${0.06 + randFence() * 0.1})`;
      fCtx.fillRect(0, y0 + randFence() * slatH, 256, 1.4);
    }
    fCtx.fillStyle = '#362314';
    fCtx.fillRect(0, y0, 256, 3);
    fbCtx.fillStyle = '#1C1C1C';
    fbCtx.fillRect(0, y0, 256, 3.5);
  }

  // 19. Soft Radial Contact Shadow Disc
  const [shadowC, shdCtx] = makeCanvas(256, 256);
  const grad = shdCtx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0, 'rgba(12, 22, 10, 0.52)');
  grad.addColorStop(0.58, 'rgba(12, 22, 10, 0.24)');
  grad.addColorStop(1, 'rgba(12, 22, 10, 0.0)');
  shdCtx.fillStyle = grad;
  shdCtx.fillRect(0, 0, 256, 256);
  const contactShadowMap = new THREE.CanvasTexture(shadowC);
  contactShadowMap.needsUpdate = true;

  const textures: ProceduralTextureSet = {
    stuccoMap: finalizeTexture(stuccoC, true, 2, 1, anisotropy),
    stuccoBump: finalizeTexture(stuccoBC, false, 2, 1, anisotropy),
    stuccoRoughness: finalizeTexture(stuccoRC, false, 2, 1, anisotropy),
    cedarMap: finalizeTexture(cedarC, true, 2.4, 1.4, anisotropy),
    cedarBump: finalizeTexture(cedarBC, false, 2.4, 1.4, anisotropy),
    cedarRoughness: finalizeTexture(cedarRC, false, 2.4, 1.4, anisotropy),
    concreteMap: finalizeTexture(concC, true, 3, 1.5, anisotropy),
    concreteBump: finalizeTexture(concBC, false, 3, 1.5, anisotropy),
    patioSlabMap: finalizeTexture(patioC, true, 3, 3.5, anisotropy),
    patioSlabBump: finalizeTexture(patioBC, false, 3, 3.5, anisotropy),
    brickMap: finalizeTexture(brickC, true, 1.4, 4.2, anisotropy),
    brickBump: finalizeTexture(brickBC, false, 1.4, 4.2, anisotropy),
    cobbleMap: finalizeTexture(cobbleC, true, 1.4, 6.5, anisotropy),
    cobbleBump: finalizeTexture(cobbleBC, false, 1.4, 6.5, anisotropy),
    gravelMap: finalizeTexture(gravC, true, 6, 6, anisotropy),
    gravelBump: finalizeTexture(gravBC, false, 6, 6, anisotropy),
    metalSeamMap: finalizeTexture(metalC, true, 4, 2, anisotropy),
    metalSeamRoughness: finalizeTexture(metalRC, false, 4, 2, anisotropy),
    clayTileMap: finalizeTexture(clayC, true, 2, 2, anisotropy),
    clayTileBump: finalizeTexture(clayBC, false, 2, 2, anisotropy),
    osbMap: finalizeTexture(osbC, true, 3, 2, anisotropy),
    osbBump: finalizeTexture(osbBC, false, 3, 2, anisotropy),
    underlaymentMap: finalizeTexture(underC, true, 4, 2.5, anisotropy),
    iceShieldMap: finalizeTexture(iceC, true, 5, 2, anisotropy),
    shingleMap: finalizeTexture(shingC, true, 2, 2, anisotropy),
    shingleBump: finalizeTexture(shingBC, false, 2, 2, anisotropy),
    slateMap: finalizeTexture(slateC, true, 1.5, 1.5, anisotropy),
    slateBump: finalizeTexture(slateBC, false, 1.5, 1.5, anisotropy),
    lawnMap: finalizeTexture(lawnC, true, 12, 12, anisotropy),
    lawnBump: finalizeTexture(lawnBC, false, 12, 12, anisotropy),
    lawnRoughness: finalizeTexture(lawnRC, false, 12, 12, anisotropy),
    paverMap: finalizeTexture(paverC, true, 2, 8, anisotropy),
    paverBump: finalizeTexture(paverBC, false, 2, 8, anisotropy),
    mulchMap: finalizeTexture(mulchC, true, 4, 4, anisotropy),
    mulchBump: finalizeTexture(mulchBC, false, 4, 4, anisotropy),
    fenceMap: finalizeTexture(fenceC, true, 4, 1, anisotropy),
    fenceBump: finalizeTexture(fenceBC, false, 4, 1, anisotropy),
    contactShadowMap,
    dispose: () => {
      textures.stuccoMap.dispose();
      textures.stuccoBump.dispose();
      textures.stuccoRoughness.dispose();
      textures.cedarMap.dispose();
      textures.cedarBump.dispose();
      textures.cedarRoughness.dispose();
      textures.concreteMap.dispose();
      textures.concreteBump.dispose();
      textures.patioSlabMap.dispose();
      textures.patioSlabBump.dispose();
      textures.brickMap.dispose();
      textures.brickBump.dispose();
      textures.cobbleMap.dispose();
      textures.cobbleBump.dispose();
      textures.gravelMap.dispose();
      textures.gravelBump.dispose();
      textures.metalSeamMap.dispose();
      textures.metalSeamRoughness.dispose();
      textures.clayTileMap.dispose();
      textures.clayTileBump.dispose();
      textures.osbMap.dispose();
      textures.osbBump.dispose();
      textures.underlaymentMap.dispose();
      textures.iceShieldMap.dispose();
      textures.shingleMap.dispose();
      textures.shingleBump.dispose();
      textures.slateMap.dispose();
      textures.slateBump.dispose();
      textures.lawnMap.dispose();
      textures.lawnBump.dispose();
      textures.lawnRoughness.dispose();
      textures.paverMap.dispose();
      textures.paverBump.dispose();
      textures.mulchMap.dispose();
      textures.mulchBump.dispose();
      textures.fenceMap.dispose();
      textures.fenceBump.dispose();
      textures.contactShadowMap.dispose();
    },
  };

  return textures;
}
