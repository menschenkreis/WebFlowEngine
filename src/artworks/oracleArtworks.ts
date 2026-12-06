export interface ArtworkAsset {
  id: string;
  label: string;
  archetype: string;
  pngUrl: string;
}

export interface MicroIconAssets {
  venus: string;
  mars: string;
  both: string;
  crown: string;
  incense: string;
}

const PALETTE = {
  obsidian: '#120819',
  deepPlum: '#1f0f2e',
  cobalt: '#2145d6',
  ultramarine: '#3668ff',
  violet: '#7c4dff',
  magenta: '#d63f8b',
  coral: '#ff6148',
  amber: '#ffb35c',
  gold: '#e6b873',
  cream: '#f7ead8',
};

function makeCanvas(size: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  return { canvas, ctx };
}

function drawFlowRibbon(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx1: number,
  cy1: number,
  cx2: number,
  cy2: number,
  x1: number,
  y1: number,
  width: number,
  colors: string[],
): void {
  const steps = colors.length;
  for (let i = 0; i < steps; i++) {
    const t = i / Math.max(1, steps - 1);
    const offset = (t - 0.5) * width * 0.42;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x0 + offset * 0.4, y0 + offset);
    ctx.bezierCurveTo(
      cx1 + offset,
      cy1 - offset * 0.5,
      cx2 - offset,
      cy2 + offset * 0.6,
      x1 - offset * 0.3,
      y1 + offset,
    );
    ctx.strokeStyle = colors[i];
    ctx.lineWidth = width * (0.45 - Math.abs(t - 0.5) * 0.28);
    ctx.lineCap = 'round';
    ctx.globalAlpha = 0.88;
    ctx.stroke();
    ctx.restore();
  }
}

function drawStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  points: number,
  color: string,
): void {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawTarotFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  bgColor = PALETTE.deepPlum,
): void {
  ctx.save();
  // Card body
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  const bg = ctx.createLinearGradient(x, y, x + w, y + h);
  bg.addColorStop(0, '#261238');
  bg.addColorStop(0.55, bgColor);
  bg.addColorStop(1, '#12081b');
  ctx.fillStyle = bg;
  ctx.fill();

  // Outer gilded border
  ctx.lineWidth = 7;
  ctx.strokeStyle = PALETTE.gold;
  ctx.stroke();

  // Inner filigree border
  ctx.beginPath();
  ctx.roundRect(x + 13, y + 13, w - 26, h - 26, Math.max(6, r - 8));
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PALETTE.cream;
  ctx.stroke();

  // Corner stars
  const inset = 28;
  drawStarburst(ctx, x + inset, y + inset, 8, 2.5, 4, PALETTE.gold);
  drawStarburst(ctx, x + w - inset, y + inset, 8, 2.5, 4, PALETTE.gold);
  drawStarburst(ctx, x + inset, y + h - inset, 8, 2.5, 4, PALETTE.gold);
  drawStarburst(ctx, x + w - inset, y + h - inset, 8, 2.5, 4, PALETTE.gold);
  ctx.restore();
}

