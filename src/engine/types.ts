export type DepthMode = 'sculpt' | 'luminance' | 'chroma' | 'layered' | 'flat-bevel';

export type VoxelShape = 'bevel' | 'pill' | 'tile' | 'cube';

export type FlowPresetId = 'liquid-silk' | 'flowstate' | 'relief' | 'vortex' | 'calm';

export type LottieTriggerMode = 'loop' | 'ping-pong' | 'hover' | 'click';

export type PixelFontId = 'oracle-serif' | 'pixel-grotesk' | 'arcade-bold' | 'silkscreen';

export type TextPaletteId = 'oracle-gold' | 'flowstate' | 'celestial' | 'ember' | 'ivory';

export interface TextVoxelOptions {
  font: PixelFontId;
  palette: TextPaletteId;
  /** Integer voxel scale per glyph pixel (1, 2, or 3). */
  pixelScale: number;
  /** Extra spacing in glyph pixels between characters. */
  letterSpacing: number;
  /** Extra spacing in glyph pixels between lines. */
  lineSpacing: number;
  /** Outer padding in grid voxels. */
  padding: number;
  depthMode: DepthMode;
  depthScale: number;
}

export type ImageSource =
  | string
  | File
  | Blob
  | HTMLImageElement
  | ImageBitmap
  | HTMLCanvasElement;

export interface VoxelizerOptions {
  /** Number of voxels along the longest axis (24–140, default 84). */
  resolution: number;
  /** Minimum alpha (0–255) to keep a pixel as a voxel (default 24). */
  alphaThreshold: number;
  /** How 2.5D relief depth is sculpted from pixel luminance, chroma, and SDF edges. */
  depthMode: DepthMode;
  /** Flood-fill remove corner background color when PNG/JPG has an opaque backdrop. */
  autoKeyBackdrop: boolean;
  /** Color distance tolerance (0–120) for autoKeyBackdrop. */
  keyTolerance: number;
  /** Multiplier for baked Z relief height (default 1.0). */
  depthScale: number;
}

export interface VoxelCloud {
  /** Packed [x, y, baseZ, gridScale] per voxel (4 floats each, length = count * 4). */
  positions: Float32Array;
  /** Packed [r, g, b, a] in 0..1 linear/sRGB per voxel (4 floats each, length = count * 4). */
  colors: Float32Array;
  /** Packed [ao, edge, seed, sizeWeight] per voxel (4 floats each, length = count * 4). */
  metrics: Float32Array;
  count: number;
  aspect: number;
  cols: number;
  rows: number;
  sourceKey: string;
}

export interface EngineSettings {
  preset: FlowPresetId;
  shape: VoxelShape;
  resolution: number;
  depthMode: DepthMode;
  depthScale: number;
  gap: number;
  specular: number;
  tiltStrength: number;
  flowSpeed: number;
  flowAmplitude: number;
  swirl: number;
  viscosity: number;
  linger: number;
  stardust: number;
  morphDuration: number;
  bloomIntensity: number;
  autoKeyBackdrop: boolean;
  keyTolerance: number;
  interactive: boolean;
  motionWake: number;
}

export interface PresetDefinition {
  id: FlowPresetId;
  label: string;
  tagline: string;
  settings: Partial<EngineSettings>;
}
