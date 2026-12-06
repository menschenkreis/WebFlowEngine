import type { LottieTriggerMode } from './types';
import type { VoxelEngine } from './VoxelEngine';

export interface KineticClip {
  id: string;
  label: string;
  subtitle: string;
  duration: number;
  fps?: number;
  has3DPaths?: boolean;
  rawJson?: unknown;
  exportLottie3DJson?: () => Record<string, unknown>;
  render: (
    ctx: CanvasRenderingContext2D,
    size: number,
    progress: number,
    timeSec: number,
    depthCtx?: CanvasRenderingContext2D,
  ) => void;
}

export interface KeyframeNode<T extends number | number[]> {
  t: number;
  s: T;
  e?: T;
  o?: { x: number | number[]; y: number | number[] };
  i?: { x: number | number[]; y: number | number[] };
  h?: number;
}

/**
 * Solve cubic-bezier easing curve matching Lottie's `o` / `i` handle format.
 */
export function cubicBezierEase(x1: number, y1: number, x2: number, y2: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x1 === y1 && x2 === y2) return x;

  const sampleX = (t: number): number => {
    const u = 1 - t;
    return 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
  };
  const sampleDX = (t: number): number => {
    const u = 1 - t;
    return 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2);
  };
  const sampleY = (t: number): number => {
    const u = 1 - t;
    return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
  };

  let t = x;
  for (let k = 0; k < 6; k++) {
    const err = sampleX(t) - x;
    if (Math.abs(err) < 1e-4) return sampleY(t);
    const d = sampleDX(t);
    if (Math.abs(d) < 1e-5) break;
    t -= err / d;
  }

  // Bisection fallback
  let lo = 0;
  let hi = 1;
  t = x;
  for (let k = 0; k < 12; k++) {
    const cur = sampleX(t);
    if (Math.abs(cur - x) < 1e-4) break;
    if (cur < x) lo = t;
    else hi = t;
    t = 0.5 * (lo + hi);
  }
  return sampleY(t);
}

function firstNum(v: number | number[] | undefined, fallback: number): number {
  if (v === undefined) return fallback;
  return Array.isArray(v) ? (v[0] ?? fallback) : v;
}

export function evalKeyframeTrack<T extends number | number[]>(
  keyframes: KeyframeNode<T>[],
  frame: number,
): T {
  if (keyframes.length === 0) return 0 as T;
  if (frame <= keyframes[0].t || keyframes.length === 1) return keyframes[0].s;

  const last = keyframes[keyframes.length - 1];
  if (frame >= last.t) {
    return (last.e ?? last.s) as T;
  }

  for (let idx = 0; idx < keyframes.length - 1; idx++) {
    const kf = keyframes[idx];
    const next = keyframes[idx + 1];
    if (frame >= kf.t && frame <= next.t) {
      if (kf.h === 1) return kf.s;
      const span = Math.max(1e-5, next.t - kf.t);
      const rawT = (frame - kf.t) / span;
      const ox = firstNum(kf.o?.x, 0.33);
      const oy = firstNum(kf.o?.y, 0.0);
      const ix = firstNum(kf.i?.x, 0.67);
      const iy = firstNum(kf.i?.y, 1.0);
      const eased = cubicBezierEase(ox, oy, ix, iy, rawT);

      const startVal = kf.s;
      const endVal = kf.e ?? next.s;

      if (typeof startVal === 'number' && typeof endVal === 'number') {
        return (startVal + (endVal - startVal) * eased) as T;
      }
      if (Array.isArray(startVal) && Array.isArray(endVal)) {
        const out = startVal.map((sv, j) => sv + ((endVal[j] ?? sv) - sv) * eased);
        return out as T;
      }
      return kf.s;
    }
  }
  return last.s;
}

// ---------- Standard Bodymovin / Lottie .json Subset Parser ----------

interface LottieProp {
  a?: number;
  k: unknown;
}

