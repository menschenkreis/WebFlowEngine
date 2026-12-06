import {
  LottieVoxelPlayer,
  parseLottieJson,
  type KineticClip,
} from './LottieVoxelPlayer';
import { voxelizeImage } from './PngVoxelizer';
import { sharedVoxelStage, type StageClient } from './SharedVoxelStage';
import type {
  DepthAnimationMode,
  DepthChannel,
  DepthMapSource,
  DepthMode,
  EngineSettings,
  FlowPresetId,
  ImageSource,
  LottieTriggerMode,
  PixelFontId,
  TextPaletteId,
  TextVoxelOptions,
  VoxelShape,
} from './types';
import { VoxelEngine } from './VoxelEngine';

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
  <style>
    :host {
      display: block;
      position: relative;
      contain: layout style;
      --voxel-touch-action: pan-y;
    }
    :host([hidden]) {
      display: none;
    }
    :host([touch-mode="capture"]) {
      --voxel-touch-action: none;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: var(--voxel-touch-action);
      -webkit-tap-highlight-color: transparent;
      user-select: none;
      -webkit-user-select: none;
    }
  </style>
  <canvas part="canvas"></canvas>
`;

/**
 * `<voxel-art>` — Drop-in 2.5D liquid voxel animation Web Component.
 * Accepts any PNG (`src` attribute or `morphTo()`), renders sculpted bevel/pill/tile/cube
 * voxels animated by a 2D Navier-Stokes fluid field on a shared WebGL2 stage.
 */
export class VoxelArtElement extends HTMLElement {
  static observedAttributes = [
    'src',
    'resolution',
    'depth-mode',
    'preset',
    'shape',
    'tilt',
    'paused',
    'interactive',
    'auto-key',
    'stardust',
    'sequence',
    'autoplay',
    'interval',
    'pause-on-hover',
    'text',
    'font',
    'palette',
    'pixel-scale',
    'letter-spacing',
    'depth-map',
    'depth-elevation',
    'depth-animation',
    'z-motion',
    'invert-depth',
    'depth-channel',
    'speed',
    'smoothness',
  ];

  readonly engine = new VoxelEngine();
  private kinetic = new LottieVoxelPlayer(this.engine);
  private kineticActive = false;

  private canvas: HTMLCanvasElement;
  private ctx2d: CanvasRenderingContext2D;
  private stageClient: StageClient;
  private resizeObs: ResizeObserver | null = null;
  private intersectObs: IntersectionObserver | null = null;
  private logicalWidth = 300;
  private logicalHeight = 300;
  private lastPointerU = 0.5;
  private lastPointerV = 0.5;
  private pointerDownTime = 0;
  private pointerDownPos = { x: 0, y: 0 };
  private isConnectedOnce = false;

  // Carousel sequence state
  private sequenceList: ImageSource[] = [];
  private sequenceIndex = 0;
  private carouselAutoplay = false;
  private carouselIntervalSec = 4.0;
  private pauseOnHover = true;
  private isHovered = false;
  private carouselElapsed = 0;
  private carouselTimerId = 0;
  private lastCarouselTickMs = 0;
  private prewarmedIndex = -1;
  private slideMorphing = false;

  // Voxel text state
  private textValue: string | null = null;
  private textOptions: Partial<TextVoxelOptions> = {};

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    shadow.appendChild(TEMPLATE.content.cloneNode(true));
    this.canvas = shadow.querySelector('canvas')!;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas context unavailable.');
    this.ctx2d = ctx;

    this.stageClient = {
      engine: this.engine,
      canvas2d: this.canvas,
      ctx2d: this.ctx2d,
      getLogicalSize: () => ({ width: this.logicalWidth, height: this.logicalHeight }),
      isVisible: true,
    };

    this.engine.onStatsChange = (stats) => {
      sharedVoxelStage.wake();
      this.dispatchEvent(new CustomEvent('voxelready', { detail: stats, bubbles: true }));
    };
  }

  connectedCallback(): void {
    if (!this.isConnectedOnce) {
      this.syncAllAttributes();
      this.isConnectedOnce = true;
    }

    this.measureSize();
    this.setupObservers();
    this.setupPointerEvents();
    sharedVoxelStage.register(this.stageClient);
    this.syncCarouselTimer();
  }

  disconnectedCallback(): void {
    this.clearCarouselTimer();
    sharedVoxelStage.unregister(this.stageClient);
    this.resizeObs?.disconnect();
    this.resizeObs = null;
    this.intersectObs?.disconnect();
    this.intersectObs = null;
    this.removeEventListener('contentvisibilityautostatechange', this.onContentVisibility);
    this.teardownPointerEvents();
  }

  attributeChangedCallback(name: string, oldVal: string | null, newVal: string | null): void {
    if (oldVal === newVal) return;
    switch (name) {
      case 'src':
        if (newVal) {
          void this.engine.morphTo(newVal);
        }
        break;
      case 'resolution': {
        const res = Number(newVal);
        if (Number.isFinite(res) && res >= 16) {
          void this.engine.setSettings({ resolution: res });
        }
        break;
      }
      case 'depth-mode':
        if (newVal) {
          void this.engine.setSettings({ depthMode: newVal as DepthMode });
        }
        break;
      case 'preset':
        if (newVal) {
          this.engine.setPreset(newVal as FlowPresetId);
        }
        break;
      case 'shape':
        if (newVal) {
          void this.engine.setSettings({ shape: newVal as VoxelShape });
        }
        break;
      case 'tilt': {
        const t = Number(newVal);
        if (Number.isFinite(t)) {
          void this.engine.setSettings({ tiltStrength: t });
        }
        break;
      }
      case 'stardust': {
        const s = Number(newVal);
        if (Number.isFinite(s)) {
          void this.engine.setSettings({ stardust: s });
        }
        break;
      }
      case 'paused':
        this.engine.paused = this.hasAttribute('paused');
        if (!this.engine.paused) sharedVoxelStage.wake();
        break;
      case 'interactive':
        void this.engine.setSettings({ interactive: newVal !== 'false' });
        break;
      case 'auto-key':
        void this.engine.setSettings({ autoKeyBackdrop: this.hasAttribute('auto-key') });
        break;
      case 'sequence':
        if (newVal) {
          const parsed = this.parseSequenceAttribute(newVal);
          if (parsed.length > 0) {
            this.setSequence(parsed, {
              interval: this.carouselIntervalSec,
              autoplay: this.carouselAutoplay,
            });
          }
        }
        break;
      case 'autoplay': {
        const enabled = this.hasAttribute('autoplay');
        if (enabled) this.startCarousel();
        else this.stopCarousel();
        break;
      }
      case 'interval': {
        const sec = Number(newVal);
        if (Number.isFinite(sec) && sec >= 0.8) {
          this.carouselIntervalSec = sec;
        }
        break;
      }
      case 'pause-on-hover':
        this.pauseOnHover = newVal !== 'false';
        break;
      case 'text':
        if (newVal !== null) {
          this.textValue = newVal.replace(/\\n/g, '\n');
          this.setText(this.textValue, this.textOptions, true);
        }
        break;
      case 'font':
        if (newVal) {
          this.textOptions = { ...this.textOptions, font: newVal as PixelFontId };
          if (this.textValue !== null) this.setText(this.textValue, this.textOptions, true);
        }
        break;
      case 'palette':
        if (newVal) {
          this.textOptions = { ...this.textOptions, palette: newVal as TextPaletteId };
          if (this.textValue !== null) this.setText(this.textValue, this.textOptions, true);
        }
        break;
      case 'pixel-scale': {
        const ps = Number(newVal);
        if (Number.isFinite(ps) && ps >= 1) {
          this.textOptions = { ...this.textOptions, pixelScale: ps };
          if (this.textValue !== null) this.setText(this.textValue, this.textOptions, true);
        }
        break;
      }
      case 'letter-spacing': {
        const ls = Number(newVal);
        if (Number.isFinite(ls) && ls >= 0) {
          this.textOptions = { ...this.textOptions, letterSpacing: ls };
          if (this.textValue !== null) this.setText(this.textValue, this.textOptions, true);
        }
        break;
      }
      case 'depth-map':
        if (newVal) {
          void this.engine.setDepthMap(newVal);
        } else {
          void this.engine.clearDepthMap();
        }
        break;
      case 'depth-elevation': {
        const el = Number(newVal);
        if (Number.isFinite(el)) {
          void this.engine.setSettings({ depthElevation: el });
        }
        break;
      }
      case 'depth-animation':
        if (newVal) {
          void this.engine.setSettings({ depthAnimation: newVal as DepthAnimationMode });
        }
        break;
      case 'z-motion': {
        const zm = Number(newVal);
        if (Number.isFinite(zm)) {
          void this.engine.setSettings({ zMotion: zm });
        }
        break;
      }
      case 'invert-depth':
        void this.engine.setSettings({ invertDepth: this.hasAttribute('invert-depth') });
        break;
      case 'depth-channel':
        if (newVal) {
          void this.engine.setSettings({ depthChannel: newVal as DepthChannel });
        }
        break;
      case 'speed': {
        const sp = Number(newVal);
        if (Number.isFinite(sp)) {
          void this.engine.setSettings({ animationSpeed: sp });
        }
        break;
      }
      case 'smoothness': {
        const sm = Number(newVal);
        if (Number.isFinite(sm)) {
          void this.engine.setSettings({ smoothness: sm });
        }
        break;
      }
    }
  }

  private syncAllAttributes(): void {
    const preset = this.getAttribute('preset') as FlowPresetId | null;
    if (preset) this.engine.setPreset(preset);

    const partial: Partial<EngineSettings> = {};
    const res = this.getAttribute('resolution');
    if (res && Number.isFinite(Number(res))) partial.resolution = Number(res);
    const depthMode = this.getAttribute('depth-mode') as DepthMode | null;
    if (depthMode) partial.depthMode = depthMode;
    const shape = this.getAttribute('shape') as VoxelShape | null;
    if (shape) partial.shape = shape;
    const tilt = this.getAttribute('tilt');
    if (tilt && Number.isFinite(Number(tilt))) partial.tiltStrength = Number(tilt);
    const stardust = this.getAttribute('stardust');
    if (stardust && Number.isFinite(Number(stardust))) partial.stardust = Number(stardust);
    if (this.hasAttribute('auto-key')) partial.autoKeyBackdrop = true;
    if (this.getAttribute('interactive') === 'false') partial.interactive = false;
    const depthElev = this.getAttribute('depth-elevation');
    if (depthElev && Number.isFinite(Number(depthElev))) {
      partial.depthElevation = Number(depthElev);
    }
    const depthAnim = this.getAttribute('depth-animation') as DepthAnimationMode | null;
    if (depthAnim) partial.depthAnimation = depthAnim;
    const zMotion = this.getAttribute('z-motion');
    if (zMotion && Number.isFinite(Number(zMotion))) partial.zMotion = Number(zMotion);
    if (this.hasAttribute('invert-depth')) partial.invertDepth = true;
    const depthChannel = this.getAttribute('depth-channel') as DepthChannel | null;
    if (depthChannel) partial.depthChannel = depthChannel;
    const speedAttr = this.getAttribute('speed');
    if (speedAttr && Number.isFinite(Number(speedAttr))) {
      partial.animationSpeed = Number(speedAttr);
    }
    const smoothAttr = this.getAttribute('smoothness');
    if (smoothAttr && Number.isFinite(Number(smoothAttr))) {
      partial.smoothness = Number(smoothAttr);
    }
    this.engine.paused = this.hasAttribute('paused');

    this.engine.settings = { ...this.engine.settings, ...partial };

    const depthMapAttr = this.getAttribute('depth-map');
    if (depthMapAttr) {
      if (!depthElev) {
        this.engine.settings.depthElevation = 0.78;
      }
      void this.engine.setDepthMap(depthMapAttr, {
        autoEnableDepthMode: !depthMode,
      });
    }

    const src = this.getAttribute('src');
    if (src) {
      void this.engine.loadImage(src, false);
    }

    const fontAttr = this.getAttribute('font') as PixelFontId | null;
    if (fontAttr) this.textOptions.font = fontAttr;
    const paletteAttr = this.getAttribute('palette') as TextPaletteId | null;
    if (paletteAttr) this.textOptions.palette = paletteAttr;
    const psAttr = this.getAttribute('pixel-scale');
    if (psAttr && Number.isFinite(Number(psAttr))) this.textOptions.pixelScale = Number(psAttr);
    const lsAttr = this.getAttribute('letter-spacing');
    if (lsAttr && Number.isFinite(Number(lsAttr))) this.textOptions.letterSpacing = Number(lsAttr);

    const textAttr = this.getAttribute('text');
    if (textAttr !== null) {
      this.textValue = textAttr.replace(/\\n/g, '\n');
      this.setText(this.textValue, this.textOptions, false);
    }

    const intervalAttr = this.getAttribute('interval');
    if (intervalAttr && Number.isFinite(Number(intervalAttr)) && Number(intervalAttr) >= 0.8) {
      this.carouselIntervalSec = Number(intervalAttr);
    }
    if (this.getAttribute('pause-on-hover') === 'false') {
      this.pauseOnHover = false;
    }
    const seqAttr = this.getAttribute('sequence');
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const autoplayAttr = this.hasAttribute('autoplay') && !prefersReduced;
    if (seqAttr) {
      const parsed = this.parseSequenceAttribute(seqAttr);
      if (parsed.length > 0) {
        this.setSequence(parsed, { interval: this.carouselIntervalSec, autoplay: autoplayAttr });
      }
    } else if (autoplayAttr) {
      this.carouselAutoplay = true;
    }
  }

  private measureSize(): void {
    const rect = this.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      this.logicalWidth = rect.width;
      this.logicalHeight = rect.height;
    }
  }

  private onContentVisibility = (e: Event): void => {
    const skipped = Boolean((e as Event & { skipped?: boolean }).skipped);
    this.stageClient.isVisible = !skipped;
    if (!skipped) sharedVoxelStage.wake();
  };

  private setupObservers(): void {
    this.resizeObs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          this.logicalWidth = width;
          this.logicalHeight = height;
          sharedVoxelStage.wake();
        }
      }
    });
    this.resizeObs.observe(this);

    this.intersectObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          this.stageClient.isVisible = entry.isIntersecting;
          if (entry.isIntersecting) sharedVoxelStage.wake();
        }
      },
      { rootMargin: '80px' },
    );
    this.intersectObs.observe(this);
    this.addEventListener('contentvisibilityautostatechange', this.onContentVisibility);
  }

  private normalizedCoords(e: PointerEvent): { u: number; v: number } {
    const rect = this.canvas.getBoundingClientRect();
    const u = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const v = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    return { u, v };
  }

  private onPointerMove = (e: PointerEvent): void => {
    const { u, v } = this.normalizedCoords(e);
    const du = u - this.lastPointerU;
    const dv = v - this.lastPointerV;
    this.lastPointerU = u;
    this.lastPointerV = v;
    this.engine.stir(u, v, du, dv);
    sharedVoxelStage.wake();
  };

  private onPointerDown = (e: PointerEvent): void => {
    const { u, v } = this.normalizedCoords(e);
    this.lastPointerU = u;
    this.lastPointerV = v;
    this.pointerDownTime = performance.now();
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.engine.setVortexHold(true, u, v);
    sharedVoxelStage.wake();
  };

  private onPointerUp = (e: PointerEvent): void => {
    const { u, v } = this.normalizedCoords(e);
    const heldMs = performance.now() - this.pointerDownTime;
    const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    this.engine.setVortexHold(false, u, v);
    if (heldMs < 260 && moved < 10) {
      this.engine.triggerBloom(u, v);
      sharedVoxelStage.wake();
      if (this.kineticActive) {
        this.kinetic.triggerOnce();
      }
    }
  };

  private onPointerEnter = (): void => {
    this.isHovered = true;
    if (this.kineticActive) {
      this.kinetic.setHovered(true);
    }
  };

  private onPointerLeave = (): void => {
    this.isHovered = false;
    if (this.kineticActive) {
      this.kinetic.setHovered(false);
    }
    this.engine.clearPointer();
  };

  private setupPointerEvents(): void {
    this.canvas.addEventListener('pointerenter', this.onPointerEnter);
    this.canvas.addEventListener('pointermove', this.onPointerMove);
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    this.canvas.addEventListener('pointerleave', this.onPointerLeave);
  }

  private teardownPointerEvents(): void {
    this.canvas.removeEventListener('pointerenter', this.onPointerEnter);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
  }

  private parseSequenceAttribute(raw: string): string[] {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const arr = JSON.parse(trimmed);
        if (Array.isArray(arr)) return arr.map(String).filter(Boolean);
      } catch {
        // fallback below
      }
    }
    if (trimmed.includes('|')) {
      return trimmed.split('|').map((s) => s.trim()).filter(Boolean);
    }
    return trimmed.split(',').map((s) => s.trim()).filter(Boolean);
  }

  private clearCarouselTimer(): void {
    if (this.carouselTimerId) {
      window.clearInterval(this.carouselTimerId);
      this.carouselTimerId = 0;
    }
  }

  private syncCarouselTimer(): void {
    if (!this.isConnected || !this.carouselAutoplay || this.sequenceList.length < 2) {
      this.clearCarouselTimer();
      return;
    }
    if (this.carouselTimerId) return;
    this.lastCarouselTickMs = performance.now();
    this.carouselTimerId = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.25, Math.max(0, (now - this.lastCarouselTickMs) / 1000));
      this.lastCarouselTickMs = now;

      if (
        !this.carouselAutoplay ||
        this.engine.paused ||
        !this.stageClient.isVisible ||
        (this.pauseOnHover && this.isHovered) ||
        this.sequenceList.length < 2 ||
        this.engine.isMorphing() ||
        this.slideMorphing
      ) {
        return;
      }

      this.carouselElapsed += dt;

      // Pre-warm next slide halfway through hold interval so transition never hitches
      const nextIdx = (this.sequenceIndex + 1) % this.sequenceList.length;
      if (this.carouselElapsed >= this.carouselIntervalSec * 0.5 && this.prewarmedIndex !== nextIdx) {
        this.prewarmedIndex = nextIdx;
        const nextSrc = this.sequenceList[nextIdx];
        const s = this.engine.settings;
        void voxelizeImage(nextSrc, {
          resolution: s.resolution,
          depthMode: s.depthMode,
          autoKeyBackdrop: s.autoKeyBackdrop,
          keyTolerance: s.keyTolerance,
          depthMap: this.engine.getDepthMap(),
          depthChannel: s.depthChannel,
          invertDepth: s.invertDepth,
          depthMapStrength: s.depthMapStrength,
        });
      }

      if (this.carouselElapsed >= this.carouselIntervalSec) {
        this.carouselElapsed = 0;
        this.prewarmedIndex = -1;
        void this.nextSlide();
      }
    }, 50);
  }

  // Public Carousel API
  get carouselIndex(): number {
    return this.sequenceIndex;
  }

  get carouselRunning(): boolean {
    return this.carouselAutoplay;
  }

  get carouselProgress(): number {
    if (!this.carouselAutoplay || this.sequenceList.length < 2) return 0;
    return Math.max(0, Math.min(1, this.carouselElapsed / Math.max(0.2, this.carouselIntervalSec)));
  }

  setSequence(
    sources: ImageSource[],
    opts: { interval?: number; autoplay?: boolean; startIndex?: number; animateFirst?: boolean } = {},
  ): void {
    this.textValue = null;
    this.clearKineticClip();
    this.sequenceList = [...sources];
    if (opts.interval !== undefined && Number.isFinite(opts.interval) && opts.interval >= 0.8) {
      this.carouselIntervalSec = opts.interval;
    }
    this.carouselElapsed = 0;
    this.prewarmedIndex = -1;

    if (this.sequenceList.length > 0) {
      const idx = Math.max(0, Math.min(this.sequenceList.length - 1, opts.startIndex ?? 0));
      void this.goToSlide(idx, opts.animateFirst ?? false);
    }

    if (opts.autoplay !== undefined) {
      if (opts.autoplay) this.startCarousel();
      else this.stopCarousel();
    } else {
      this.syncCarouselTimer();
    }
  }

  startCarousel(): void {
    this.carouselAutoplay = true;
    this.syncCarouselTimer();
  }

  stopCarousel(): void {
    this.carouselAutoplay = false;
    this.carouselElapsed = 0;
    this.clearCarouselTimer();
  }

  async goToSlide(index: number, animate = true): Promise<void> {
    if (this.sequenceList.length === 0) return;
    const total = this.sequenceList.length;
    const wrapped = ((index % total) + total) % total;
    this.sequenceIndex = wrapped;
    this.carouselElapsed = 0;
    this.prewarmedIndex = -1;

    const source = this.sequenceList[wrapped];
    this.clearKineticClip();
    this.dispatchEvent(
      new CustomEvent('carouselchange', {
        detail: { index: wrapped, total, source },
        bubbles: true,
      }),
    );

    this.slideMorphing = true;
    try {
      if (animate) {
        await this.engine.morphTo(source);
      } else {
        await this.engine.loadImage(source, false);
      }
    } finally {
      this.slideMorphing = false;
    }
  }

  nextSlide(): Promise<void> {
    return this.goToSlide(this.sequenceIndex + 1, true);
  }

  prevSlide(): Promise<void> {
    return this.goToSlide(this.sequenceIndex - 1, true);
  }

  // Public Kinetic / Lottie API
  get kineticPlayer(): LottieVoxelPlayer {
    return this.kinetic;
  }

  get isKineticMode(): boolean {
    return this.kineticActive;
  }

  setKineticClip(
    clip: KineticClip,
    opts: { trigger?: LottieTriggerMode; speed?: number; autoplay?: boolean } = {},
  ): void {
    this.textValue = null;
    this.stopCarousel();
    this.kineticActive = true;
    this.kinetic.loadClip(clip, opts);
  }

  loadLottieJson(
    json: unknown,
    opts: { name?: string; trigger?: LottieTriggerMode; speed?: number; autoplay?: boolean } = {},
  ): KineticClip {
    const clip = parseLottieJson(json, opts.name);
    this.setKineticClip(clip, opts);
    return clip;
  }

  clearKineticClip(): void {
    if (!this.kineticActive) return;
    this.kineticActive = false;
    this.kinetic.detach();
  }

  seekKinetic(progress01: number): void {
    if (this.kineticActive) {
      this.kinetic.seek(progress01);
    }
  }

  playKinetic(): void {
    if (this.kineticActive) {
      this.kinetic.play();
    }
  }

  pauseKinetic(): void {
    if (this.kineticActive) {
      this.kinetic.pause();
    }
  }

  // Public Voxel Text API
  setText(
    text: string,
    opts: Partial<TextVoxelOptions> = {},
    animateMorph = false,
  ): void {
    this.stopCarousel();
    this.clearKineticClip();
    const cleanText = text.replace(/\\n/g, '\n');
    this.textValue = cleanText;
    this.textOptions = { ...this.textOptions, ...opts };
    this.engine.loadText(cleanText, this.textOptions, animateMorph);

    if (this.textOptions.font === 'silkscreen' && typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (this.textValue === cleanText && this.textOptions.font === 'silkscreen') {
          this.engine.loadText(cleanText, this.textOptions, false);
        }
      });
    }
  }

  morphToText(text: string, opts: Partial<TextVoxelOptions> = {}): void {
    this.setText(text, opts, true);
  }

  // Public 3D Depth Map API
  setDepthMap(
    source: DepthMapSource | null,
    opts?: {
      invert?: boolean;
      channel?: DepthChannel;
      strength?: number;
      elevation?: number;
      autoEnableDepthMode?: boolean;
    },
  ): Promise<void> {
    return this.engine.setDepthMap(source, opts);
  }

  loadWithDepthMap(
    source: ImageSource,
    depthMap: DepthMapSource,
    animateMorph = false,
  ): Promise<void> {
    this.textValue = null;
    this.clearKineticClip();
    return this.engine.loadImageWithDepth(source, depthMap, animateMorph);
  }

  clearDepthMap(): Promise<void> {
    return this.engine.clearDepthMap();
  }

  // Public JS API
  morphTo(source: ImageSource, durationSec?: number): Promise<void> {
    this.textValue = null;
    this.clearKineticClip();
    sharedVoxelStage.wake();
    return this.engine.morphTo(source, durationSec);
  }

  loadFile(file: File): Promise<void> {
    this.textValue = null;
    this.clearKineticClip();
    return this.engine.morphTo(file);
  }

  triggerBloom(u = 0.5, v = 0.5): void {
    this.engine.triggerBloom(u, v);
    sharedVoxelStage.wake();
  }

  pause(): void {
    this.setAttribute('paused', '');
  }

  play(): void {
    this.removeAttribute('paused');
    sharedVoxelStage.wake();
  }

  async updateSettings(partial: Partial<EngineSettings>): Promise<void> {
    await this.engine.setSettings(partial);
    if (this.kineticActive) {
      this.kinetic.renderCurrentFrame(true);
    }
  }

  exportSnapshot(): string {
    return this.canvas.toDataURL('image/png');
  }
}

export function registerVoxelArtElement(tagName = 'voxel-art'): void {
  if (!customElements.get(tagName)) {
    customElements.define(tagName, VoxelArtElement);
  }
}
