import { loadDrawable } from './PngVoxelizer';
import type {
  DepthAnimationMode,
  DepthChannel,
  DepthMapGrid,
  DepthMapPresetId,
  DepthMapSource,
  ImageSource,
} from './types';

export interface DepthMapPresetMeta {
  id: DepthMapPresetId;
  label: string;
  tagline: string;
}

export interface DepthAnimationMeta {
  id: DepthAnimationMode;
  label: string;
  tagline: string;
}

export const DEPTH_MAP_PRESET_LIST: DepthMapPresetMeta[] = [
  { id: 'none', label: 'Classic 2.5D', tagline: 'Attached bas-relief with no detached 3D Z-map' },
  { id: 'auto-3d', label: 'Auto 3D', tagline: 'Smooth volumetric depth inferred from luminance & silhouette' },
  { id: 'orb-sphere', label: 'Orb Sphere', tagline: 'Wraps artwork onto a forward-domed 3D celestial sphere' },
  { id: 'z-ripple', label: 'Z-Ripple', tagline: 'Concentric undulating 3D wave basins & central crest' },
  { id: 'portal-stage', label: 'Portal Stage', tagline: 'Foreground architectural frame receding into a floating core' },
];

export const DEPTH_ANIMATION_LIST: DepthAnimationMeta[] = [
  { id: 'parallax-wave', label: 'Parallax Wave', tagline: 'Fluid waves travel across 3D Z-depth strata' },
  { id: 'floating', label: 'Floating 3D', tagline: 'Foreground & background layers bob independently in Z' },
  { id: 'z-ripple', label: 'Z-Ripple Pulse', tagline: 'Radial volumetric pulse propagating along Z' },
  { id: 'strata-orbit', label: 'Strata Orbit', tagline: 'Depth strata counter-glide with pronounced 3D separation' },
  { id: 'relief', label: 'Bas-Relief', tagline: 'Subtle sculptural Z breathing keeping tight registration' },
];

export function createProceduralDepthGrid(
  presetId: Exclude<DepthMapPresetId, 'none' | 'auto-3d'>,
  size = 96,
): DepthMapGrid {
  const s = Math.max(24, Math.min(256, Math.round(size)));
  const values = new Float32Array(s * s);
  const inv = 1 / Math.max(1, s - 1);

  for (let y = 0; y < s; y++) {
    const ny = (y * inv - 0.5) * 2;
    for (let x = 0; x < s; x++) {
      const nx = (x * inv - 0.5) * 2;
      const r = Math.hypot(nx, ny);
      const boxMax = Math.max(Math.abs(nx), Math.abs(ny));
      let d = 0.5;

      switch (presetId) {
        case 'orb-sphere': {
          const rNorm = Math.min(1, r / 0.96);
          const dome = Math.sqrt(Math.max(0, 1 - rNorm * rNorm));
          const haloRidge = Math.exp(-Math.pow((r - 0.88) * 11, 2)) * 0.22;
          d = 0.14 + dome * 0.82 + haloRidge;
          break;
        }
        case 'z-ripple': {
          const wave = Math.cos(r * 13.5) * 0.34 * Math.exp(-r * 0.85);
          const core = Math.exp(-r * r * 3.4) * 0.42;
          d = 0.46 + wave + core;
          break;
        }
        case 'portal-stage': {
          const outerFrame = Math.max(0, (boxMax - 0.68) / 0.32);
          const frameHeight = Math.pow(Math.min(1, outerFrame), 0.72) * 0.78;
          const medallion = Math.exp(-Math.pow(r / 0.44, 2.4)) * 0.64;
          const pit = 0.14 + (1 - Math.min(1, r)) * 0.12;
          d = Math.max(pit, frameHeight, medallion);
          break;
        }
      }

      values[y * s + x] = Math.max(0, Math.min(1, d));
    }
  }

  return { width: s, height: s, values, min: 0, max: 1 };
}

function depthValueToPreviewRGBA(d: number, out: Uint8ClampedArray, o: number): void {
  const v = Math.max(0, Math.min(1, d));
  // Crisp monochrome grayscale with a touch of warm gold on nearest highlights
  const base = Math.round(v * 238);
  const gold = v > 0.65 ? Math.round((v - 0.65) * 48) : 0;
  const violet = v < 0.35 ? Math.round((0.35 - v) * 65) : 0;
  out[o] = Math.min(255, base + gold + Math.round(violet * 0.45));
  out[o + 1] = Math.min(255, base + Math.round(gold * 0.55));
  out[o + 2] = Math.min(255, base + violet);
  out[o + 3] = 255;
}

