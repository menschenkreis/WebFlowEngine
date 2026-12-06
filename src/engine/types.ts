export type DepthMode =
  | 'sculpt'
  | 'luminance'
  | 'chroma'
  | 'layered'
  | 'flat-bevel'
  | 'depth-map';

export type DepthChannel = 'luma' | 'r' | 'g' | 'b' | 'a';

export type DepthAnimationMode =
  | 'relief'
  | 'floating'
  | 'parallax-wave'
  | 'z-ripple'
  | 'strata-orbit';

export type DepthMapPresetId = 'none' | 'auto-3d' | 'orb-sphere' | 'z-ripple' | 'portal-stage';

export type RenderQuality = 'auto' | 'high' | 'balanced';

export interface DepthMapGrid {
  width: number;
  height: number;
  values: Float32Array | Uint8Array | Uint8ClampedArray | number[];
  min?: number;
  max?: number;
}

export type DepthMapSource = ImageSource | DepthMapGrid;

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
  /** Optional external 3D depth map image or normalized grid (white/1 = near, black/0 = far). */
  depthMap?: DepthMapSource | null;
  /** Channel extracted from external image depth map (default 'luma'). */
  depthChannel: DepthChannel;
  /** Invert depth map near/far polarity (default false). */
  invertDepth: boolean;
  /** Blend strength between external 3D depth map and procedural relief (0..1, default 1.0). */
  depthMapStrength: number;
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
  /** True 3D Z-axis separation factor (0 = classic 2.5D rooted relief, >0 = detached 3D depth volume). */
  depthElevation: number;
  /** Invert external/auto 3D depth map near/far polarity. */
  invertDepth: boolean;
  /** Color channel used when sampling an external depth map image. */
  depthChannel: DepthChannel;
  /** Blend factor of external 3D depth map vs procedural relief. */
  depthMapStrength: number;
  /** 3rd-dimension animation behavior along Z and depth strata. */
  depthAnimation: DepthAnimationMode;
  /** Amplitude multiplier for 3rd-dimension Z-axis wave/strata motion. */
  zMotion: number;
  /** Master time scale across fluid waves, Z-motion, idle sway, and Lottie playback (0..2.5). */
  animationSpeed: number;
  /** Temporal & spatial smoothing factor reducing jitter on high-refresh displays (0..1). */
  smoothness: number;
  /** Adaptive precision mode ('auto' enables higher-res 64x64 float fluid on desktop GPUs). */
  quality: RenderQuality;
}

export interface PresetDefinition {
  id: FlowPresetId;
  label: string;
  tagline: string;
  settings: Partial<EngineSettings>;
}
