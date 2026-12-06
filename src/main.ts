import './styles/main.css';
import { getLottieClips } from './artworks/lottieClips';
import { getMicroIcons, getOracleArtworks, type ArtworkAsset } from './artworks/oracleArtworks';
import {
  type KineticClip,
  type LottieTriggerMode,
  parseLottieJson,
  PRESET_LIST,
  registerVoxelArtElement,
  type DepthMode,
  type FlowPresetId,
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
const pngControlsWrap = document.getElementById('png-controls-wrap')!;
const lottieControlsWrap = document.getElementById('lottie-controls-wrap')!;
const lottieClipPills = document.getElementById('lottie-clip-pills')!;
const btnLottiePlay = document.getElementById('btn-lottie-play')!;
const lottiePlayLabel = document.getElementById('lottie-play-label')!;
const lottieScrubber = document.getElementById('lottie-scrubber') as HTMLInputElement;
const lottiePct = document.getElementById('lottie-pct')!;
const lottieTriggerSelect = document.getElementById('lottie-trigger') as HTMLSelectElement;
const lottieSpeedSelect = document.getElementById('lottie-speed') as HTMLSelectElement;
const jsonDialog = document.getElementById('json-dialog') as HTMLDialogElement;
const jsonPreview = document.getElementById('json-preview') as HTMLTextAreaElement;

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

let heroMode: 'png' | 'lottie' = 'png';
let activeArtworkId = artworks[0].id;
let customUploads: ArtworkAsset[] = [];
let customClips: KineticClip[] = [];
let activeClipId = builtinClips[0].id;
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

  return {
    engine: 'WebFlowEngine',
    version: '1.0.0',
    mode: heroMode === 'lottie' ? 'lottie-kinetic' : 'png-carousel',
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
    swirl: typeof fluidCfg.swirl === 'number' ? fluidCfg.swirl : heroVoxel.engine.settings.swirl,
    linger: typeof fluidCfg.linger === 'number' ? fluidCfg.linger : heroVoxel.engine.settings.linger,
    stardust: typeof fluidCfg.stardust === 'number' ? fluidCfg.stardust : heroVoxel.engine.settings.stardust,
    motionWake: typeof fluidCfg.motionWake === 'number' ? fluidCfg.motionWake : heroVoxel.engine.settings.motionWake,
    morphDuration: typeof carouselCfg.morphDurationSec === 'number' ? carouselCfg.morphDurationSec : heroVoxel.engine.settings.morphDuration,
  });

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
  }

  syncStudioFromEngine();
  showToast('Applied WebFlowEngine JSON');
}

function getAllArtworks(): ArtworkAsset[] {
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
  syncLottieUI();
}

function setHeroMode(mode: 'png' | 'lottie'): void {
  if (heroMode === mode) return;
  heroMode = mode;
  const isPng = mode === 'png';
  modeTabPng.classList.toggle('is-active', isPng);
  modeTabPng.setAttribute('aria-selected', String(isPng));
  modeTabLottie.classList.toggle('is-active', !isPng);
  modeTabLottie.setAttribute('aria-selected', String(!isPng));

  pngControlsWrap.hidden = !isPng;
  lottieControlsWrap.hidden = isPng;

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
  } else {
    selectLottieClip(activeClipId);
  }
}

