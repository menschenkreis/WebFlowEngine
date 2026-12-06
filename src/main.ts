import './styles/main.css';
import { create3DLottieDoc, getLottieClips } from './artworks/lottieClips';
import { getMicroIcons, getOracleArtworks, type ArtworkAsset } from './artworks/oracleArtworks';
import {
  createProceduralDepthGrid,
  type DepthAnimationMode,
  type DepthMapPresetId,
  exportDepthSourceToPngDataUrl,
  type KineticClip,
  type LottieTriggerMode,
  parseLottieJson,
  PIXEL_FONT_LIST,
  type PixelFontId,
  PRESET_LIST,
  registerVoxelArtElement,
  renderDepthSourceToCanvas,
  type DepthMode,
  type FlowPresetId,
  type TextPaletteId,
  type VoxelArtElement,
  type VoxelShape,
} from './engine';

registerVoxelArtElement('voxel-art');

const artworks = getOracleArtworks();
const microIcons = getMicroIcons();
const builtinClips = getLottieClips();

const heroVoxel = document.getElementById('hero-voxel') as VoxelArtElement;
const heroDropzone = document.getElementById('hero-dropzone')!;
const voxelStats = document.getElementById('voxel-stats')!;
const artworkPills = document.getElementById('artwork-pills')!;
const presetPills = document.getElementById('preset-pills')!;
const oracleGallery = document.getElementById('oracle-gallery')!;
const hiddenFileInput = document.getElementById('hidden-file-input') as HTMLInputElement;
const studioDrawer = document.getElementById('studio-drawer')!;
const btnStudioToggle = document.getElementById('btn-studio-toggle')!;
const btnStudioClose = document.getElementById('btn-studio-close')!;
const btnPause = document.getElementById('btn-pause')!;
const pauseLabel = document.getElementById('pause-label')!;
const btnCalm = document.getElementById('btn-calm')!;
const toastEl = document.getElementById('toast')!;
const carouselProgressFill = document.getElementById('carousel-progress-fill')!;
const btnCarouselPrev = document.getElementById('btn-carousel-prev')!;
const btnCarouselNext = document.getElementById('btn-carousel-next')!;
const btnCarouselToggle = document.getElementById('btn-carousel-toggle')!;
const carouselToggleLabel = document.getElementById('carousel-toggle-label')!;
const carouselCounter = document.getElementById('carousel-counter')!;
const ctrlCarouselAuto = document.getElementById('ctrl-carousel-auto') as HTMLInputElement;
const ctrlCarouselInterval = document.getElementById('ctrl-carousel-interval') as HTMLInputElement;
const outCarouselInterval = document.getElementById('out-carousel-interval')!;
const modeTabPng = document.getElementById('mode-tab-png')!;
const modeTabLottie = document.getElementById('mode-tab-lottie')!;
const modeTabText = document.getElementById('mode-tab-text')!;
const pngControlsWrap = document.getElementById('png-controls-wrap')!;
const lottieControlsWrap = document.getElementById('lottie-controls-wrap')!;
const textControlsWrap = document.getElementById('text-controls-wrap')!;
const lottieClipPills = document.getElementById('lottie-clip-pills')!;
const voxelTextInput = document.getElementById('voxel-text-input') as HTMLTextAreaElement;
const textFontSelect = document.getElementById('text-font-select') as HTMLSelectElement;
const textPaletteSelect = document.getElementById('text-palette-select') as HTMLSelectElement;
const textScaleSelect = document.getElementById('text-scale-select') as HTMLSelectElement;
const textPhrasePills = document.getElementById('text-phrase-pills')!;
const showcaseVoxelText = document.getElementById('showcase-voxel-text') as VoxelArtElement | null;
const typographyCaption = document.getElementById('typography-caption');
const colorAssetPreview = document.getElementById('color-asset-preview') as HTMLCanvasElement;
const depthMapPreview = document.getElementById('depth-map-preview') as HTMLCanvasElement;
const hiddenDepthInput = document.getElementById('hidden-depth-input') as HTMLInputElement;
const ctrlDepthAnim = document.getElementById('ctrl-depth-anim') as HTMLSelectElement;
const ctrlDepthElev = document.getElementById('ctrl-depth-elev') as HTMLInputElement;
const outDepthElev = document.getElementById('out-depth-elev')!;
const ctrlZMotion = document.getElementById('ctrl-z-motion') as HTMLInputElement;
const outZMotion = document.getElementById('out-z-motion')!;
const ctrlInvertDepth = document.getElementById('ctrl-invert-depth') as HTMLInputElement;
const showcaseDepthVoxel = document.getElementById('showcase-depth-voxel') as VoxelArtElement | null;
const showcaseDepthPreview = document.getElementById('showcase-depth-preview') as HTMLCanvasElement | null;
const btnLottiePlay = document.getElementById('btn-lottie-play')!;
const lottiePlayLabel = document.getElementById('lottie-play-label')!;
const lottieScrubber = document.getElementById('lottie-scrubber') as HTMLInputElement;
const lottiePct = document.getElementById('lottie-pct')!;
const lottieTriggerSelect = document.getElementById('lottie-trigger') as HTMLSelectElement;
const lottieSpeedSelect = document.getElementById('lottie-speed') as HTMLSelectElement;
const jsonDialog = document.getElementById('json-dialog') as HTMLDialogElement;
const jsonPreview = document.getElementById('json-preview') as HTMLTextAreaElement;
const ktFilterBar = document.getElementById('kt-filter-bar')!;
const ktRenderMode = document.getElementById('kt-render-mode')!;

interface KnowThyselfCard {
  id: string;
  deck: 'venus' | 'mars';
  title: string;
  tagline: string;
  cardPng: string;
  lottieJson: string;
  voxel: {
    preset: FlowPresetId;
    shape: VoxelShape;
    resolution: number;
    depthMode: DepthMode;
    depthScale: number;
    gap: number;
    specular: number;
    tiltStrength: number;
    autoKeyBackdrop: boolean;
  };
  fluid: {
    flowSpeed: number;
    swirl: number;
    linger: number;
    stardust: number;
    motionWake: number;
  };
}

interface KnowThyselfUiEmblem {
  id: string;
  title: string;
  tagline: string;
  lottieJson: string;
  voxel: {
    preset: FlowPresetId;
    shape: VoxelShape;
    resolution: number;
    depthMode: DepthMode;
    motionWake: number;
  };
}

interface KnowThyselfManifest {
  cards: KnowThyselfCard[];
  uiEmblems: KnowThyselfUiEmblem[];
}

let ktManifest: KnowThyselfManifest | null = null;
let ktFilter: 'all' | 'venus' | 'mars' | 'ui' = 'all';
let ktViewMode: 'png' | 'lottie' = 'png';
let ktGalleryObserver: IntersectionObserver | null = null;
let activeDeckAssets: ArtworkAsset[] | null = null;
const lottieJsonCache = new Map<string, unknown>();

const ASSET_BASE = './';

function assetUrl(p: string): string {
  if (/^(data:|blob:|https?:)/i.test(p)) return p;
  return `${ASSET_BASE}${p.replace(/^\/+/, '')}`;
}

async function fetchLottiePayload(url: string): Promise<unknown> {
  const resolved = assetUrl(url);
  const cached = lottieJsonCache.get(resolved);
  if (cached) return cached;
  const data = await fetch(resolved).then((r) => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  });
  lottieJsonCache.set(resolved, data);
  return data;
}

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let heroMode: 'png' | 'lottie' | 'text' = 'png';
let activeArtworkId = artworks[0].id;
let customUploads: ArtworkAsset[] = [];
let customClips: KineticClip[] = [];
let activeClipId = builtinClips[0].id;
let activeDepthPreset: DepthMapPresetId | 'custom' = 'none';
let customDepthSourceLabel: string | null = null;
let isPaused = false;
let lastNonCalmPreset: FlowPresetId = 'liquid-silk';
let toastTimer = 0;
let carouselIntervalSec = 4.0;
let isScrubbingLottie = false;

