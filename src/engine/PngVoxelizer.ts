import type {
  DepthChannel,
  DepthMapGrid,
  DepthMapSource,
  DepthMode,
  ImageSource,
  VoxelCloud,
  VoxelizerOptions,
} from './types';

const DEFAULT_VOXELIZER_OPTIONS: VoxelizerOptions = {
  resolution: 84,
  alphaThreshold: 24,
  depthMode: 'sculpt',
  autoKeyBackdrop: false,
  keyTolerance: 28,
  depthScale: 1.0,
  depthMap: null,
  depthChannel: 'luma',
  invertDepth: false,
  depthMapStrength: 1.0,
};

export interface DecodedGrid {
  cols: number;
  rows: number;
  aspect: number;
  rgba: Uint8ClampedArray;
}

const cloudCache = new Map<string, VoxelCloud>();
const MAX_CACHE_ENTRIES = 48;

function stableSourceKey(source: ImageSource): string {
  if (typeof source === 'string') {
    return source.length > 256 ? `str:${source.length}:${source.slice(0, 64)}:${source.slice(-64)}` : source;
  }
  if (source instanceof File) {
    return `file:${source.name}:${source.size}:${source.lastModified}`;
  }
  if (source instanceof Blob) {
    return `blob:${source.size}:${source.type}`;
  }
  if (source instanceof HTMLImageElement) {
    return `img:${source.src.slice(0, 128)}:${source.naturalWidth}x${source.naturalHeight}`;
  }
  if (source instanceof HTMLCanvasElement) {
    const vKey = source.dataset?.voxelKey;
    return vKey
      ? `canvas:${vKey}:${source.width}x${source.height}`
      : `canvas:nocache:${Date.now()}:${Math.random()}`;
  }
  return `bitmap:${source.width}x${source.height}`;
}

export function isDepthMapGrid(source: unknown): source is DepthMapGrid {
  return (
    typeof source === 'object' &&
    source !== null &&
    'width' in source &&
    'height' in source &&
    'values' in source
  );
}

function stableDepthKey(depthMap: DepthMapSource | null | undefined): string {
  if (!depthMap) return 'none';
  if (isDepthMapGrid(depthMap)) {
    const vals = depthMap.values;
    const len = vals.length;
    let sig = 0;
    const step = Math.max(1, Math.floor(len / 9));
    for (let i = 0; i < len; i += step) {
      sig = (sig * 31 + Math.round((vals[i] ?? 0) * 1000)) | 0;
    }
    return `grid:${depthMap.width}x${depthMap.height}:${sig}`;
  }
  return stableSourceKey(depthMap);
}

function optionsKey(opts: VoxelizerOptions): string {
  return [
    opts.resolution,
    opts.alphaThreshold,
    opts.depthMode,
    opts.autoKeyBackdrop ? 1 : 0,
    opts.keyTolerance,
    opts.depthScale.toFixed(2),
    stableDepthKey(opts.depthMap),
    opts.depthChannel,
    opts.invertDepth ? 1 : 0,
    opts.depthMapStrength.toFixed(2),
  ].join('|');
}

export async function loadDrawable(source: ImageSource): Promise<{
  drawable: CanvasImageSource;
  width: number;
  height: number;
  cleanup?: () => void;
}> {
  if (source instanceof HTMLCanvasElement) {
    return { drawable: source, width: source.width, height: source.height };
  }
  if (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap) {
    return { drawable: source, width: source.width, height: source.height };
  }
  if (source instanceof HTMLImageElement) {
    if (source.complete && source.naturalWidth > 0) {
      return { drawable: source, width: source.naturalWidth, height: source.naturalHeight };
    }
    await source.decode();
    return { drawable: source, width: source.naturalWidth, height: source.naturalHeight };
  }
  if (source instanceof Blob) {
    const url = URL.createObjectURL(source);
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
      await img.decode();
      return {
        drawable: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        cleanup: () => URL.revokeObjectURL(url),
      };
    } catch (err) {
      URL.revokeObjectURL(url);
      throw err;
    }
  }

  // String URL or data URL
  if (typeof source !== 'string') {
    throw new Error('Unsupported image source.');
  }
  const img = new Image();
  img.decoding = 'async';
  if (!source.startsWith('data:') && !source.startsWith('blob:')) {
    img.crossOrigin = 'anonymous';
  }
  img.src = source;
  await img.decode();
  return { drawable: img, width: img.naturalWidth, height: img.naturalHeight };
}