function renderOracleEye(): string {
  const S = 512;
  const { canvas, ctx } = makeCanvas(S);

  // Swirling silk ribbons behind and around the mirror card
  drawFlowRibbon(ctx, 26, 330, 120, 180, 390, 410, 486, 175, 110, [
    PALETTE.cobalt,
    PALETTE.violet,
    PALETTE.magenta,
    PALETTE.coral,
    PALETTE.amber,
  ]);
  drawFlowRibbon(ctx, 42, 165, 165, 95, 345, 290, 474, 355, 86, [
    PALETTE.violet,
    PALETTE.coral,
    PALETTE.cream,
    PALETTE.ultramarine,
  ]);

  // Cream tarot card body
  ctx.save();
  ctx.translate(256, 256);
  ctx.rotate(-0.04);
  ctx.translate(-256, -256);

  ctx.beginPath();
  ctx.roundRect(114, 52, 284, 408, 20);
  const cardGrad = ctx.createLinearGradient(114, 52, 398, 460);
  cardGrad.addColorStop(0, '#faeede');
  cardGrad.addColorStop(0.55, '#eed7bb');
  cardGrad.addColorStop(1, '#dfc09b');
  ctx.fillStyle = cardGrad;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PALETTE.gold;
  ctx.stroke();

  // Moon phases across the top of the card
  ctx.beginPath();
  ctx.arc(256, 94, 18, 0, Math.PI * 2);
  ctx.fillStyle = '#2c173d';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PALETTE.coral;
  ctx.stroke();

  // Flanking crescents
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(256 + dir * 48, 96, 11, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.restore();
  }

  // Sunburst rays behind the oval mirror
  ctx.save();
  ctx.strokeStyle = '#c89552';
  ctx.lineWidth = 2;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 102, 258 + Math.sin(a) * 116);
    ctx.lineTo(256 + Math.cos(a) * 136, 258 + Math.sin(a) * 150);
    ctx.stroke();
  }
  ctx.restore();

  // Ornate mirror handle
  const handleGrad = ctx.createLinearGradient(236, 360, 276, 446);
  handleGrad.addColorStop(0, '#f3d095');
  handleGrad.addColorStop(1, '#9c6e32');
  ctx.fillStyle = handleGrad;
  ctx.beginPath();
  ctx.roundRect(243, 362, 26, 78, 12);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(256, 434, 18, 0, Math.PI * 2);
  ctx.fill();

  // Oval mirror aperture
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(256, 254, 96, 114, 0, 0, Math.PI * 2);
  ctx.clip();

  const mirrorBg = ctx.createLinearGradient(160, 140, 352, 368);
  mirrorBg.addColorStop(0, PALETTE.cobalt);
  mirrorBg.addColorStop(0.5, PALETTE.violet);
  mirrorBg.addColorStop(1, PALETTE.coral);
  ctx.fillStyle = mirrorBg;
  ctx.fillRect(150, 130, 220, 250);

  // Flowing waves inside mirror
  drawFlowRibbon(ctx, 155, 200, 210, 155, 295, 285, 358, 175, 58, [
    PALETTE.coral,
    PALETTE.cream,
    PALETTE.ultramarine,
  ]);
  drawFlowRibbon(ctx, 155, 315, 225, 275, 285, 350, 358, 295, 52, [
    PALETTE.ultramarine,
    PALETTE.magenta,
    PALETTE.amber,
  ]);

  // Mystic eye
  ctx.beginPath();
  ctx.moveTo(182, 254);
  ctx.quadraticCurveTo(256, 204, 330, 254);
  ctx.quadraticCurveTo(256, 304, 182, 254);
  ctx.closePath();
  ctx.fillStyle = '#fdf4ea';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#2d153e';
  ctx.stroke();

  // Cobalt iris
  const iris = ctx.createRadialGradient(256, 254, 4, 256, 254, 32);
  iris.addColorStop(0, '#0a1655');
  iris.addColorStop(0.42, PALETTE.ultramarine);
  iris.addColorStop(0.85, PALETTE.cobalt);
  iris.addColorStop(1, '#120826');
  ctx.beginPath();
  ctx.arc(256, 254, 31, 0, Math.PI * 2);
  ctx.fillStyle = iris;
  ctx.fill();

  // Pupil + specular catchlight
  ctx.beginPath();
  ctx.arc(256, 254, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#090313';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(245, 244, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  // Gold mirror rim
  ctx.beginPath();
  ctx.ellipse(256, 254, 98, 116, 0, 0, Math.PI * 2);
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#c99449';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fae1b3';
  ctx.stroke();

  drawStarburst(ctx, 165, 398, 14, 3.5, 6, '#b87d39');
  drawStarburst(ctx, 345, 398, 14, 3.5, 6, '#b87d39');
  ctx.restore();

  return canvas.toDataURL('image/png');
}