function showToast(message: string): void {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fall through to textarea fallback
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function buildSceneJson(): Record<string, unknown> {
  const s = heroVoxel.engine.settings;
  const all = getAllArtworks();
  const clip = getAllClips().find((c) => c.id === activeClipId) ?? builtinClips[0];
  const player = heroVoxel.kineticPlayer;
  const textOpts = getActiveTextOptions();

  const lottiePayload: Record<string, unknown> = {
    activeClipId: clip.id,
    label: clip.label,
    trigger: player.triggerMode,
    speed: player.playbackSpeed,
    durationSec: clip.duration,
    progress: Number(player.currentProgress.toFixed(3)),
    hasCustomLottieJson: Boolean(clip.rawJson),
  };
  if (clip.rawJson) {
    lottiePayload.lottieJson = clip.rawJson;
  }

  const modeStr =
    heroMode === 'lottie' ? 'lottie-kinetic' : heroMode === 'text' ? 'voxel-text' : 'png-carousel';

  return {
    engine: 'WebFlowEngine',
    version: '1.0.0',
    mode: modeStr,
    voxel: {
      preset: s.preset,
      shape: s.shape,
      resolution: s.resolution,
      depthMode: s.depthMode,
      depthScale: Number(s.depthScale.toFixed(2)),
      gap: Number(s.gap.toFixed(2)),
      specular: Number(s.specular.toFixed(2)),
      tiltStrength: Number(s.tiltStrength.toFixed(2)),
      autoKeyBackdrop: s.autoKeyBackdrop,
    },
    fluid: {
      animationSpeed: Number(s.animationSpeed.toFixed(2)),
      smoothness: Number(s.smoothness.toFixed(2)),
      flowSpeed: Number(s.flowSpeed.toFixed(2)),
      flowAmplitude: Number(s.flowAmplitude.toFixed(2)),
      swirl: Number(s.swirl.toFixed(2)),
      viscosity: Number(s.viscosity.toFixed(2)),
      linger: Number(s.linger.toFixed(2)),
      stardust: Number(s.stardust.toFixed(2)),
      bloomIntensity: Number(s.bloomIntensity.toFixed(2)),
      motionWake: Number(s.motionWake.toFixed(2)),
    },
    carousel: {
      autoplay: heroVoxel.carouselRunning,
      intervalSec: carouselIntervalSec,
      morphDurationSec: Number(s.morphDuration.toFixed(2)),
      activeSlideId: activeArtworkId,
      slideCount: all.length,
      slides: all.map((a) => ({ id: a.id, label: a.label })),
    },
    lottie: lottiePayload,
    text: {
      content: textOpts.text,
      font: textOpts.font,
      palette: textOpts.palette,
      pixelScale: textOpts.pixelScale,
    },
    depth3d: {
      preset: activeDepthPreset,
      hasExternalDepthMap: Boolean(heroVoxel.engine.getDepthMap()),
      customDepthSource: customDepthSourceLabel,
      depthElevation: Number(s.depthElevation.toFixed(2)),
      depthAnimation: s.depthAnimation,
      zMotion: Number(s.zMotion.toFixed(2)),
      invertDepth: s.invertDepth,
      depthChannel: s.depthChannel,
    },
  };
}

async function applySceneJsonText(rawText: string): Promise<void> {
  const data = JSON.parse(rawText) as Record<string, unknown>;

  // If user pasted a raw Bodymovin Lottie JSON directly, load it right away
  if (Array.isArray(data.layers) && (typeof data.op === 'number' || typeof data.fr === 'number')) {
    const clip = parseLottieJson(data, 'Pasted Lottie');
    customClips = [clip, ...customClips].slice(0, 3);
    activeClipId = clip.id;
    renderLottieClipPills();
    setHeroMode('lottie');
    showToast(`Loaded Lottie JSON: ${clip.label}`);
    return;
  }

  const voxelCfg = (data.voxel as Record<string, unknown> | undefined) ?? {};
  const fluidCfg = (data.fluid as Record<string, unknown> | undefined) ?? {};
  const carouselCfg = (data.carousel as Record<string, unknown> | undefined) ?? {};
  const lottieCfg = (data.lottie as Record<string, unknown> | undefined) ?? {};
  const textCfg = (data.text as Record<string, unknown> | undefined) ?? {};
  const depthCfg = (data.depth3d as Record<string, unknown> | undefined) ?? {};

  if (typeof voxelCfg.preset === 'string' && voxelCfg.preset in PRESET_LIST.reduce((acc, p) => ({ ...acc, [p.id]: true }), {} as Record<string, boolean>)) {
    applyPreset(voxelCfg.preset as FlowPresetId);
  }

  await heroVoxel.updateSettings({
    shape: (voxelCfg.shape as VoxelShape | undefined) ?? heroVoxel.engine.settings.shape,
    resolution: typeof voxelCfg.resolution === 'number' ? voxelCfg.resolution : heroVoxel.engine.settings.resolution,
    depthMode: (voxelCfg.depthMode as DepthMode | undefined) ?? heroVoxel.engine.settings.depthMode,
    depthScale: typeof voxelCfg.depthScale === 'number' ? voxelCfg.depthScale : heroVoxel.engine.settings.depthScale,
    gap: typeof voxelCfg.gap === 'number' ? voxelCfg.gap : heroVoxel.engine.settings.gap,
    specular: typeof voxelCfg.specular === 'number' ? voxelCfg.specular : heroVoxel.engine.settings.specular,
    tiltStrength: typeof voxelCfg.tiltStrength === 'number' ? voxelCfg.tiltStrength : heroVoxel.engine.settings.tiltStrength,
    autoKeyBackdrop: typeof voxelCfg.autoKeyBackdrop === 'boolean' ? voxelCfg.autoKeyBackdrop : heroVoxel.engine.settings.autoKeyBackdrop,
    flowSpeed: typeof fluidCfg.flowSpeed === 'number' ? fluidCfg.flowSpeed : heroVoxel.engine.settings.flowSpeed,
    animationSpeed:
      typeof fluidCfg.animationSpeed === 'number'
        ? fluidCfg.animationSpeed
        : heroVoxel.engine.settings.animationSpeed,
    smoothness:
      typeof fluidCfg.smoothness === 'number'
        ? fluidCfg.smoothness
        : heroVoxel.engine.settings.smoothness,
    swirl: typeof fluidCfg.swirl === 'number' ? fluidCfg.swirl : heroVoxel.engine.settings.swirl,
    linger: typeof fluidCfg.linger === 'number' ? fluidCfg.linger : heroVoxel.engine.settings.linger,
    stardust: typeof fluidCfg.stardust === 'number' ? fluidCfg.stardust : heroVoxel.engine.settings.stardust,
    motionWake: typeof fluidCfg.motionWake === 'number' ? fluidCfg.motionWake : heroVoxel.engine.settings.motionWake,
    morphDuration: typeof carouselCfg.morphDurationSec === 'number' ? carouselCfg.morphDurationSec : heroVoxel.engine.settings.morphDuration,
    depthElevation:
      typeof depthCfg.depthElevation === 'number'
        ? depthCfg.depthElevation
        : heroVoxel.engine.settings.depthElevation,
    depthAnimation:
      (depthCfg.depthAnimation as DepthAnimationMode | undefined) ?? heroVoxel.engine.settings.depthAnimation,
    zMotion: typeof depthCfg.zMotion === 'number' ? depthCfg.zMotion : heroVoxel.engine.settings.zMotion,
    invertDepth:
      typeof depthCfg.invertDepth === 'boolean'
        ? depthCfg.invertDepth
        : heroVoxel.engine.settings.invertDepth,
  });

  if (
    depthCfg.preset === 'none' ||
    depthCfg.preset === 'auto-3d' ||
    depthCfg.preset === 'orb-sphere' ||
    depthCfg.preset === 'z-ripple' ||
    depthCfg.preset === 'portal-stage'
  ) {
    await applyHeroDepthPreset(depthCfg.preset, false);
  }

  if (typeof carouselCfg.intervalSec === 'number') {
    carouselIntervalSec = carouselCfg.intervalSec;
    heroVoxel.setAttribute('interval', String(carouselIntervalSec));
  }

  if (lottieCfg.lottieJson) {
    const clip = parseLottieJson(lottieCfg.lottieJson, String(lottieCfg.label ?? 'Custom Lottie'));
    customClips = [clip, ...customClips].slice(0, 3);
    activeClipId = clip.id;
    renderLottieClipPills();
  } else if (typeof lottieCfg.activeClipId === 'string') {
    activeClipId = lottieCfg.activeClipId;
  }

  if (data.mode === 'lottie-kinetic') {
    setHeroMode('lottie');
    if (typeof lottieCfg.trigger === 'string') {
      heroVoxel.kineticPlayer.setTrigger(lottieCfg.trigger as LottieTriggerMode);
    }
    if (typeof lottieCfg.speed === 'number') {
      heroVoxel.kineticPlayer.setSpeed(lottieCfg.speed);
    }
    syncLottieUI();
  } else if (data.mode === 'png-carousel') {
    if (typeof carouselCfg.activeSlideId === 'string') {
      activeArtworkId = carouselCfg.activeSlideId;
    }
    setHeroMode('png');
    if (typeof carouselCfg.autoplay === 'boolean') {
      if (carouselCfg.autoplay) heroVoxel.startCarousel();
      else heroVoxel.stopCarousel();
    }
    syncCarouselUI();
  } else if (data.mode === 'voxel-text') {
    if (typeof textCfg.content === 'string') {
      voxelTextInput.value = textCfg.content;
    }
    if (typeof textCfg.font === 'string') {
      textFontSelect.value = textCfg.font;
    }
    if (typeof textCfg.palette === 'string') {
      textPaletteSelect.value = textCfg.palette;
    }
    if (typeof textCfg.pixelScale === 'number') {
      textScaleSelect.value = String(textCfg.pixelScale);
    }
    if (heroMode === 'text') {
      applyHeroText(true);
    } else {
      setHeroMode('text');
    }
  }

  syncStudioFromEngine();
  showToast('Applied WebFlowEngine JSON');
}

function getAllArtworks(): ArtworkAsset[] {
  if (activeDeckAssets && activeDeckAssets.length > 0) {
    return activeDeckAssets;
  }
  return [...artworks, ...customUploads];
}

function getAllClips(): KineticClip[] {
  return [...builtinClips, ...customClips];
}

function renderLottieClipPills(): void {
  const clips = getAllClips();
  lottieClipPills.innerHTML = '';
  for (const clip of clips) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `morph-pill${clip.id === activeClipId ? ' is-active' : ''}`;
    btn.textContent = clip.label;
    btn.title = clip.subtitle;
    btn.addEventListener('click', () => {
      selectLottieClip(clip.id);
    });
    lottieClipPills.appendChild(btn);
  }
}

function syncLottieUI(): void {
  const player = heroVoxel.kineticPlayer;
  const playing = player.isPlaying;
  btnLottiePlay.classList.toggle('is-running', playing);
  btnLottiePlay.querySelector('.transport-icon')!.textContent = playing ? '❚❚' : '▶';
  lottiePlayLabel.textContent = playing ? 'Pause' : 'Play';
  lottieTriggerSelect.value = player.triggerMode;
  lottieSpeedSelect.value = String(player.playbackSpeed);
  const pct = Math.round(player.currentProgress * 100);
  if (!isScrubbingLottie) {
    lottieScrubber.value = String(player.currentProgress);
  }
  lottiePct.textContent = `${pct}%`;
  carouselProgressFill.style.opacity = heroMode === 'lottie' ? '1' : carouselProgressFill.style.opacity;
  if (heroMode === 'lottie') {
    carouselProgressFill.style.width = `${(player.currentProgress * 100).toFixed(1)}%`;
  }
}

function selectLottieClip(id: string): void {
  const clip = getAllClips().find((c) => c.id === id);
  if (!clip) return;
  activeClipId = clip.id;
  renderLottieClipPills();
  const trig = lottieTriggerSelect.value as LottieTriggerMode;
  const spd = Number(lottieSpeedSelect.value) || 1;
  heroVoxel.setKineticClip(clip, {
    trigger: trig,
    speed: spd,
    autoplay: trig === 'loop' || trig === 'ping-pong' ? !prefersReducedMotion : false,
  });
  if (clip.has3DPaths && heroVoxel.engine.settings.depthElevation < 0.08) {
    void heroVoxel.updateSettings({ depthElevation: 0.84 }).then(() => {
      syncStudioFromEngine();
      syncLottieUI();
    });
  } else {
    syncLottieUI();
    syncAssetPreviews();
  }
}

