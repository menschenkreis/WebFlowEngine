import {
  evalKeyframeTrack,
  type KeyframeNode,
  type KineticClip,
  parseLottieJson,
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

function drawDepthMaskCopy(
  depthCtx: CanvasRenderingContext2D | undefined,
  srcCanvas: HTMLCanvasElement,
  dx: number,
  dy: number,
  grayValue: number,
): void {
  if (!depthCtx) return;
  const d = Math.round(Math.max(0, Math.min(255, grayValue)));
  depthCtx.save();
  depthCtx.drawImage(srcCanvas, dx, dy);
  depthCtx.globalCompositeOperation = 'source-atop';
  depthCtx.fillStyle = `rgb(${d}, ${d}, ${d})`;
  depthCtx.fillRect(dx, dy, srcCanvas.width, srcCanvas.height);
  depthCtx.restore();
}

/**
 * Synthesize a complete Bodymovin v5.7.4 `ddd: 1` 3D Lottie JSON document with
 * `[x, y, z]` position tracks, 3D rotation (`rx`/`ry`/`rz`), and trim-path motion.
 */
export function create3DLottieDoc(clipId: string): Record<string, unknown> {
  const fr = 30;
  const op = 120;
  const mid = 60;
  const q1 = 30;
  const q3 = 90;
  const ease = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };
  const stat = <T,>(k: T) => ({ a: 0, k });
  const kf = <T,>(t: number, s: T, e: T) => ({ t, s, e, ...ease });

  const cGold = [0.91, 0.74, 0.48, 1];
  const cCoral = [1.0, 0.4, 0.29, 1];
  const cViolet = [0.54, 0.36, 1.0, 1];
  const cCobalt = [0.22, 0.44, 1.0, 1];
  const cCream = [0.98, 0.94, 0.88, 1];

  const baseLayer = (
    nm: string,
    shapes: Array<Record<string, unknown>>,
    ks: Record<string, unknown> = {},
  ) => ({
    ddd: 1,
    ty: 4,
    nm,
    sr: 1,
    ks: {
      p: ks.p ?? stat([256, 256, 0]),
      a: ks.a ?? stat([0, 0, 0]),
      s: ks.s ?? stat([100, 100, 100]),
      rx: ks.rx ?? stat(0),
      ry: ks.ry ?? stat(0),
      rz: ks.rz ?? stat(0),
      o: ks.o ?? stat(100),
    },
    ao: 0,
    shapes,
    ip: 0,
    op,
    st: 0,
  });

  if (clipId === 'orbital-3d-helix' || !['oracle-blink', 'eclipse-moth', 'astrolabe-orbit', 'poet-quill'].includes(clipId)) {
    return {
      v: '5.7.4',
      fr,
      ip: 0,
      op,
      w: 512,
      h: 512,
      nm: '3D Orbital Helix',
      ddd: 1,
      assets: [],
      layers: [
        baseLayer(
          'Gold Moon 3D Orbit',
          [
            {
              ty: 'gr',
              nm: 'Moon',
              it: [
                { ty: 'el', p: stat([0, 0]), s: stat([64, 64]) },
                { ty: 'fl', c: stat(cGold), o: stat(100), r: 1 },
                { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
              ],
            },
          ],
          {
            p: {
              a: 1,
              k: [
                kf(0, [256, 206, 175], [392, 232, 0]),
                kf(q1, [392, 232, 0], [256, 294, -175]),
                kf(mid, [256, 294, -175], [120, 232, 0]),
                kf(q3, [120, 232, 0], [256, 206, 175]),
                { t: op, s: [256, 206, 175] },
              ],
            },
            s: {
              a: 1,
              k: [
                kf(0, [118, 118, 100], [100, 100, 100]),
                kf(mid, [76, 76, 100], [118, 118, 100]),
                { t: op, s: [118, 118, 100] },
              ],
            },
          },
        ),
        baseLayer(
          'Coral Orb 3D Orbit',
          [
            {
              ty: 'gr',
              nm: 'CoralOrb',
              it: [
                { ty: 'el', p: stat([0, 0]), s: stat([48, 48]) },
                { ty: 'fl', c: stat(cCoral), o: stat(100), r: 1 },
                { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
              ],
            },
          ],
          {
            p: {
              a: 1,
              k: [
                kf(0, [256, 304, -165], [116, 256, 0]),
                kf(q1, [116, 256, 0], [256, 212, 165]),
                kf(mid, [256, 212, 165], [396, 256, 0]),
                kf(q3, [396, 256, 0], [256, 304, -165]),
                { t: op, s: [256, 304, -165] },
              ],
            },
            s: {
              a: 1,
              k: [
                kf(0, [80, 80, 100], [100, 100, 100]),
                kf(mid, [116, 116, 100], [80, 80, 100]),
                { t: op, s: [80, 80, 100] },
              ],
            },
          },
        ),
        baseLayer(
          'Tilted 3D Astrolabe Ring',
          [
            {
              ty: 'gr',
              nm: 'Ring3D',
              it: [
                { ty: 'el', p: stat([0, 0]), s: stat([310, 310]) },
                { ty: 'st', c: stat(cCream), w: stat(16), o: stat(100), lc: 2, lj: 2 },
                {
                  ty: 'tm',
                  s: stat(0),
                  e: { a: 1, k: [kf(0, [68], [94]), kf(mid, [94], [68]), { t: op, s: [68] }] },
                  o: { a: 1, k: [{ t: 0, s: [0], e: [360], o: { x: [0], y: [0] }, i: { x: [1], y: [1] } }, { t: op, s: [360] }] },
                },
                { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
              ],
            },
          ],
          {
            p: stat([256, 256, 20]),
            rx: { a: 1, k: [kf(0, [52], [68]), kf(mid, [68], [52]), { t: op, s: [52] }] },
            ry: { a: 1, k: [kf(0, [-26], [26]), kf(mid, [26], [-26]), { t: op, s: [-26] }] },
            rz: { a: 1, k: [{ t: 0, s: [0], e: [360], o: { x: [0], y: [0] }, i: { x: [1], y: [1] } }, { t: op, s: [360] }] },
          },
        ),
        baseLayer(
          'Luminous Core Sphere',
          [
            {
              ty: 'gr',
              nm: 'CoreStar',
              it: [
                { ty: 'el', p: stat([0, 0]), s: stat([146, 146]) },
                { ty: 'fl', c: stat(cViolet), o: stat(100), r: 1 },
                { ty: 'st', c: stat(cGold), w: stat(12), o: stat(100), lc: 2, lj: 2 },
                { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
              ],
            },
            {
              ty: 'gr',
              nm: 'InnerGem',
              it: [
                { ty: 'sr', sy: 1, p: stat([0, 0]), pt: stat(4), or: stat(54), ir: stat(18), r: stat(0) },
                { ty: 'fl', c: stat(cCream), o: stat(100), r: 1 },
                { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
              ],
            },
          ],
          {
            p: { a: 1, k: [kf(0, [256, 256, -15], [256, 256, 28]), kf(mid, [256, 256, 28], [256, 256, -15]), { t: op, s: [256, 256, -15] }] },
          },
        ),
      ],
    };
  }

  // Paired 3D Bodymovin representation for the other built-in clips (ready for Agent Handover)
  const paletteById: Record<string, [number[], number[]]> = {
    'oracle-blink': [cCobalt, cGold],
    'eclipse-moth': [cViolet, cGold],
    'astrolabe-orbit': [cGold, cCobalt],
    'poet-quill': [cCream, cViolet],
  };
  const [cMain, cRim] = paletteById[clipId] ?? [cGold, cViolet];

  return {
    v: '5.7.4',
    fr,
    ip: 0,
    op,
    w: 512,
    h: 512,
    nm: `${clipId}-3d`,
    ddd: 1,
    assets: [],
    layers: [
      baseLayer(
        'Foreground Emblem 3D',
        [
          {
            ty: 'gr',
            nm: 'EmblemStar',
            it: [
              { ty: 'sr', sy: 1, p: stat([0, 0]), pt: stat(6), or: stat(86), ir: stat(34), r: stat(0) },
              { ty: 'fl', c: stat(cMain), o: stat(100), r: 1 },
              { ty: 'st', c: stat(cCream), w: stat(8), o: stat(100), lc: 2, lj: 2 },
              { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
            ],
          },
        ],
        {
          p: { a: 1, k: [kf(0, [256, 256, 120], [256, 240, 180]), kf(mid, [256, 240, 180], [256, 256, 120]), { t: op, s: [256, 256, 120] }] },
          rz: { a: 1, k: [{ t: 0, s: [0], e: [180], o: { x: [0], y: [0] }, i: { x: [1], y: [1] } }, { t: op, s: [180] }] },
        },
      ),
      baseLayer(
        'Midground Halo Trim',
        [
          {
            ty: 'gr',
            nm: 'Halo',
            it: [
              { ty: 'el', p: stat([0, 0]), s: stat([316, 316]) },
              { ty: 'st', c: stat(cRim), w: stat(18), o: stat(100), lc: 2, lj: 2 },
              { ty: 'tm', s: stat(0), e: { a: 1, k: [kf(0, [42], [95]), kf(mid, [95], [42]), { t: op, s: [42] }] }, o: stat(0) },
              { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
            ],
          },
        ],
        {
          p: stat([256, 256, 25]),
          ry: { a: 1, k: [kf(0, [-24], [24]), kf(mid, [24], [-24]), { t: op, s: [-24] }] },
        },
      ),
      baseLayer(
        'Deep Backdrop Field',
        [
          {
            ty: 'gr',
            nm: 'BackDisc',
            it: [
              { ty: 'el', p: stat([0, 0]), s: stat([380, 380]) },
              { ty: 'fl', c: stat([0.12, 0.06, 0.18, 1]), o: stat(100), r: 1 },
              { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
            ],
          },
        ],
        { p: stat([256, 256, -120]) },
      ),
    ],
  };
}

export function getLottieClips(): KineticClip[] {
  const helixDoc = create3DLottieDoc('orbital-3d-helix');
  const helixParsed = parseLottieJson(helixDoc, '3D Orbital Helix');
  const helixClip: KineticClip = {
    ...helixParsed,
    id: 'orbital-3d-helix',
    label: '3D Orbital Helix',
    subtitle: 'Bodymovin ddd:1 · [x,y,z] keyframes & tilted rings',
    duration: 4.0,
    has3DPaths: true,
    rawJson: helixDoc,
    exportLottie3DJson: () => create3DLottieDoc('orbital-3d-helix'),
  };

  return [
    helixClip,
    {
      id: 'oracle-blink',
      label: 'Blinking Eye',
      subtitle: '3D layered eyelid · iris depth · trim-path halo',
      duration: 3.4,
      has3DPaths: true,
      rawJson: create3DLottieDoc('oracle-blink'),
      exportLottie3DJson: () => create3DLottieDoc('oracle-blink'),
      render(ctx, size, progress, _timeSec, depthCtx) {
        const frame = progress * 100;
        const cx = size * 0.5;
        const cy = size * 0.5;
        const r = size * 0.4;

        // Outer trim-path medallion rings (mid-front Z = 185)
        const rot = progress * Math.PI * 2;
        drawTrimRing(ctx, cx, cy, r * 1.04, 0.0, 0.72, rot, size * 0.045, C.gold);
        drawTrimRing(ctx, cx, cy, r * 1.04, 0.78, 0.94, rot, size * 0.045, C.coral);
        if (depthCtx) {
          drawTrimRing(depthCtx, cx, cy, r * 1.04, 0.0, 0.72, rot, size * 0.045, 'rgb(185,185,185)');
          drawTrimRing(depthCtx, cx, cy, r * 1.04, 0.78, 0.94, rot, size * 0.045, 'rgb(205,205,205)');
        }

        // Medallion backdrop (recessed Z = 72)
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

        if (depthCtx) {
          depthCtx.save();
          depthCtx.beginPath();
          depthCtx.arc(cx, cy, r * 0.9, 0, Math.PI * 2);
          depthCtx.fillStyle = 'rgb(72,72,72)';
          depthCtx.fill();
          depthCtx.clip();
        }

        // Flowing coral & cobalt waves inside medallion (mid Z = 135)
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

        if (depthCtx) {
          depthCtx.strokeStyle = 'rgb(138,138,138)';
          depthCtx.lineWidth = size * 0.11;
          depthCtx.lineCap = 'round';
          depthCtx.beginPath();
          depthCtx.moveTo(cx - r, cy + r * 0.45 + waveShift);
          depthCtx.quadraticCurveTo(cx, cy + r * 0.15 - waveShift, cx + r, cy + r * 0.4 + waveShift);
          depthCtx.stroke();
          depthCtx.beginPath();
          depthCtx.moveTo(cx - r, cy - r * 0.48 - waveShift);
          depthCtx.quadraticCurveTo(cx, cy - r * 0.2 + waveShift, cx + r, cy - r * 0.44 - waveShift);
          depthCtx.stroke();
        }

        // Blinking eye aperture (foreground Z = 225)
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

        if (depthCtx) {
          depthCtx.save();
          depthCtx.beginPath();
          depthCtx.moveTo(cx - eyeW, cy);
          depthCtx.quadraticCurveTo(cx, cy - eyeH, cx + eyeW, cy);
          depthCtx.quadraticCurveTo(cx, cy + eyeH, cx - eyeW, cy);
          depthCtx.closePath();
          depthCtx.fillStyle = 'rgb(218,218,218)';
          depthCtx.fill();
          depthCtx.restore();
        }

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

        if (depthCtx) {
          depthCtx.beginPath();
          depthCtx.arc(cx + glanceX, cy, irisR, 0, Math.PI * 2);
          depthCtx.fillStyle = 'rgb(242,242,242)';
          depthCtx.fill();
        }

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
        if (depthCtx) depthCtx.restore();

        // Top accent star (nearest Z = 248)
        const starScale = 0.8 + 0.3 * Math.sin(progress * Math.PI * 2);
        drawStar(ctx, cx, cy - r * 1.04, size * 0.065 * starScale, size * 0.02, 4, C.cream);
        if (depthCtx) {
          drawStar(depthCtx, cx, cy - r * 1.04, size * 0.065 * starScale, size * 0.02, 4, 'rgb(248,248,248)');
        }
      },
    },
    {
      id: 'eclipse-moth',
      label: 'Eclipse Moth',
      subtitle: '3D wingbeat depth · solar eclipse corona',
      duration: 2.8,
      has3DPaths: true,
      rawJson: create3DLottieDoc('eclipse-moth'),
      exportLottie3DJson: () => create3DLottieDoc('eclipse-moth'),
      render(ctx, size, progress, _timeSec, depthCtx) {
        const frame = progress * 100;
        const cx = size * 0.5;
        const cy = size * 0.52;
        const r = size * 0.38;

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

        if (depthCtx) {
          depthCtx.fillStyle = 'rgb(62,62,62)';
          depthCtx.beginPath();
          depthCtx.arc(cx, cy - r * 0.18, r * 0.72, 0, Math.PI * 2);
          depthCtx.fill();
        }

        const trimSpan = evalKeyframeTrack(ASTROLABE_TRIM_TRACK, frame);
        drawTrimRing(ctx, cx, cy - r * 0.18, r * 0.58, 0, trimSpan, progress * Math.PI * 2, size * 0.036, C.gold);
        if (depthCtx) {
          drawTrimRing(depthCtx, cx, cy - r * 0.18, r * 0.58, 0, trimSpan, progress * Math.PI * 2, size * 0.036, 'rgb(148,148,148)');
        }

        // Wings lift forward as they flap closed in Z!
        const flapX = evalKeyframeTrack(WING_FLAP_TRACK, frame);
        const bobY = (1 - flapX) * r * 0.1;
        const wingGray = Math.round(165 + (1 - flapX) * 78);

        const drawWings = (target: CanvasRenderingContext2D, isDepth: boolean): void => {
          target.save();
          target.translate(cx, cy + bobY);

          for (const dir of [-1, 1]) {
            target.save();
            target.scale(dir * flapX, 1);

            if (isDepth) {
              target.fillStyle = `rgb(${wingGray},${wingGray},${wingGray})`;
            } else {
              const wg = target.createLinearGradient(0, -r * 0.4, r * 0.85, r * 0.45);
              wg.addColorStop(0, C.cream);
              wg.addColorStop(0.6, C.gold);
              wg.addColorStop(1, C.coral);
              target.fillStyle = wg;
            }

            target.beginPath();
            target.moveTo(r * 0.06, -r * 0.1);
            target.bezierCurveTo(r * 0.52, -r * 0.56, r * 0.98, -r * 0.34, r * 0.88, 0);
            target.bezierCurveTo(r * 0.78, r * 0.22, r * 0.36, r * 0.22, r * 0.08, r * 0.1);
            target.closePath();
            target.fill();

            target.beginPath();
            target.moveTo(r * 0.06, r * 0.1);
            target.bezierCurveTo(r * 0.54, r * 0.18, r * 0.76, r * 0.5, r * 0.52, r * 0.78);
            target.bezierCurveTo(r * 0.4, r * 0.88, r * 0.28, r * 0.64, r * 0.22, r * 0.48);
            target.closePath();
            target.fill();

            if (!isDepth) {
              target.beginPath();
              target.arc(r * 0.46, -r * 0.08, r * 0.09, 0, Math.PI * 2);
              target.fillStyle = C.cobalt;
              target.fill();
            }

            target.restore();
          }

          target.fillStyle = isDepth ? 'rgb(245,245,245)' : C.cream;
          target.beginPath();
          target.ellipse(0, r * 0.08, r * 0.08, r * 0.28, 0, 0, Math.PI * 2);
          target.fill();

          target.restore();
        };

        drawWings(ctx, false);
        if (depthCtx) drawWings(depthCtx, true);
      },
    },
    {
      id: 'astrolabe-orbit',
      label: 'Astrolabe',
      subtitle: '3D orbital rings · front/back moon & planet paths',
      duration: 4.0,
      has3DPaths: true,
      rawJson: create3DLottieDoc('astrolabe-orbit'),
      exportLottie3DJson: () => create3DLottieDoc('astrolabe-orbit'),
      render(ctx, size, progress, _timeSec, depthCtx) {
        const frame = progress * 100;
        const cx = size * 0.5;
        const cy = size * 0.5;
        const r = size * 0.4;

        const trimA = evalKeyframeTrack(ASTROLABE_TRIM_TRACK, frame);
        const rot1 = progress * Math.PI * 2;
        const rot2 = -progress * Math.PI * 2;

        drawTrimRing(ctx, cx, cy, r * 0.96, 0, trimA, rot1, size * 0.042, C.gold);
        drawTrimRing(ctx, cx, cy, r * 0.74, 0.1, 0.85, rot2, size * 0.036, C.violet);
        drawTrimRing(ctx, cx, cy, r * 0.52, 0.05, trimA * 0.95, rot1 * 2, size * 0.034, C.ultramarine);
        if (depthCtx) {
          drawTrimRing(depthCtx, cx, cy, r * 0.96, 0, trimA, rot1, size * 0.042, 'rgb(96,96,96)');
          drawTrimRing(depthCtx, cx, cy, r * 0.74, 0.1, 0.85, rot2, size * 0.036, 'rgb(142,142,142)');
          drawTrimRing(depthCtx, cx, cy, r * 0.52, 0.05, trimA * 0.95, rot1 * 2, size * 0.034, 'rgb(184,184,184)');
        }

        const sunPulse = 0.9 + 0.16 * Math.sin(progress * Math.PI * 4);
        const sg = ctx.createRadialGradient(cx, cy, r * 0.04, cx, cy, r * 0.26 * sunPulse);
        sg.addColorStop(0, C.cream);
        sg.addColorStop(0.5, C.amber);
        sg.addColorStop(1, C.coral);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.24 * sunPulse, 0, Math.PI * 2);
        ctx.fillStyle = sg;
        ctx.fill();
        if (depthCtx) {
          depthCtx.beginPath();
          depthCtx.arc(cx, cy, r * 0.24 * sunPulse, 0, Math.PI * 2);
          depthCtx.fillStyle = 'rgb(205,205,205)';
          depthCtx.fill();
        }

        // Planets modulate Z-depth smoothly as they orbit!
        const px = cx + Math.cos(rot1) * r * 0.74;
        const py = cy + Math.sin(rot1) * r * 0.74;
        const pzGray = Math.round(145 + Math.sin(rot1) * 95);
        ctx.beginPath();
        ctx.arc(px, py, size * 0.068, 0, Math.PI * 2);
        ctx.fillStyle = C.ultramarine;
        ctx.fill();
        if (depthCtx) {
          depthCtx.beginPath();
          depthCtx.arc(px, py, size * 0.068, 0, Math.PI * 2);
          depthCtx.fillStyle = `rgb(${pzGray},${pzGray},${pzGray})`;
          depthCtx.fill();
        }

        const mx = cx + Math.cos(rot2 + 1.2) * r * 0.96;
        const my = cy + Math.sin(rot2 + 1.2) * r * 0.96;
        const mzGray = Math.round(150 + Math.cos(rot2 + 1.2) * 98);
        drawStar(ctx, mx, my, size * 0.075, size * 0.025, 4, C.cream);
        if (depthCtx) {
          drawStar(depthCtx, mx, my, size * 0.075, size * 0.025, 4, `rgb(${mzGray},${mzGray},${mzGray})`);
        }
      },
    },
    {
      id: 'poet-quill',
      label: 'Ink Quill',
      subtitle: 'Writing quill · foreground sweep over recessed moon',
      duration: 3.2,
      has3DPaths: true,
      rawJson: create3DLottieDoc('poet-quill'),
      exportLottie3DJson: () => create3DLottieDoc('poet-quill'),
      render(ctx, size, progress, _timeSec, depthCtx) {
        const frame = progress * 100;
        const cx = size * 0.5;
        const cy = size * 0.5;
        const r = size * 0.4;

        // Crescent moon recessed in background Z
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

        if (depthCtx) {
          depthCtx.save();
          depthCtx.translate(cx * 0.94, cy * 0.92);
          depthCtx.rotate(tilt);
          drawDepthMaskCopy(depthCtx, moonC, -size * 0.5, -size * 0.5, 92);
          depthCtx.restore();
        }

        // Animated trim-path cobalt ink wave (midground Z = 165)
        const sweep = evalKeyframeTrack(QUILL_SWEEP_TRACK, frame);
        const inkGrad = ctx.createLinearGradient(cx - r, cy + r * 0.65, cx + r, cy + r * 0.65);
        inkGrad.addColorStop(0, C.cobalt);
        inkGrad.addColorStop(0.55, C.ultramarine);
        inkGrad.addColorStop(1, C.coral);

        const waveStart = cx - r * 0.95;
        const waveEnd = cx + r * (0.25 + sweep * 2.6);

        ctx.save();
        ctx.strokeStyle = inkGrad;
        ctx.lineWidth = size * 0.095;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(waveStart, cy + r * 0.68);
        ctx.quadraticCurveTo(cx - r * 0.2, cy + r * 0.42, waveEnd, cy + r * 0.64);
        ctx.stroke();
        ctx.restore();

        if (depthCtx) {
          depthCtx.save();
          depthCtx.strokeStyle = 'rgb(165,165,165)';
          depthCtx.lineWidth = size * 0.095;
          depthCtx.lineCap = 'round';
          depthCtx.beginPath();
          depthCtx.moveTo(waveStart, cy + r * 0.68);
          depthCtx.quadraticCurveTo(cx - r * 0.2, cy + r * 0.42, waveEnd, cy + r * 0.64);
          depthCtx.stroke();
          depthCtx.restore();
        }

        // Quill foreground Z = 236
        const qx = waveEnd;
        const qy = cy + r * 0.58;
        const drawQuill = (target: CanvasRenderingContext2D, isDepth: boolean): void => {
          target.save();
          target.translate(qx, qy);
          target.rotate(0.45 + sweep * 0.65);

          if (isDepth) {
            target.fillStyle = 'rgb(236,236,236)';
          } else {
            const qg = target.createLinearGradient(0, -r * 0.95, 0, 0);
            qg.addColorStop(0, C.violet);
            qg.addColorStop(0.55, C.magenta);
            qg.addColorStop(1, C.gold);
            target.fillStyle = qg;
          }
          target.beginPath();
          target.moveTo(0, -r * 0.98);
          target.quadraticCurveTo(r * 0.28, -r * 0.45, r * 0.1, -r * 0.12);
          target.lineTo(0, 0);
          target.lineTo(-r * 0.1, -r * 0.12);
          target.quadraticCurveTo(-r * 0.25, -r * 0.48, 0, -r * 0.98);
          target.fill();

          target.strokeStyle = isDepth ? 'rgb(252,252,252)' : C.cream;
          target.lineWidth = Math.max(1.5, size * 0.025);
          target.beginPath();
          target.moveTo(0, -r * 0.9);
          target.lineTo(0, r * 0.08);
          target.stroke();

          target.restore();
        };

        drawQuill(ctx, false);
        if (depthCtx) drawQuill(depthCtx, true);
      },
    },
  ];
}