function renderTheWitch(): string {
  const S = 512;
  const { canvas, ctx } = makeCanvas(S);

  // Outer medallion glow disc
  ctx.save();
  ctx.beginPath();
  ctx.arc(256, 256, 212, 0, Math.PI * 2);
  const bg = ctx.createRadialGradient(240, 215, 24, 256, 256, 212);
  bg.addColorStop(0, '#32185c');
  bg.addColorStop(0.65, '#1d0d33');
  bg.addColorStop(1, '#12071d');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.clip();

  // Cobalt crescent moon
  ctx.save();
  ctx.beginPath();
  ctx.arc(242, 232, 132, 0, Math.PI * 2);
  const moonGrad = ctx.createRadialGradient(210, 195, 18, 242, 232, 135);
  moonGrad.addColorStop(0, '#80a8ff');
  moonGrad.addColorStop(0.45, PALETTE.ultramarine);
  moonGrad.addColorStop(1, PALETTE.cobalt);
  ctx.fillStyle = moonGrad;
  ctx.fill();

  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(294, 224, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Re-fill cut hole with deep sky so inside remains opaque obsidian-plum
  ctx.beginPath();
  ctx.arc(294, 224, 109, 0, Math.PI * 2);
  ctx.fillStyle = '#190a2a';
  ctx.fill();

  // Redraw crescent cleanly over sky
  ctx.save();
  const cCanvas = document.createElement('canvas');
  cCanvas.width = S;
  cCanvas.height = S;
  const cCtx = cCanvas.getContext('2d')!;
  cCtx.beginPath();
  cCtx.arc(236, 230, 132, 0, Math.PI * 2);
  const mg = cCtx.createLinearGradient(120, 110, 310, 350);
  mg.addColorStop(0, '#9cb8ff');
  mg.addColorStop(0.5, PALETTE.ultramarine);
  mg.addColorStop(1, PALETTE.violet);
  cCtx.fillStyle = mg;
  cCtx.fill();
  cCtx.globalCompositeOperation = 'destination-out';
  cCtx.beginPath();
  cCtx.arc(292, 224, 108, 0, Math.PI * 2);
  cCtx.fill();
  ctx.drawImage(cCanvas, 0, 0);
  ctx.restore();

  // Stars
  drawStarburst(ctx, 356, 146, 18, 4, 4, PALETTE.cream);
  drawStarburst(ctx, 140, 168, 10, 2.5, 4, PALETTE.gold);
  drawStarburst(ctx, 378, 250, 9, 2, 4, PALETTE.gold);

  // Sleek dark cat silhouette facing right
  ctx.save();
  ctx.fillStyle = '#12081b';
  ctx.strokeStyle = '#6c58a6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(190, 420);
  ctx.quadraticCurveTo(185, 310, 240, 275);
  ctx.lineTo(246, 232); // neck
  ctx.lineTo(240, 194); // left ear base
  ctx.lineTo(256, 164); // left ear tip
  ctx.lineTo(274, 186); // forehead
  ctx.lineTo(294, 162); // right ear tip
  ctx.lineTo(302, 198); // right cheek
  ctx.quadraticCurveTo(324, 212, 316, 232); // nose
  ctx.quadraticCurveTo(298, 248, 294, 286); // chest
  ctx.quadraticCurveTo(326, 336, 306, 420);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing amber cat eye
  ctx.beginPath();
  ctx.ellipse(294, 208, 9, 6, -0.15, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.amber;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(295, 208, 2.5, 5, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#140814';
  ctx.fill();
  ctx.restore();

  // Lavender sprigs left + coral lily blossom right
  for (let s = 0; s < 5; s++) {
    const angle = -0.55 + s * 0.16;
    ctx.save();
    ctx.translate(155, 405);
    ctx.rotate(angle);
    ctx.strokeStyle = '#7ea674';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -110);
    ctx.stroke();
    for (let b = 0; b < 5; b++) {
      ctx.beginPath();
      ctx.ellipse(-6, -54 - b * 12, 6, 4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(6, -58 - b * 12, 6, 4, 0.4, 0, Math.PI * 2);
      ctx.fillStyle = b % 2 === 0 ? '#a87dff' : '#d59cff';
      ctx.fill();
    }
    ctx.restore();
  }

  // Coral lily blossom
  ctx.save();
  ctx.translate(334, 370);
  for (let p = 0; p < 6; p++) {
    ctx.save();
    ctx.rotate((p / 6) * Math.PI * 2 + 0.3);
    const pg = ctx.createLinearGradient(0, 0, 0, -56);
    pg.addColorStop(0, PALETTE.coral);
    pg.addColorStop(1, '#ffb39b');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(18, -28, 0, -56);
    ctx.quadraticCurveTo(-18, -28, 0, 0);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.amber;
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // Ornate gilded ring around medallion
  ctx.beginPath();
  ctx.arc(256, 256, 212, 0, Math.PI * 2);
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#b9833a';
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PALETTE.cream;
  ctx.stroke();

  drawStarburst(ctx, 256, 44, 16, 5, 8, PALETTE.gold);
  drawStarburst(ctx, 256, 468, 16, 5, 8, PALETTE.gold);

  return canvas.toDataURL('image/png');
}

function renderThePoet(): string {
  const S = 512;
  const { canvas, ctx } = makeCanvas(S);

  // Flowing coral & ultramarine backdrop ribbons
  drawFlowRibbon(ctx, 32, 340, 130, 160, 380, 360, 480, 150, 105, [
    PALETTE.coral,
    PALETTE.violet,
    PALETTE.ultramarine,
  ]);

  drawTarotFrame(ctx, 104, 42, 304, 428, 22);

  // Clip artwork inside card
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(118, 56, 276, 400, 14);
  ctx.clip();

  // Cream crescent moon face
  const moonCanvas = document.createElement('canvas');
  moonCanvas.width = S;
  moonCanvas.height = S;
  const mCtx = moonCanvas.getContext('2d')!;
  mCtx.beginPath();
  mCtx.arc(268, 218, 114, 0, Math.PI * 2);
  const mg = mCtx.createLinearGradient(165, 115, 365, 330);
  mg.addColorStop(0, PALETTE.cream);
  mg.addColorStop(1, '#cba579');
  mCtx.fillStyle = mg;
  mCtx.fill();
  mCtx.globalCompositeOperation = 'destination-out';
  mCtx.beginPath();
  mCtx.arc(216, 206, 94, 0, Math.PI * 2);
  mCtx.fill();
  ctx.drawImage(moonCanvas, 0, 0);

  // Ink river swirling across the bottom of the card
  drawFlowRibbon(ctx, 112, 368, 185, 318, 300, 405, 402, 342, 74, [
    PALETTE.cobalt,
    PALETTE.ultramarine,
    '#79a8ff',
    PALETTE.cream,
  ]);

  // Sculpted violet feather quill dipping into the ink
  ctx.save();
  ctx.translate(274, 212);
  ctx.rotate(0.55);
  // Plume
  const qg = ctx.createLinearGradient(-22, -135, 22, 75);
  qg.addColorStop(0, '#b789ff');
  qg.addColorStop(0.5, PALETTE.violet);
  qg.addColorStop(1, PALETTE.magenta);
  ctx.fillStyle = qg;
  ctx.beginPath();
  ctx.moveTo(0, -138);
  ctx.quadraticCurveTo(38, -50, 18, 52);
  ctx.lineTo(0, 74);
  ctx.lineTo(-18, 52);
  ctx.quadraticCurveTo(-36, -52, 0, -138);
  ctx.fill();
  // Quill shaft + golden nib
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -125);
  ctx.lineTo(0, 94);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.moveTo(-6, 90);
  ctx.lineTo(6, 90);
  ctx.lineTo(0, 118);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  drawStarburst(ctx, 168, 128, 16, 3.5, 4, PALETTE.gold);
  drawStarburst(ctx, 345, 294, 14, 3, 4, PALETTE.cream);
  ctx.restore();

  return canvas.toDataURL('image/png');
}

function renderTheGoth(): string {
  const S = 512;
  const { canvas, ctx } = makeCanvas(S);

  drawTarotFrame(ctx, 104, 42, 304, 428, 22);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(118, 56, 276, 400, 14);
  ctx.clip();

  // Violet solar eclipse halo
  const halo = ctx.createRadialGradient(256, 206, 56, 256, 206, 152);
  halo.addColorStop(0, '#0c0514');
  halo.addColorStop(0.45, '#0c0514');
  halo.addColorStop(0.52, PALETTE.violet);
  halo.addColorStop(0.76, 'rgba(124, 77, 255, 0.25)');
  halo.addColorStop(1, 'rgba(18, 8, 27, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(118, 56, 276, 320);

  // Eclipse rays
  ctx.save();
  ctx.strokeStyle = 'rgba(230, 184, 115, 0.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 76, 206 + Math.sin(a) * 76);
    ctx.lineTo(256 + Math.cos(a) * (112 + (i % 2) * 24), 206 + Math.sin(a) * (112 + (i % 2) * 24));
    ctx.stroke();
  }
  ctx.restore();

  // Plum billowing clouds along bottom
  ctx.fillStyle = '#5f3b8f';
  for (let c = 0; c < 6; c++) {
    ctx.beginPath();
    ctx.arc(140 + c * 48, 396 + (c % 2) * 16, 48, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8b5cc7';
  for (let c = 0; c < 5; c++) {
    ctx.beginPath();
    ctx.arc(156 + c * 50, 412 + (c % 2) * 10, 38, 0, Math.PI * 2);
    ctx.fill();
  }

  // Symmetrical cream-and-gold Luna Moth
  ctx.save();
  ctx.translate(256, 258);
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.scale(dir, 1);
    const wg = ctx.createLinearGradient(0, -50, 112, 60);
    wg.addColorStop(0, PALETTE.cream);
    wg.addColorStop(0.65, '#dfc096');
    wg.addColorStop(1, '#8c6137');
    ctx.fillStyle = wg;
    ctx.strokeStyle = '#251034';
    ctx.lineWidth = 3;

    // Upper wing
    ctx.beginPath();
    ctx.moveTo(8, -14);
    ctx.bezierCurveTo(64, -68, 122, -46, 116, -6);
    ctx.bezierCurveTo(106, 22, 48, 28, 10, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lower tailed wing
    ctx.beginPath();
    ctx.moveTo(8, 14);
    ctx.bezierCurveTo(68, 24, 96, 62, 66, 98);
    ctx.bezierCurveTo(54, 112, 40, 92, 34, 72);
    ctx.bezierCurveTo(22, 62, 10, 46, 6, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wing eye crescent
    ctx.beginPath();
    ctx.arc(58, -12, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#240f36';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(56, -13, 6, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
    ctx.restore();
  }

  // Moth body
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.ellipse(0, 6, 10, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#240f36';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
  return canvas.toDataURL('image/png');
}

function renderFlowCrest(): string {
  const S = 512;
  const { canvas, ctx } = makeCanvas(S);

  drawFlowRibbon(ctx, 48, 390, 90, 120, 420, 400, 464, 122, 132, [
    PALETTE.cobalt,
    PALETTE.ultramarine,
    PALETTE.violet,
    PALETTE.magenta,
    PALETTE.coral,
    PALETTE.amber,
  ]);
  drawFlowRibbon(ctx, 74, 128, 220, 42, 290, 468, 438, 376, 112, [
    PALETTE.violet,
    PALETTE.coral,
    PALETTE.cream,
    PALETTE.cobalt,
  ]);
  drawStarburst(ctx, 256, 256, 36, 9, 8, PALETTE.cream);
  drawStarburst(ctx, 138, 154, 14, 3.5, 4, PALETTE.gold);
  drawStarburst(ctx, 376, 356, 14, 3.5, 4, PALETTE.gold);

  return canvas.toDataURL('image/png');
}

function renderMicroVenus(): string {
  const S = 160;
  const { canvas, ctx } = makeCanvas(S);
  // Coral planet
  const pg = ctx.createRadialGradient(84, 52, 8, 92, 62, 42);
  pg.addColorStop(0, PALETTE.amber);
  pg.addColorStop(0.55, PALETTE.coral);
  pg.addColorStop(1, '#78223d');
  ctx.beginPath();
  ctx.arc(92, 62, 38, 0, Math.PI * 2);
  ctx.fillStyle = pg;
  ctx.fill();

  // Orbital gold ring
  ctx.save();
  ctx.translate(80, 82);
  ctx.rotate(-0.28);
  ctx.beginPath();
  ctx.ellipse(0, 0, 62, 16, 0, 0, Math.PI * 2);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = PALETTE.gold;
  ctx.stroke();
  ctx.restore();

  // Orchid petals
  ctx.save();
  ctx.translate(64, 88);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i / 5) * Math.PI * 2 - 0.3);
    const og = ctx.createLinearGradient(0, 0, 0, -40);
    og.addColorStop(0, PALETTE.violet);
    og.addColorStop(1, PALETTE.cream);
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.ellipse(0, -20, 14, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.coral;
  ctx.fill();
  ctx.restore();

  return canvas.toDataURL('image/png');
}

function renderMicroMars(): string {
  const S = 160;
  const { canvas, ctx } = makeCanvas(S);
  // Eclipse glow
  const glow = ctx.createRadialGradient(80, 74, 22, 80, 74, 62);
  glow.addColorStop(0, '#0d0517');
  glow.addColorStop(0.55, '#190b36');
  glow.addColorStop(0.68, PALETTE.ultramarine);
  glow.addColorStop(1, 'rgba(54,104,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(80, 74, 62, 0, Math.PI * 2);
  ctx.fill();

  // Coral flames below eclipse
  for (let i = 0; i < 7; i++) {
    const x = 44 + i * 12;
    const h = 28 + (i % 3) * 14;
    const fg = ctx.createLinearGradient(x, 126, x, 126 - h);
    fg.addColorStop(0, PALETTE.coral);
    fg.addColorStop(1, PALETTE.amber);
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(x - 10, 128);
    ctx.quadraticCurveTo(x, 128 - h, x + 10, 128);
    ctx.closePath();
    ctx.fill();
  }

  return canvas.toDataURL('image/png');
}

function renderMicroBoth(): string {
  const S = 160;
  const { canvas, ctx } = makeCanvas(S);
  const g1 = ctx.createRadialGradient(54, 72, 6, 58, 76, 40);
  g1.addColorStop(0, PALETTE.cream);
  g1.addColorStop(0.5, PALETTE.coral);
  g1.addColorStop(1, PALETTE.magenta);
  ctx.beginPath();
  ctx.arc(58, 78, 38, 0, Math.PI * 2);
  ctx.fillStyle = g1;
  ctx.fill();

  const g2 = ctx.createRadialGradient(96, 76, 6, 102, 82, 40);
  g2.addColorStop(0, '#a6c4ff');
  g2.addColorStop(0.55, PALETTE.ultramarine);
  g2.addColorStop(1, PALETTE.violet);
  ctx.globalAlpha = 0.88;
  ctx.beginPath();
  ctx.arc(102, 82, 38, 0, Math.PI * 2);
  ctx.fillStyle = g2;
  ctx.fill();

  return canvas.toDataURL('image/png');
}

function renderMicroCrown(): string {
  const S = 160;
  const { canvas, ctx } = makeCanvas(S);
  const cg = ctx.createLinearGradient(30, 40, 130, 120);
  cg.addColorStop(0, PALETTE.cream);
  cg.addColorStop(0.5, PALETTE.gold);
  cg.addColorStop(1, '#b57b32');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(28, 114);
  ctx.lineTo(22, 54);
  ctx.lineTo(54, 78);
  ctx.lineTo(80, 38);
  ctx.lineTo(106, 78);
  ctx.lineTo(138, 54);
  ctx.lineTo(132, 114);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(80, 88, 9, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.ultramarine;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(50, 94, 6, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.coral;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(110, 94, 6, 0, Math.PI * 2);
  ctx.fill();

  return canvas.toDataURL('image/png');
}

function renderMicroIncense(): string {
  const S = 160;
  const { canvas, ctx } = makeCanvas(S);
  // Smoke curls
  drawFlowRibbon(ctx, 80, 94, 58, 66, 102, 48, 76, 20, 22, [
    PALETTE.violet,
    PALETTE.magenta,
    PALETTE.cream,
  ]);
  // Bowl
  const bg = ctx.createLinearGradient(34, 98, 126, 130);
  bg.addColorStop(0, PALETTE.coral);
  bg.addColorStop(1, PALETTE.gold);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(32, 98);
  ctx.quadraticCurveTo(80, 146, 128, 98);
  ctx.closePath();
  ctx.fill();
  return canvas.toDataURL('image/png');
}

let cachedArtworks: ArtworkAsset[] | null = null;
let cachedIcons: MicroIconAssets | null = null;

export function getOracleArtworks(): ArtworkAsset[] {
  if (cachedArtworks) return cachedArtworks;
  cachedArtworks = [
    {
      id: 'eye-mirror',
      label: 'Oracle Eye',
      archetype: 'Luminous Vision',
      pngUrl: renderOracleEye(),
    },
    {
      id: 'the-witch',
      label: 'The Witch',
      archetype: 'Independent · Mystical',
      pngUrl: renderTheWitch(),
    },
    {
      id: 'the-poet',
      label: 'The Poet',
      archetype: 'Replies in Stanzas',
      pngUrl: renderThePoet(),
    },
    {
      id: 'the-goth',
      label: 'The Goth',
      archetype: 'Eclipse & Moth',
      pngUrl: renderTheGoth(),
    },
    {
      id: 'ribbon-knot',
      label: 'Flow Crest',
      archetype: 'Pure Silk Current',
      pngUrl: renderFlowCrest(),
    },
  ];
  return cachedArtworks;
}

export function getMicroIcons(): MicroIconAssets {
  if (cachedIcons) return cachedIcons;
  cachedIcons = {
    venus: renderMicroVenus(),
    mars: renderMicroMars(),
    both: renderMicroBoth(),
    crown: renderMicroCrown(),
    incense: renderMicroIncense(),
  };
  return cachedIcons;
}