interface TextPhrasePreset {
  id: string;
  label: string;
  text: string;
  font: PixelFontId;
  palette: TextPaletteId;
}

const TEXT_PHRASES: TextPhrasePreset[] = [
  { id: 'know-thyself', label: 'Know Thyself', text: 'KNOW\nTHYSELF', font: 'oracle-serif', palette: 'oracle-gold' },
  { id: 'the-witch', label: 'The Witch', text: 'THE\nWITCH', font: 'oracle-serif', palette: 'celestial' },
  { id: 'flowstate', label: 'Flowstate', text: 'FLOW\nSTATE', font: 'arcade-bold', palette: 'flowstate' },
  { id: 'trippy', label: 'Trippy.ch', text: 'TRIPPY\n.CH', font: 'pixel-grotesk', palette: 'ember' },
  { id: 'webflow', label: 'WebFlow', text: 'WEBFLOW\n2.5D', font: 'silkscreen', palette: 'ivory' },
];

function getActiveTextOptions(): {
  text: string;
  font: PixelFontId;
  palette: TextPaletteId;
  pixelScale: number;
} {
  const raw = voxelTextInput.value.trim() || 'KNOW\nTHYSELF';
  return {
    text: raw,
    font: textFontSelect.value as PixelFontId,
    palette: textPaletteSelect.value as TextPaletteId,
    pixelScale: Number(textScaleSelect.value) || 2,
  };
}

function applyHeroText(animateMorph = true): void {
  const opts = getActiveTextOptions();
  heroVoxel.setText(
    opts.text,
    {
      font: opts.font,
      palette: opts.palette,
      pixelScale: opts.pixelScale,
    },
    animateMorph,
  );
  renderTextPhrasePills();
}

function renderTextPhrasePills(): void {
  textPhrasePills.innerHTML = '';
  const currentNorm = voxelTextInput.value.trim().toUpperCase();
  for (const p of TEXT_PHRASES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `morph-pill${currentNorm === p.text.toUpperCase() ? ' is-active' : ''}`;
    btn.textContent = p.label;
    btn.addEventListener('click', () => {
      voxelTextInput.value = p.text;
      textFontSelect.value = p.font;
      textPaletteSelect.value = p.palette;
      if (heroMode !== 'text') {
        setHeroMode('text');
      } else {
        applyHeroText(true);
      }
    });
    textPhrasePills.appendChild(btn);
  }
}

function setHeroMode(mode: 'png' | 'lottie' | 'text'): void {
  if (heroMode === mode) return;
  heroMode = mode;
  const isPng = mode === 'png';
  const isLottie = mode === 'lottie';
  const isText = mode === 'text';

  modeTabPng.classList.toggle('is-active', isPng);
  modeTabPng.setAttribute('aria-selected', String(isPng));
  modeTabLottie.classList.toggle('is-active', isLottie);
  modeTabLottie.setAttribute('aria-selected', String(isLottie));
  modeTabText.classList.toggle('is-active', isText);
  modeTabText.setAttribute('aria-selected', String(isText));

  pngControlsWrap.hidden = !isPng;
  lottieControlsWrap.hidden = !isLottie;
  textControlsWrap.hidden = !isText;

  if (isPng) {
    const all = getAllArtworks();
    const idx = Math.max(0, all.findIndex((a) => a.id === activeArtworkId));
    heroVoxel.setSequence(
      all.map((a) => a.pngUrl),
      {
        interval: carouselIntervalSec,
        autoplay: !prefersReducedMotion,
        startIndex: idx,
        animateFirst: false,
      },
    );
    syncCarouselUI();
  } else if (isLottie) {
    selectLottieClip(activeClipId);
  } else {
    heroVoxel.stopCarousel();
    heroVoxel.pauseKinetic();
    carouselProgressFill.style.width = '0%';
    applyHeroText(true);
  }
}

function renderArtworkPills(): void {
  const all = getAllArtworks();
  artworkPills.innerHTML = '';

  let visible = all;
  if (all.length > 8) {
    const activeIdx = Math.max(0, all.findIndex((a) => a.id === activeArtworkId));
    const start = Math.max(0, Math.min(all.length - 6, activeIdx - 2));
    visible = all.slice(start, start + 6);
  }

  for (const item of visible) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `morph-pill${item.id === activeArtworkId ? ' is-active' : ''}`;
    btn.textContent = item.label;
    btn.addEventListener('click', () => {
      selectArtwork(item.id);
    });
    artworkPills.appendChild(btn);
  }

  if (activeDeckAssets) {
    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'morph-pill';
    resetBtn.textContent = 'Default 5';
    resetBtn.addEventListener('click', () => {
      activeDeckAssets = null;
      activeArtworkId = artworks[0].id;
      renderArtworkPills();
      heroVoxel.setSequence(
        getAllArtworks().map((a) => a.pngUrl),
        { interval: carouselIntervalSec, autoplay: !prefersReducedMotion, startIndex: 0, animateFirst: true },
      );
      syncCarouselUI();
    });
    artworkPills.appendChild(resetBtn);
  }
}

function renderPresetPills(activePreset: FlowPresetId): void {
  presetPills.innerHTML = '';
  for (const preset of PRESET_LIST) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `preset-pill${preset.id === activePreset ? ' is-active' : ''}`;
    btn.textContent = preset.label;
    btn.title = preset.tagline;
    btn.addEventListener('click', () => {
      applyPreset(preset.id);
    });
    presetPills.appendChild(btn);
  }
}

function selectArtwork(id: string): void {
  if (heroMode !== 'png') {
    activeArtworkId = id;
    setHeroMode('png');
    return;
  }
  const all = getAllArtworks();
  const idx = all.findIndex((a) => a.id === id);
  if (idx === -1) return;
  void heroVoxel.goToSlide(idx, true);
}

function syncCarouselUI(): void {
  const all = getAllArtworks();
  const idx = Math.max(0, Math.min(all.length - 1, heroVoxel.carouselIndex));
  const running = heroVoxel.carouselRunning;

  carouselCounter.textContent = `${idx + 1} / ${all.length}`;
  btnCarouselToggle.classList.toggle('is-running', running);
  btnCarouselToggle.querySelector('.transport-icon')!.textContent = running ? '❚❚' : '▶';
  carouselToggleLabel.textContent = running ? 'Pause auto-morph' : 'Play auto-morph';
  ctrlCarouselAuto.checked = running;
  ctrlCarouselInterval.value = String(carouselIntervalSec);
  outCarouselInterval.textContent = `${carouselIntervalSec.toFixed(1)}s`;
  carouselProgressFill.style.opacity = running ? '1' : '0';
  if (!running) {
    carouselProgressFill.style.width = '0%';
  }
}

function applyPreset(presetId: FlowPresetId): void {
  if (presetId !== 'calm') {
    lastNonCalmPreset = presetId;
  }
  heroVoxel.engine.setPreset(presetId);
  btnCalm.classList.toggle('is-active', presetId === 'calm');
  renderPresetPills(presetId);
  syncStudioFromEngine();
}

async function applyHeroDepthPreset(
  presetId: DepthMapPresetId,
  elevateIfZero = true,
): Promise<void> {
  activeDepthPreset = presetId;
  customDepthSourceLabel = null;
  document.querySelectorAll<HTMLButtonElement>('#depth-map-presets .morph-pill').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.depthPreset === presetId);
  });

  if (presetId === 'none') {
    heroVoxel.engine.settings.depthElevation = 0;
    await heroVoxel.clearDepthMap();
  } else if (presetId === 'auto-3d') {
    const nextElev =
      elevateIfZero && heroVoxel.engine.settings.depthElevation < 0.08
        ? 0.8
        : heroVoxel.engine.settings.depthElevation;
    await heroVoxel.updateSettings({ depthElevation: nextElev });
    await heroVoxel.setDepthMap(null, { elevation: nextElev, autoEnableDepthMode: false });
    await heroVoxel.updateSettings({ depthMode: 'depth-map' });
  } else {
    const nextElev =
      elevateIfZero && heroVoxel.engine.settings.depthElevation < 0.08
        ? 0.88
        : heroVoxel.engine.settings.depthElevation;
    const grid = createProceduralDepthGrid(presetId, 96);
    await heroVoxel.setDepthMap(grid, { elevation: nextElev, autoEnableDepthMode: true });
  }

  syncStudioFromEngine();
}

function syncColorAssetPreview(): void {
  const ctx = colorAssetPreview.getContext('2d');
  if (!ctx) return;
  const w = colorAssetPreview.width;
  const h = colorAssetPreview.height;

  if (heroMode === 'lottie') {
    const lc = heroVoxel.kineticPlayer.getColorCanvas();
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(lc, 0, 0, w, h);
    return;
  }

  const src = heroVoxel.engine.getCurrentSource();
  if (typeof src === 'string') {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
    };
    img.src = src;
    return;
  }

  // Fallback for text mode or non-string source: mirror voxel stage thumbnail
  ctx.clearRect(0, 0, w, h);
  const stageCanvas = heroVoxel.shadowRoot?.querySelector('canvas');
  if (stageCanvas) {
    ctx.drawImage(stageCanvas, 0, 0, w, h);
  }
}

function syncAssetPreviews(): void {
  const s = heroVoxel.engine.settings;
  syncColorAssetPreview();

  if (heroMode === 'lottie' && heroVoxel.kineticPlayer.hasActive3DDepth()) {
    const dCanvas = heroVoxel.kineticPlayer.getDepthCanvas();
    const dCtx = depthMapPreview.getContext('2d');
    if (dCtx) {
      dCtx.clearRect(0, 0, depthMapPreview.width, depthMapPreview.height);
      dCtx.drawImage(dCanvas, 0, 0, depthMapPreview.width, depthMapPreview.height);
    }
    return;
  }

  void renderDepthSourceToCanvas(
    heroVoxel.engine.getDepthMap(),
    depthMapPreview,
    s.invertDepth,
    s.depthChannel,
  );
}