export function renderDepthGridToCanvas(
  grid: DepthMapGrid,
  canvas: HTMLCanvasElement,
  invert = false,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const img = ctx.createImageData(w, h);
  const minVal = grid.min ?? 0;
  const maxVal = grid.max ?? 1;
  const span = Math.max(1e-5, maxVal - minVal);
  const isByte = grid.values instanceof Uint8Array || grid.values instanceof Uint8ClampedArray;

  for (let py = 0; py < h; py++) {
    const sy = Math.min(grid.height - 1, Math.floor((py / Math.max(1, h - 1)) * (grid.height - 1)));
    for (let px = 0; px < w; px++) {
      const sx = Math.min(grid.width - 1, Math.floor((px / Math.max(1, w - 1)) * (grid.width - 1)));
      const raw = grid.values[sy * grid.width + sx] ?? 0;
      let norm = isByte ? raw / 255 : (raw - minVal) / span;
      norm = Math.max(0, Math.min(1, norm));
      if (invert) norm = 1 - norm;
      depthValueToPreviewRGBA(norm, img.data, (py * w + px) * 4);
    }
  }
  ctx.putImageData(img, 0, 0);
}

export async function renderDepthSourceToCanvas(
  source: DepthMapSource | null,
  canvas: HTMLCanvasElement,
  invert = false,
  channel: DepthChannel = 'luma',
): Promise<void> {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  if (!source) {
    // Neutral auto-3D gradient fallback preview
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 2, w * 0.5, h * 0.5, w * 0.55);
    grad.addColorStop(0, invert ? '#1e1030' : '#f2dfc4');
    grad.addColorStop(0.55, '#6a4ca8');
    grad.addColorStop(1, invert ? '#f2dfc4' : '#160b24');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  if (
    typeof source === 'object' &&
    source !== null &&
    'width' in source &&
    'height' in source &&
    'values' in source
  ) {
    renderDepthGridToCanvas(source as DepthMapGrid, canvas, invert);
    return;
  }

  const loaded = await loadDrawable(source);
  try {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(loaded.drawable, 0, 0, w, h);
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i] / 255;
      const g = d[i + 1] / 255;
      const b = d[i + 2] / 255;
      const a = d[i + 3] / 255;
      let v = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      if (channel === 'r') v = r;
      else if (channel === 'g') v = g;
      else if (channel === 'b') v = b;
      else if (channel === 'a') v = a;
      if (invert) v = 1 - v;
      depthValueToPreviewRGBA(v, d, i);
    }
    ctx.putImageData(img, 0, 0);
  } finally {
    loaded.cleanup?.();
  }
}

/**
 * Compute a smooth volumetric grayscale DepthMapGrid directly from a color image,
 * suitable for exporting as a standalone `<voxel-art depth-map="...">` PNG asset.
 */