function resampleToGrid(
  drawable: CanvasImageSource,
  srcW: number,
  srcH: number,
  resolution: number,
): DecodedGrid {
  const safeRes = Math.max(16, Math.min(144, Math.round(resolution)));
  const aspect = srcW / Math.max(1, srcH);
  const cols = aspect >= 1 ? safeRes : Math.max(8, Math.round(safeRes * aspect));
  const rows = aspect >= 1 ? Math.max(8, Math.round(safeRes / aspect)) : safeRes;

  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Could not acquire 2D context for PNG voxelization.');
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, cols, rows);
  ctx.drawImage(drawable, 0, 0, cols, rows);

  const imgData = ctx.getImageData(0, 0, cols, rows);
  return {
    cols,
    rows,
    aspect: cols / Math.max(1, rows),
    rgba: imgData.data,
  };
}

/**
 * Flood-fills from the 4 outer edges to key out solid/near-solid backdrops
 * when the user enables `autoKeyBackdrop`, with 1px soft alpha feathering.
 */
function keyCornerBackdrop(
  rgba: Uint8ClampedArray,
  cols: number,
  rows: number,
  tolerance: number,
): void {
  const total = cols * rows;
  const visited = new Uint8Array(total);
  const removed = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  // Sample 4 corners; only treat opaque corners as backdrop seeds
  const corners = [0, cols - 1, (rows - 1) * cols, rows * cols - 1];
  let seedR = 0;
  let seedG = 0;
  let seedB = 0;
  let opaqueCorners = 0;

  for (const c of corners) {
    const o = c * 4;
    if (rgba[o + 3] > 200) {
      seedR += rgba[o];
      seedG += rgba[o + 1];
      seedB += rgba[o + 2];
      opaqueCorners++;
    }
  }

  if (opaqueCorners === 0) return;
  seedR /= opaqueCorners;
  seedG /= opaqueCorners;
  seedB /= opaqueCorners;

  const tolSq = tolerance * tolerance * 3.0;

  const tryEnqueue = (idx: number): void => {
    if (visited[idx]) return;
    visited[idx] = 1;
    const o = idx * 4;
    if (rgba[o + 3] < 20) {
      removed[idx] = 1;
      queue[tail++] = idx;
      return;
    }
    const dr = rgba[o] - seedR;
    const dg = rgba[o + 1] - seedG;
    const db = rgba[o + 2] - seedB;
    if (dr * dr + dg * dg + db * db <= tolSq) {
      removed[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < cols; x++) {
    tryEnqueue(x);
    tryEnqueue((rows - 1) * cols + x);
  }
  for (let y = 1; y < rows - 1; y++) {
    tryEnqueue(y * cols);
    tryEnqueue(y * cols + cols - 1);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % cols;
    const y = (idx / cols) | 0;
    if (x > 0) tryEnqueue(idx - 1);
    if (x < cols - 1) tryEnqueue(idx + 1);
    if (y > 0) tryEnqueue(idx - cols);
    if (y < rows - 1) tryEnqueue(idx + cols);
  }

  for (let i = 0; i < total; i++) {
    if (removed[i]) {
      rgba[i * 4 + 3] = 0;
    }
  }

  // Soft 1-pixel alpha feathering along keyed boundary
  for (let y = 1; y < rows - 1; y++) {
    for (let x = 1; x < cols - 1; x++) {
      const idx = y * cols + x;
      if (removed[idx]) continue;
      const touchingRemoved =
        removed[idx - 1] + removed[idx + 1] + removed[idx - cols] + removed[idx + cols];
      if (touchingRemoved > 0) {
        const o = idx * 4;
        const dr = rgba[o] - seedR;
        const dg = rgba[o + 1] - seedG;
        const db = rgba[o + 2] - seedB;
        const dist = Math.sqrt((dr * dr + dg * dg + db * db) / 3.0);
        const feather = Math.max(0.25, Math.min(1.0, dist / Math.max(12, tolerance * 1.4)));
        rgba[o + 3] = Math.round(rgba[o + 3] * feather);
      }
    }
  }
}

function computeHeightForMode(
  mode: DepthMode,
  lum: number,
  sat: number,
  sdfNorm: number,
  sobel: number,
  alphaNorm: number,
  depthScale: number,
): number {
  let h = 0;
  switch (mode) {
    case 'sculpt':
      // Pillowed silhouette SDF + luminous embossed detail + subtle linework relief
      h = 0.42 * sdfNorm + 0.36 * lum + 0.14 * sat + 0.16 * sobel;
      break;
    case 'luminance':
      h = 0.78 * lum + 0.22 * sdfNorm;
      break;
    case 'chroma':
      h = 0.68 * sat + 0.22 * lum + 0.16 * sdfNorm;
      break;
    case 'layered': {
      // Quantized woodcut/bas-relief strata
      const raw = 0.52 * lum + 0.48 * sdfNorm;
      h = Math.round(raw * 5) / 5;
      break;
    }
    case 'flat-bevel':
      h = 0.32 + 0.18 * sdfNorm;
      break;
    case 'depth-map':
      h = 0.45 * sdfNorm + 0.42 * lum + 0.13 * sat;
      break;
  }
  return Math.max(0.06, h * alphaNorm * depthScale);
}

export async function sampleDepthMapToGrid(
  depthSource: DepthMapSource,
  cols: number,
  rows: number,
  channel: DepthChannel = 'luma',
  invert = false,
): Promise<Float32Array> {
  const out = new Float32Array(cols * rows);

  if (isDepthMapGrid(depthSource)) {
    const { width, height, values } = depthSource;
    const minVal = depthSource.min ?? 0;
    const maxVal = depthSource.max ?? 1;
    const span = Math.max(1e-5, maxVal - minVal);
    const isByte = values instanceof Uint8Array || values instanceof Uint8ClampedArray;

    const readVal = (x: number, y: number): number => {
      const cx = Math.max(0, Math.min(width - 1, x));
      const cy = Math.max(0, Math.min(height - 1, y));
      const raw = values[cy * width + cx] ?? 0;
      const norm = isByte ? raw / 255 : (raw - minVal) / span;
      return Math.max(0, Math.min(1, norm));
    };

    for (let y = 0; y < rows; y++) {
      const sy = (y / Math.max(1, rows - 1)) * Math.max(0, height - 1);
      const y0 = Math.floor(sy);
      const y1 = Math.min(height - 1, y0 + 1);
      const fy = sy - y0;
      for (let x = 0; x < cols; x++) {
        const sx = (x / Math.max(1, cols - 1)) * Math.max(0, width - 1);
        const x0 = Math.floor(sx);
        const x1 = Math.min(width - 1, x0 + 1);
        const fx = sx - x0;
        const v00 = readVal(x0, y0);
        const v10 = readVal(x1, y0);
        const v01 = readVal(x0, y1);
        const v11 = readVal(x1, y1);
        const top = v00 + (v10 - v00) * fx;
        const bot = v01 + (v11 - v01) * fx;
        const v = top + (bot - top) * fy;
        out[y * cols + x] = invert ? 1 - v : v;
      }
    }
    return out;
  }

  const loaded = await loadDrawable(depthSource);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Could not acquire 2D context for depth map sampling.');
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, cols, rows);
    ctx.drawImage(loaded.drawable, 0, 0, cols, rows);
    const data = ctx.getImageData(0, 0, cols, rows).data;

    for (let i = 0; i < out.length; i++) {
      const o = i * 4;
      const r = data[o] / 255;
      const g = data[o + 1] / 255;
      const b = data[o + 2] / 255;
      const a = data[o + 3] / 255;
      let v = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      if (channel === 'r') v = r;
      else if (channel === 'g') v = g;
      else if (channel === 'b') v = b;
      else if (channel === 'a') v = a;
      v = Math.max(0, Math.min(1, v));
      out[i] = invert ? 1 - v : v;
    }
    return out;
  } finally {
    loaded.cleanup?.();
  }
}