function syncStudioFromEngine(): void {
  const s = heroVoxel.engine.settings;
  (document.getElementById('ctrl-res') as HTMLInputElement).value = String(s.resolution);
  document.getElementById('out-res')!.textContent = String(s.resolution);

  (document.getElementById('ctrl-depth') as HTMLInputElement).value = String(s.depthScale);
  document.getElementById('out-depth')!.textContent = s.depthScale.toFixed(2);

  (document.getElementById('ctrl-gap') as HTMLInputElement).value = String(s.gap);
  document.getElementById('out-gap')!.textContent = s.gap.toFixed(2);

  (document.getElementById('ctrl-spec') as HTMLInputElement).value = String(s.specular);
  document.getElementById('out-spec')!.textContent = s.specular.toFixed(2);

  (document.getElementById('ctrl-tilt') as HTMLInputElement).value = String(s.tiltStrength);
  document.getElementById('out-tilt')!.textContent = s.tiltStrength.toFixed(2);

  (document.getElementById('ctrl-anim-speed') as HTMLInputElement).value = String(s.animationSpeed);
  document.getElementById('out-anim-speed')!.textContent = `${s.animationSpeed.toFixed(2)}×`;

  (document.getElementById('ctrl-smoothness') as HTMLInputElement).value = String(s.smoothness);
  document.getElementById('out-smoothness')!.textContent = s.smoothness.toFixed(2);

  (document.getElementById('ctrl-speed') as HTMLInputElement).value = String(s.flowSpeed);
  document.getElementById('out-speed')!.textContent = s.flowSpeed.toFixed(2);

  (document.getElementById('ctrl-swirl') as HTMLInputElement).value = String(s.swirl);
  document.getElementById('out-swirl')!.textContent = s.swirl.toFixed(2);

  (document.getElementById('ctrl-linger') as HTMLInputElement).value = String(s.linger);
  document.getElementById('out-linger')!.textContent = s.linger.toFixed(2);

  (document.getElementById('ctrl-dust') as HTMLInputElement).value = String(s.stardust);
  document.getElementById('out-dust')!.textContent = s.stardust.toFixed(2);

  (document.getElementById('ctrl-morph') as HTMLInputElement).value = String(s.morphDuration);
  document.getElementById('out-morph')!.textContent = `${s.morphDuration.toFixed(2)}s`;

  (document.getElementById('ctrl-wake') as HTMLInputElement).value = String(s.motionWake);
  document.getElementById('out-wake')!.textContent = s.motionWake.toFixed(2);

  ctrlDepthAnim.value = s.depthAnimation;
  ctrlDepthElev.value = String(s.depthElevation);
  outDepthElev.textContent = s.depthElevation.toFixed(2);
  ctrlZMotion.value = String(s.zMotion);
  outZMotion.textContent = s.zMotion.toFixed(2);
  ctrlInvertDepth.checked = s.invertDepth;

  document.querySelectorAll<HTMLButtonElement>('#depth-map-presets .morph-pill').forEach((b) => {
    b.classList.toggle('is-active', b.dataset.depthPreset === activeDepthPreset);
  });
  syncAssetPreviews();

  (document.getElementById('ctrl-depth-mode') as HTMLSelectElement).value = s.depthMode;
  (document.getElementById('ctrl-auto-key') as HTMLInputElement).checked = s.autoKeyBackdrop;

  document.querySelectorAll<HTMLButtonElement>('#shape-chips .chip-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.shape === s.shape);
  });
}

// Handle single/multi-PNG uploads OR Lottie .json files
async function handleUploadedFiles(fileList: FileList | File[]): Promise<void> {
  const files = Array.from(fileList);
  const jsonFile = files.find((f) => f.name.toLowerCase().endsWith('.json') || f.type === 'application/json');
  if (jsonFile) {
    try {
      const text = await jsonFile.text();
      const parsed = JSON.parse(text) as unknown;
      const clip = parseLottieJson(parsed, jsonFile.name.replace(/\.json$/i, ''));
      customClips = [clip, ...customClips].slice(0, 3);
      activeClipId = clip.id;
      renderLottieClipPills();
      if (heroMode !== 'lottie') {
        setHeroMode('lottie');
      } else {
        selectLottieClip(clip.id);
      }
      showToast(`Loaded Lottie JSON: ${clip.label}`);
    } catch {
      showToast('Could not parse Lottie .json file.');
    }
    return;
  }

  const validFiles = files.filter((f) => f.type.startsWith('image/'));
  if (validFiles.length === 0) {
    showToast('Please choose PNG/WebP/SVG/JPEG images or a Lottie .json file.');
    return;
  }

  // Smart paired detection: dropping e.g. hero.png + hero-depth.png binds both!
  const depthRegex = /(depth|zmap|height|disp|bump)/i;
  if (validFiles.length >= 2) {
    const depthCandidate = validFiles.find((f) => depthRegex.test(f.name));
    const colorCandidate = validFiles.find((f) => f !== depthCandidate);
    if (depthCandidate && colorCandidate) {
      const colorUrl = URL.createObjectURL(colorCandidate);
      const depthUrl = URL.createObjectURL(depthCandidate);
      const cleanName = colorCandidate.name.replace(/\.[^/.]+$/, '').slice(0, 18) || 'Custom PNG';
      const item: ArtworkAsset = {
        id: `upload-${Date.now()}-pair`,
        label: cleanName,
        archetype: 'Paired Color + Depth PNG',
        pngUrl: colorUrl,
      };
      customUploads = [item, ...customUploads].slice(0, 5);
      activeArtworkId = item.id;
      activeDepthPreset = 'custom';
      customDepthSourceLabel = depthCandidate.name;
      renderArtworkPills();
      if (heroMode !== 'png') setHeroMode('png');
      await heroVoxel.updateSettings({ depthElevation: 0.88, depthMode: 'depth-map' });
      await heroVoxel.loadWithDepthMap(colorUrl, depthUrl, true);
      syncStudioFromEngine();
      showToast(`Paired Color + 3D Depth: ${cleanName}`);
      return;
    }
  }

  const added: ArtworkAsset[] = validFiles.map((file, idx) => {
    const url = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 18) || 'Custom PNG';
    return {
      id: `upload-${Date.now()}-${idx}`,
      label: cleanName,
      archetype: 'Uploaded PNG',
      pngUrl: url,
    };
  });

  customUploads = [...added, ...customUploads].slice(0, 5);
  const all = getAllArtworks();
  const firstNewIndex = artworks.length;
  activeArtworkId = all[firstNewIndex].id;
  renderArtworkPills();

  if (heroMode !== 'png') {
    heroMode = 'png';
    modeTabPng.classList.add('is-active');
    modeTabPng.setAttribute('aria-selected', 'true');
    modeTabLottie.classList.remove('is-active');
    modeTabLottie.setAttribute('aria-selected', 'false');
    modeTabText.classList.remove('is-active');
    modeTabText.setAttribute('aria-selected', 'false');
    pngControlsWrap.hidden = false;
    lottieControlsWrap.hidden = true;
    textControlsWrap.hidden = true;
  }

  heroVoxel.setSequence(
    all.map((a) => a.pngUrl),
    {
      interval: carouselIntervalSec,
      autoplay: heroVoxel.carouselRunning || added.length > 1,
      startIndex: firstNewIndex,
      animateFirst: true,
    },
  );
  syncCarouselUI();

  if (added.length > 1) {
    showToast(`Added ${added.length} PNGs to morph carousel`);
  } else {
    showToast(`Morphed into ${added[0].label}`);
  }
}

function setupDragAndDrop(): void {
  const prevent = (e: DragEvent): void => {
    e.preventDefault();
    e.stopPropagation();
  };

  heroDropzone.addEventListener('dragenter', (e) => {
    prevent(e);
    heroDropzone.classList.add('is-dragover');
  });
  heroDropzone.addEventListener('dragover', (e) => {
    prevent(e);
    heroDropzone.classList.add('is-dragover');
  });
  heroDropzone.addEventListener('dragleave', (e) => {
    prevent(e);
    if (!heroDropzone.contains(e.relatedTarget as Node)) {
      heroDropzone.classList.remove('is-dragover');
    }
  });
  heroDropzone.addEventListener('drop', (e) => {
    prevent(e);
    heroDropzone.classList.remove('is-dragover');
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) void handleUploadedFiles(files);
  });
}