function renderArtworkPills(): void {
  const all = getAllArtworks();
  artworkPills.innerHTML = '';
  for (const item of all) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `morph-pill${item.id === activeArtworkId ? ' is-active' : ''}`;
    btn.textContent = item.label;
    btn.addEventListener('click', () => {
      selectArtwork(item.id);
    });
    artworkPills.appendChild(btn);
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
    pngControlsWrap.hidden = false;
    lottieControlsWrap.hidden = true;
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
  // Deck cards
  (document.getElementById('deck-venus') as VoxelArtElement).setAttribute('src', microIcons.venus);
  (document.getElementById('deck-mars') as VoxelArtElement).setAttribute('src', microIcons.mars);
  const deckBoth = document.getElementById('deck-both') as VoxelArtElement;
  deckBoth.setSequence([microIcons.both, microIcons.venus, microIcons.mars], {
    interval: 5.0,
    autoplay: !prefersReducedMotion,
    startIndex: 0,
  });

  document.querySelectorAll<HTMLElement>('[data-bloom-child]').forEach((card) => {
    card.addEventListener('click', () => {
      const child = card.querySelector('voxel-art') as VoxelArtElement | null;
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

  // Oracle archetype gallery cards
  const showcaseIds = ['the-witch', 'the-poet', 'the-goth', 'eye-mirror'];
  oracleGallery.innerHTML = '';
  for (const id of showcaseIds) {
    const art = artworks.find((a) => a.id === id);
    if (!art) continue;

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'oracle-card';

    const stage = document.createElement('div');
    stage.className = 'oracle-card-stage';
    const voxel = document.createElement('voxel-art') as VoxelArtElement;
    voxel.setAttribute('resolution', '56');
    voxel.setAttribute('preset', 'relief');
    voxel.setAttribute('shape', 'bevel');
    voxel.setAttribute('stardust', '0.18');
    voxel.setAttribute('src', art.pngUrl);
    stage.appendChild(voxel);

    const title = document.createElement('h4');
    title.className = 'oracle-card-title';
    title.textContent = art.label;

    const sub = document.createElement('span');
    sub.className = 'oracle-card-sub';
    sub.textContent = art.archetype;

    card.append(stage, title, sub);
    card.addEventListener('click', () => {
      if (heroMode !== 'png') setHeroMode('png');
      selectArtwork(art.id);
      document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' });
    });

    oracleGallery.appendChild(card);
  }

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

  // Mode switcher & Lottie timeline controls
  modeTabPng.addEventListener('click', () => setHeroMode('png'));
  modeTabLottie.addEventListener('click', () => setHeroMode('lottie'));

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

  // Download sample PNG
  document.getElementById('btn-download-sample')!.addEventListener('click', () => {
    const current = getAllArtworks().find((a) => a.id === activeArtworkId) ?? artworks[0];
    const a = document.createElement('a');
    a.href = current.pngUrl;
    a.download = `${current.id}.png`;
    a.click();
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
    void heroVoxel.updateSettings({ depthMode: depthSelect.value as DepthMode });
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
  bindSlider('ctrl-speed', 'out-speed', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ flowSpeed: v }));
  bindSlider('ctrl-swirl', 'out-swirl', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ swirl: v }));
  bindSlider('ctrl-linger', 'out-linger', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ linger: v }));
  bindSlider('ctrl-dust', 'out-dust', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ stardust: v }));
  bindSlider('ctrl-morph', 'out-morph', (v) => `${v.toFixed(2)}s`, (v) => void heroVoxel.updateSettings({ morphDuration: v }));
  bindSlider('ctrl-wake', 'out-wake', (v) => v.toFixed(2), (v) => void heroVoxel.updateSettings({ motionWake: v }));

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
    const seqPart = heroVoxel.carouselRunning
      ? `sequence="frame-1.png,frame-2.png,frame-3.png" autoplay interval="${carouselIntervalSec}"`
      : `src="your-art.png"`;
    const snippet = `<voxel-art ${seqPart} preset="${s.preset}" shape="${s.shape}" depth-mode="${s.depthMode}" resolution="${s.resolution}"${s.autoKeyBackdrop ? ' auto-key' : ''}></voxel-art>`;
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

  document.getElementById('btn-json-modal-copy')!.addEventListener('click', async () => {
    const ok = await copyTextToClipboard(jsonPreview.value);
    showToast(ok ? 'Copied WebFlowEngine JSON' : 'Select and copy from box');
  });

  document.getElementById('btn-json-modal-download')!.addEventListener('click', () => {
    const blob = new Blob([jsonPreview.value], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `webflow-${heroMode === 'lottie' ? activeClipId : activeArtworkId}.json`;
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

// Initialize
heroVoxel.addEventListener('voxelready', (e: Event) => {
  const detail = (e as CustomEvent<{ voxelCount: number; cols: number; rows: number }>).detail;
  voxelStats.textContent = `${detail.voxelCount.toLocaleString()} voxels · ${detail.cols}×${detail.rows} grid`;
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

window.setInterval(() => {
  if (heroMode === 'png' && heroVoxel.carouselRunning) {
    carouselProgressFill.style.width = `${(heroVoxel.carouselProgress * 100).toFixed(1)}%`;
  } else if (heroMode === 'lottie') {
    const dims = heroVoxel.engine.getGridDimensions();
    if (dims.cols > 0) {
      voxelStats.textContent = `${heroVoxel.engine.getVoxelCount().toLocaleString()} voxels · ${dims.cols}×${dims.rows} live Lottie`;
    }
  }
}, 80);

renderArtworkPills();
renderLottieClipPills();
renderPresetPills(heroVoxel.engine.settings.preset);
btnCalm.classList.toggle('is-active', heroVoxel.engine.settings.preset === 'calm');
syncStudioFromEngine();
syncCarouselUI();
setupDragAndDrop();
setupShowcase();
setupControls();
