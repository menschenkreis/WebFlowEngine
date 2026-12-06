import {
  evalKeyframeTrack,
  type KeyframeNode,
  type KineticClip,
} from '../engine/LottieVoxelPlayer';

const C = {
  plum: '#1e0f2e',
  cobalt: '#2852e8',
  ultramarine: '#4478ff',
  violet: '#8a5cff',
  magenta: '#d94492',
  coral: '#ff6549',
  amber: '#ffb35c',
  gold: '#e8bd7a',
  cream: '#f9efe0',
};

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  pts: number,
  color: string,
): void {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < pts * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (i / (pts * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawTrimRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  startFrac: number,
  endFrac: number,
  rotationRad: number,
  lineWidth: number,
  color: string,
): void {
  const span = Math.max(0.01, endFrac - startFrac);
  const startAngle = rotationRad + startFrac * Math.PI * 2;
  const endAngle = startAngle + span * Math.PI * 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, startAngle, endAngle);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

// Keyframe tracks (normalized 0..100 frame space)
const BLINK_OPEN_TRACK: KeyframeNode<number>[] = [
  { t: 0, s: 1.0, o: { x: 0.4, y: 0 }, i: { x: 0.6, y: 1 } },
  { t: 38, s: 1.0, o: { x: 0.7, y: 0 }, i: { x: 0.3, y: 1 } },
  { t: 48, s: 0.06, o: { x: 0.3, y: 0 }, i: { x: 0.25, y: 1 } },
  { t: 60, s: 1.05, o: { x: 0.3, y: 0 }, i: { x: 0.6, y: 1 } },
  { t: 74, s: 1.0 },
  { t: 100, s: 1.0 },
];

const IRIS_GLANCE_TRACK: KeyframeNode<number>[] = [
  { t: 0, s: 0, o: { x: 0.42, y: 0 }, i: { x: 0.2, y: 1 } },
  { t: 20, s: -0.11, o: { x: 0.5, y: 0 }, i: { x: 0.5, y: 1 } },
  { t: 36, s: -0.11, o: { x: 0.42, y: 0 }, i: { x: 0.2, y: 1 } },
  { t: 62, s: 0.11, o: { x: 0.5, y: 0 }, i: { x: 0.5, y: 1 } },
  { t: 82, s: 0.0, o: { x: 0.42, y: 0 }, i: { x: 0.6, y: 1 } },
  { t: 100, s: 0.0 },
];

const WING_FLAP_TRACK: KeyframeNode<number>[] = [
  { t: 0, s: 1.0, o: { x: 0.45, y: 0 }, i: { x: 0.55, y: 1 } },
  { t: 25, s: 0.34, o: { x: 0.35, y: 0 }, i: { x: 0.4, y: 1 } },
  { t: 50, s: 1.05, o: { x: 0.45, y: 0 }, i: { x: 0.55, y: 1 } },
  { t: 75, s: 0.38, o: { x: 0.35, y: 0 }, i: { x: 0.4, y: 1 } },
  { t: 100, s: 1.0 },
];

const ASTROLABE_TRIM_TRACK: KeyframeNode<number>[] = [
  { t: 0, s: 0.14, o: { x: 0.3, y: 0 }, i: { x: 0.2, y: 1 } },
  { t: 50, s: 0.88, o: { x: 0.5, y: 0 }, i: { x: 0.3, y: 1 } },
  { t: 100, s: 0.14 },
];

const QUILL_SWEEP_TRACK: KeyframeNode<number>[] = [
  { t: 0, s: -0.22, o: { x: 0.42, y: 0 }, i: { x: 0.58, y: 1 } },
  { t: 50, s: 0.22, o: { x: 0.42, y: 0 }, i: { x: 0.58, y: 1 } },
  { t: 100, s: -0.22 },
];

let scratchMoonCanvas: HTMLCanvasElement | null = null;

function getScratchMoonCanvas(size: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  if (!scratchMoonCanvas) {
    scratchMoonCanvas = document.createElement('canvas');
  }
  if (scratchMoonCanvas.width !== size || scratchMoonCanvas.height !== size) {
    scratchMoonCanvas.width = size;
    scratchMoonCanvas.height = size;
  }
  const ctx = scratchMoonCanvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  return { canvas: scratchMoonCanvas, ctx };
}

export function getLottieClips(): KineticClip[] {
  return [
    {
      id: 'oracle-blink',
      label: 'Blinking Eye',
      subtitle: 'Bezier eyelid blink · iris glance · trim-path halo',
      duration: 3.4,
      render(ctx, size, progress) {
        const frame = progress * 100;
        const cx = size * 0.5;
        const cy = size * 0.5;
        const r = size * 0.4;

        // Rotating outer trim-path medallion rings
        const rot = progress * Math.PI * 2;
        drawTrimRing(ctx, cx, cy, r * 1.04, 0.0, 0.72, rot, size * 0.045, C.gold);
        drawTrimRing(ctx, cx, cy, r * 1.04, 0.78, 0.94, rot, size * 0.045, C.coral);

        // Medallion backdrop
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
        const bg = ctx.createRadialGradient(cx, cy - r * 0.18, r * 0.08, cx, cy, r * 0.9);
        bg.addColorStop(0, C.violet);
        bg.addColorStop(0.55, '#2b1448');
        bg.addColorStop(1, C.plum);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.clip();

        // Flowing coral & cobalt waves inside medallion
        const waveShift = Math.sin(progress * Math.PI * 2) * r * 0.14;
        ctx.strokeStyle = C.coral;
        ctx.lineWidth = size * 0.11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx - r, cy + r * 0.45 + waveShift);
        ctx.quadraticCurveTo(cx, cy + r * 0.15 - waveShift, cx + r, cy + r * 0.4 + waveShift);
        ctx.stroke();

        ctx.strokeStyle = C.cobalt;
        ctx.lineWidth = size * 0.09;
        ctx.beginPath();
        ctx.moveTo(cx - r, cy - r * 0.48 - waveShift);
        ctx.quadraticCurveTo(cx, cy - r * 0.2 + waveShift, cx + r, cy - r * 0.44 - waveShift);
        ctx.stroke();

        // Blinking eye aperture via cubic-bezier keyframe track
        const open = evalKeyframeTrack(BLINK_OPEN_TRACK, frame);
        const glanceX = evalKeyframeTrack(IRIS_GLANCE_TRACK, frame) * r * 1.1;
        const eyeW = r * 0.78;
        const eyeH = r * 0.42 * open;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx - eyeW, cy);
        ctx.quadraticCurveTo(cx, cy - eyeH, cx + eyeW, cy);
        ctx.quadraticCurveTo(cx, cy + eyeH, cx - eyeW, cy);
        ctx.closePath();
        ctx.fillStyle = C.cream;
        ctx.fill();
        ctx.lineWidth = Math.max(1.8, size * 0.032);
        ctx.strokeStyle = C.gold;
        ctx.stroke();
        ctx.clip();

        // Cobalt iris + pupil + star catchlight
        const irisR = r * 0.31;
        const ig = ctx.createRadialGradient(cx + glanceX, cy, irisR * 0.12, cx + glanceX, cy, irisR);
        ig.addColorStop(0, '#0a144d');
        ig.addColorStop(0.5, C.ultramarine);
        ig.addColorStop(1, C.cobalt);
        ctx.beginPath();
        ctx.arc(cx + glanceX, cy, irisR, 0, Math.PI * 2);
        ctx.fillStyle = ig;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx + glanceX, cy, irisR * 0.44, 0, Math.PI * 2);
        ctx.fillStyle = '#0c0514';
        ctx.fill();

        const pulse = 0.85 + 0.25 * Math.sin(progress * Math.PI * 4);
        drawStar(
          ctx,
          cx + glanceX - irisR * 0.28,
          cy - irisR * 0.26,
          irisR * 0.28 * pulse,
          irisR * 0.09 * pulse,
          4,
          '#ffffff',
        );

        ctx.restore();
        ctx.restore();

        // Top & bottom accent stars
        const starScale = 0.8 + 0.3 * Math.sin(progress * Math.PI * 2);
        drawStar(ctx, cx, cy - r * 1.04, size * 0.065 * starScale, size * 0.02, 4, C.cream);
      },
    },
    {
      id: 'eclipse-moth',
      label: 'Eclipse Moth',
      subtitle: 'Wing flap keyframes · solar eclipse trim corona',
      duration: 2.8,
      render(ctx, size, progress) {
        const frame = progress * 100;
        const cx = size * 0.5;
        const cy = size * 0.52;
        const r = size * 0.38;

        // Pulsing violet eclipse halo
        const haloPulse = 0.92 + 0.1 * Math.sin(progress * Math.PI * 2);
        const halo = ctx.createRadialGradient(cx, cy - r * 0.18, r * 0.24, cx, cy - r * 0.18, r * 0.92 * haloPulse);
        halo.addColorStop(0, '#12071d');
        halo.addColorStop(0.45, '#12071d');
        halo.addColorStop(0.56, C.violet);
        halo.addColorStop(0.82, 'rgba(138, 92, 255, 0.25)');
        halo.addColorStop(1, 'rgba(18, 9, 23, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy - r * 0.18, r * 0.92, 0, Math.PI * 2);
        ctx.fill();

        // Trim-path gilded eclipse ring
        const trimSpan = evalKeyframeTrack(ASTROLABE_TRIM_TRACK, frame);
        drawTrimRing(ctx, cx, cy - r * 0.18, r * 0.58, 0, trimSpan, progress * Math.PI * 2, size * 0.036, C.gold);

        // Flapping symmetrical Luna Moth
        const flapX = evalKeyframeTrack(WING_FLAP_TRACK, frame);
        const bobY = (1 - flapX) * r * 0.1;

        ctx.save();
        ctx.translate(cx, cy + bobY);

        for (const dir of [-1, 1]) {
          ctx.save();
          ctx.scale(dir * flapX, 1);

          const wg = ctx.createLinearGradient(0, -r * 0.4, r * 0.85, r * 0.45);
          wg.addColorStop(0, C.cream);
          wg.addColorStop(0.6, C.gold);
          wg.addColorStop(1, C.coral);
          ctx.fillStyle = wg;

          // Forewing
          ctx.beginPath();
          ctx.moveTo(r * 0.06, -r * 0.1);
          ctx.bezierCurveTo(r * 0.52, -r * 0.56, r * 0.98, -r * 0.34, r * 0.88, 0);
          ctx.bezierCurveTo(r * 0.78, r * 0.22, r * 0.36, r * 0.22, r * 0.08, r * 0.1);
          ctx.closePath();
          ctx.fill();

          // Hindwing with luna tail
          ctx.beginPath();
          ctx.moveTo(r * 0.06, r * 0.1);
          ctx.bezierCurveTo(r * 0.54, r * 0.18, r * 0.76, r * 0.5, r * 0.52, r * 0.78);
          ctx.bezierCurveTo(r * 0.4, r * 0.88, r * 0.28, r * 0.64, r * 0.22, r * 0.48);
          ctx.closePath();
          ctx.fill();

          // Wing eye spot
          ctx.beginPath();
          ctx.arc(r * 0.46, -r * 0.08, r * 0.09, 0, Math.PI * 2);
          ctx.fillStyle = C.cobalt;
          ctx.fill();

          ctx.restore();
        }

        // Moth thorax
        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.ellipse(0, r * 0.08, r * 0.08, r * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      },
    },
    {
      id: 'astrolabe-orbit',
      label: 'Astrolabe',
      subtitle: 'Counter-rotating trim paths · orbital planets',
      duration: 4.0,
      render(ctx, size, progress) {
        const frame = progress * 100;
        const cx = size * 0.5;
        const cy = size * 0.5;
        const r = size * 0.4;

        const trimA = evalKeyframeTrack(ASTROLABE_TRIM_TRACK, frame);
        const rot1 = progress * Math.PI * 2;
        const rot2 = -progress * Math.PI * 2;

        // Outer concentric Lottie-style trim-path rings
        drawTrimRing(ctx, cx, cy, r * 0.96, 0, trimA, rot1, size * 0.042, C.gold);
        drawTrimRing(ctx, cx, cy, r * 0.74, 0.1, 0.85, rot2, size * 0.036, C.violet);
        drawTrimRing(ctx, cx, cy, r * 0.52, 0.05, trimA * 0.95, rot1 * 2, size * 0.034, C.ultramarine);

        // Central glowing coral sun
        const sunPulse = 0.9 + 0.16 * Math.sin(progress * Math.PI * 4);
        const sg = ctx.createRadialGradient(cx, cy, r * 0.04, cx, cy, r * 0.26 * sunPulse);
        sg.addColorStop(0, C.cream);
        sg.addColorStop(0.5, C.amber);
        sg.addColorStop(1, C.coral);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.24 * sunPulse, 0, Math.PI * 2);
        ctx.fillStyle = sg;
        ctx.fill();

        // Orbiting cobalt planet
        const px = cx + Math.cos(rot1) * r * 0.74;
        const py = cy + Math.sin(rot1) * r * 0.74;
        ctx.beginPath();
        ctx.arc(px, py, size * 0.068, 0, Math.PI * 2);
        ctx.fillStyle = C.ultramarine;
        ctx.fill();

        // Orbiting cream moon on outer ring
        const mx = cx + Math.cos(rot2 + 1.2) * r * 0.96;
        const my = cy + Math.sin(rot2 + 1.2) * r * 0.96;
        drawStar(ctx, mx, my, size * 0.075, size * 0.025, 4, C.cream);
      },
    },
    {
      id: 'poet-quill',
      label: 'Ink Quill',
      subtitle: 'Writing quill · animated cobalt ink ribbon',
      duration: 3.2,
      render(ctx, size, progress) {
        const frame = progress * 100;
        const cx = size * 0.5;
        const cy = size * 0.5;
        const r = size * 0.4;

        // Gently rocking cream crescent moon
        const tilt = Math.sin(progress * Math.PI * 2) * 0.12;
        ctx.save();
        ctx.translate(cx * 0.94, cy * 0.92);
        ctx.rotate(tilt);

        const { canvas: moonC, ctx: mCtx } = getScratchMoonCanvas(size);
        mCtx.save();
        mCtx.beginPath();
        mCtx.arc(size * 0.5, size * 0.5, r * 0.72, 0, Math.PI * 2);
        mCtx.fillStyle = C.cream;
        mCtx.fill();
        mCtx.globalCompositeOperation = 'destination-out';
        mCtx.beginPath();
        mCtx.arc(size * 0.39, size * 0.47, r * 0.58, 0, Math.PI * 2);
        mCtx.fill();
        mCtx.restore();

        ctx.drawImage(moonC, -size * 0.5, -size * 0.5);
        ctx.restore();

        // Animated trim-path cobalt ink wave along bottom
        const sweep = evalKeyframeTrack(QUILL_SWEEP_TRACK, frame);
        const inkGrad = ctx.createLinearGradient(cx - r, cy + r * 0.65, cx + r, cy + r * 0.65);
        inkGrad.addColorStop(0, C.cobalt);
        inkGrad.addColorStop(0.55, C.ultramarine);
        inkGrad.addColorStop(1, C.coral);

        ctx.save();
        ctx.strokeStyle = inkGrad;
        ctx.lineWidth = size * 0.095;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const waveStart = cx - r * 0.95;
        const waveEnd = cx + r * (0.25 + sweep * 2.6);
        ctx.moveTo(waveStart, cy + r * 0.68);
        ctx.quadraticCurveTo(cx - r * 0.2, cy + r * 0.42, waveEnd, cy + r * 0.64);
        ctx.stroke();
        ctx.restore();

        // Quill sweeping smoothly at the ink tip
        const qx = waveEnd;
        const qy = cy + r * 0.58;
        ctx.save();
        ctx.translate(qx, qy);
        ctx.rotate(0.45 + sweep * 0.65);

        const qg = ctx.createLinearGradient(0, -r * 0.95, 0, 0);
        qg.addColorStop(0, C.violet);
        qg.addColorStop(0.55, C.magenta);
        qg.addColorStop(1, C.gold);
        ctx.fillStyle = qg;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.98);
        ctx.quadraticCurveTo(r * 0.28, -r * 0.45, r * 0.1, -r * 0.12);
        ctx.lineTo(0, 0);
        ctx.lineTo(-r * 0.1, -r * 0.12);
        ctx.quadraticCurveTo(-r * 0.25, -r * 0.48, 0, -r * 0.98);
        ctx.fill();

        ctx.strokeStyle = C.cream;
        ctx.lineWidth = Math.max(1.5, size * 0.025);
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.9);
        ctx.lineTo(0, r * 0.08);
        ctx.stroke();

        ctx.restore();
      },
    },
  ];
}