function setupShowcase(): void {
  // Deck cards — upgrade to generated Know Thyself UI Lottie emblems when available
  const deckVenus = document.getElementById('deck-venus') as VoxelArtElement;
  const deckMars = document.getElementById('deck-mars') as VoxelArtElement;
  const deckBoth = document.getElementById('deck-both') as VoxelArtElement;

  deckVenus.setAttribute('src', microIcons.venus);
  deckMars.setAttribute('src', microIcons.mars);
  deckBoth.setSequence([microIcons.both, microIcons.venus, microIcons.mars], {
    interval: 5.0,
    autoplay: !prefersReducedMotion,
    startIndex: 0,
  });

  void Promise.all([
    fetchLottiePayload('/know-thyself/ui/deck-venus.json'),
    fetchLottiePayload('/know-thyself/ui/deck-mars.json'),
    fetchLottiePayload('/know-thyself/ui/deck-both.json'),
  ])
    .then(([venusLottie, marsLottie, bothLottie]) => {
      deckVenus.loadLottieJson(venusLottie, {
        name: 'Venus Deck',
        trigger: 'hover',
        speed: 1.0,
        autoplay: false,
      });
      deckMars.loadLottieJson(marsLottie, {
        name: 'Mars Deck',
        trigger: 'hover',
        speed: 1.0,
        autoplay: false,
      });
      deckBoth.loadLottieJson(bothLottie, {
        name: 'Both Decks',
        trigger: 'loop',
        speed: 0.85,
        autoplay: !prefersReducedMotion,
      });
    })
    .catch(() => {
      // keep micro-icon fallback
    });

  document.querySelectorAll<HTMLElement>('[data-bloom-child]').forEach((card) => {
    const child = card.querySelector('voxel-art') as VoxelArtElement | null;
    card.addEventListener('pointerenter', () => child?.kineticPlayer.setHovered(true));
    card.addEventListener('pointerleave', () => child?.kineticPlayer.setHovered(false));
    card.addEventListener('click', () => {
      child?.triggerBloom(0.5, 0.5);
    });
  });

  // Lottie-Inspired Kinetic Micro-Interactions showcase
  const hoverVoxel = document.getElementById('kinetic-hover-voxel') as VoxelArtElement;
  const clickVoxel = document.getElementById('kinetic-click-voxel') as VoxelArtElement;
  const loopVoxel = document.getElementById('kinetic-loop-voxel') as VoxelArtElement;

  const mothClip = builtinClips.find((c) => c.id === 'eclipse-moth') ?? builtinClips[1];
  const eyeClip = builtinClips.find((c) => c.id === 'oracle-blink') ?? builtinClips[0];
  const astrolabeClip = builtinClips.find((c) => c.id === 'astrolabe-orbit') ?? builtinClips[2];

  hoverVoxel.setKineticClip(mothClip, { trigger: 'hover', speed: 1.0, autoplay: false });
  clickVoxel.setKineticClip(eyeClip, { trigger: 'click', speed: 1.1, autoplay: false });
  loopVoxel.setKineticClip(astrolabeClip, {
    trigger: 'loop',
    speed: 0.9,
    autoplay: !prefersReducedMotion,
  });

  const hoverCard = document.getElementById('kinetic-hover-card')!;
  hoverCard.addEventListener('pointerenter', () => hoverVoxel.kineticPlayer.setHovered(true));
  hoverCard.addEventListener('pointerleave', () => hoverVoxel.kineticPlayer.setHovered(false));
  hoverCard.addEventListener('focus', () => hoverVoxel.kineticPlayer.setHovered(true));
  hoverCard.addEventListener('blur', () => hoverVoxel.kineticPlayer.setHovered(false));

  const clickCard = document.getElementById('kinetic-click-card')!;
  clickCard.addEventListener('click', () => {
    clickVoxel.triggerBloom(0.5, 0.5);
    clickVoxel.kineticPlayer.triggerOnce();
  });

  // Know Thyself 28-Card Asset Pack Gallery + Filter Controls
  setupKnowThyselfGallery();

  // Quiz micro-icons
  (document.getElementById('micro-crown') as VoxelArtElement).setAttribute('src', microIcons.crown);
  (document.getElementById('micro-incense') as VoxelArtElement).setAttribute('src', microIcons.incense);
  (document.getElementById('micro-venus') as VoxelArtElement).setAttribute('src', microIcons.venus);

  document.querySelectorAll<HTMLButtonElement>('#quiz-list .quiz-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#quiz-list .quiz-pill').forEach((p) => p.classList.remove('is-selected'));
      pill.classList.add('is-selected');
      const v = pill.querySelector('voxel-art') as VoxelArtElement | null;
      v?.triggerBloom(0.5, 0.5);
    });
  });

  if (showcaseVoxelText) {
    const showcasePhrases: Array<{
      text: string;
      font: PixelFontId;
      palette: TextPaletteId;
      pixelScale: number;
    }> = [
      { text: 'KNOW\nTHYSELF', font: 'oracle-serif', palette: 'oracle-gold', pixelScale: 2 },
      { text: 'THE\nORACLE', font: 'oracle-serif', palette: 'celestial', pixelScale: 2 },
      { text: 'TRIPPY\n.CH', font: 'pixel-grotesk', palette: 'ember', pixelScale: 2 },
      { text: 'FLOW\nSTATE', font: 'arcade-bold', palette: 'flowstate', pixelScale: 2 },
    ];
    let showcasePhraseIdx = 0;
    document.getElementById('voxel-text-showcase')?.addEventListener('click', () => {
      showcasePhraseIdx = (showcasePhraseIdx + 1) % showcasePhrases.length;
      const next = showcasePhrases[showcasePhraseIdx];
      showcaseVoxelText.morphToText(next.text, {
        font: next.font,
        palette: next.palette,
        pixelScale: next.pixelScale,
      });
      showcaseVoxelText.triggerBloom(0.5, 0.5);
      if (typographyCaption) {
        const meta = PIXEL_FONT_LIST.find((f) => f.id === next.font);
        typographyCaption.textContent = `${meta?.label ?? next.font} · ${meta?.cellSpec ?? 'Pixel grid'} · Click to morph`;
      }
    });
  }

  // Interactive 3D Depth Map & Z-Axis Animation showcase
  if (showcaseDepthVoxel) {
    let scDepthPreset: Exclude<DepthMapPresetId, 'none'> = 'orb-sphere';
    let scAnimMode: DepthAnimationMode = 'parallax-wave';

    const applyShowcaseDepth = (preset: Exclude<DepthMapPresetId, 'none'>): void => {
      scDepthPreset = preset;
      const grid = preset === 'auto-3d' ? null : createProceduralDepthGrid(preset, 96);
      if (grid) {
        void showcaseDepthVoxel.loadWithDepthMap(artworks[0].pngUrl, grid, false);
      } else {
        void showcaseDepthVoxel.clearDepthMap().then(() =>
          showcaseDepthVoxel.updateSettings({ depthMode: 'depth-map', depthElevation: 0.9 }),
        );
      }
      if (showcaseDepthPreview) {
        void renderDepthSourceToCanvas(grid, showcaseDepthPreview, false, 'luma');
      }
    };

    applyShowcaseDepth('orb-sphere');

    document.querySelectorAll<HTMLButtonElement>('#showcase-depth-presets [data-sc-depth]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextPreset = btn.dataset.scDepth as Exclude<DepthMapPresetId, 'none'>;
        document
          .querySelectorAll('#showcase-depth-presets .morph-pill')
          .forEach((p) => p.classList.remove('is-active'));
        btn.classList.add('is-active');
        applyShowcaseDepth(nextPreset);
        showcaseDepthVoxel.triggerBloom(0.5, 0.5);
      });
    });

    document.querySelectorAll<HTMLButtonElement>('#showcase-depth-anims [data-sc-anim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        scAnimMode = btn.dataset.scAnim as DepthAnimationMode;
        document
          .querySelectorAll('#showcase-depth-anims .morph-pill')
          .forEach((p) => p.classList.remove('is-active'));
        btn.classList.add('is-active');
        void showcaseDepthVoxel.updateSettings({
          depthAnimation: scAnimMode,
          zMotion: scAnimMode === 'relief' ? 0.45 : 1.15,
        });
        showcaseDepthVoxel.triggerBloom(0.5, 0.5);
      });
    });

    document.getElementById('btn-depth-to-hero')?.addEventListener('click', () => {
      void (async () => {
        await heroVoxel.updateSettings({
          depthElevation: 0.92,
          depthAnimation: scAnimMode,
          zMotion: 1.15,
          tiltStrength: 0.9,
        });
        await applyHeroDepthPreset(scDepthPreset, true);
        heroVoxel.triggerBloom(0.5, 0.5);
        document.getElementById('hero-dropzone')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast(`Applied ${scDepthPreset} 3D depth (${scAnimMode}) to Hero`);
      })();
    });
  }
}