function evalLottieProp(prop: LottieProp | undefined, frame: number, fallback: number[]): number[] {
  if (!prop) return fallback;
  if (prop.a === 1 && Array.isArray(prop.k)) {
    const nodes = prop.k as KeyframeNode<number[]>[];
    const res = evalKeyframeTrack(nodes, frame);
    return Array.isArray(res) ? res : [Number(res)];
  }
  if (typeof prop.k === 'number') return [prop.k];
  if (Array.isArray(prop.k)) {
    if (prop.k.length > 0 && typeof prop.k[0] === 'object' && prop.k[0] !== null) {
      const nodes = prop.k as KeyframeNode<number[]>[];
      const res = evalKeyframeTrack(nodes, frame);
      return Array.isArray(res) ? res : [Number(res)];
    }
    return prop.k.map(Number);
  }
  return fallback;
}

interface LottieBezierData {
  v: [number, number][];
  i: [number, number][];
  o: [number, number][];
  c?: boolean;
}

function lerpVec2(a: [number, number], b: [number, number], t: number): [number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

function evalLottiePath(prop: LottieProp | undefined, frame: number): LottieBezierData | null {
  if (!prop || !prop.k) return null;
  if (Array.isArray(prop.k) && prop.k.length > 0) {
    type PathKeyframe = {
      t: number;
      s?: LottieBezierData[] | LottieBezierData;
      e?: LottieBezierData[] | LottieBezierData;
      o?: { x: number | number[]; y: number | number[] };
      i?: { x: number | number[]; y: number | number[] };
      h?: number;
    };
    const kfs = prop.k as PathKeyframe[];
    const unwrap = (val: LottieBezierData[] | LottieBezierData | undefined): LottieBezierData | null =>
      !val ? null : Array.isArray(val) ? (val[0] ?? null) : val;

    if (frame <= kfs[0].t || kfs.length === 1) return unwrap(kfs[0].s);
    const last = kfs[kfs.length - 1];
    if (frame >= last.t) return unwrap(last.e ?? last.s);

    for (let idx = 0; idx < kfs.length - 1; idx++) {
      const kf = kfs[idx];
      const next = kfs[idx + 1];
      if (frame >= kf.t && frame <= next.t) {
        const sPath = unwrap(kf.s);
        if (!sPath || kf.h === 1) return sPath;
        const ePath = unwrap(kf.e ?? next.s);
        if (!ePath || sPath.v.length !== ePath.v.length) return sPath;

        const span = Math.max(1e-5, next.t - kf.t);
        const rawT = (frame - kf.t) / span;
        const eased = cubicBezierEase(
          firstNum(kf.o?.x, 0.33),
          firstNum(kf.o?.y, 0.0),
          firstNum(kf.i?.x, 0.67),
          firstNum(kf.i?.y, 1.0),
          rawT,
        );

        const v = sPath.v.map((pt, j) => lerpVec2(pt, ePath.v[j], eased));
        const inp = sPath.i.map((pt, j) => lerpVec2(pt, ePath.i?.[j] ?? pt, eased));
        const out = sPath.o.map((pt, j) => lerpVec2(pt, ePath.o?.[j] ?? pt, eased));
        return { v, i: inp, o: out, c: sPath.c };
      }
    }
    return unwrap(last.s);
  }
  return prop.k as LottieBezierData;
}

function colorFromLottie(cProp: LottieProp | undefined, frame: number): string {
  const c = evalLottieProp(cProp, frame, [0.96, 0.91, 0.86, 1]);
  const r = Math.round(Math.max(0, Math.min(1, c[0] ?? 1)) * 255);
  const g = Math.round(Math.max(0, Math.min(1, c[1] ?? 1)) * 255);
  const b = Math.round(Math.max(0, Math.min(1, c[2] ?? 1)) * 255);
  const a = c.length > 3 ? Math.max(0, Math.min(1, c[3])) : 1;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

interface Layer3DTransform {
  px: number;
  py: number;
  pz: number;
  sx: number;
  sy: number;
  rxRad: number;
  ryRad: number;
  rzRad: number;
  ax: number;
  ay: number;
  opacity: number;
}

function evalLayer3DTransform(
  ks: Record<string, LottieProp> | undefined,
  frame: number,
): Layer3DTransform {
  if (!ks) {
    return {
      px: 0,
      py: 0,
      pz: 0,
      sx: 1,
      sy: 1,
      rxRad: 0,
      ryRad: 0,
      rzRad: 0,
      ax: 0,
      ay: 0,
      opacity: 1,
    };
  }
  const p = evalLottieProp(ks.p, frame, [0, 0, 0]);
  const a = evalLottieProp(ks.a, frame, [0, 0, 0]);
  const s = evalLottieProp(ks.s, frame, [100, 100, 100]);
  const rz = evalLottieProp(ks.rz ?? ks.r, frame, [0])[0] ?? 0;
  const rx = evalLottieProp(ks.rx, frame, [0])[0] ?? 0;
  const ry = evalLottieProp(ks.ry, frame, [0])[0] ?? 0;
  const o = evalLottieProp(ks.o, frame, [100])[0] ?? 100;

  return {
    px: p[0] ?? 0,
    py: p[1] ?? 0,
    pz: p.length >= 3 ? (p[2] ?? 0) : 0,
    sx: (s[0] ?? 100) / 100,
    sy: (s[1] ?? 100) / 100,
    rxRad: (rx * Math.PI) / 180,
    ryRad: (ry * Math.PI) / 180,
    rzRad: (rz * Math.PI) / 180,
    ax: a[0] ?? 0,
    ay: a[1] ?? 0,
    opacity: Math.max(0, Math.min(1, o / 100)),
  };
}

function applyLayer3DToContext(ctx: CanvasRenderingContext2D, tr: Layer3DTransform, perspScale: number): void {
  ctx.translate(tr.px, tr.py);
  if (tr.rzRad !== 0) ctx.rotate(tr.rzRad);
  const foreshortenX = Math.cos(tr.ryRad);
  const foreshortenY = Math.cos(tr.rxRad);
  ctx.scale(tr.sx * perspScale * foreshortenX, tr.sy * perspScale * foreshortenY);
  ctx.translate(-tr.ax, -tr.ay);
}

function applyLottieTransform(ctx: CanvasRenderingContext2D, ks: Record<string, LottieProp> | undefined, frame: number): number {
  if (!ks) return 1;
  const tr = evalLayer3DTransform(ks, frame);
  applyLayer3DToContext(ctx, tr, 1);
  return tr.opacity;
}

function traceShapeItem(
  ctx: CanvasRenderingContext2D,
  item: Record<string, unknown>,
  frame: number,
): number {
  const ty = item.ty as string;
  if (ty === 'el') {
    const pos = evalLottieProp(item.p as LottieProp, frame, [0, 0]);
    const sz = evalLottieProp(item.s as LottieProp, frame, [40, 40]);
    const rx = Math.abs(sz[0]) * 0.5;
    const ry = Math.abs(sz[1]) * 0.5;
    ctx.ellipse(pos[0], pos[1], rx, ry, 0, 0, Math.PI * 2);
    return Math.PI * (3 * (rx + ry) - Math.sqrt(Math.max(0, (3 * rx + ry) * (rx + 3 * ry))));
  } else if (ty === 'rc') {
    const pos = evalLottieProp(item.p as LottieProp, frame, [0, 0]);
    const sz = evalLottieProp(item.s as LottieProp, frame, [40, 40]);
    const rad = evalLottieProp(item.r as LottieProp, frame, [0])[0] ?? 0;
    ctx.roundRect(pos[0] - sz[0] * 0.5, pos[1] - sz[1] * 0.5, sz[0], sz[1], rad);
    return 2 * (Math.abs(sz[0]) + Math.abs(sz[1]));
  } else if (ty === 'sr') {
    const pos = evalLottieProp(item.p as LottieProp, frame, [0, 0]);
    const pts = Math.max(3, Math.round(evalLottieProp(item.pt as LottieProp, frame, [5])[0] ?? 5));
    const orad = evalLottieProp(item.or as LottieProp, frame, [40])[0] ?? 40;
    const irad = evalLottieProp(item.ir as LottieProp, frame, [18])[0] ?? 18;
    const rot = ((evalLottieProp(item.r as LottieProp, frame, [0])[0] ?? 0) * Math.PI) / 180;
    const isStar = (item.sy as number | undefined) !== 2;
    const totalPts = isStar ? pts * 2 : pts;
    let len = 0;
    let prevX = 0;
    let prevY = 0;
    let firstX = 0;
    let firstY = 0;
    for (let i = 0; i < totalPts; i++) {
      const r = isStar && i % 2 === 1 ? irad : orad;
      const a = (i / totalPts) * Math.PI * 2 - Math.PI / 2 + rot;
      const px = pos[0] + Math.cos(a) * r;
      const py = pos[1] + Math.sin(a) * r;
      if (i === 0) {
        ctx.moveTo(px, py);
        firstX = px;
        firstY = py;
      } else {
        ctx.lineTo(px, py);
        len += Math.hypot(px - prevX, py - prevY);
      }
      prevX = px;
      prevY = py;
    }
    ctx.closePath();
    return len + Math.hypot(firstX - prevX, firstY - prevY);
  } else if (ty === 'sh') {
    const path = evalLottiePath(item.ks as LottieProp, frame);
    if (!path || !path.v || path.v.length === 0) return 0;
    const v = path.v;
    const inp = path.i ?? [];
    const out = path.o ?? [];
    let len = 0;
    ctx.moveTo(v[0][0], v[0][1]);
    for (let idx = 0; idx < v.length - 1; idx++) {
      const p0 = v[idx];
      const p1 = v[idx + 1];
      const o0 = out[idx] ?? [0, 0];
      const i1 = inp[idx + 1] ?? [0, 0];
      ctx.bezierCurveTo(p0[0] + o0[0], p0[1] + o0[1], p1[0] + i1[0], p1[1] + i1[1], p1[0], p1[1]);
      len += Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 1.12;
    }
    if (path.c && v.length > 1) {
      const last = v.length - 1;
      const p0 = v[last];
      const p1 = v[0];
      const o0 = out[last] ?? [0, 0];
      const i1 = inp[0] ?? [0, 0];
      ctx.bezierCurveTo(p0[0] + o0[0], p0[1] + o0[1], p1[0] + i1[0], p1[1] + i1[1], p1[0], p1[1]);
      ctx.closePath();
      len += Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 1.12;
    }
    return len;
  }
  return 0;
}

function renderShapeList(
  ctx: CanvasRenderingContext2D,
  items: Array<Record<string, unknown>>,
  frame: number,
  depthGray?: number,
): void {
  const shapes: Array<Record<string, unknown>> = [];
  let fill: Record<string, unknown> | null = null;
  let stroke: Record<string, unknown> | null = null;
  let trim: { start: number; end: number; offset: number } | null = null;
  let transformItem: Record<string, unknown> | null = null;

  for (const item of items) {
    if (item.hd) continue;
    const ty = item.ty as string;
    if (ty === 'gr') {
      ctx.save();
      const subItems = (item.it as Array<Record<string, unknown>>) ?? [];
      renderShapeList(ctx, subItems, frame, depthGray);
      ctx.restore();
    } else if (ty === 'tr') {
      transformItem = item;
    } else if (ty === 'fl') {
      fill = item;
    } else if (ty === 'st') {
      stroke = item;
    } else if (ty === 'tm') {
      const s = evalLottieProp(item.s as LottieProp, frame, [0])[0] ?? 0;
      const e = evalLottieProp(item.e as LottieProp, frame, [100])[0] ?? 100;
      const o = evalLottieProp(item.o as LottieProp, frame, [0])[0] ?? 0;
      trim = { start: s / 100, end: e / 100, offset: (o / 360) % 1 };
    } else if (ty === 'el' || ty === 'rc' || ty === 'sr' || ty === 'sh') {
      shapes.push(item);
    }
  }

  if (shapes.length === 0) return;

  ctx.save();
  if (transformItem) {
    const op = applyLottieTransform(ctx, transformItem as unknown as Record<string, LottieProp>, frame);
    if (depthGray === undefined) {
      ctx.globalAlpha *= op;
    }
  }

  ctx.beginPath();
  let totalPerimeter = 0;
  for (const s of shapes) {
    totalPerimeter += traceShapeItem(ctx, s, frame);
  }

  if (fill) {
    const fOp = (evalLottieProp(fill.o as LottieProp, frame, [100])[0] ?? 100) / 100;
    ctx.save();
    if (depthGray !== undefined) {
      ctx.fillStyle = `rgb(${depthGray}, ${depthGray}, ${depthGray})`;
    } else {
      ctx.globalAlpha *= fOp;
      ctx.fillStyle = colorFromLottie(fill.c as LottieProp, frame);
    }
    ctx.fill((fill.r as number) === 2 ? 'evenodd' : 'nonzero');
    ctx.restore();
  }

  if (stroke) {
    const sOp = (evalLottieProp(stroke.o as LottieProp, frame, [100])[0] ?? 100) / 100;
    const sw = evalLottieProp(stroke.w as LottieProp, frame, [4])[0] ?? 4;
    ctx.save();
    if (depthGray !== undefined) {
      ctx.strokeStyle = `rgb(${depthGray}, ${depthGray}, ${depthGray})`;
    } else {
      ctx.globalAlpha *= sOp;
      ctx.strokeStyle = colorFromLottie(stroke.c as LottieProp, frame);
    }
    ctx.lineWidth = Math.max(1.5, sw);
    ctx.lineCap = stroke.lc === 2 ? 'round' : stroke.lc === 3 ? 'square' : 'butt';
    ctx.lineJoin = stroke.lj === 2 ? 'round' : stroke.lj === 3 ? 'bevel' : 'miter';
    if (trim && Math.abs(trim.end - trim.start) < 0.995) {
      const approxLen = Math.max(12, totalPerimeter);
      const seg = Math.max(0.5, trim.end - trim.start) * approxLen;
      ctx.setLineDash([seg, approxLen * 2]);
      ctx.lineDashOffset = -(trim.start + trim.offset) * approxLen;
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function layerHas3DProps(layer: Record<string, unknown>): boolean {
  if (layer.ddd === 1) return true;
  const ks = layer.ks as Record<string, LottieProp> | undefined;
  if (!ks) return false;
  if (ks.rx || ks.ry) return true;
  const p = ks.p?.k;
  if (Array.isArray(p) && p.length >= 3 && typeof p[0] === 'number') return true;
  if (Array.isArray(p) && p.length > 0 && typeof p[0] === 'object' && p[0] !== null) {
    const first = p[0] as { s?: unknown };
    if (Array.isArray(first.s) && first.s.length >= 3) return true;
  }
  return false;
}

/**
 * Parse a standard Bodymovin / Lottie `.json` animation (2D or `ddd: 1` 3D `[x,y,z]` paths)
 * into a `KineticClip` renderable onto `LottieVoxelPlayer` -> `WebVoxelEngine`.
 */
export function parseLottieJson(raw: unknown, fallbackName = 'Lottie JSON'): KineticClip {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Invalid Lottie JSON object.');
  }
  const doc = raw as Record<string, unknown>;
  const fr = Number(doc.fr) || 30;
  const ip = Number(doc.ip) || 0;
  const op = Number(doc.op) || fr * 3;
  const w = Number(doc.w) || 512;
  const h = Number(doc.h) || 512;
  const layers = Array.isArray(doc.layers) ? (doc.layers as Array<Record<string, unknown>>) : [];
  const has3DPaths = doc.ddd === 1 || layers.some(layerHas3DProps);

  const duration = Math.max(0.6, (op - ip) / Math.max(1, fr));
  const label = typeof doc.nm === 'string' && doc.nm.trim() ? doc.nm.trim().slice(0, 20) : fallbackName;

  return {
    id: `lottie-${Date.now()}`,
    label,
    subtitle: `${Math.round(w)}×${Math.round(h)} · ${Math.round(fr)}fps${has3DPaths ? ' · 3D Path' : ''} Lottie`,
    duration,
    fps: fr,
    has3DPaths,
    rawJson: raw,
    exportLottie3DJson: () => raw as Record<string, unknown>,
    render(ctx, size, progress, _timeSec, depthCtx) {
      const frame = ip + progress * (op - ip);
      const scale = size / Math.max(w, h);
      const ox = (size - w * scale) * 0.5;
      const oy = (size - h * scale) * 0.5;

      const drawOrder: Array<{
        layer: Record<string, unknown>;
        origIdx: number;
        tr: Layer3DTransform;
        zNorm: number;
      }> = [];

      for (let i = 0; i < layers.length; i++) {
        const layer = layers[i];
        if (layer.hd || layer.ty !== 4) continue;
        const lIp = typeof layer.ip === 'number' ? layer.ip : ip;
        const lOp = typeof layer.op === 'number' ? layer.op : op;
        if (frame < lIp || frame > lOp) continue;
        const tr = evalLayer3DTransform(layer.ks as Record<string, LottieProp>, frame);
        const zNorm = Math.max(0.06, Math.min(0.98, 0.5 + tr.pz / 420));
        drawOrder.push({ layer, origIdx: i, tr, zNorm });
      }

      // Sort back-to-front by live evaluated Z (farther layers behind, higher original index underneath)
      drawOrder.sort((a, b) => {
        if (Math.abs(a.tr.pz - b.tr.pz) > 0.5) return a.tr.pz - b.tr.pz;
        return b.origIdx - a.origIdx;
      });

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);
      if (depthCtx) {
        depthCtx.save();
        depthCtx.translate(ox, oy);
        depthCtx.scale(scale, scale);
      }

      for (const entry of drawOrder) {
        const { layer, tr, zNorm } = entry;
        const persp = has3DPaths ? Math.max(0.68, Math.min(1.36, 1 + (zNorm - 0.5) * 0.34)) : 1;
        const shapes = Array.isArray(layer.shapes) ? (layer.shapes as Array<Record<string, unknown>>) : [];

        ctx.save();
        applyLayer3DToContext(ctx, tr, persp);
        ctx.globalAlpha *= tr.opacity;
        renderShapeList(ctx, shapes, frame);
        ctx.restore();

        if (depthCtx && tr.opacity > 0.08) {
          const depthGray = Math.round(zNorm * 255);
          depthCtx.save();
          applyLayer3DToContext(depthCtx, tr, persp);
          renderShapeList(depthCtx, shapes, frame, depthGray);
          depthCtx.restore();
        }
      }

      ctx.restore();
      if (depthCtx) {
        depthCtx.restore();
      }
    },
  };
}

/**
 * Drives a `KineticClip` or parsed Lottie `.json` at display refresh rate into `VoxelEngine`
 * via zero-allocation live color + 3D Z-depth canvas streaming.
 */
export class LottieVoxelPlayer {
  private engine: VoxelEngine;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private depthCanvas: HTMLCanvasElement;
  private depthCtx: CanvasRenderingContext2D;
  private clip: KineticClip | null = null;

  private progress = 0;
  private direction: 1 | -1 = 1;
  private speed = 1.0;
  private playing = true;
  private trigger: LottieTriggerMode = 'loop';
  private hovered = false;
  private oneShotActive = false;
  private elapsedSec = 0;
  private lastRenderedProgress = -1;
  private lastRenderedSize = 0;

  onProgress?: (progress: number) => void;

  constructor(engine: VoxelEngine) {
    this.engine = engine;
    this.canvas = document.createElement('canvas');
    this.canvas.width = 64;
    this.canvas.height = 64;
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true })!;

    this.depthCanvas = document.createElement('canvas');
    this.depthCanvas.width = 64;
    this.depthCanvas.height = 64;
    this.depthCtx = this.depthCanvas.getContext('2d', { willReadFrequently: true })!;
  }

  getColorCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  getDepthCanvas(): HTMLCanvasElement {
    return this.depthCanvas;
  }

  hasActive3DDepth(): boolean {
    return Boolean(this.clip?.has3DPaths);
  }

  get currentClip(): KineticClip | null {
    return this.clip;
  }

  get currentProgress(): number {
    return this.progress;
  }

  get isPlaying(): boolean {
    return this.playing;
  }

  get triggerMode(): LottieTriggerMode {
    return this.trigger;
  }

  get playbackSpeed(): number {
    return this.speed;
  }

  loadClip(
    clip: KineticClip,
    opts: { trigger?: LottieTriggerMode; speed?: number; autoplay?: boolean } = {},
  ): void {
    this.clip = clip;
    this.trigger = opts.trigger ?? this.trigger;
    this.speed = opts.speed ?? this.speed;
    this.progress = 0;
    this.direction = 1;
    this.oneShotActive = false;
    this.lastRenderedProgress = -1;

    if (opts.autoplay !== undefined) {
      this.playing = opts.autoplay;
    } else {
      this.playing = this.trigger === 'loop' || this.trigger === 'ping-pong';
    }

    this.engine.setLiveFrameCallback((dt) => this.step(dt));
    this.renderCurrentFrame(true);
  }

  detach(): void {
    this.engine.setLiveFrameCallback(null);
  }

  play(): void {
    this.playing = true;
  }

  pause(): void {
    this.playing = false;
  }

  setTrigger(mode: LottieTriggerMode): void {
    this.trigger = mode;
    this.direction = 1;
    this.oneShotActive = false;
    if (mode === 'loop' || mode === 'ping-pong') {
      this.playing = true;
    } else {
      this.playing = false;
      this.seek(0);
    }
  }

  setSpeed(speed: number): void {
    this.speed = Math.max(0.2, Math.min(3.0, speed));
  }

  setHovered(hovering: boolean): void {
    this.hovered = hovering;
    if (this.trigger === 'hover') {
      this.playing = hovering;
    }
  }

  triggerOnce(): void {
    if (this.trigger === 'click') {
      this.progress = 0;
      this.direction = 1;
      this.oneShotActive = true;
      this.playing = true;
    }
  }

  seek(progress01: number): void {
    this.progress = Math.max(0, Math.min(1, progress01));
    this.renderCurrentFrame(true);
    this.onProgress?.(this.progress);
  }

  private step(dt: number): void {
    if (!this.clip) return;
    this.elapsedSec += dt;

    let shouldAdvance = false;
    if (this.trigger === 'loop' || this.trigger === 'ping-pong') {
      shouldAdvance = this.playing;
    } else if (this.trigger === 'hover') {
      shouldAdvance = this.hovered || this.progress > 0.005;
    } else if (this.trigger === 'click') {
      shouldAdvance = this.oneShotActive;
    }

    if (shouldAdvance) {
      const stepAmt = (dt * this.speed) / Math.max(0.2, this.clip.duration);
      if (this.trigger === 'loop') {
        this.progress = (this.progress + stepAmt) % 1.0;
      } else if (this.trigger === 'ping-pong') {
        this.progress += stepAmt * this.direction;
        if (this.progress >= 1.0) {
          this.progress = 1.0;
          this.direction = -1;
        } else if (this.progress <= 0.0) {
          this.progress = 0.0;
          this.direction = 1;
        }
      } else if (this.trigger === 'hover') {
        if (this.hovered) {
          this.progress = (this.progress + stepAmt) % 1.0;
        } else {
          // Ease gracefully back to resting frame 0
          this.progress = Math.max(0, this.progress - stepAmt * 1.6);
        }
      } else if (this.trigger === 'click') {
        this.progress += stepAmt;
        if (this.progress >= 1.0) {
          this.progress = 0;
          this.oneShotActive = false;
          this.playing = false;
        }
      }

      this.renderCurrentFrame(false);
      this.onProgress?.(this.progress);
    } else if (this.lastRenderedProgress < 0) {
      this.renderCurrentFrame(true);
    }
  }

  renderCurrentFrame(force = false): void {
    if (!this.clip) return;
    const isHighResHost =
      typeof navigator === 'undefined' ? true : (navigator.hardwareConcurrency ?? 4) >= 6;
    const maxLive = this.engine.settings.quality === 'balanced' ? 72 : isHighResHost ? 96 : 72;
    const targetSize = Math.max(32, Math.min(maxLive, Math.round(this.engine.settings.resolution)));
    if (this.canvas.width !== targetSize || this.canvas.height !== targetSize) {
      this.canvas.width = targetSize;
      this.canvas.height = targetSize;
      this.depthCanvas.width = targetSize;
      this.depthCanvas.height = targetSize;
      force = true;
    }

    if (
      !force &&
      Math.abs(this.progress - this.lastRenderedProgress) < 0.001 &&
      this.lastRenderedSize === targetSize
    ) {
      return;
    }

    this.lastRenderedProgress = this.progress;
    this.lastRenderedSize = targetSize;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, targetSize, targetSize);
    if (this.clip.has3DPaths) {
      this.depthCtx.clearRect(0, 0, targetSize, targetSize);
      this.clip.render(ctx, targetSize, this.progress, this.elapsedSec, this.depthCtx);
      this.engine.updateFromLiveCanvas(this.canvas, this.engine.settings.motionWake, this.depthCanvas);
    } else {
      this.clip.render(ctx, targetSize, this.progress, this.elapsedSec);
      this.engine.updateFromLiveCanvas(this.canvas, this.engine.settings.motionWake, null);
    }
  }
}