export async function generateAutoDepthGridFromSource(
  source: ImageSource,
  size = 192,
  invert = false,
): Promise<DepthMapGrid> {
  const loaded = await loadDrawable(source);
  try {
    const aspect = loaded.width / Math.max(1, loaded.height);
    const cols = aspect >= 1 ? size : Math.max(24, Math.round(size * aspect));
    const rows = aspect >= 1 ? Math.max(24, Math.round(size / aspect)) : size;
    const canvas = document.createElement('canvas');
    canvas.width = cols;
    canvas.height = rows;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Could not acquire 2D context for auto depth export.');
    }
    ctx.drawImage(loaded.drawable, 0, 0, cols, rows);
    const rgba = ctx.getImageData(0, 0, cols, rows).data;
    const total = cols * rows;
    const bufA = new Float32Array(total);
    const bufB = new Float32Array(total);
    const mask = new Uint8Array(total);
    const invC = 1 / Math.max(1, cols - 1);
    const invR = 1 / Math.max(1, rows - 1);

    for (let y = 0; y < rows; y++) {
      const ny = (y * invR - 0.5) * 2;
      for (let x = 0; x < cols; x++) {
        const idx = y * cols + x;
        const o = idx * 4;
        const a = rgba[o + 3] / 255;
        if (a < 0.08) continue;
        mask[idx] = 1;
        const r = rgba[o] / 255;
        const g = rgba[o + 1] / 255;
        const b = rgba[o + 2] / 255;
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const sat = maxC > 0.001 ? (maxC - minC) / maxC : 0;
        const nx = (x * invC - 0.5) * 2;
        const dome = Math.max(0, 1 - (nx * nx + ny * ny) * 0.55);
        const edge = Math.min(
          1,
          Math.min(x, cols - 1 - x, y, rows - 1 - y) / Math.max(3, Math.min(cols, rows) * 0.14),
        );
        bufA[idx] = Math.min(1, (0.42 * edge + 0.34 * lum + 0.1 * sat + 0.22 * dome) * a);
      }
    }

    // Two masked blur passes for smooth sculptural gradients
    for (let pass = 0; pass < 2; pass++) {
      const src = pass === 0 ? bufA : bufB;
      const dst = pass === 0 ? bufB : bufA;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const idx = y * cols + x;
          if (!mask[idx]) continue;
          let sum = 0;
          let w = 0;
          for (let dy = -2; dy <= 2; dy++) {
            const yy = y + dy;
            if (yy < 0 || yy >= rows) continue;
            for (let dx = -2; dx <= 2; dx++) {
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

    if (invert) {
      for (let i = 0; i < total; i++) {
        if (mask[i]) bufA[i] = 1 - bufA[i];
      }
    }

    return { width: cols, height: rows, values: bufA, min: 0, max: 1 };
  } finally {
    loaded.cleanup?.();
  }
}

export function renderDepthGridToPngDataUrl(grid: DepthMapGrid, invert = false): string {
  const canvas = document.createElement('canvas');
  canvas.width = grid.width;
  canvas.height = grid.height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(grid.width, grid.height);
  const minVal = grid.min ?? 0;
  const maxVal = grid.max ?? 1;
  const span = Math.max(1e-5, maxVal - minVal);
  const isByte = grid.values instanceof Uint8Array || grid.values instanceof Uint8ClampedArray;
  const total = grid.width * grid.height;

  for (let i = 0; i < total; i++) {
    const raw = grid.values[i] ?? 0;
    let norm = isByte ? raw / 255 : (raw - minVal) / span;
    norm = Math.max(0, Math.min(1, norm));
    if (invert) norm = 1 - norm;
    const g = Math.round(norm * 255);
    const o = i * 4;
    img.data[o] = g;
    img.data[o + 1] = g;
    img.data[o + 2] = g;
    img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

export async function exportDepthSourceToPngDataUrl(
  source: DepthMapSource | null,
  colorFallback: ImageSource | null,
  invert = false,
  channel: DepthChannel = 'luma',
  size = 256,
): Promise<string> {
  if (
    source &&
    typeof source === 'object' &&
    'width' in source &&
    'height' in source &&
    'values' in source
  ) {
    return renderDepthGridToPngDataUrl(source as DepthMapGrid, invert);
  }

  if (!source && colorFallback) {
    const autoGrid = await generateAutoDepthGridFromSource(colorFallback, size, invert);
    return renderDepthGridToPngDataUrl(autoGrid, false);
  }

  if (!source) {
    const dome = createProceduralDepthGrid('orb-sphere', size);
    return renderDepthGridToPngDataUrl(dome, invert);
  }

  const loaded = await loadDrawable(source);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = loaded.width;
    canvas.height = loaded.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(loaded.drawable, 0, 0);
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i] / 255;
      const g = d[i + 1] / 255;
      const b = d[i + 2] / 255;
      const a = d[i + 3] / 255;
      let v = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      if (channel === 'r') v = r;
      else if (channel === 'g') v = g;
      else if (channel === 'b') v = b;
      else if (channel === 'a') v = a;
      if (invert) v = 1 - v;
      const gray = Math.round(Math.max(0, Math.min(1, v)) * 255);
      d[i] = gray;
      d[i + 1] = gray;
      d[i + 2] = gray;
      d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL('image/png');
  } finally {
    loaded.cleanup?.();
  }
}
