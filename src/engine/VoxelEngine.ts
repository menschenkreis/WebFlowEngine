import { FluidField2D } from './FluidField2D';
import { renderPixelTextToCloud, renderPixelTextToGrid } from './PixelFontRenderer';
import { buildVoxelCloudFromGrid, sampleDepthMapToGrid, voxelizeImage } from './PngVoxelizer';
import { DEFAULT_SETTINGS, FLOW_PRESETS } from './presets';
import {
  STARDUST_FRAGMENT_SHADER,
  STARDUST_VERTEX_SHADER,
  VOXEL_FRAGMENT_SHADER,
  VOXEL_VERTEX_SHADER,
} from './shaders';
import type {
  DepthAnimationMode,
  DepthChannel,
  DepthMapSource,
  EngineSettings,
  FlowPresetId,
  ImageSource,
  TextVoxelOptions,
  VoxelCloud,
  VoxelShape,
} from './types';
import { getVoxelGeometry } from './VoxelGeometry';

function depthAnimToFloat(mode: DepthAnimationMode): number {
  switch (mode) {
    case 'relief':
      return 0.0;
    case 'floating':
      return 1.0;
    case 'parallax-wave':
      return 2.0;
    case 'z-ripple':
      return 3.0;
    case 'strata-orbit':
      return 4.0;
  }
}

interface GLPrograms {
  voxelProg: WebGLProgram;
  voxelUniforms: {
    uFluidTex: WebGLUniformLocation | null;
    uViewProj: WebGLUniformLocation | null;
    uModelRot: WebGLUniformLocation | null;
    uExtentScale: WebGLUniformLocation | null;
    uTime: WebGLUniformLocation | null;
    uMorphProgress: WebGLUniformLocation | null;
    uMorphActive: WebGLUniformLocation | null;
    uFlowAmplitude: WebGLUniformLocation | null;
    uDepthScale: WebGLUniformLocation | null;
    uGap: WebGLUniformLocation | null;
    uBloomPulse: WebGLUniformLocation | null;
    uBloomCenter: WebGLUniformLocation | null;
    uSpecular: WebGLUniformLocation | null;
    uDepthElevation: WebGLUniformLocation | null;
    uZMotion: WebGLUniformLocation | null;
    uDepthAnimMode: WebGLUniformLocation | null;
  };
  moteProg: WebGLProgram;
  moteUniforms: {
    uViewProj: WebGLUniformLocation | null;
    uModelRot: WebGLUniformLocation | null;
    uPixelRatio: WebGLUniformLocation | null;
    uMoteAlpha: WebGLUniformLocation | null;
    uTime: WebGLUniformLocation | null;
  };
}

const programCache = new WeakMap<WebGL2RenderingContext, GLPrograms>();