/**
 * Computes a smooth volumetric 3D depth estimate when depthMode === 'depth-map'
 * without an external depth image, smoothing high-frequency surface detail into organic Z domes.
 */
function computeSmoothAutoDepth(
  lum: Float32Array,
  sat: Float32Array,
  dist: Float32Array,
  mask: Uint8Array,
  cols: number,
  rows: number,
  sdfScale: number,
): Float32Array {
  const total = cols * rows;
  const bufA = new Float32Array(total);
  const bufB = new Float32Array(total);
  const invCols = 1 / Math.max(1, cols - 1);
  const invRows = 1 / Math.max(1, rows - 1);

  for (let y = 0; y < rows; y++) {
    const ny = (y * invRows - 0.5) * 2;
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      if (!mask[idx]) continue;
      const nx = (x * invCols - 0.5) * 2;
      const dome = Math.max(0, 1 - (nx * nx + ny * ny) * 0.55);
      const sdfNorm = Math.pow(Math.min(1, dist[idx] / sdfScale), 0.72);
      bufA[idx] = Math.min(1, 0.44 * sdfNorm + 0.32 * lum[idx] + 0.1 * sat[idx] + 0.2 * dome);
    }
  }

  // Two masked 3x3 smoothing passes turn fine brightness edges into clean 3D depth slopes
  for (let pass = 0; pass < 2; pass++) {
    const src = pass === 0 ? bufA : bufB;
    const dst = pass === 0 ? bufB : bufA;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const idx = y * cols + x;
        if (!mask[idx]) continue;
        let sum = 0;
        let w = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= rows) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= cols) continue;
            const nIdx = yy * cols + xx;
            if (mask[nIdx]) {
              const weight = dx === 0 && dy === 0 ? 2 : 1;
              sum += src[nIdx] * weight;
              w += weight;
            }
          }
        }
        dst[idx] = w > 0 ? sum / w : src[idx];
      }
    }
  }

  return bufA;
}