function setupControls(): void {
  // Pause / Play
  btnPause.addEventListener('click', () => {
    isPaused = !isPaused;
    if (isPaused) {
      heroVoxel.pause();
      pauseLabel.textContent = 'Play';
      btnPause.querySelector('.btn-icon')!.textContent = '▶';
    } else {
      heroVoxel.play();
      pauseLabel.textContent = 'Pause';
      btnPause.querySelector('.btn-icon')!.textContent = '❚❚';
    }
  });

  // Calm Mode
  btnCalm.addEventListener('click', () => {
    const isCurrentlyCalm = heroVoxel.engine.settings.preset === 'calm';
    applyPreset(isCurrentlyCalm ? lastNonCalmPreset : 'calm');
  });

  // Studio Drawer
  const setStudioOpen = (open: boolean): void => {
    studioDrawer.hidden = !open;
    btnStudioToggle.setAttribute('aria-expanded', String(open));
    btnStudioToggle.classList.toggle('is-active', open);
  };
  btnStudioToggle.addEventListener('click', () => setStudioOpen(studioDrawer.hidden));
  btnStudioClose.addEventListener('click', () => setStudioOpen(false));

  // Upload buttons
  const openPicker = (): void => hiddenFileInput.click();
  document.getElementById('btn-upload-top')!.addEventListener('click', openPicker);
  document.getElementById('btn-drop-cta')!.addEventListener('click', openPicker);
  document.getElementById('btn-studio-upload')!.addEventListener('click', openPicker);
  hiddenFileInput.addEventListener('change', () => {
    if (hiddenFileInput.files && hiddenFileInput.files.length > 0) {
      void handleUploadedFiles(hiddenFileInput.files);
    }
    hiddenFileInput.value = '';
  });

  // Mode switcher & Lottie timeline & Voxel Text controls
  modeTabPng.addEventListener('click', () => setHeroMode('png'));
  modeTabLottie.addEventListener('click', () => setHeroMode('lottie'));
  modeTabText.addEventListener('click', () => setHeroMode('text'));

  let textDebounceTimer = 0;
  voxelTextInput.addEventListener('input', () => {
    clearTimeout(textDebounceTimer);
    textDebounceTimer = window.setTimeout(() => {
      if (heroMode === 'text') {
        applyHeroText(true);
      }
    }, 260);
  });

  const onTextSelectChange = (): void => {
    if (heroMode === 'text') {
      applyHeroText(true);
    }
  };
  textFontSelect.addEventListener('change', onTextSelectChange);
  textPaletteSelect.addEventListener('change', onTextSelectChange);
  textScaleSelect.addEventListener('change', onTextSelectChange);

  btnLottiePlay.addEventListener('click', () => {
    if (heroVoxel.kineticPlayer.isPlaying) {
      heroVoxel.pauseKinetic();
    } else {
      heroVoxel.playKinetic();
    }
    syncLottieUI();
  });

  lottieScrubber.addEventListener('pointerdown', () => {
    isScrubbingLottie = true;
  });
  window.addEventListener('pointerup', () => {
    isScrubbingLottie = false;
  });
  lottieScrubber.addEventListener('input', () => {
    heroVoxel.pauseKinetic();
    heroVoxel.seekKinetic(Number(lottieScrubber.value));
    syncLottieUI();
  });

  lottieTriggerSelect.addEventListener('change', () => {
    heroVoxel.kineticPlayer.setTrigger(lottieTriggerSelect.value as LottieTriggerMode);
    syncLottieUI();
  });

  lottieSpeedSelect.addEventListener('change', () => {
    heroVoxel.kineticPlayer.setSpeed(Number(lottieSpeedSelect.value));
  });

  // Carousel transport + Studio carousel controls
  const toggleCarousel = (force?: boolean): void => {
    const next = force ?? !heroVoxel.carouselRunning;
    if (next) heroVoxel.startCarousel();
    else heroVoxel.stopCarousel();
    syncCarouselUI();
  };

  btnCarouselPrev.addEventListener('click', () => {
    void heroVoxel.prevSlide();
  });
  btnCarouselNext.addEventListener('click', () => {
    void heroVoxel.nextSlide();
  });
  btnCarouselToggle.addEventListener('click', () => toggleCarousel());
  ctrlCarouselAuto.addEventListener('change', () => toggleCarousel(ctrlCarouselAuto.checked));

  ctrlCarouselInterval.addEventListener('input', () => {
    carouselIntervalSec = Number(ctrlCarouselInterval.value);
    outCarouselInterval.textContent = `${carouselIntervalSec.toFixed(1)}s`;
    heroVoxel.setAttribute('interval', String(carouselIntervalSec));
  });

  window.addEventListener('keydown', (e) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    if (e.key === 'ArrowRight') {
      void heroVoxel.nextSlide();
    } else if (e.key === 'ArrowLeft') {
      void heroVoxel.prevSlide();
    }
  });

  // Workbench Exports: Separate Color PNG, Depth PNG, 3D Lottie JSON, or Complete Kit
  const triggerDownload = (href: string, filename: string): void => {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    a.click();
  };

  const getActiveAssetSlug = (): string =>
    heroMode === 'lottie' ? activeClipId : heroMode === 'text' ? 'voxel-text' : activeArtworkId;

  const exportColorPng = (): void => {
    const slug = getActiveAssetSlug();
    if (heroMode === 'lottie') {
      triggerDownload(heroVoxel.kineticPlayer.getColorCanvas().toDataURL('image/png'), `${slug}-color.png`);
    } else if (heroMode === 'text') {
      triggerDownload(heroVoxel.exportSnapshot(), `${slug}-color.png`);
    } else {
      const current = getAllArtworks().find((a) => a.id === activeArtworkId) ?? artworks[0];
      triggerDownload(current.pngUrl, `${current.id}.png`);
    }
  };

  const exportDepthPng = async (): Promise<void> => {
    const slug = getActiveAssetSlug();
    const s = heroVoxel.engine.settings;
    if (heroMode === 'lottie' && heroVoxel.kineticPlayer.hasActive3DDepth()) {
      triggerDownload(heroVoxel.kineticPlayer.getDepthCanvas().toDataURL('image/png'), `${slug}-depth.png`);
      return;
    }
    const url = await exportDepthSourceToPngDataUrl(
      heroVoxel.engine.getDepthMap(),
      heroVoxel.engine.getCurrentSource(),
      s.invertDepth,
      s.depthChannel,
      256,
    );
    triggerDownload(url, `${slug}-depth.png`);
  };

  const exportLottie3DFile = (): void => {
    const clip = getAllClips().find((c) => c.id === activeClipId) ?? builtinClips[0];
    const doc = clip.exportLottie3DJson?.() ?? create3DLottieDoc(clip.id);
    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, `${clip.id}-3d-lottie.json`);
    URL.revokeObjectURL(url);
  };

  document.getElementById('btn-export-color-png')!.addEventListener('click', () => {
    exportColorPng();
    showToast('Saved Color PNG');
  });

  document.getElementById('btn-export-depth-png')!.addEventListener('click', () => {
    void exportDepthPng().then(() => showToast('Saved grayscale 3D Depth PNG'));
  });

  document.getElementById('btn-export-lottie-json')!.addEventListener('click', () => {
    exportLottie3DFile();
    showToast('Saved Bodymovin ddd:1 3D Lottie .json');
  });

  document.getElementById('btn-export-asset-kit')!.addEventListener('click', () => {
    void (async () => {
      const slug = getActiveAssetSlug();
      exportColorPng();
      await exportDepthPng();
      const sceneBlob = new Blob([JSON.stringify(buildSceneJson(), null, 2)], {
        type: 'application/json',
      });
      const sceneUrl = URL.createObjectURL(sceneBlob);
      triggerDownload(sceneUrl, `${slug}-webflow.json`);
      URL.revokeObjectURL(sceneUrl);
      if (heroMode === 'lottie') {
        exportLottie3DFile();
      }
      showToast('Exported Color PNG + Depth PNG + Scene JSON kit');
    })();
  });

  // Auto-key toggle
  const autoKeyCtrl = document.getElementById('ctrl-auto-key') as HTMLInputElement;
  autoKeyCtrl.addEventListener('change', () => {
    void heroVoxel.updateSettings({ autoKeyBackdrop: autoKeyCtrl.checked });
  });

  // Shape chips
  document.querySelectorAll<HTMLButtonElement>('#shape-chips .chip-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const shape = btn.dataset.shape as VoxelShape;
      void heroVoxel.updateSettings({ shape });
      syncStudioFromEngine();
    });
  });

  // Depth mode
  const depthSelect = document.getElementById('ctrl-depth-mode') as HTMLSelectElement;
  depthSelect.addEventListener('change', () => {
    const nextMode = depthSelect.value as DepthMode;
    const patch: { depthMode: DepthMode; depthElevation?: number } = { depthMode: nextMode };
    if (nextMode === 'depth-map' && heroVoxel.engine.settings.depthElevation < 0.08) {
      patch.depthElevation = 0.78;
      if (activeDepthPreset === 'none') activeDepthPreset = 'auto-3d';
    }
    void heroVoxel.updateSettings(patch).then(() => syncStudioFromEngine());
  });

  // 3D Depth Map & Z-Axis Animation controls in Studio
  document.getElementById('btn-upload-depth-map')!.addEventListener('click', () => {
    hiddenDepthInput.click();
  });

  hiddenDepthInput.addEventListener('change', () => {
    const file = hiddenDepthInput.files?.[0];
    hiddenDepthInput.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    activeDepthPreset = 'custom';
    customDepthSourceLabel = file.name;
    void heroVoxel.setDepthMap(url, { elevation: Math.max(0.85, heroVoxel.engine.settings.depthElevation) }).then(() => {
      syncStudioFromEngine();
      showToast(`Loaded 3D depth map: ${file.name}`);
    });
  });

  document.getElementById('btn-clear-depth-map')!.addEventListener('click', () => {
    void applyHeroDepthPreset('none');
    showToast('Cleared 3D depth map');
  });

  document.querySelectorAll<HTMLButtonElement>('#depth-map-presets [data-depth-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.depthPreset as DepthMapPresetId;
      void applyHeroDepthPreset(id, true);
    });
  });

  ctrlDepthAnim.addEventListener('change', () => {
    void heroVoxel.updateSettings({ depthAnimation: ctrlDepthAnim.value as DepthAnimationMode });
  });

  ctrlInvertDepth.addEventListener('change', () => {
    void heroVoxel.updateSettings({ invertDepth: ctrlInvertDepth.checked }).then(() => {
      syncAssetPreviews();
    });
  });

  // Sliders
  const bindSlider = (
    id: string,
    outId: string,
    fmt: (v: number) => string,
    apply: (v: number) => void,
  ): void => {
    const input = document.getElementById(id) as HTMLInputElement;
    const out = document.getElementById(outId)!;
    input.addEventListener('input', () => {
      const val = Number(input.value);
      out.textContent = fmt(val);
      apply(val);
    });
  };

  bindSlider('ctrl-res', 'out-res', (v) => String(v), (v) => void heroVoxel.updateSettings({ resolution: v }));
  bindSlider('ctrl-depth', 'out-depth', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ depthScale: v }));
  bindSlider('ctrl-gap', 'out-gap', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ gap: v }));
  bindSlider('ctrl-spec', 'out-spec', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ specular: v }));
  bindSlider('ctrl-tilt', 'out-tilt', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ tiltStrength: v }));
  bindSlider('ctrl-anim-speed', 'out-anim-speed', (v) => `${v.toFixed(2)}×`, (v) => void heroVoxel.updateSettings({ animationSpeed: v }));
  bindSlider('ctrl-smoothness', 'out-smoothness', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ smoothness: v }));
  bindSlider('ctrl-speed', 'out-speed', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ flowSpeed: v }));
  bindSlider('ctrl-swirl', 'out-swirl', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ swirl: v }));
  bindSlider('ctrl-linger', 'out-linger', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ linger: v }));
  bindSlider('ctrl-dust', 'out-dust', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ stardust: v }));
  bindSlider('ctrl-morph', 'out-morph', (v) => `${v.toFixed(2)}s`, (v) => void heroVoxel.updateSettings({ morphDuration: v }));
  bindSlider('ctrl-wake', 'out-wake', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ motionWake: v }));
  bindSlider(
    'ctrl-depth-elev',
    'out-depth-elev',
    (v) => v.toFixed(2),
    (v) => {
      if (v > 0.05 && activeDepthPreset === 'none') {
        activeDepthPreset = 'auto-3d';
        document.querySelectorAll<HTMLButtonElement>('#depth-map-presets .morph-pill').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.depthPreset === activeDepthPreset);
        });
      }
      void heroVoxel.updateSettings({ depthElevation: v });
    },
  );
  bindSlider('ctrl-z-motion', 'out-z-motion', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ zMotion: v }));

  // Quick actions
  document.getElementById('btn-bloom')!.addEventListener('click', () => {
    heroVoxel.triggerBloom(0.5, 0.5);
  });

  document.getElementById('btn-morph-next')!.addEventListener('click', () => {
    void heroVoxel.nextSlide();
  });

  document.getElementById('btn-snapshot')!.addEventListener('click', () => {
    const url = heroVoxel.exportSnapshot();
    const a = document.createElement('a');
    a.href = url;
    a.download = `voxel-${activeArtworkId}.png`;
    a.click();
    showToast('Saved voxel snapshot PNG');
  });

  document.getElementById('btn-copy-snippet')!.addEventListener('click', async () => {
    const s = heroVoxel.engine.settings;
    const textOpts = getActiveTextOptions();
    const escapedText = textOpts.text.replace(/\n/g, '\\n').replace(/"/g, '&quot;');
    const sourcePart =
      heroMode === 'text'
        ? `text="${escapedText}" font="${textOpts.font}" palette="${textOpts.palette}" pixel-scale="${textOpts.pixelScale}"`
        : heroVoxel.carouselRunning
          ? `sequence="frame-1.png,frame-2.png,frame-3.png" autoplay interval="${carouselIntervalSec}"`
          : `src="your-art.png"`;
    const depthAttrs =
      s.depthElevation > 0.05 || heroVoxel.engine.getDepthMap()
        ? ` depth-elevation="${s.depthElevation.toFixed(2)}" depth-animation="${s.depthAnimation}" z-motion="${s.zMotion.toFixed(2)}"${s.invertDepth ? ' invert-depth' : ''}${heroVoxel.engine.getDepthMap() ? ' depth-map="your-depth-map.png"' : ''}`
        : '';
    const calmAttrs = ` speed="${s.animationSpeed.toFixed(2)}" smoothness="${s.smoothness.toFixed(2)}"`;
    const snippet = `<voxel-art ${sourcePart} preset="${s.preset}" shape="${s.shape}" depth-mode="${s.depthMode}" resolution="${s.resolution}"${calmAttrs}${depthAttrs}${heroMode !== 'text' && s.autoKeyBackdrop ? ' auto-key' : ''}></voxel-art>`;
    const ok = await copyTextToClipboard(snippet);
    showToast(ok ? 'Copied <voxel-art> HTML snippet' : snippet);
  });

  // Fast & easy JSON Copy + View / Edit modal
  const copyCurrentJson = async (): Promise<void> => {
    const formatted = JSON.stringify(buildSceneJson(), null, 2);
    const ok = await copyTextToClipboard(formatted);
    showToast(ok ? 'Copied WebFlowEngine JSON' : 'Copy failed — open View / Edit JSON');
  };

  document.getElementById('btn-copy-json-top')!.addEventListener('click', () => {
    void copyCurrentJson();
  });
  document.getElementById('btn-copy-json-studio')!.addEventListener('click', () => {
    void copyCurrentJson();
  });

  document.getElementById('btn-view-json')!.addEventListener('click', () => {
    jsonPreview.value = JSON.stringify(buildSceneJson(), null, 2);
    if (typeof jsonDialog.showModal === 'function') {
      jsonDialog.showModal();
    } else {
      jsonDialog.setAttribute('open', '');
    }
  });

  document.getElementById('btn-json-close')!.addEventListener('click', () => {
    jsonDialog.close?.();
    jsonDialog.removeAttribute('open');
  });

  // Light dismiss on dialog backdrop click
  jsonDialog.addEventListener('click', (e) => {
    if (e.target === jsonDialog) {
      jsonDialog.close?.();
      jsonDialog.removeAttribute('open');
    }
  });

  document.getElementById('btn-copy-mcp-studio')!.addEventListener('click', async () => {
    const mcpConfig = {
      mcpServers: {
        webflow: {
          command: 'npx',
          args: ['-y', 'github:menschenkreis/WebFlowEngine'],
        },
      },
    };
    const ok = await copyTextToClipboard(JSON.stringify(mcpConfig, null, 2));
    showToast(ok ? 'Copied WebFlowEngine MCP config' : 'Copy failed');
  });

  document.getElementById('btn-json-modal-copy')!.addEventListener('click', async () => {
    const ok = await copyTextToClipboard(jsonPreview.value);
    showToast(ok ? 'Copied WebFlowEngine JSON' : 'Select and copy from box');
  });

  document.getElementById('btn-json-modal-handover')!.addEventListener('click', async () => {
    const s = heroVoxel.engine.settings;
    const textOpts = getActiveTextOptions();
    const depthAttrs =
      s.depthElevation > 0.05 || heroVoxel.engine.getDepthMap()
        ? ` depth-elevation="${s.depthElevation.toFixed(2)}" depth-animation="${s.depthAnimation}" z-motion="${s.zMotion.toFixed(2)}"${heroVoxel.engine.getDepthMap() ? ' depth-map="./cards/venus/witch-depth.png"' : ''}`
        : '';
    const embedTag =
      heroMode === 'text'
        ? `<voxel-art text="${textOpts.text.replace(/\n/g, '\\n').replace(/"/g, '&quot;')}" font="${textOpts.font}" palette="${textOpts.palette}" pixel-scale="${textOpts.pixelScale}" preset="${s.preset}" shape="${s.shape}" depth-mode="${s.depthMode}" resolution="${s.resolution}"${depthAttrs}></voxel-art>`
        : `<voxel-art src="./cards/venus/witch.png" preset="${s.preset}" shape="${s.shape}" depth-mode="${s.depthMode}" resolution="${s.resolution}"${depthAttrs}></voxel-art>`;
    const handover = [
      '# WebFlowEngine Asset Handover',
      '',
      '1. Drop `webflow-engine.js` (or run MCP tool `webflow_export_handover`) into your target project.',
      '2. Load `<script type="module" src="./webflow-engine.js"></script>` (auto-registers `<voxel-art>`).',
      '3. Embed the element:',
      '```html',
      embedTag,
      '```',
      '',
      '## Scene / Animation JSON',
      '```json',
      jsonPreview.value,
      '```',
    ].join('\n');
    const ok = await copyTextToClipboard(handover);
    showToast(ok ? 'Copied Agent Handover bundle' : 'Copy failed');
  });

  document.getElementById('btn-json-modal-download')!.addEventListener('click', () => {
    const blob = new Blob([jsonPreview.value], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slug = heroMode === 'lottie' ? activeClipId : heroMode === 'text' ? 'voxel-text' : activeArtworkId;
    a.download = `webflow-${slug}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded .json');
  });

  document.getElementById('btn-json-modal-apply')!.addEventListener('click', async () => {
    try {
      await applySceneJsonText(jsonPreview.value);
      jsonDialog.close?.();
      jsonDialog.removeAttribute('open');
    } catch {
      showToast('Invalid JSON — check syntax and try again');
    }
  });
}

function loadDeckIntoHero(filter: 'venus' | 'mars' | 'all'): void {
  if (!ktManifest) return;
  const cards =
    filter === 'all' ? ktManifest.cards : ktManifest.cards.filter((c) => c.deck === filter);
  if (cards.length === 0) return;

  activeDeckAssets = cards.map((c) => ({
    id: `${c.deck}-${c.id}`,
    label: c.title,
    archetype: c.tagline,
    pngUrl: assetUrl(c.cardPng),
  }));
  activeArtworkId = activeDeckAssets[0].id;

  if (heroMode !== 'png') {
    heroMode = 'png';
    modeTabPng.classList.add('is-active');
    modeTabPng.setAttribute('aria-selected', 'true');
    modeTabLottie.classList.remove('is-active');
    modeTabLottie.setAttribute('aria-selected', 'false');
    modeTabText.classList.remove('is-active');
    modeTabText.setAttribute('aria-selected', 'false');
    pngControlsWrap.hidden = false;
    lottieControlsWrap.hidden = true;
    textControlsWrap.hidden = true;
  }

  renderArtworkPills();
  heroVoxel.setSequence(
    activeDeckAssets.map((a) => a.pngUrl),
    {
      interval: carouselIntervalSec,
      autoplay: !prefersReducedMotion,
      startIndex: 0,
      animateFirst: true,
    },
  );
  syncCarouselUI();
  document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' });
  showToast(`Loaded ${cards.length} ${filter === 'all' ? 'Know Thyself' : filter} cards into carousel`);
}

function renderKnowThyselfGallery(): void {
  ktGalleryObserver?.disconnect();
  ktGalleryObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        const loadFn = (el as unknown as { __ktLoad?: () => void }).__ktLoad;
        if (loadFn) {
          loadFn();
          delete (el as unknown as { __ktLoad?: () => void }).__ktLoad;
        }
        ktGalleryObserver?.unobserve(el);
      }
    },
    { rootMargin: '260px' },
  );

  oracleGallery.innerHTML = '';
  if (!ktManifest) return;

  if (ktFilter === 'ui') {
    for (const emb of ktManifest.uiEmblems) {
      const card = document.createElement('article');
      card.className = 'oracle-card';

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'oracle-card-trigger';

      const stage = document.createElement('div');
      stage.className = 'oracle-card-stage';
      const badge = document.createElement('span');
      badge.className = 'kt-deck-badge is-ui';
      badge.textContent = 'UI Emblem';

      const voxel = document.createElement('voxel-art') as VoxelArtElement;
      voxel.setAttribute('resolution', '48');
      voxel.setAttribute('preset', emb.voxel.preset);
      voxel.setAttribute('shape', emb.voxel.shape);
      voxel.setAttribute('stardust', '0.22');
      stage.append(voxel, badge);

      const title = document.createElement('h4');
      title.className = 'oracle-card-title';
      title.textContent = emb.title;

      const sub = document.createElement('span');
      sub.className = 'oracle-card-sub';
      sub.textContent = emb.tagline;

      trigger.append(stage, title, sub);
      trigger.addEventListener('click', async () => {
        try {
          const raw = await fetchLottiePayload(emb.lottieJson);
          if (heroMode !== 'lottie') setHeroMode('lottie');
          const clip = heroVoxel.loadLottieJson(raw, {
            name: emb.title,
            trigger: 'loop',
            speed: 1.0,
            autoplay: true,
          });
          customClips = [clip, ...customClips.filter((c) => c.label !== clip.label)].slice(0, 4);
          activeClipId = clip.id;
          renderLottieClipPills();
          syncLottieUI();
          document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' });
        } catch {
          showToast('Could not load UI emblem JSON');
        }
      });

      const footer = document.createElement('div');
      footer.className = 'oracle-card-footer';
      const tag = document.createElement('span');
      tag.className = 'card-asset-tag';
      tag.textContent = 'Lottie · 5.7.4';
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'card-json-btn';
      copyBtn.textContent = '{ } JSON';
      copyBtn.addEventListener('click', async () => {
        try {
          const lottiePayload = await fetchLottiePayload(emb.lottieJson);
          const payload = { engine: 'WebFlowEngine', ...emb, lottie: lottiePayload };
          const ok = await copyTextToClipboard(JSON.stringify(payload, null, 2));
          showToast(ok ? `Copied ${emb.title} JSON` : 'Copy failed');
        } catch {
          showToast('Failed to fetch JSON');
        }
      });
      footer.append(tag, copyBtn);

      card.append(trigger, footer);
      oracleGallery.appendChild(card);

      (card as unknown as { __ktLoad?: () => void }).__ktLoad = () => {
        void fetchLottiePayload(emb.lottieJson).then((raw) => {
          voxel.loadLottieJson(raw, {
            name: emb.title,
            trigger: 'loop',
            speed: 0.95,
            autoplay: !prefersReducedMotion,
          });
        });
      };
      ktGalleryObserver.observe(card);
    }
    return;
  }

  const cards =
    ktFilter === 'all' ? ktManifest.cards : ktManifest.cards.filter((c) => c.deck === ktFilter);

  for (const item of cards) {
    const card = document.createElement('article');
    card.className = 'oracle-card';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'oracle-card-trigger';

    const stage = document.createElement('div');
    stage.className = `oracle-card-stage${ktViewMode === 'png' ? ' is-portrait' : ''}`;
    const badge = document.createElement('span');
    badge.className = `kt-deck-badge${item.deck === 'mars' ? ' is-mars' : ''}`;
    badge.textContent = item.deck;

    const voxel = document.createElement('voxel-art') as VoxelArtElement;
    voxel.setAttribute('resolution', ktViewMode === 'png' ? '50' : '46');
    voxel.setAttribute('preset', item.voxel.preset);
    voxel.setAttribute('shape', item.voxel.shape);
    voxel.setAttribute('stardust', '0.16');
    stage.append(voxel, badge);

    const title = document.createElement('h4');
    title.className = 'oracle-card-title';
    title.textContent = item.title;

    const sub = document.createElement('span');
    sub.className = 'oracle-card-sub';
    sub.textContent = item.tagline;

    trigger.append(stage, title, sub);

    if (ktViewMode === 'lottie') {
      card.addEventListener('pointerenter', () => voxel.kineticPlayer.setHovered(true));
      card.addEventListener('pointerleave', () => voxel.kineticPlayer.setHovered(false));
    }

    trigger.addEventListener('click', async () => {
      if (ktViewMode === 'lottie') {
        try {
          const raw = await fetchLottiePayload(item.lottieJson);
          if (heroMode !== 'lottie') setHeroMode('lottie');
          applyPreset(item.voxel.preset);
          await heroVoxel.updateSettings({
            shape: item.voxel.shape,
            motionWake: item.fluid.motionWake,
          });
          const clip = heroVoxel.loadLottieJson(raw, {
            name: item.title,
            trigger: 'loop',
            speed: 1.0,
            autoplay: true,
          });
          customClips = [clip, ...customClips.filter((c) => c.label !== clip.label)].slice(0, 4);
          activeClipId = clip.id;
          renderLottieClipPills();
          syncLottieUI();
          syncStudioFromEngine();
          document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' });
        } catch {
          showToast('Could not load card Lottie');
        }
      } else {
        activeDeckAssets = [
          {
            id: `${item.deck}-${item.id}`,
            label: item.title,
            archetype: item.tagline,
            pngUrl: assetUrl(item.cardPng),
          },
          ...cards
            .filter((c) => c.id !== item.id)
            .map((c) => ({
              id: `${c.deck}-${c.id}`,
              label: c.title,
              archetype: c.tagline,
              pngUrl: assetUrl(c.cardPng),
            })),
        ];
        activeArtworkId = activeDeckAssets[0].id;
        if (heroMode !== 'png') {
          heroMode = 'png';
          modeTabPng.classList.add('is-active');
          modeTabPng.setAttribute('aria-selected', 'true');
          modeTabLottie.classList.remove('is-active');
          modeTabLottie.setAttribute('aria-selected', 'false');
          pngControlsWrap.hidden = false;
          lottieControlsWrap.hidden = true;
        }
        applyPreset(item.voxel.preset);
        await heroVoxel.updateSettings({
          shape: item.voxel.shape,
          depthMode: item.voxel.depthMode,
        });
        renderArtworkPills();
        heroVoxel.setSequence(
          activeDeckAssets.map((a) => a.pngUrl),
          { interval: carouselIntervalSec, autoplay: !prefersReducedMotion, startIndex: 0, animateFirst: true },
        );
        syncCarouselUI();
        syncStudioFromEngine();
        document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' });
      }
    });

    const footer = document.createElement('div');
    footer.className = 'oracle-card-footer';
    const tag = document.createElement('span');
    tag.className = 'card-asset-tag';
    tag.textContent = ktViewMode === 'png' ? 'PNG 2:3 · Voxel' : 'Lottie · Hover';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'card-json-btn';
    copyBtn.textContent = '{ } JSON';
    copyBtn.title = `Copy ${item.title} WebFlowEngine + Lottie JSON`;
    copyBtn.addEventListener('click', async () => {
      try {
        const lottiePayload = await fetchLottiePayload(item.lottieJson);
        const fullJson = {
          engine: 'WebFlowEngine',
          version: '1.0.0',
          archetype: item.id,
          deck: item.deck,
          title: item.title,
          tagline: item.tagline,
          cardPng: item.cardPng,
          voxel: item.voxel,
          fluid: item.fluid,
          lottie: lottiePayload,
        };
        const ok = await copyTextToClipboard(JSON.stringify(fullJson, null, 2));
        showToast(ok ? `Copied ${item.title} JSON` : 'Copy failed');
      } catch {
        showToast('Failed to load card JSON');
      }
    });

    footer.append(tag, copyBtn);
    card.append(trigger, footer);
    oracleGallery.appendChild(card);

    (card as unknown as { __ktLoad?: () => void }).__ktLoad = () => {
      if (ktViewMode === 'lottie') {
        void fetchLottiePayload(item.lottieJson).then((raw) => {
          voxel.loadLottieJson(raw, {
            name: item.title,
            trigger: 'hover',
            speed: 1.0,
            autoplay: false,
          });
        });
      } else {
        voxel.setAttribute('src', assetUrl(item.cardPng));
      }
    };
    ktGalleryObserver.observe(card);
  }
}

function setupKnowThyselfGallery(): void {
  ktFilterBar.querySelectorAll<HTMLButtonElement>('[data-kt-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ktFilter = btn.dataset.ktFilter as typeof ktFilter;
      ktFilterBar.querySelectorAll('.morph-pill').forEach((p) => p.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderKnowThyselfGallery();
    });
  });

  ktRenderMode.querySelectorAll<HTMLButtonElement>('[data-kt-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ktViewMode = btn.dataset.ktView as typeof ktViewMode;
      ktRenderMode.querySelectorAll('.mode-tab').forEach((t) => {
        const active = t === btn;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderKnowThyselfGallery();
    });
  });

  document.getElementById('btn-morph-venus')?.addEventListener('click', () => loadDeckIntoHero('venus'));
  document.getElementById('btn-morph-mars')?.addEventListener('click', () => loadDeckIntoHero('mars'));
  document.getElementById('btn-morph-all')?.addEventListener('click', () => loadDeckIntoHero('all'));

  void fetch(assetUrl('know-thyself/manifest.json'))
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<KnowThyselfManifest>;
    })
    .then((manifest) => {
      ktManifest = manifest;
      renderKnowThyselfGallery();
    })
    .catch(() => {
      // Fallback: show built-in procedural cards if manifest isn't served
      oracleGallery.innerHTML = '';
      for (const art of artworks.slice(0, 4)) {
        const card = document.createElement('article');
        card.className = 'oracle-card';
        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'oracle-card-trigger';
        const stage = document.createElement('div');
        stage.className = 'oracle-card-stage';
        const voxel = document.createElement('voxel-art') as VoxelArtElement;
        voxel.setAttribute('resolution', '56');
        voxel.setAttribute('src', art.pngUrl);
        stage.appendChild(voxel);
        const title = document.createElement('h4');
        title.className = 'oracle-card-title';
        title.textContent = art.label;
        trigger.append(stage, title);
        card.appendChild(trigger);
        oracleGallery.appendChild(card);
      }
    });
}

// Initialize
heroVoxel.addEventListener('voxelready', (e: Event) => {
  const detail = (e as CustomEvent<{ voxelCount: number; cols: number; rows: number }>).detail;
  voxelStats.textContent = `${detail.voxelCount.toLocaleString()} voxels · ${detail.cols}×${detail.rows} grid`;
  syncColorAssetPreview();
});

heroVoxel.addEventListener('carouselchange', (e: Event) => {
  const detail = (e as CustomEvent<{ index: number; total: number }>).detail;
  const all = getAllArtworks();
  const current = all[detail.index];
  if (current) {
    activeArtworkId = current.id;
    renderArtworkPills();
  }
  syncCarouselUI();
});

heroVoxel.setSequence(
  artworks.map((a) => a.pngUrl),
  {
    interval: carouselIntervalSec,
    autoplay: !prefersReducedMotion,
    startIndex: 0,
  },
);

heroVoxel.kineticPlayer.onProgress = () => {
  if (heroMode === 'lottie') {
    syncLottieUI();
  }
};

let lottiePreviewTick = 0;
window.setInterval(() => {
  if (heroMode === 'png' && heroVoxel.carouselRunning) {
    carouselProgressFill.style.width = `${(heroVoxel.carouselProgress * 100).toFixed(1)}%`;
  } else if (heroMode === 'lottie') {
    const dims = heroVoxel.engine.getGridDimensions();
    if (dims.cols > 0) {
      const tag3D = heroVoxel.kineticPlayer.hasActive3DDepth() ? ' · 3D Z-Path' : '';
      voxelStats.textContent = `${heroVoxel.engine.getVoxelCount().toLocaleString()} voxels · ${dims.cols}×${dims.rows} live Lottie${tag3D}`;
    }
    if (!studioDrawer.hidden && ++lottiePreviewTick % 3 === 0) {
      syncAssetPreviews();
    }
  }
}, 80);

renderArtworkPills();
renderLottieClipPills();
renderTextPhrasePills();
renderPresetPills(heroVoxel.engine.settings.preset);
btnCalm.classList.toggle('is-active', heroVoxel.engine.settings.preset === 'calm');
syncStudioFromEngine();
syncCarouselUI();
setupDragAndDrop();
setupShowcase();
setupControls();