function compileShader(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('WebGL2 failed to create shader.');
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? 'unknown error';
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${log}`);
  }
  return shader;
}

function linkProgram(gl: WebGL2RenderingContext, vertSrc: string, fragSrc: string): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const prog = gl.createProgram();
  if (!prog) throw new Error('WebGL2 failed to create program.');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog) ?? 'unknown link error';
    gl.deleteProgram(prog);
    throw new Error(`Program link error: ${log}`);
  }
  return prog;
}

function getSharedPrograms(gl: WebGL2RenderingContext): GLPrograms {
  let cached = programCache.get(gl);
  if (cached) return cached;

  const voxelProg = linkProgram(gl, VOXEL_VERTEX_SHADER, VOXEL_FRAGMENT_SHADER);
  const moteProg = linkProgram(gl, STARDUST_VERTEX_SHADER, STARDUST_FRAGMENT_SHADER);

  cached = {
    voxelProg,
    voxelUniforms: {
      uFluidTex: gl.getUniformLocation(voxelProg, 'uFluidTex'),
      uViewProj: gl.getUniformLocation(voxelProg, 'uViewProj'),
      uModelRot: gl.getUniformLocation(voxelProg, 'uModelRot'),
      uExtentScale: gl.getUniformLocation(voxelProg, 'uExtentScale'),
      uTime: gl.getUniformLocation(voxelProg, 'uTime'),
      uMorphProgress: gl.getUniformLocation(voxelProg, 'uMorphProgress'),
      uMorphActive: gl.getUniformLocation(voxelProg, 'uMorphActive'),
      uFlowAmplitude: gl.getUniformLocation(voxelProg, 'uFlowAmplitude'),
      uDepthScale: gl.getUniformLocation(voxelProg, 'uDepthScale'),
      uGap: gl.getUniformLocation(voxelProg, 'uGap'),
      uBloomPulse: gl.getUniformLocation(voxelProg, 'uBloomPulse'),
      uBloomCenter: gl.getUniformLocation(voxelProg, 'uBloomCenter'),
      uSpecular: gl.getUniformLocation(voxelProg, 'uSpecular'),
      uDepthElevation: gl.getUniformLocation(voxelProg, 'uDepthElevation'),
      uZMotion: gl.getUniformLocation(voxelProg, 'uZMotion'),
      uDepthAnimMode: gl.getUniformLocation(voxelProg, 'uDepthAnimMode'),
    },
    moteProg,
    moteUniforms: {
      uViewProj: gl.getUniformLocation(moteProg, 'uViewProj'),
      uModelRot: gl.getUniformLocation(moteProg, 'uModelRot'),
      uPixelRatio: gl.getUniformLocation(moteProg, 'uPixelRatio'),
      uMoteAlpha: gl.getUniformLocation(moteProg, 'uMoteAlpha'),
      uTime: gl.getUniformLocation(moteProg, 'uTime'),
    },
  };

  programCache.set(gl, cached);
  return cached;
}

function buildPerspectiveMatrix(
  fovRad: number,
  aspect: number,
  near: number,
  far: number,
  out: Float32Array,
): void {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1 / (near - far);
  out.fill(0);
  out[0] = f / Math.max(0.01, aspect);
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
}

function multiplyMat4(a: Float32Array, b: Float32Array, out: Float32Array): void {
  for (let col = 0; col < 4; col++) {
    const c4 = col * 4;
    const b0 = b[c4];
    const b1 = b[c4 + 1];
    const b2 = b[c4 + 2];
    const b3 = b[c4 + 3];
    out[c4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[c4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[c4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[c4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
}

function buildRotationMat3(rx: number, ry: number, out: Float32Array): void {
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  // Column-major Ry * Rx
  out[0] = cy;
  out[1] = sx * sy;
  out[2] = -cx * sy;
  out[3] = 0;
  out[4] = cx;
  out[5] = sx;
  out[6] = sy;
  out[7] = -sx * cy;
  out[8] = cx * cy;
}

const MOTE_COUNT = 52;

interface GLResources {
  gl: WebGL2RenderingContext;
  voxelVao: WebGLVertexArrayObject;
  meshVbo: WebGLBuffer;
  meshIbo: WebGLBuffer;
  fromPosVbo: WebGLBuffer;
  fromColVbo: WebGLBuffer;
  fromMetaVbo: WebGLBuffer;
  toPosVbo: WebGLBuffer;
  toColVbo: WebGLBuffer;
  toMetaVbo: WebGLBuffer;
  fluidTex: WebGLTexture;
  useFloatFluidTex: boolean;
  moteVao: WebGLVertexArrayObject;
  moteVbo: WebGLBuffer;
  moteColVbo: WebGLBuffer;
  uploadedShape: VoxelShape | null;
  uploadedMeshIndices: number;
  allocatedFloatLen: number;
  cloudDirty: boolean;
  liveOnlyDirty: boolean;
}

export class VoxelEngine {
  readonly fluid: FluidField2D;
  private fluidBytes: Uint8Array;
  private fluidFloats: Float32Array;

  settings: EngineSettings;
  paused = false;

  private currentSource: ImageSource | null = null;
  private currentTextSource: { text: string; opts: Partial<TextVoxelOptions> } | null = null;
  private currentDepthMap: DepthMapSource | null = null;
  private liveDepthGrid: Float32Array | null = null;
  private liveDepthCols = 0;
  private liveDepthRows = 0;
  private liveDepthGen = 0;
  private fromCloud: VoxelCloud | null = null;
  private toCloud: VoxelCloud | null = null;
  private instanceCount = 0;

  // Packed morph buffers uploaded to GPU
  private bufFromPos = new Float32Array(0);
  private bufFromCol = new Float32Array(0);
  private bufFromMeta = new Float32Array(0);
  private bufToPos = new Float32Array(0);
  private bufToCol = new Float32Array(0);
  private bufToMeta = new Float32Array(0);

  private morphProgress = 1;
  private morphActive = false;
  private time = 0;

  // Pointer & liquid interactions
  private targetTiltX = 0;
  private targetTiltY = 0;
  private tiltX = 0;
  private tiltY = 0;
  private vortexHolding = false;
  private pointerU = 0.5;
  private pointerV = 0.5;
  private bloomPulse = 0;
  private bloomU = 0.5;
  private bloomV = 0.5;

  // Stardust motes
  private moteData = new Float32Array(MOTE_COUNT * 4);
  private moteColors = new Float32Array(MOTE_COUNT * 3);
  private moteVel = new Float32Array(MOTE_COUNT * 2);

  // Math scratch matrices
  private projMat = new Float32Array(16);
  private viewMat = new Float32Array(16);
  private viewProjMat = new Float32Array(16);
  private rotMat3 = new Float32Array(9);

  private glRes: GLResources | null = null;
  private moteColorsDirty = false;
  private needsStaticRender = false;
  private loadGeneration = 0;
  private liveFrameCallback: ((dt: number) => void) | null = null;
  private livePrevLum = new Float32Array(0);
  private liveLumBuf = new Float32Array(0);
  private liveMaskBuf = new Uint8Array(0);
  private liveHeightBuf = new Float32Array(0);
  private liveSmoothHeight = new Float32Array(0);
  private liveGridCols = 0;
  private liveGridRows = 0;
  private liveAspect = 1;
  onStatsChange?: (stats: { voxelCount: number; cols: number; rows: number }) => void;

  constructor(initialSettings: Partial<EngineSettings> = {}) {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const base = prefersReduced
      ? { ...DEFAULT_SETTINGS, ...FLOW_PRESETS.calm.settings }
      : { ...DEFAULT_SETTINGS };
    this.settings = { ...base, ...initialSettings };

    const isHighResHost =
      typeof navigator === 'undefined' ? true : (navigator.hardwareConcurrency ?? 4) >= 6;
    const fluidSize =
      this.settings.quality === 'balanced'
        ? 48
        : this.settings.quality === 'high' || isHighResHost
          ? 64
          : 48;
    this.fluid = new FluidField2D(fluidSize);
    this.fluidBytes = new Uint8Array(this.fluid.count * 4);
    this.fluidFloats = new Float32Array(this.fluid.count * 4);

    this.initViewMatrix();
    this.initMotes();
  }

  getCurrentSource(): ImageSource | null {
    return this.currentSource;
  }

  private initViewMatrix(): void {
    this.viewMat.fill(0);
    this.viewMat[0] = 1;
    this.viewMat[5] = 1;
    this.viewMat[10] = 1;
    this.viewMat[14] = -5.45; // Telephoto 2.5D camera distance
    this.viewMat[15] = 1;
  }

  private initMotes(): void {
    const palette: Array<[number, number, number]> = [
      [1.0, 0.88, 0.72], // Warm gold
      [0.64, 0.45, 1.0], // Mystic violet
      [1.0, 0.46, 0.38], // Coral flame
      [0.45, 0.72, 1.0], // Cobalt star
    ];
    for (let i = 0; i < MOTE_COUNT; i++) {
      const m4 = i * 4;
      this.moteData[m4] = (Math.random() - 0.5) * 2.1;
      this.moteData[m4 + 1] = (Math.random() - 0.5) * 2.1;
      this.moteData[m4 + 2] = 2.0 + Math.random() * 4.2;
      this.moteData[m4 + 3] = Math.random();

      const c = palette[i % palette.length];
      const c3 = i * 3;
      this.moteColors[c3] = c[0];
      this.moteColors[c3 + 1] = c[1];
      this.moteColors[c3 + 2] = c[2];
    }
  }

  setMotePalette(palette: Array<[number, number, number]>): void {
    if (!palette.length) return;
    for (let i = 0; i < MOTE_COUNT; i++) {
      const c = palette[i % palette.length];
      const c3 = i * 3;
      this.moteColors[c3] = c[0];
      this.moteColors[c3 + 1] = c[1];
      this.moteColors[c3 + 2] = c[2];
    }
    this.moteColorsDirty = true;
    this.needsStaticRender = true;
  }

  consumeStaticRender(): boolean {
    if (!this.needsStaticRender) return false;
    this.needsStaticRender = false;
    return true;
  }

  getVoxelCount(): number {
    return this.instanceCount;
  }

  isMorphing(): boolean {
    return this.morphActive;
  }

  getGridDimensions(): { cols: number; rows: number } {
    if (this.liveGridCols > 0 && this.liveFrameCallback) {
      return { cols: this.liveGridCols, rows: this.liveGridRows };
    }
    const cloud = this.toCloud ?? this.fromCloud;
    return cloud ? { cols: cloud.cols, rows: cloud.rows } : { cols: 0, rows: 0 };
  }

  setLiveFrameCallback(cb: ((dt: number) => void) | null): void {
    this.liveFrameCallback = cb;
    if (!cb) {
      this.liveGridCols = 0;
      this.liveGridRows = 0;
    }
  }

  /**
   * Stream a live 2D canvas (e.g., from LottieVoxelPlayer) directly into 2.5D/3D voxels
   * with temporal height smoothing, optional per-pixel 3D depth canvas, and calm fluid wakes.
   */
  updateFromLiveCanvas(
    canvas: HTMLCanvasElement,
    motionWake = this.settings.motionWake,
    liveDepthCanvas?: HTMLCanvasElement | null,
  ): void {
    const cols = canvas.width;
    const rows = canvas.height;
    if (cols < 2 || rows < 2) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const total = cols * rows;
    const rgba = ctx.getImageData(0, 0, cols, rows).data;

    let pathDepthRgba: Uint8ClampedArray | null = null;
    if (liveDepthCanvas && liveDepthCanvas.width === cols && liveDepthCanvas.height === rows) {
      const dCtx = liveDepthCanvas.getContext('2d', { willReadFrequently: true });
      if (dCtx) {
        pathDepthRgba = dCtx.getImageData(0, 0, cols, rows).data;
      }
    }

    const dimsChanged = this.liveGridCols !== cols || this.liveGridRows !== rows;
    if (dimsChanged || this.liveLumBuf.length !== total) {
      this.liveLumBuf = new Float32Array(total);
      this.liveMaskBuf = new Uint8Array(total);
      this.liveHeightBuf = new Float32Array(total);
      this.liveSmoothHeight = new Float32Array(total);
      this.livePrevLum = new Float32Array(total);
      this.liveGridCols = cols;
      this.liveGridRows = rows;
      this.liveAspect = cols / Math.max(1, rows);
    }

    if (
      this.currentDepthMap &&
      (this.liveDepthCols !== cols || this.liveDepthRows !== rows || !this.liveDepthGrid)
    ) {
      this.ensureLiveDepthGrid(cols, rows);
    }

    const activeLiveDepth =
      this.currentDepthMap &&
      this.liveDepthGrid &&
      this.liveDepthCols === cols &&
      this.liveDepthRows === rows
        ? this.liveDepthGrid
        : null;
    const depthStrength = Math.max(0, Math.min(1, this.settings.depthMapStrength));
    const smoothness = Math.max(0, Math.min(1, this.settings.smoothness));
    const heightEma = 1 - Math.exp(-0.016 * (5.5 + (1 - smoothness) * 14.5));

    const lum = this.liveLumBuf;
    const mask = this.liveMaskBuf;
    const heights = this.liveHeightBuf;
    const smoothHeights = this.liveSmoothHeight;
    const prevLum = this.livePrevLum;

    let activeCount = 0;
    const alphaThresh = 22;
    const wakeGain = motionWake * 0.55;
    const wakeStride = Math.max(2, Math.round(cols / 16));

    // Pass 1: mask, luminance, 3D depth/relief height, and smooth motion-wake detection
    for (let y = 0; y < rows; y++) {
      const row = y * cols;
      const vNorm = 1.0 - y / Math.max(1, rows - 1);
      for (let x = 0; x < cols; x++) {
        const idx = row + x;
        const o = idx * 4;
        const a = rgba[o + 3];
        if (a < alphaThresh) {
          mask[idx] = 0;
          lum[idx] = 0;
          smoothHeights[idx] *= 0.85;
          if (!dimsChanged && wakeGain > 0.01 && prevLum[idx] > 0.25 && x % wakeStride === 0 && y % wakeStride === 0) {
            const uNorm = x / Math.max(1, cols - 1);
            this.fluid.splat(uNorm, vNorm, (uNorm - 0.5) * 0.25, (vNorm - 0.5) * 0.25, 0.16, wakeGain * 0.24);
          }
          prevLum[idx] = 0;
          continue;
        }

        mask[idx] = 1;
        activeCount++;
        const r = rgba[o] / 255;
        const g = rgba[o + 1] / 255;
        const b = rgba[o + 2] / 255;
        const aNorm = a / 255;
        const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        lum[idx] = l;
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const sat = maxC > 0.001 ? (maxC - minC) / maxC : 0;

        // Edge cushion + bright embossed relief (blended with 3D Lottie Z-path or external depth map)
        const edgeDist = Math.min(x, cols - 1 - x, y, rows - 1 - y);
        const edgeFactor = Math.min(1, edgeDist / 3.0);
        const baseH = Math.max(0.08, (0.32 * edgeFactor + 0.48 * l + 0.24 * sat) * aNorm);
        let targetH = baseH;
        if (activeLiveDepth) {
          targetH = Math.max(0.04, (baseH * (1 - depthStrength) + activeLiveDepth[idx] * depthStrength) * aNorm);
        } else if (pathDepthRgba) {
          let pd = pathDepthRgba[o] / 255;
          if (this.settings.invertDepth) pd = 1 - pd;
          targetH = Math.max(0.04, (baseH * 0.15 + pd * 0.85) * aNorm);
        }

        const smoothed = dimsChanged
          ? targetH
          : smoothHeights[idx] > 0.01
            ? smoothHeights[idx] + (targetH - smoothHeights[idx]) * heightEma
            : targetH;
        smoothHeights[idx] = smoothed;
        heights[idx] = smoothed;

        const energy = l * aNorm + 0.15 * aNorm;
        const delta = energy - prevLum[idx];
        if (!dimsChanged && wakeGain > 0.01 && Math.abs(delta) > 0.18 && x % wakeStride === 0 && y % wakeStride === 0) {
          const uNorm = x / Math.max(1, cols - 1);
          const dirX = (uNorm - 0.5) * 0.35 + (delta > 0 ? 0.18 : -0.18);
          const dirY = (vNorm - 0.5) * 0.35 + delta * 0.35;
          this.fluid.splat(uNorm, vNorm, dirX, dirY, 0.17, Math.min(0.75, Math.abs(delta) * wakeGain * 0.55));
        }
        prevLum[idx] = energy;
      }
    }

    if (activeCount === 0) {
      activeCount = 1;
    }

    const neededFloats = activeCount * 4;
    if (this.bufToPos.length < neededFloats) {
      const cap = Math.max(neededFloats, Math.ceil(neededFloats * 1.35));
      this.bufToPos = new Float32Array(cap);
      this.bufToCol = new Float32Array(cap);
      this.bufToMeta = new Float32Array(cap);
      if (this.bufFromPos.length < cap) {
        this.bufFromPos = new Float32Array(cap);
        this.bufFromCol = new Float32Array(cap);
        this.bufFromMeta = new Float32Array(cap);
      }
    }

    const longest = Math.max(cols, rows);
    const cellSize = 2.0 / longest;
    const halfCols = (cols - 1) * 0.5;
    const halfRows = (rows - 1) * 0.5;

    let outIdx = 0;
    for (let y = 0; y < rows; y++) {
      const row = y * cols;
      for (let x = 0; x < cols; x++) {
        const idx = row + x;
        if (!mask[idx]) continue;

        const hSelf = heights[idx];
        let occ = 0;
        if (x > 0 && mask[idx - 1]) occ += Math.max(0, heights[idx - 1] - hSelf);
        if (x < cols - 1 && mask[idx + 1]) occ += Math.max(0, heights[idx + 1] - hSelf);
        if (y > 0 && mask[idx - cols]) occ += Math.max(0, heights[idx - cols] - hSelf);
        if (y < rows - 1 && mask[idx + cols]) occ += Math.max(0, heights[idx + cols] - hSelf);
        const ao = Math.max(0.54, 1.0 - occ * 0.72);

        const p4 = outIdx * 4;
        const c4 = idx * 4;
        this.bufToPos[p4] = (x - halfCols) * cellSize;
        this.bufToPos[p4 + 1] = (halfRows - y) * cellSize;
        this.bufToPos[p4 + 2] = hSelf;
        this.bufToPos[p4 + 3] = cellSize;

        this.bufToCol[p4] = rgba[c4] / 255;
        this.bufToCol[p4 + 1] = rgba[c4 + 1] / 255;
        this.bufToCol[p4 + 2] = rgba[c4 + 2] / 255;
        this.bufToCol[p4 + 3] = rgba[c4 + 3] / 255;

        const seed = ((x * 73 + y * 137) & 255) / 255;
        this.bufToMeta[p4] = ao;
        this.bufToMeta[p4 + 1] = 1.0;
        this.bufToMeta[p4 + 2] = seed;
        this.bufToMeta[p4 + 3] = activeLiveDepth
          ? activeLiveDepth[idx]
          : Math.max(0, Math.min(1, hSelf));
        outIdx++;
      }
    }

    if (outIdx === 0) {
      this.bufToPos[0] = 0;
      this.bufToPos[1] = 0;
      this.bufToPos[2] = 0.1;
      this.bufToPos[3] = 0.04;
      this.bufToCol[0] = 0.96;
      this.bufToCol[1] = 0.91;
      this.bufToCol[2] = 0.86;
      this.bufToCol[3] = 0;
      this.bufToMeta[0] = 1;
      this.bufToMeta[1] = 1;
      this.bufToMeta[2] = 0.5;
      this.bufToMeta[3] = 1;
      outIdx = 1;
    }

    this.instanceCount = outIdx;
    this.morphActive = false;
    this.morphProgress = 1.0;

    if (this.glRes) {
      this.glRes.liveOnlyDirty = true;
    }
    this.needsStaticRender = true;

    if (dimsChanged) {
      this.onStatsChange?.({ voxelCount: outIdx, cols, rows });
    }
  }

  private ensureLiveDepthGrid(cols: number, rows: number): void {
    const map = this.currentDepthMap;
    if (!map) return;
    this.liveDepthCols = cols;
    this.liveDepthRows = rows;
    const gen = ++this.liveDepthGen;
    void sampleDepthMapToGrid(
      map,
      cols,
      rows,
      this.settings.depthChannel,
      this.settings.invertDepth,
    ).then((sampled) => {
      if (gen === this.liveDepthGen && this.currentDepthMap === map) {
        this.liveDepthGrid = sampled;
      }
    });
  }

  getDepthMap(): DepthMapSource | null {
    return this.currentDepthMap;
  }

  async setDepthMap(
    source: DepthMapSource | null,
    opts: {
      invert?: boolean;
      channel?: DepthChannel;
      strength?: number;
      elevation?: number;
      autoEnableDepthMode?: boolean;
    } = {},
  ): Promise<void> {
    this.currentDepthMap = source;
    this.liveDepthGrid = null;
    this.liveDepthCols = 0;
    this.liveDepthRows = 0;
    this.liveDepthGen++;

    if (opts.invert !== undefined) this.settings.invertDepth = opts.invert;
    if (opts.channel !== undefined) this.settings.depthChannel = opts.channel;
    if (opts.strength !== undefined) this.settings.depthMapStrength = opts.strength;
    if (opts.elevation !== undefined) {
      this.settings.depthElevation = opts.elevation;
    } else if (source && this.settings.depthElevation < 0.08) {
      this.settings.depthElevation = 0.78;
    }
    if (opts.autoEnableDepthMode !== false && source) {
      this.settings.depthMode = 'depth-map';
    }

    if (this.currentSource) {
      await this.loadImage(this.currentSource, false);
    } else if (this.currentTextSource) {
      this.loadText(this.currentTextSource.text, this.currentTextSource.opts, false);
    }
  }

  async loadImageWithDepth(
    source: ImageSource,
    depthMap: DepthMapSource,
    animateMorph = false,
  ): Promise<void> {
    this.currentDepthMap = depthMap;
    this.liveDepthGrid = null;
    if (this.settings.depthElevation < 0.08) {
      this.settings.depthElevation = 0.78;
    }
    this.settings.depthMode = 'depth-map';
    await this.loadImage(source, animateMorph);
  }

  async clearDepthMap(): Promise<void> {
    this.currentDepthMap = null;
    this.liveDepthGrid = null;
    this.liveDepthCols = 0;
    this.liveDepthRows = 0;
    this.liveDepthGen++;
    if (this.settings.depthMode === 'depth-map') {
      this.settings.depthMode = 'sculpt';
    }
    if (this.currentSource) {
      await this.loadImage(this.currentSource, false);
    } else if (this.currentTextSource) {
      this.loadText(this.currentTextSource.text, this.currentTextSource.opts, false);
    }
  }

  setPreset(presetId: FlowPresetId): void {
    const def = FLOW_PRESETS[presetId];
    if (!def) return;
    this.settings = { ...this.settings, ...def.settings, preset: presetId };
    this.needsStaticRender = true;
  }

  async setSettings(partial: Partial<EngineSettings>): Promise<void> {
    const needsRevoxelize =
      (partial.resolution !== undefined && partial.resolution !== this.settings.resolution) ||
      (partial.depthMode !== undefined && partial.depthMode !== this.settings.depthMode) ||
      (partial.autoKeyBackdrop !== undefined &&
        partial.autoKeyBackdrop !== this.settings.autoKeyBackdrop) ||
      (partial.keyTolerance !== undefined && partial.keyTolerance !== this.settings.keyTolerance) ||
      (partial.invertDepth !== undefined && partial.invertDepth !== this.settings.invertDepth) ||
      (partial.depthChannel !== undefined && partial.depthChannel !== this.settings.depthChannel) ||
      (partial.depthMapStrength !== undefined &&
        partial.depthMapStrength !== this.settings.depthMapStrength);

    this.settings = { ...this.settings, ...partial };
    this.needsStaticRender = true;
    if (
      this.liveFrameCallback &&
      (partial.invertDepth !== undefined || partial.depthChannel !== undefined)
    ) {
      this.liveDepthGrid = null;
    }
    if (needsRevoxelize && this.currentSource) {
      await this.loadImage(this.currentSource, false);
    } else if (needsRevoxelize && this.currentTextSource) {
      this.loadText(this.currentTextSource.text, this.currentTextSource.opts, false);
    }
  }

  loadText(
    text: string,
    opts: Partial<TextVoxelOptions> = {},
    animateMorph = false,
  ): void {
    this.liveFrameCallback = null;
    this.liveGridCols = 0;
    this.liveGridRows = 0;
    this.currentSource = null;
    this.currentTextSource = { text, opts };
    const gen = ++this.loadGeneration;

    const mergedOpts: Partial<TextVoxelOptions> = {
      depthMode: this.settings.depthMode,
      depthScale: 1.0,
      ...opts,
    };

    const commitCloud = (cloud: VoxelCloud, morph: boolean): void => {
      if (morph && this.toCloud) {
        this.startMorphTo(cloud);
      } else {
        this.fromCloud = cloud;
        this.toCloud = cloud;
        this.morphProgress = 1;
        this.morphActive = false;
        this.packClouds(cloud, cloud);
      }

      this.onStatsChange?.({
        voxelCount: cloud.count,
        cols: cloud.cols,
        rows: cloud.rows,
      });
    };

    const initialCloud = renderPixelTextToCloud(text, mergedOpts, null, this.settings.invertDepth);
    commitCloud(initialCloud, animateMorph);

    if (this.currentDepthMap) {
      const depthSource = this.currentDepthMap;
      const { grid, opts: resolvedOpts, sourceKey } = renderPixelTextToGrid(text, mergedOpts);
      void sampleDepthMapToGrid(
        depthSource,
        grid.cols,
        grid.rows,
        this.settings.depthChannel,
        this.settings.invertDepth,
      ).then((sampled) => {
        if (gen !== this.loadGeneration || this.currentDepthMap !== depthSource) return;
        const depthCloud = buildVoxelCloudFromGrid(
          grid,
          {
            resolution: Math.max(grid.cols, grid.rows),
            alphaThreshold: 24,
            depthMode: resolvedOpts.depthMode,
            autoKeyBackdrop: false,
            keyTolerance: 28,
            depthScale: resolvedOpts.depthScale,
            invertDepth: this.settings.invertDepth,
            depthMapStrength: this.settings.depthMapStrength,
          },
          `${sourceKey}::extdepth`,
          sampled,
        );
        commitCloud(depthCloud, false);
      });
    }
  }

  morphToText(text: string, opts: Partial<TextVoxelOptions> = {}): void {
    this.loadText(text, opts, true);
  }

  async loadImage(source: ImageSource, animateMorph = false): Promise<void> {
    this.liveFrameCallback = null;
    this.liveGridCols = 0;
    this.liveGridRows = 0;
    this.currentTextSource = null;
    const gen = ++this.loadGeneration;
    this.currentSource = source;
    const cloud = await voxelizeImage(source, {
      resolution: this.settings.resolution,
      depthMode: this.settings.depthMode,
      autoKeyBackdrop: this.settings.autoKeyBackdrop,
      keyTolerance: this.settings.keyTolerance,
      depthScale: 1.0,
      depthMap: this.currentDepthMap,
      depthChannel: this.settings.depthChannel,
      invertDepth: this.settings.invertDepth,
      depthMapStrength: this.settings.depthMapStrength,
    });
    if (gen !== this.loadGeneration) return;

    if (animateMorph && this.toCloud) {
      this.startMorphTo(cloud);
    } else {
      this.fromCloud = cloud;
      this.toCloud = cloud;
      this.morphProgress = 1;
      this.morphActive = false;
      this.packClouds(cloud, cloud);
    }

    this.onStatsChange?.({
      voxelCount: cloud.count,
      cols: cloud.cols,
      rows: cloud.rows,
    });
  }

  async morphTo(source: ImageSource, durationSec?: number): Promise<void> {
    if (durationSec !== undefined) {
      this.settings.morphDuration = durationSec;
    }
    await this.loadImage(source, true);
  }

  private startMorphTo(nextCloud: VoxelCloud): void {
    const prev = this.toCloud ?? this.fromCloud ?? nextCloud;
    this.fromCloud = prev;
    this.toCloud = nextCloud;
    this.morphProgress = 0;
    this.morphActive = true;
    this.packClouds(prev, nextCloud);
    // Gentle liquid swirl during morph transition
    this.fluid.bloom(0.5, 0.5, 0.72 * this.settings.bloomIntensity);
  }

  private packClouds(from: VoxelCloud, to: VoxelCloud): void {
    const count = Math.max(from.count, to.count);
    this.instanceCount = count;
    const len4 = count * 4;

    if (this.bufFromPos.length < len4) {
      this.bufFromPos = new Float32Array(len4);
      this.bufFromCol = new Float32Array(len4);
      this.bufFromMeta = new Float32Array(len4);
      this.bufToPos = new Float32Array(len4);
      this.bufToCol = new Float32Array(len4);
      this.bufToMeta = new Float32Array(len4);
    }

    // Proportional mapping across spiral-sorted clouds ensures every voxel flows seamlessly
    for (let i = 0; i < count; i++) {
      const fi = Math.min(from.count - 1, Math.floor((i * from.count) / count)) * 4;
      const ti = Math.min(to.count - 1, Math.floor((i * to.count) / count)) * 4;
      const o = i * 4;

      this.bufFromPos[o] = from.positions[fi];
      this.bufFromPos[o + 1] = from.positions[fi + 1];
      this.bufFromPos[o + 2] = from.positions[fi + 2];
      this.bufFromPos[o + 3] = from.positions[fi + 3];

      this.bufFromCol[o] = from.colors[fi];
      this.bufFromCol[o + 1] = from.colors[fi + 1];
      this.bufFromCol[o + 2] = from.colors[fi + 2];
      this.bufFromCol[o + 3] = from.colors[fi + 3];

      this.bufFromMeta[o] = from.metrics[fi];
      this.bufFromMeta[o + 1] = from.metrics[fi + 1];
      this.bufFromMeta[o + 2] = from.metrics[fi + 2];
      this.bufFromMeta[o + 3] = from.metrics[fi + 3];

      this.bufToPos[o] = to.positions[ti];
      this.bufToPos[o + 1] = to.positions[ti + 1];
      this.bufToPos[o + 2] = to.positions[ti + 2];
      this.bufToPos[o + 3] = to.positions[ti + 3];

      this.bufToCol[o] = to.colors[ti];
      this.bufToCol[o + 1] = to.colors[ti + 1];
      this.bufToCol[o + 2] = to.colors[ti + 2];
      this.bufToCol[o + 3] = to.colors[ti + 3];

      this.bufToMeta[o] = to.metrics[ti];
      this.bufToMeta[o + 1] = to.metrics[ti + 1];
      this.bufToMeta[o + 2] = to.metrics[ti + 2];
      this.bufToMeta[o + 3] = to.metrics[ti + 3];
    }

    if (this.glRes) {
      this.glRes.cloudDirty = true;
    }
    this.needsStaticRender = true;
  }

  stir(u: number, v: number, du: number, dv: number): void {
    if (!this.settings.interactive) return;
    this.pointerU = u;
    this.pointerV = v;
    const maxTilt = 0.42 + Math.min(0.24, this.settings.depthElevation * 0.16);
    this.targetTiltY = (u - 0.5) * maxTilt * this.settings.tiltStrength;
    this.targetTiltX = (v - 0.5) * maxTilt * this.settings.tiltStrength;
    const gain = 11.5 - this.settings.smoothness * 3.5;
    this.fluid.splat(u, v, du * gain, -dv * gain, 0.18, 0.92);
  }

  setVortexHold(active: boolean, u = 0.5, v = 0.5): void {
    this.vortexHolding = active;
    this.pointerU = u;
    this.pointerV = v;
  }

  clearPointer(): void {
    this.vortexHolding = false;
    this.targetTiltX = 0;
    this.targetTiltY = 0;
  }

  triggerBloom(u = 0.5, v = 0.5): void {
    this.bloomU = u;
    this.bloomV = 1.0 - v; // match texture UV orientation
    this.bloomPulse = 1.0;
    this.fluid.bloom(u, 1.0 - v, 1.1 * this.settings.bloomIntensity);
  }

  step(dt: number): void {
    if (this.paused) return;
    const clampedDt = Math.min(0.05, Math.max(0.001, dt));
    const speed = Math.max(0, Math.min(2.5, this.settings.animationSpeed));
    const simDt = clampedDt * speed;
    this.time += simDt;

    if (this.liveFrameCallback && simDt > 0.00001) {
      this.liveFrameCallback(simDt);
    }

    if (this.vortexHolding && this.settings.interactive) {
      this.fluid.vortex(this.pointerU, 1.0 - this.pointerV, 0.3, 1.45 * clampedDt * 14.0);
    }

    this.fluid.step(simDt, {
      flowSpeed: this.settings.flowSpeed,
      swirl: this.settings.swirl,
      viscosity: this.settings.viscosity,
      linger: this.settings.linger,
      vortexBias: this.settings.preset === 'vortex' ? 0.85 : 0.0,
      smoothness: this.settings.smoothness,
    });

    if (this.morphActive) {
      const dur = Math.max(0.25, this.settings.morphDuration);
      this.morphProgress += (clampedDt * Math.max(0.25, speed)) / dur;
      if (this.morphProgress >= 1.0) {
        this.morphProgress = 1.0;
        this.morphActive = false;
      }
    }

    if (this.bloomPulse > 0) {
      this.bloomPulse = Math.max(0, this.bloomPulse - clampedDt * Math.max(0.3, speed) * 1.05);
    }

    // Smooth damped 2.5D/3D tilt (stays responsive even when ambient animationSpeed is slow)
    const tiltRate = 3.0 + (1 - this.settings.smoothness) * 7.0;
    const tiltLerp = 1 - Math.exp(-clampedDt * tiltRate);
    this.tiltX += (this.targetTiltX - this.tiltX) * tiltLerp;
    this.tiltY += (this.targetTiltY - this.tiltY) * tiltLerp;

    // Advect stardust motes along the fluid field
    if (this.settings.stardust > 0.01 && simDt > 0.00001) {
      const cloud = this.toCloud ?? this.fromCloud;
      const aspectSrc = this.liveFrameCallback ? this.liveAspect : cloud ? cloud.aspect : 1;
      const extY = aspectSrc > 1 ? 1.0 / aspectSrc : 1.0;
      const boundY = Math.max(0.28, extY * 1.25);
      const speedMul = 0.2 * (0.4 + this.settings.flowSpeed * 0.7);
      for (let i = 0; i < MOTE_COUNT; i++) {
        const m4 = i * 4;
        const v2 = i * 2;
        let x = this.moteData[m4];
        let y = this.moteData[m4 + 1];
        if (y > boundY || y < -boundY) {
          y = ((y % boundY) + boundY) % (boundY * 2) - boundY;
        }
        const u = Math.max(0, Math.min(1, x * 0.45 + 0.5));
        const v = Math.max(0, Math.min(1, y * 0.45 + 0.5));
        const s = this.fluid.sample(u, v);

        this.moteVel[v2] = this.moteVel[v2] * 0.94 + s.vx * speedMul * 0.06;
        this.moteVel[v2 + 1] = this.moteVel[v2 + 1] * 0.94 + s.vy * speedMul * 0.06;

        x += (this.moteVel[v2] + Math.sin(this.time * 0.4 + i) * 0.032) * simDt;
        y += (this.moteVel[v2 + 1] + Math.cos(this.time * 0.34 + i * 1.7) * 0.032) * simDt;

        if (x > 1.18) x = -1.18;
        else if (x < -1.18) x = 1.18;
        if (y > boundY) y = -boundY;
        else if (y < -boundY) y = boundY;

        this.moteData[m4] = x;
        this.moteData[m4 + 1] = y;
      }
    }
  }

  private ensureGLResources(gl: WebGL2RenderingContext): GLResources {
    if (this.glRes && this.glRes.gl === gl) {
      return this.glRes;
    }
    if (this.glRes) {
      this.disposeGLResources();
    }

    const voxelVao = gl.createVertexArray()!;
    const meshVbo = gl.createBuffer()!;
    const meshIbo = gl.createBuffer()!;
    const fromPosVbo = gl.createBuffer()!;
    const fromColVbo = gl.createBuffer()!;
    const fromMetaVbo = gl.createBuffer()!;
    const toPosVbo = gl.createBuffer()!;
    const toColVbo = gl.createBuffer()!;
    const toMetaVbo = gl.createBuffer()!;
    const fluidTex = gl.createTexture()!;

    gl.bindVertexArray(voxelVao);

    // Mesh layout: [x,y,z, nx,ny,nz, faceTag] = 7 floats (28 bytes)
    gl.bindBuffer(gl.ARRAY_BUFFER, meshVbo);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 28, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 28, 24);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, meshIbo);

    const bindInstancedVec4 = (loc: number, buf: WebGLBuffer): void => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 16, 0);
      gl.vertexAttribDivisor(loc, 1);
    };

    bindInstancedVec4(3, fromPosVbo);
    bindInstancedVec4(4, fromColVbo);
    bindInstancedVec4(5, fromMetaVbo);
    bindInstancedVec4(6, toPosVbo);
    bindInstancedVec4(7, toColVbo);
    bindInstancedVec4(8, toMetaVbo);

    gl.bindVertexArray(null);

    // Fluid texture: prefer RGBA16F floating-point linear filtering on desktop GPUs for zero quantization
    gl.bindTexture(gl.TEXTURE_2D, fluidTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.fluidBytes.fill(128);
    this.fluidFloats.fill(0.5);

    let useFloatFluidTex = false;
    if (this.settings.quality !== 'balanced') {
      while (gl.getError() !== gl.NO_ERROR) {}
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA16F,
        this.fluid.size,
        this.fluid.size,
        0,
        gl.RGBA,
        gl.FLOAT,
        this.fluidFloats,
      );
      if (gl.getError() === gl.NO_ERROR) {
        useFloatFluidTex = true;
      }
    }
    if (!useFloatFluidTex) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        this.fluid.size,
        this.fluid.size,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        this.fluidBytes,
      );
    }

    // Stardust motes VAO
    const moteVao = gl.createVertexArray()!;
    const moteVbo = gl.createBuffer()!;
    const moteColVbo = gl.createBuffer()!;

    gl.bindVertexArray(moteVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, moteVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.moteData, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, moteColVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.moteColors, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 12, 0);

    gl.bindVertexArray(null);

    this.glRes = {
      gl,
      voxelVao,
      meshVbo,
      meshIbo,
      fromPosVbo,
      fromColVbo,
      fromMetaVbo,
      toPosVbo,
      toColVbo,
      toMetaVbo,
      fluidTex,
      useFloatFluidTex,
      moteVao,
      moteVbo,
      moteColVbo,
      uploadedShape: null,
      uploadedMeshIndices: 0,
      allocatedFloatLen: 0,
      cloudDirty: true,
      liveOnlyDirty: false,
    };

    return this.glRes;
  }

  renderToGL(gl: WebGL2RenderingContext, width: number, height: number, pixelRatio: number): void {
    if (this.instanceCount === 0) return;

    const progs = getSharedPrograms(gl);
    const res = this.ensureGLResources(gl);

    // Upload shape geometry if changed
    if (res.uploadedShape !== this.settings.shape) {
      const geom = getVoxelGeometry(this.settings.shape);
      gl.bindBuffer(gl.ARRAY_BUFFER, res.meshVbo);
      gl.bufferData(gl.ARRAY_BUFFER, geom.vertices, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, res.meshIbo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geom.indices, gl.STATIC_DRAW);
      res.uploadedShape = this.settings.shape;
      res.uploadedMeshIndices = geom.indexCount;
    }

    // Upload dual-state morph buffers or fast live streaming buffers
    const activeFloats = this.instanceCount * 4;
    if (res.cloudDirty || res.liveOnlyDirty) {
      const needsGrow = activeFloats > res.allocatedFloatLen;
      if (needsGrow) {
        res.allocatedFloatLen = Math.max(activeFloats, this.bufToPos.length);
        const allocAndSub = (buf: WebGLBuffer, data: Float32Array): void => {
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferData(gl.ARRAY_BUFFER, res.allocatedFloatLen * 4, gl.DYNAMIC_DRAW);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, activeFloats));
        };
        allocAndSub(res.fromPosVbo, this.bufFromPos);
        allocAndSub(res.fromColVbo, this.bufFromCol);
        allocAndSub(res.fromMetaVbo, this.bufFromMeta);
        allocAndSub(res.toPosVbo, this.bufToPos);
        allocAndSub(res.toColVbo, this.bufToCol);
        allocAndSub(res.toMetaVbo, this.bufToMeta);
      } else {
        const subOnly = (buf: WebGLBuffer, data: Float32Array): void => {
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, activeFloats));
        };
        if (res.cloudDirty) {
          subOnly(res.fromPosVbo, this.bufFromPos);
          subOnly(res.fromColVbo, this.bufFromCol);
          subOnly(res.fromMetaVbo, this.bufFromMeta);
        }
        subOnly(res.toPosVbo, this.bufToPos);
        subOnly(res.toColVbo, this.bufToCol);
        subOnly(res.toMetaVbo, this.bufToMeta);
      }
      res.cloudDirty = false;
      res.liveOnlyDirty = false;
    }

    // Upload fluid texture (RGBA16F when supported for jitter-free gradients)
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, res.fluidTex);
    if (res.useFloatFluidTex) {
      this.fluid.packToFloatRGBA(this.fluidFloats);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        this.fluid.size,
        this.fluid.size,
        gl.RGBA,
        gl.FLOAT,
        this.fluidFloats,
      );
    } else {
      this.fluid.packToRGBA8(this.fluidBytes);
      gl.texSubImage2D(
        gl.TEXTURE_2D,
        0,
        0,
        0,
        this.fluid.size,
        this.fluid.size,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        this.fluidBytes,
      );
    }

    const aspect = width / Math.max(1, height);
    const cloud = this.toCloud ?? this.fromCloud;
    const aspectSrc = this.liveFrameCallback ? this.liveAspect : cloud ? cloud.aspect : 1;
    const extX = aspectSrc < 1 ? aspectSrc : 1.0;
    const extY = aspectSrc > 1 ? 1.0 / aspectSrc : 1.0;

    // Auto-fit vertical FOV so wide wordmarks (~4.4:1) fill ~85% of the stage while square/portrait cards keep ~24deg
    const margin = 1.18;
    const needHalfH = Math.max(extY, extX / Math.max(0.2, aspect)) * margin;
    const fovRad = Math.min(Math.PI * 0.44, 2 * Math.atan(needHalfH / 5.45));
    buildPerspectiveMatrix(fovRad, aspect, 0.5, 20.0, this.projMat);
    multiplyMat4(this.projMat, this.viewMat, this.viewProjMat);

    // Subtle organic idle 2.5D/3D breathing tilt layered under pointer tilt
    const depthSwayBoost = 1.0 + Math.min(1.0, this.settings.depthElevation) * 0.85;
    const idleTiltX = Math.sin(this.time * 0.55) * 0.032 * this.settings.flowAmplitude * depthSwayBoost;
    const idleTiltY = Math.cos(this.time * 0.42) * 0.045 * this.settings.flowAmplitude * depthSwayBoost;
    buildRotationMat3(this.tiltX + idleTiltX, this.tiltY + idleTiltY, this.rotMat3);

    // 1. Render instanced 2.5D voxels
    gl.useProgram(progs.voxelProg);
    gl.bindVertexArray(res.voxelVao);

    const vu = progs.voxelUniforms;
    gl.uniform1i(vu.uFluidTex, 0);
    gl.uniformMatrix4fv(vu.uViewProj, false, this.viewProjMat);
    gl.uniformMatrix3fv(vu.uModelRot, false, this.rotMat3);
    gl.uniform2f(vu.uExtentScale, extX, extY);
    gl.uniform1f(vu.uTime, this.time);
    gl.uniform1f(vu.uMorphProgress, this.morphProgress);
    gl.uniform1f(vu.uMorphActive, this.morphActive ? 1.0 : 0.0);
    gl.uniform1f(vu.uFlowAmplitude, this.settings.flowAmplitude);
    gl.uniform1f(vu.uDepthScale, this.settings.depthScale);
    gl.uniform1f(vu.uGap, this.settings.gap);
    gl.uniform1f(vu.uBloomPulse, this.bloomPulse);
    gl.uniform2f(vu.uBloomCenter, this.bloomU, this.bloomV);
    gl.uniform1f(vu.uSpecular, this.settings.specular);
    gl.uniform1f(vu.uDepthElevation, this.settings.depthElevation);
    gl.uniform1f(vu.uZMotion, this.settings.zMotion);
    gl.uniform1f(vu.uDepthAnimMode, depthAnimToFloat(this.settings.depthAnimation));

    gl.drawElementsInstanced(
      gl.TRIANGLES,
      res.uploadedMeshIndices,
      gl.UNSIGNED_SHORT,
      0,
      this.instanceCount,
    );

    // 2. Render subtle stardust motes floating in front of the fluid relief
    if (this.settings.stardust > 0.01) {
      gl.depthMask(false);
      gl.useProgram(progs.moteProg);
      gl.bindVertexArray(res.moteVao);
      if (this.moteColorsDirty) {
        gl.bindBuffer(gl.ARRAY_BUFFER, res.moteColVbo);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.moteColors);
        this.moteColorsDirty = false;
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, res.moteVbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.moteData);

      const mu = progs.moteUniforms;
      gl.uniformMatrix4fv(mu.uViewProj, false, this.viewProjMat);
      gl.uniformMatrix3fv(mu.uModelRot, false, this.rotMat3);
      gl.uniform1f(mu.uPixelRatio, pixelRatio);
      gl.uniform1f(mu.uMoteAlpha, this.settings.stardust * 0.65);
      gl.uniform1f(mu.uTime, this.time);

      gl.drawArrays(gl.POINTS, 0, MOTE_COUNT);
      gl.depthMask(true);
    }

    gl.bindVertexArray(null);
  }

  private disposeGLResources(): void {
    const res = this.glRes;
    if (!res) return;
    const { gl } = res;
    gl.deleteVertexArray(res.voxelVao);
    gl.deleteBuffer(res.meshVbo);
    gl.deleteBuffer(res.meshIbo);
    gl.deleteBuffer(res.fromPosVbo);
    gl.deleteBuffer(res.fromColVbo);
    gl.deleteBuffer(res.fromMetaVbo);
    gl.deleteBuffer(res.toPosVbo);
    gl.deleteBuffer(res.toColVbo);
    gl.deleteBuffer(res.toMetaVbo);
    gl.deleteTexture(res.fluidTex);
    gl.deleteVertexArray(res.moteVao);
    gl.deleteBuffer(res.moteVbo);
    gl.deleteBuffer(res.moteColVbo);
    this.glRes = null;
  }

  dispose(): void {
    this.disposeGLResources();
  }
}