/** Deterministic fast hash in [0, 1]. */
function hash2d(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function buildVoxelCloudFromGrid(
  grid: DecodedGrid,
  partialOpts: Partial<VoxelizerOptions> | VoxelizerOptions,
  sourceKey: string,
  externalDepth?: Float32Array | null,
): VoxelCloud {
  const opts: VoxelizerOptions = { ...DEFAULT_VOXELIZER_OPTIONS, ...partialOpts };
  const { cols, rows, aspect, rgba } = grid;
  const total = cols * rows;

  if (opts.autoKeyBackdrop) {
    keyCornerBackdrop(rgba, cols, rows, opts.keyTolerance);
  }

  const mask = new Uint8Array(total);
  const lum = new Float32Array(total);
  const sat = new Float32Array(total);
  const alphaArr = new Float32Array(total);

  let activeCount = 0;
  for (let i = 0; i < total; i++) {
    const o = i * 4;
    const a = rgba[o + 3];
    if (a < opts.alphaThreshold) continue;
    mask[i] = 1;
    activeCount++;
    const r = rgba[o] / 255;
    const g = rgba[o + 1] / 255;
    const b = rgba[o + 2] / 255;
    alphaArr[i] = a / 255;
    lum[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    sat[i] = maxC > 0.001 ? (maxC - minC) / maxC : 0;
  }

  // Fallback: if image is completely transparent, emit 1 tiny anchor voxel safely
  if (activeCount === 0) {
    return {
      positions: new Float32Array([0, 0, 0.1, 0.04]),
      colors: new Float32Array([0.96, 0.91, 0.86, 0]),
      metrics: new Float32Array([1, 1, 0.5, 1]),
      count: 1,
      aspect,
      cols,
      rows,
      sourceKey,
    };
  }

  // 2-pass Chamfer Signed Distance Field from transparent pixels for organic 2.5D pillowing
  const dist = new Float32Array(total);
  const INF = 1e6;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      if (!mask[idx]) {
        dist[idx] = 0;
      } else if (x === 0 || y === 0 || x === cols - 1 || y === rows - 1) {
        dist[idx] = 1;
      } else {
        dist[idx] = INF;
      }
    }
  }

  // Forward pass
  for (let y = 1; y < rows - 1; y++) {
    const row = y * cols;
    for (let x = 1; x < cols - 1; x++) {
      const idx = row + x;
      if (!mask[idx]) continue;
      let d = dist[idx];
      d = Math.min(d, dist[idx - 1] + 1);
      d = Math.min(d, dist[idx - cols] + 1);
      d = Math.min(d, dist[idx - cols - 1] + 1.414);
      d = Math.min(d, dist[idx - cols + 1] + 1.414);
      dist[idx] = d;
    }
  }
  // Backward pass
  let maxDist = 1;
  for (let y = rows - 2; y >= 1; y--) {
    const row = y * cols;
    for (let x = cols - 2; x >= 1; x--) {
      const idx = row + x;
      if (!mask[idx]) continue;
      let d = dist[idx];
      d = Math.min(d, dist[idx + 1] + 1);
      d = Math.min(d, dist[idx + cols] + 1);
      d = Math.min(d, dist[idx + cols - 1] + 1.414);
      d = Math.min(d, dist[idx + cols + 1] + 1.414);
      dist[idx] = d;
      if (d < INF && d > maxDist) maxDist = d;
    }
  }

  // Compute heightmap + normalized 3D depth + Sobel embossed detail
  const heights = new Float32Array(total);
  const rawDepthArr = new Float32Array(total);
  const edgeStrength = new Float32Array(total);
  const sdfScale = Math.max(4, Math.min(maxDist, Math.max(cols, rows) * 0.24));
  const autoDepth =
    !externalDepth && opts.depthMode === 'depth-map'
      ? computeSmoothAutoDepth(lum, sat, dist, mask, cols, rows, sdfScale)
      : null;
  const depthStrength = Math.max(0, Math.min(1, opts.depthMapStrength ?? 1.0));

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      if (!mask[idx]) continue;

      let sobel = 0;
      if (x > 0 && x < cols - 1 && y > 0 && y < rows - 1) {
        const tl = lum[idx - cols - 1];
        const tc = lum[idx - cols];
        const tr = lum[idx - cols + 1];
        const ml = lum[idx - 1];
        const mr = lum[idx + 1];
        const bl = lum[idx + cols - 1];
        const bc = lum[idx + cols];
        const br = lum[idx + cols + 1];
        const gx = -tl - 2 * ml - bl + tr + 2 * mr + br;
        const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
        sobel = Math.min(1, Math.hypot(gx, gy) * 0.75);
      }

      const sdfNorm = Math.pow(Math.min(1, dist[idx] / sdfScale), 0.65);
      edgeStrength[idx] = sdfNorm;

      const fallbackMode = opts.depthMode === 'depth-map' ? 'sculpt' : opts.depthMode;
      const procH = computeHeightForMode(
        fallbackMode,
        lum[idx],
        sat[idx],
        sdfNorm,
        sobel,
        alphaArr[idx],
        opts.depthScale,
      );

      if (externalDepth) {
        const ext = Math.max(0.02, externalDepth[idx]);
        const targetH = Math.max(0.04, ext * alphaArr[idx] * opts.depthScale);
        heights[idx] = procH * (1 - depthStrength) + targetH * depthStrength;
        rawDepthArr[idx] = ext;
      } else if (autoDepth) {
        const d = opts.invertDepth ? 1 - autoDepth[idx] : autoDepth[idx];
        heights[idx] = Math.max(0.04, (0.04 + d * 0.96) * alphaArr[idx] * opts.depthScale);
        rawDepthArr[idx] = d;
      } else {
        heights[idx] = procH;
        rawDepthArr[idx] = Math.max(0, Math.min(1, procH / Math.max(0.15, opts.depthScale)));
      }
    }
  }

  // Collect active indices & sort by coherent spiral/ribbon key so morphs look liquid, never confetti
  const activeIndices = new Int32Array(activeCount);
  const sortKeys = new Float32Array(activeCount);
  let cursor = 0;

  const invCols = 1 / Math.max(1, cols - 1);
  const invRows = 1 / Math.max(1, rows - 1);
  const has3DDepth = Boolean(externalDepth) || opts.depthMode === 'depth-map';

  for (let y = 0; y < rows; y++) {
    const ny = (y * invRows - 0.5) * 2;
    for (let x = 0; x < cols; x++) {
      const idx = y * cols + x;
      if (!mask[idx]) continue;
      const nx = (x * invCols - 0.5) * 2;
      const r = Math.hypot(nx, ny);
      const angle = (Math.atan2(ny, nx) + Math.PI) / (2 * Math.PI); // 0..1
      // Banded spiral key: creates sweeping painterly ribbons during PNG-to-PNG & 3D depth morphs
      const ring = Math.floor(r * 7.5);
      const depthBias = has3DDepth ? rawDepthArr[idx] * 0.14 : 0;
      const key = ring + angle * 0.92 + lum[idx] * 0.06 + depthBias;
      activeIndices[cursor] = idx;
      sortKeys[cursor] = key;
      cursor++;
    }
  }

  const order = new Int32Array(activeCount);
  for (let i = 0; i < activeCount; i++) order[i] = i;
  order.sort((a, b) => sortKeys[a] - sortKeys[b]);

  const positions = new Float32Array(activeCount * 4);
  const colors = new Float32Array(activeCount * 4);
  const metrics = new Float32Array(activeCount * 4);

  const longest = Math.max(cols, rows);
  const cellSize = 2.0 / longest; // normalized world span [-1..1] along longest axis
  const halfCols = (cols - 1) * 0.5;
  const halfRows = (rows - 1) * 0.5;

  for (let outIdx = 0; outIdx < activeCount; outIdx++) {
    const srcSlot = order[outIdx];
    const idx = activeIndices[srcSlot];
    const x = idx % cols;
    const y = (idx / cols) | 0;

    // World coordinates centered at (0,0), Y-up
    const wx = (x - halfCols) * cellSize;
    const wy = (halfRows - y) * cellSize;
    const baseZ = heights[idx];

    // 4-neighbor crevice ambient occlusion
    let occ = 0;
    const hSelf = baseZ;
    if (x > 0 && mask[idx - 1]) occ += Math.max(0, heights[idx - 1] - hSelf);
    if (x < cols - 1 && mask[idx + 1]) occ += Math.max(0, heights[idx + 1] - hSelf);
    if (y > 0 && mask[idx - cols]) occ += Math.max(0, heights[idx - cols] - hSelf);
    if (y < rows - 1 && mask[idx + cols]) occ += Math.max(0, heights[idx + cols] - hSelf);
    const ao = Math.max(0.52, 1.0 - occ * 0.72);

    const p4 = outIdx * 4;
    positions[p4] = wx;
    positions[p4 + 1] = wy;
    positions[p4 + 2] = baseZ;
    positions[p4 + 3] = cellSize;

    const c4 = idx * 4;
    colors[p4] = rgba[c4] / 255;
    colors[p4 + 1] = rgba[c4 + 1] / 255;
    colors[p4 + 2] = rgba[c4 + 2] / 255;
    colors[p4 + 3] = alphaArr[idx];

    metrics[p4] = ao;
    metrics[p4 + 1] = edgeStrength[idx];
    metrics[p4 + 2] = hash2d(x, y);
    metrics[p4 + 3] = rawDepthArr[idx];
  }

  return {
    positions,
    colors,
    metrics,
    count: activeCount,
    aspect,
    cols,
    rows,
    sourceKey,
  };
}

export async function voxelizeImage(
  source: ImageSource,
  partialOpts: Partial<VoxelizerOptions> = {},
): Promise<VoxelCloud> {
  const opts: VoxelizerOptions = { ...DEFAULT_VOXELIZER_OPTIONS, ...partialOpts };
  const sKey = stableSourceKey(source);
  const canCache = !sKey.startsWith('canvas:nocache:');
  const fullKey = `${sKey}::${optionsKey(opts)}`;

  const cached = canCache ? cloudCache.get(fullKey) : undefined;
  if (cached) {
    // Refresh LRU order
    cloudCache.delete(fullKey);
    cloudCache.set(fullKey, cached);
    return cached;
  }

  const loaded = await loadDrawable(source);
  try {
    const grid = resampleToGrid(loaded.drawable, loaded.width, loaded.height, opts.resolution);
    const externalDepth = opts.depthMap
      ? await sampleDepthMapToGrid(
          opts.depthMap,
          grid.cols,
          grid.rows,
          opts.depthChannel,
          opts.invertDepth,
        )
      : null;
    const cloud = buildVoxelCloudFromGrid(grid, opts, sKey, externalDepth);

    if (canCache) {
      if (cloudCache.size >= MAX_CACHE_ENTRIES) {
        const oldest = cloudCache.keys().next().value;
        if (oldest !== undefined) cloudCache.delete(oldest);
      }
      cloudCache.set(fullKey, cloud);
    }
    return cloud;
  } finally {
    loaded.cleanup?.();
  }
}

export function clearVoxelCache(): void {
  cloudCache.clear();
}
