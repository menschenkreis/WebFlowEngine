import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '..');
const PUBLIC_KT_ROOT = path.join(REPO_ROOT, 'public/know-thyself');
const DIST_LIB_FILE = path.join(REPO_ROOT, 'dist-lib/webflow-engine.js');

export const PRESETS_CATALOG = {
  'liquid-silk': {
    label: 'Liquid Silk',
    tagline: 'Laminar silk waves, velvety wake & gilded specular sheen',
    flowSpeed: 0.78,
    flowAmplitude: 0.72,
    swirl: 0.48,
    viscosity: 0.74,
    linger: 0.78,
    specular: 0.74,
    tiltStrength: 0.65,
    stardust: 0.35,
    morphDuration: 1.45,
  },
  flowstate: {
    label: 'Flowstate',
    tagline: 'Deep Navier-Stokes curls, glowing crests & lingering eddies',
    flowSpeed: 1.08,
    flowAmplitude: 1.15,
    swirl: 0.86,
    viscosity: 0.56,
    linger: 0.9,
    specular: 0.82,
    tiltStrength: 0.8,
    stardust: 0.68,
    morphDuration: 1.65,
  },
  relief: {
    label: 'Relief',
    tagline: 'Museum-grade 2.5D bas-relief with crisp legibility & hover parallax',
    flowSpeed: 0.35,
    flowAmplitude: 0.25,
    swirl: 0.22,
    viscosity: 0.86,
    linger: 0.65,
    specular: 0.85,
    tiltStrength: 0.72,
    stardust: 0.14,
    morphDuration: 1.25,
  },
  vortex: {
    label: 'Vortex',
    tagline: 'Hypnotic slow orbital current with luminous violet-gold crests',
    flowSpeed: 0.92,
    flowAmplitude: 0.98,
    swirl: 1.0,
    viscosity: 0.62,
    linger: 0.86,
    specular: 0.88,
    tiltStrength: 0.76,
    stardust: 0.54,
    morphDuration: 1.6,
  },
  calm: {
    label: 'Calm',
    tagline: 'Meditative micro-breath and gentle tactile response',
    flowSpeed: 0.22,
    flowAmplitude: 0.16,
    swirl: 0.12,
    viscosity: 0.92,
    linger: 0.5,
    specular: 0.58,
    tiltStrength: 0.35,
    stardust: 0.0,
    morphDuration: 1.1,
  },
};

export const SHAPES = ['bevel', 'pill', 'tile', 'cube'];
export const DEPTH_MODES = ['sculpt', 'luminance', 'chroma', 'layered', 'flat-bevel'];

export const EMBED_GUIDE_MD = `# WebFlowEngine Agent Integration Guide

## 1. Load Zero-Dependency Runtime
Copy \`webflow-engine.js\` (~85 KB, zero dependencies) into your site's assets and load it as an ES module:

\`\`\`html
<script type="module" src="./webflow-engine.js"></script>
\`\`\`

Loading \`webflow-engine.js\` automatically registers the \`<voxel-art>\` custom element and coordinates all visible elements through one shared WebGL2 context (\`SharedVoxelStage\`).

## 2. Drop-in Single PNG or Liquid Morph Carousel

\`\`\`html
<!-- Single sculpted 2.5D PNG -->
<voxel-art
  src="./cards/venus/witch.png"
  preset="liquid-silk"
  depth-mode="sculpt"
  shape="bevel"
  resolution="84"
></voxel-art>

<!-- Liquid Morph Carousel -->
<voxel-art
  sequence="./cards/venus/witch.png, ./cards/venus/siren.png, ./cards/mars/poet.png"
  autoplay
  interval="4"
  preset="flowstate"
  shape="bevel"
></voxel-art>
\`\`\`

## 3. Programmatic Lottie Kinetic Mode (with Motion-Coupled Fluid Wakes)

\`\`\`js
const el = document.querySelector('voxel-art');
const lottieJson = await fetch('./lottie/venus/witch.json').then(r => r.json());
el.loadLottieJson(lottieJson, {
  trigger: 'hover', // 'loop' | 'ping-pong' | 'hover' | 'click'
  speed: 1.0,
});
\`\`\`
`;

export function readManifest() {
  const manifestPath = path.join(PUBLIC_KT_ROOT, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Manifest not found at ${manifestPath}`);
  }
  return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
}

function joinBase(baseUrl, relPath) {
  const cleanRel = relPath.replace(/^\/+/, '');
  if (!baseUrl) return `/${cleanRel}`;
  const cleanBase = baseUrl.replace(/\/+$/, '');
  if (cleanRel.startsWith('know-thyself/')) {
    const suffix = cleanRel.slice('know-thyself/'.length);
    return `${cleanBase}/${suffix}`;
  }
  return `${cleanBase}/${cleanRel}`;
}

export function listAssets({ deck = 'all' } = {}) {
  const manifest = readManifest();
  const cards =
    deck === 'all' || deck === 'venus' || deck === 'mars'
      ? deck === 'all'
        ? manifest.cards
        : manifest.cards.filter((c) => c.deck === deck)
      : [];
  const uiEmblems = deck === 'all' || deck === 'ui' ? manifest.uiEmblems : [];

  return {
    engine: 'WebFlowEngine',
    version: manifest.version ?? '1.0.0',
    presets: Object.keys(PRESETS_CATALOG),
    shapes: SHAPES,
    depthModes: DEPTH_MODES,
    counts: {
      cards: cards.length,
      uiEmblems: uiEmblems.length,
    },
    cards: cards.map((c) => ({
      id: c.id,
      deck: c.deck,
      title: c.title,
      tagline: c.tagline,
      preset: c.voxel.preset,
      shape: c.voxel.shape,
      cardPng: c.cardPng,
      lottieJson: c.lottieJson,
    })),
    uiEmblems: uiEmblems.map((u) => ({
      id: u.id,
      title: u.title,
      tagline: u.tagline,
      preset: u.voxel.preset,
      shape: u.voxel.shape,
      lottieJson: u.lottieJson,
    })),
  };
}

export function getAssetBundle({ id, includeLottie = true, baseUrl = '.' } = {}) {
  if (!id || typeof id !== 'string') {
    throw new Error('Parameter "id" is required (e.g. "witch", "siren", "poet", "consulting-stars").');
  }
  const normalized = id.toLowerCase().replace(/^the-/, '').trim();
  const manifest = readManifest();

  const card = manifest.cards.find(
    (c) => c.id === normalized || `${c.deck}-${c.id}` === normalized || `${c.deck}/${c.id}` === normalized,
  );
  if (card) {
    const cfgPath = path.join(PUBLIC_KT_ROOT, 'configs', card.deck, `${card.id}.json`);
    const config = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    const lottiePath = path.join(PUBLIC_KT_ROOT, 'lottie', card.deck, `${card.id}.json`);
    const lottieJson = includeLottie ? JSON.parse(fs.readFileSync(lottiePath, 'utf8')) : undefined;
    const pngUrl = joinBase(baseUrl, `cards/${card.deck}/${card.id}.png`);
    const lottieUrl = joinBase(baseUrl, `lottie/${card.deck}/${card.id}.json`);

    return {
      kind: 'card',
      id: card.id,
      deck: card.deck,
      title: card.title,
      tagline: card.tagline,
      paths: {
        cardPng: pngUrl,
        lottieJson: lottieUrl,
        sourcePngOnDisk: path.join(PUBLIC_KT_ROOT, 'cards', card.deck, `${card.id}.png`),
        sourceLottieOnDisk: lottiePath,
      },
      config,
      ...(includeLottie ? { lottieJson } : {}),
      htmlSnippet: `<voxel-art src="${pngUrl}" preset="${card.voxel.preset}" shape="${card.voxel.shape}" depth-mode="${card.voxel.depthMode}" resolution="${card.voxel.resolution}"></voxel-art>`,
      jsSnippet: `const lottie = await fetch('${lottieUrl}').then(r => r.json());\nel.loadLottieJson(lottie, { trigger: 'hover', speed: 1.0 });`,
    };
  }

  const emblem = manifest.uiEmblems.find((u) => u.id === normalized || u.id === id);
  if (emblem) {
    const lottiePath = path.join(PUBLIC_KT_ROOT, 'ui', `${emblem.id}.json`);
    const lottieJson = includeLottie ? JSON.parse(fs.readFileSync(lottiePath, 'utf8')) : undefined;
    const lottieUrl = joinBase(baseUrl, `ui/${emblem.id}.json`);

    return {
      kind: 'ui-emblem',
      id: emblem.id,
      title: emblem.title,
      tagline: emblem.tagline,
      paths: {
        lottieJson: lottieUrl,
        sourceLottieOnDisk: lottiePath,
      },
      config: emblem,
      ...(includeLottie ? { lottieJson } : {}),
      htmlSnippet: `<voxel-art id="${emblem.id}" preset="${emblem.voxel.preset}" shape="${emblem.voxel.shape}" resolution="${emblem.voxel.resolution}"></voxel-art>`,
      jsSnippet: `const lottie = await fetch('${lottieUrl}').then(r => r.json());\ndocument.getElementById('${emblem.id}').loadLottieJson(lottie, { trigger: 'loop', speed: 0.9 });`,
    };
  }

  throw new Error(`Unknown asset id "${id}". Call webflow_list_assets to see all 28 cards + 4 UI emblems.`);
}

function hexToLottieRgba(hex = '#ff6549', alpha = 1) {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  return [Number(r.toFixed(3)), Number(g.toFixed(3)), Number(b.toFixed(3)), alpha];
}

export function generateLottie({
  name,
  motif = 'trim-ring',
  primaryHex = '#ff6549',
  secondaryHex = '#e8bd7a',
  accentHex = '#8a5cff',
  durationSec = 3.0,
  enable3D,
  outputPath,
} = {}) {
  if (!name || typeof name !== 'string') {
    throw new Error('Parameter "name" is required.');
  }

  const fr = 30;
  const op = Math.max(24, Math.round(durationSec * fr));
  const mid = Math.round(op * 0.5);
  const q1 = Math.round(op * 0.25);
  const q3 = Math.round(op * 0.75);
  const is3D = Boolean(enable3D ?? motif === 'orbital-3d-helix');
  const cPrimary = hexToLottieRgba(primaryHex);
  const cSecondary = hexToLottieRgba(secondaryHex);
  const cAccent = hexToLottieRgba(accentHex);
  const cPlum = [0.14, 0.06, 0.22, 1];
  const cIvory = [0.97, 0.92, 0.85, 1];

  const stat = (k) => ({ a: 0, k });
  const EASE = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };
  const kf = (t, s, e) => ({ t, s: Array.isArray(s) ? s : [s], e: Array.isArray(e) ? e : [e], ...EASE });
  const loopScalar = (a, b) => ({ a: 1, k: [kf(0, a, b), kf(mid, b, a), { t: op, s: [a] }] });
  const loopVec = (a, b) => ({ a: 1, k: [kf(0, a, b), kf(mid, b, a), { t: op, s: a }] });
  const rotLoop = (a = 0, b = 360) => ({
    a: 1,
    k: [{ t: 0, s: [a], e: [b], o: { x: [0], y: [0] }, i: { x: [1], y: [1] } }, { t: op, s: [b] }],
  });

  const makeLayer = (nm, shapes, ks = {}) => {
    const zVal = typeof ks.pz === 'number' ? ks.pz : is3D ? 110 : 0;
    const layerKs = {
      p: ks.p ?? stat(is3D ? [256, 256, zVal] : [256, 256]),
      a: ks.a ?? stat(is3D ? [0, 0, 0] : [0, 0]),
      s: ks.s ?? stat(is3D ? [100, 100, 100] : [100, 100]),
      o: ks.o ?? stat(100),
    };
    if (is3D) {
      layerKs.rx = ks.rx ?? stat(0);
      layerKs.ry = ks.ry ?? stat(0);
      layerKs.rz = ks.rz ?? ks.r ?? stat(0);
    } else {
      layerKs.r = ks.r ?? stat(0);
    }
    return {
      ddd: is3D ? 1 : 0,
      ty: 4,
      nm,
      sr: 1,
      ks: layerKs,
      ao: 0,
      shapes,
      ip: 0,
      op,
      st: 0,
    };
  };

  const motifLayers = [];

  if (motif === 'orbital-3d-helix') {
    motifLayers.push(
      makeLayer(
        'Primary Moon 3D Orbit',
        [
          {
            ty: 'gr',
            nm: 'Moon3D',
            it: [
              { ty: 'el', p: stat([0, 0]), s: stat([64, 64]) },
              { ty: 'fl', c: stat(cSecondary), o: stat(100), r: 1 },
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
        },
      ),
      makeLayer(
        'Secondary Orb 3D Orbit',
        [
          {
            ty: 'gr',
            nm: 'Orb3D',
            it: [
              { ty: 'el', p: stat([0, 0]), s: stat([48, 48]) },
              { ty: 'fl', c: stat(cPrimary), o: stat(100), r: 1 },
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
        },
      ),
      makeLayer(
        'Tilted 3D Ring',
        [
          {
            ty: 'gr',
            nm: 'TiltRing',
            it: [
              { ty: 'el', p: stat([0, 0]), s: stat([290, 290]) },
              { ty: 'st', c: stat(cIvory), w: stat(16), o: stat(100), lc: 2, lj: 2 },
              { ty: 'tm', s: stat(0), e: loopScalar(64, 96), o: rotLoop(0, 360) },
              { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
            ],
          },
        ],
        {
          pz: 20,
          rx: loopScalar(48, 66),
          ry: loopScalar(-24, 24),
          rz: rotLoop(0, 360),
        },
      ),
      makeLayer(
        'Core Jewel',
        [
          {
            ty: 'gr',
            nm: 'Core',
            it: [
              { ty: 'el', p: stat([0, 0]), s: stat([132, 132]) },
              { ty: 'fl', c: stat(cAccent), o: stat(100), r: 1 },
              { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
            ],
          },
        ],
        { pz: 10, s: loopVec([92, 92, 100], [108, 108, 100]) },
      ),
    );
  } else if (motif === 'orb-orbit') {
    motifLayers.push(
      makeLayer('Orbiting Stars', [
        {
          ty: 'gr',
          nm: 'PlanetA',
          it: [
            { ty: 'el', p: stat([126, 0]), s: stat([58, 58]) },
            { ty: 'fl', c: stat(cPrimary), o: stat(100), r: 1 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
        {
          ty: 'gr',
          nm: 'PlanetB',
          it: [
            { ty: 'el', p: stat([-126, 0]), s: stat([44, 44]) },
            { ty: 'fl', c: stat(cSecondary), o: stat(100), r: 1 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
      ], { r: rotLoop(0, 360) }),
      makeLayer('Center Core', [
        {
          ty: 'gr',
          nm: 'Core',
          it: [
            { ty: 'el', p: stat([0, 0]), s: stat([118, 118]) },
            { ty: 'fl', c: stat(cAccent), o: stat(100), r: 1 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
      ], { s: loopVec([92, 92], [112, 112]) }),
    );
  } else if (motif === 'starburst') {
    motifLayers.push(
      makeLayer('Outer Star', [
        {
          ty: 'gr',
          nm: 'Star',
          it: [
            { ty: 'sr', sy: 1, p: stat([0, 0]), pt: stat(8), or: stat(148), ir: stat(54), r: stat(0) },
            { ty: 'fl', c: stat(cSecondary), o: stat(100), r: 1 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
      ], { r: rotLoop(0, 180), s: loopVec([86, 86], [110, 110]) }),
      makeLayer('Inner Star', [
        {
          ty: 'gr',
          nm: 'CoreStar',
          it: [
            { ty: 'sr', sy: 1, p: stat([0, 0]), pt: stat(4), or: stat(76), ir: stat(26), r: stat(0) },
            { ty: 'fl', c: stat(cPrimary), o: stat(100), r: 1 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
      ], { r: rotLoop(0, -180) }),
    );
  } else if (motif === 'pulse-heart') {
    motifLayers.push(
      makeLayer('Pulse Heart', [
        {
          ty: 'gr',
          nm: 'Heart',
          it: [
            {
              ty: 'sh',
              ks: stat({
                v: [
                  [0, -48],
                  [0, 116],
                  [0, -48],
                ],
                i: [
                  [-46, -58],
                  [-102, -32],
                  [98, -22],
                ],
                o: [
                  [-98, -22],
                  [102, -32],
                  [46, -58],
                ],
                c: true,
              }),
            },
            { ty: 'fl', c: stat(cPrimary), o: stat(100), r: 1 },
            { ty: 'st', c: stat(cSecondary), w: stat(12), o: stat(100), lc: 2, lj: 2 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
      ], { s: loopVec([92, 92], [112, 112]) }),
    );
  } else if (motif === 'wave-ribbon') {
    motifLayers.push(
      makeLayer('Wave Ribbons', [
        {
          ty: 'gr',
          nm: 'RibbonA',
          it: [
            {
              ty: 'sh',
              ks: stat({
                v: [
                  [-148, 34],
                  [0, -46],
                  [148, 28],
                ],
                i: [
                  [0, 0],
                  [-56, 36],
                  [0, 0],
                ],
                o: [
                  [0, 0],
                  [56, -36],
                  [0, 0],
                ],
                c: false,
              }),
            },
            { ty: 'st', c: stat(cPrimary), w: stat(32), o: stat(100), lc: 2, lj: 2 },
            { ty: 'tm', s: stat(0), e: loopScalar(35, 100), o: stat(0) },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
        {
          ty: 'gr',
          nm: 'RibbonB',
          it: [
            {
              ty: 'sh',
              ks: stat({
                v: [
                  [-138, -28],
                  [0, 52],
                  [138, -24],
                ],
                i: [
                  [0, 0],
                  [-54, -32],
                  [0, 0],
                ],
                o: [
                  [0, 0],
                  [54, 32],
                  [0, 0],
                ],
                c: false,
              }),
            },
            { ty: 'st', c: stat(cAccent), w: stat(26), o: stat(100), lc: 2, lj: 2 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
      ], { p: loopVec([256, 262], [256, 248]) }),
    );
  } else if (motif === 'crescent-moon') {
    motifLayers.push(
      makeLayer('Crescent Moon', [
        {
          ty: 'gr',
          nm: 'OuterMoon',
          it: [
            { ty: 'el', p: stat([0, 0]), s: stat([228, 228]) },
            { ty: 'fl', c: stat(cSecondary), o: stat(100), r: 1 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
        {
          ty: 'gr',
          nm: 'ShadowCut',
          it: [
            { ty: 'el', p: stat([56, -12]), s: stat([190, 190]) },
            { ty: 'fl', c: stat(cPlum), o: stat(100), r: 1 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
      ], { r: loopScalar(-6, 6) }),
    );
  } else if (motif === 'eclipse-halo') {
    motifLayers.push(
      makeLayer('Eclipse Corona', [
        {
          ty: 'gr',
          nm: 'Corona',
          it: [
            { ty: 'el', p: stat([0, 0]), s: stat([246, 246]) },
            { ty: 'fl', c: stat(cAccent), o: stat(100), r: 1 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
        {
          ty: 'gr',
          nm: 'Umbra',
          it: [
            { ty: 'el', p: stat([0, 0]), s: stat([188, 188]) },
            { ty: 'fl', c: stat([0.06, 0.02, 0.10, 1]), o: stat(100), r: 1 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
      ], { s: loopVec([94, 94], [108, 108]) }),
    );
  } else {
    // 'trim-ring' default
    motifLayers.push(
      makeLayer('Inner Ring', [
        {
          ty: 'gr',
          nm: 'InnerTrim',
          it: [
            { ty: 'el', p: stat([0, 0]), s: stat([224, 224]) },
            { ty: 'st', c: stat(cAccent), w: stat(20), o: stat(100), lc: 2, lj: 2 },
            { ty: 'tm', s: stat(0), e: loopScalar(25, 92), o: rotLoop(0, -360) },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
      ]),
      makeLayer('Center Jewel', [
        {
          ty: 'gr',
          nm: 'Gem',
          it: [
            { ty: 'el', p: stat([0, 0]), s: stat([88, 88]) },
            { ty: 'fl', c: stat(cPrimary), o: stat(100), r: 1 },
            { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
          ],
        },
      ], { s: loopVec([92, 92], [112, 112]) }),
    );
  }

  const outerRing = makeLayer(
    'Outer Trim Ring',
    [
      {
        ty: 'gr',
        nm: 'OuterTrim',
        it: [
          { ty: 'el', p: stat([0, 0]), s: stat([398, 398]) },
          { ty: 'st', c: stat(cSecondary), w: stat(16), o: stat(100), lc: 2, lj: 2 },
          { ty: 'tm', s: stat(0), e: loopScalar(55, 98), o: rotLoop(0, 360) },
          { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
        ],
      },
    ],
    { pz: 45 },
  );

  const bgDisc = makeLayer(
    'Backdrop Disc',
    [
      {
        ty: 'gr',
        nm: 'Disc',
        it: [
          { ty: 'el', p: stat([0, 0]), s: stat([372, 372]) },
          { ty: 'fl', c: stat(cPlum), o: stat(100), r: 1 },
          { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
        ],
      },
      {
        ty: 'gr',
        nm: 'TopStar',
        it: [
          { ty: 'sr', sy: 1, p: stat([142, -142]), pt: stat(4), or: stat(22), ir: stat(7), r: stat(0) },
          { ty: 'fl', c: stat(cIvory), o: stat(100), r: 1 },
          { ty: 'tr', p: stat([0, 0]), a: stat([0, 0]), s: stat([100, 100]), r: stat(0), o: stat(100) },
        ],
      },
    ],
    { pz: -120 },
  );

  const lottieJson = {
    v: '5.7.4',
    fr,
    ip: 0,
    op,
    w: 512,
    h: 512,
    nm: name,
    ddd: is3D ? 1 : 0,
    assets: [],
    layers: [outerRing, ...motifLayers, bgDisc],
  };

  if (outputPath) {
    const absOut = path.resolve(outputPath);
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    fs.writeFileSync(absOut, JSON.stringify(lottieJson, null, 2));
  }

  return {
    name,
    motif,
    enable3D: is3D,
    durationSec,
    ...(outputPath ? { outputPath: path.resolve(outputPath) } : {}),
    lottieJson,
    jsSnippet: `el.loadLottieJson(lottieJson, { trigger: 'loop', speed: 1.0 });`,
  };
}

function tryResizeImageToPng(srcPath, dstPath, maxDimension) {
  try {
    execFileSync('sips', ['-Z', String(maxDimension), '-s', 'format', 'png', srcPath, '--out', dstPath], {
      stdio: 'ignore',
    });
    return { method: 'sips', path: dstPath };
  } catch {
    fs.copyFileSync(srcPath, dstPath);
    return { method: 'copy', path: dstPath };
  }
}

export function convertPngBatch({
  inputDir,
  files,
  outputDir,
  maxDimension = 384,
  preset = 'liquid-silk',
  shape = 'bevel',
  depthMode = 'sculpt',
  resolution = 84,
  autoKeyBackdrop = false,
  baseUrl = '.',
} = {}) {
  if (!outputDir) throw new Error('Parameter "outputDir" is required.');
  const absOutDir = path.resolve(outputDir);
  const cardsDir = path.join(absOutDir, 'cards');
  const configsDir = path.join(absOutDir, 'configs');
  fs.mkdirSync(cardsDir, { recursive: true });
  fs.mkdirSync(configsDir, { recursive: true });

  let sourceFiles = [];
  if (Array.isArray(files) && files.length > 0) {
    sourceFiles = files.map((f) => path.resolve(f));
  } else if (inputDir) {
    const absIn = path.resolve(inputDir);
    const entries = fs.readdirSync(absIn, { withFileTypes: true });
    sourceFiles = entries
      .filter((e) => e.isFile() && /\.(png|jpe?g|webp)$/i.test(e.name))
      .map((e) => path.join(absIn, e.name));
  } else {
    throw new Error('Provide either "inputDir" or "files" array.');
  }

  if (sourceFiles.length === 0) {
    throw new Error('No PNG/JPG/WebP files found to convert.');
  }

  const items = [];
  for (const src of sourceFiles) {
    const base = path.basename(src, path.extname(src));
    const slug = base.toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-|-$/g, '') || 'asset';
    const outPng = path.join(cardsDir, `${slug}.png`);
    const outCfg = path.join(configsDir, `${slug}.json`);
    const resizeInfo = tryResizeImageToPng(src, outPng, maxDimension);
    const statBytes = fs.statSync(outPng).size;

    const webUrl = `${baseUrl.replace(/\/+$/, '')}/cards/${slug}.png`;
    const cfg = {
      engine: 'WebFlowEngine',
      version: '1.0.0',
      id: slug,
      cardPng: webUrl,
      voxel: {
        preset,
        shape,
        resolution,
        depthMode,
        depthScale: 1.0,
        gap: 0.1,
        specular: 0.78,
        tiltStrength: 0.7,
        autoKeyBackdrop,
      },
    };
    fs.writeFileSync(outCfg, JSON.stringify(cfg, null, 2));
    items.push({
      id: slug,
      source: src,
      outputPng: outPng,
      outputConfig: outCfg,
      bytes: statBytes,
      method: resizeInfo.method,
      webUrl,
    });
  }

  const manifest = {
    engine: 'WebFlowEngine',
    version: '1.0.0',
    count: items.length,
    items,
  };
  const manifestPath = path.join(absOutDir, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const carouselSrcs = items.map((i) => i.webUrl).join(', ');
  const htmlSnippet =
    items.length > 1
      ? `<voxel-art sequence="${carouselSrcs}" autoplay interval="4" preset="${preset}" shape="${shape}" depth-mode="${depthMode}" resolution="${resolution}"${autoKeyBackdrop ? ' auto-key' : ''}></voxel-art>`
      : `<voxel-art src="${items[0].webUrl}" preset="${preset}" shape="${shape}" depth-mode="${depthMode}" resolution="${resolution}"${autoKeyBackdrop ? ' auto-key' : ''}></voxel-art>`;

  return {
    outputDir: absOutDir,
    manifestPath,
    count: items.length,
    items,
    htmlSnippet,
  };
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

export function exportHandover({
  targetDir,
  pack = 'know-thyself',
  baseUrl = '.',
  includeRuntime = true,
} = {}) {
  if (!targetDir) throw new Error('Parameter "targetDir" is required.');
  const absTarget = path.resolve(targetDir);
  fs.mkdirSync(absTarget, { recursive: true });

  const cleanBase = baseUrl.replace(/\/+$/, '');
  const filesWritten = [];

  if (includeRuntime) {
    if (!fs.existsSync(DIST_LIB_FILE)) {
      throw new Error(`Standalone runtime not found at ${DIST_LIB_FILE}. Run "npm run build:lib" first.`);
    }
    const dstRuntime = path.join(absTarget, 'webflow-engine.js');
    fs.copyFileSync(DIST_LIB_FILE, dstRuntime);
    filesWritten.push(dstRuntime);
  }

  const manifest = readManifest();
  let exportedCards = [];
  let exportedEmblems = [];

  if (pack === 'know-thyself' || pack === 'venus' || pack === 'mars') {
    const decks = pack === 'know-thyself' ? ['venus', 'mars'] : [pack];
    for (const d of decks) {
      copyDirRecursive(path.join(PUBLIC_KT_ROOT, 'cards', d), path.join(absTarget, 'cards', d));
      copyDirRecursive(path.join(PUBLIC_KT_ROOT, 'lottie', d), path.join(absTarget, 'lottie', d));
      copyDirRecursive(path.join(PUBLIC_KT_ROOT, 'configs', d), path.join(absTarget, 'configs', d));
    }
    exportedCards = manifest.cards
      .filter((c) => decks.includes(c.deck))
      .map((c) => ({
        ...c,
        cardPng: `${cleanBase}/cards/${c.deck}/${c.id}.png`,
        lottieJson: `${cleanBase}/lottie/${c.deck}/${c.id}.json`,
      }));
  }

  if (pack === 'know-thyself' || pack === 'ui-emblems') {
    copyDirRecursive(path.join(PUBLIC_KT_ROOT, 'ui'), path.join(absTarget, 'ui'));
    exportedEmblems = manifest.uiEmblems.map((u) => ({
      ...u,
      lottieJson: `${cleanBase}/ui/${u.id}.json`,
    }));
  }

  const handoverJson = {
    engine: 'WebFlowEngine',
    version: '1.0.0',
    pack,
    runtimeModule: includeRuntime ? `${cleanBase}/webflow-engine.js` : null,
    counts: {
      cards: exportedCards.length,
      uiEmblems: exportedEmblems.length,
    },
    cards: exportedCards,
    uiEmblems: exportedEmblems,
  };

  const manifestOut = path.join(absTarget, 'manifest.json');
  fs.writeFileSync(manifestOut, JSON.stringify(handoverJson, null, 2));
  filesWritten.push(manifestOut);

  const sampleCard = exportedCards[0]?.cardPng ?? `${cleanBase}/cards/venus/witch.png`;
  const sampleLottie =
    exportedEmblems[0]?.lottieJson ?? exportedCards[0]?.lottieJson ?? `${cleanBase}/ui/deck-venus.json`;

  const handoverMd = `# WebFlowEngine Agent Handover (${pack})

This folder contains a self-contained **WebFlowEngine** bundle ready to drop into any web app with zero npm dependencies.

## Contents
${includeRuntime ? `- \`webflow-engine.js\` — Standalone ES module (auto-registers \`<voxel-art>\`)\n` : ''}- \`manifest.json\` — Index of ${exportedCards.length} cards and ${exportedEmblems.length} UI emblems
${exportedCards.length > 0 ? `- \`cards/\`, \`lottie/\`, \`configs/\` — Portrait 2:3 card PNGs, Bodymovin Lottie JSONs, and WebFlowEngine presets\n` : ''}${exportedEmblems.length > 0 ? `- \`ui/\` — Ambient UI emblem Lottie JSONs\n` : ''}
## Quick Drop-In Usage

\`\`\`html
<script type="module" src="${cleanBase}/webflow-engine.js"></script>

<voxel-art
  src="${sampleCard}"
  preset="liquid-silk"
  depth-mode="sculpt"
  shape="bevel"
  resolution="84"
></voxel-art>
\`\`\`

## Lottie Kinetic Mode

\`\`\`js
const el = document.querySelector('voxel-art');
const lottie = await fetch('${sampleLottie}').then(r => r.json());
el.loadLottieJson(lottie, { trigger: 'hover', speed: 1.0 });
\`\`\`
`;

  const handoverMdPath = path.join(absTarget, 'HANDOVER.md');
  fs.writeFileSync(handoverMdPath, handoverMd);
  filesWritten.push(handoverMdPath);

  return {
    targetDir: absTarget,
    pack,
    includeRuntime,
    counts: handoverJson.counts,
    manifestPath: manifestOut,
    handoverGuidePath: handoverMdPath,
    runtimePath: includeRuntime ? path.join(absTarget, 'webflow-engine.js') : null,
  };
}

const PIXEL_FONTS_CATALOG = {
  'oracle-serif': { label: 'Oracle Serif', cellSpec: '7x9 integer pixel grid', pixelAligned: true },
  'pixel-grotesk': { label: 'Pixel Grotesk', cellSpec: '5x7 integer pixel grid', pixelAligned: true },
  'arcade-bold': { label: 'Arcade Bold', cellSpec: '7x7 integer pixel grid', pixelAligned: true },
  silkscreen: { label: 'Silkscreen', cellSpec: 'Pixel-snapped bitmap rasterizer', pixelAligned: true },
};

const TEXT_PALETTES_CATALOG = ['oracle-gold', 'flowstate', 'celestial', 'ember', 'ivory'];

export function renderTextConfig(options = {}) {
  const {
    text = 'KNOW\\nTHYSELF',
    font = 'oracle-serif',
    palette = 'oracle-gold',
    pixelScale = 2,
    letterSpacing = 1,
    preset = 'liquid-silk',
    shape = 'bevel',
    depthMode = 'sculpt',
    animationSpeed = 0.75,
    smoothness = 0.78,
    outputPath,
  } = options;

  const fontMeta = PIXEL_FONTS_CATALOG[font];
  if (!fontMeta) {
    throw new Error(
      `Unsupported pixel font "${font}". Valid fonts: ${Object.keys(PIXEL_FONTS_CATALOG).join(', ')}`,
    );
  }
  if (!TEXT_PALETTES_CATALOG.includes(palette)) {
    throw new Error(
      `Unsupported text palette "${palette}". Valid palettes: ${TEXT_PALETTES_CATALOG.join(', ')}`,
    );
  }

  const presetValues = PRESETS_CATALOG[preset] ?? PRESETS_CATALOG['liquid-silk'];
  const clampedScale = Math.max(1, Math.min(3, Math.round(Number(pixelScale) || 2)));
  const clampedSpacing = Math.max(0, Math.min(4, Math.round(Number(letterSpacing) ?? 1)));
  const clampedSpeed = Math.max(0, Math.min(2.5, Number(animationSpeed) ?? 0.75));
  const clampedSmooth = Math.max(0, Math.min(1, Number(smoothness) ?? 0.78));
  const normalizedText = String(text).replace(/\\n/g, '\n');

  const config = {
    engine: 'WebFlowEngine',
    version: '1.0.0',
    mode: 'voxel-text',
    voxel: {
      preset,
      shape,
      resolution: 84,
      depthMode,
      depthScale: 1.0,
      gap: 0.11,
      specular: presetValues.specular,
      tiltStrength: presetValues.tiltStrength,
      autoKeyBackdrop: false,
    },
    fluid: {
      animationSpeed: Number(clampedSpeed.toFixed(2)),
      smoothness: Number(clampedSmooth.toFixed(2)),
      flowSpeed: presetValues.flowSpeed,
      flowAmplitude: presetValues.flowAmplitude,
      swirl: presetValues.swirl,
      viscosity: presetValues.viscosity,
      linger: presetValues.linger,
      stardust: presetValues.stardust,
      bloomIntensity: 0.85,
      motionWake: 0.75,
    },
    text: {
      content: normalizedText,
      font,
      palette,
      pixelScale: clampedScale,
      letterSpacing: clampedSpacing,
    },
  };

  const escapedAttr = normalizedText.replace(/\n/g, '\\n').replace(/"/g, '&quot;');
  const htmlSnippet = `<voxel-art text="${escapedAttr}" font="${font}" palette="${palette}" pixel-scale="${clampedScale}" letter-spacing="${clampedSpacing}" preset="${preset}" shape="${shape}" depth-mode="${depthMode}" speed="${clampedSpeed.toFixed(2)}" smoothness="${clampedSmooth.toFixed(2)}"></voxel-art>`;
  const jsSnippet = `const el = document.querySelector('voxel-art');\nel.setText(${JSON.stringify(normalizedText)}, { font: '${font}', palette: '${palette}', pixelScale: ${clampedScale}, letterSpacing: ${clampedSpacing} });`;

  let resolvedOutputPath = null;
  if (outputPath) {
    resolvedOutputPath = path.resolve(outputPath);
    fs.mkdirSync(path.dirname(resolvedOutputPath), { recursive: true });
    fs.writeFileSync(resolvedOutputPath, JSON.stringify(config, null, 2));
  }

  return {
    font,
    fontLabel: fontMeta.label,
    cellSpec: fontMeta.cellSpec,
    pixelAligned: fontMeta.pixelAligned,
    palette,
    pixelScale: clampedScale,
    letterSpacing: clampedSpacing,
    config,
    htmlSnippet,
    jsSnippet,
    outputPath: resolvedOutputPath,
  };
}

const DEPTH_ANIMS_CATALOG = ['parallax-wave', 'floating', 'z-ripple', 'strata-orbit', 'relief'];
const DEPTH_CHANNELS_CATALOG = ['luma', 'r', 'g', 'b', 'a'];
const DEPTH_PRESETS_CATALOG = ['custom', 'auto-3d', 'orb-sphere', 'z-ripple', 'portal-stage'];

export function renderDepthMapConfig(options = {}) {
  const {
    src = './cards/venus/witch.png',
    depthMap = null,
    depthPreset = depthMap ? 'custom' : 'auto-3d',
    depthElevation = 0.88,
    depthAnimation = 'parallax-wave',
    zMotion = 1.0,
    depthChannel = 'luma',
    invertDepth = false,
    preset = 'flowstate',
    shape = 'bevel',
    resolution = 84,
    animationSpeed = 0.75,
    smoothness = 0.78,
    outputPath,
  } = options;

  if (!DEPTH_ANIMS_CATALOG.includes(depthAnimation)) {
    throw new Error(
      `Unsupported depthAnimation "${depthAnimation}". Valid modes: ${DEPTH_ANIMS_CATALOG.join(', ')}`,
    );
  }
  if (!DEPTH_CHANNELS_CATALOG.includes(depthChannel)) {
    throw new Error(
      `Unsupported depthChannel "${depthChannel}". Valid channels: ${DEPTH_CHANNELS_CATALOG.join(', ')}`,
    );
  }
  if (!DEPTH_PRESETS_CATALOG.includes(depthPreset)) {
    throw new Error(
      `Unsupported depthPreset "${depthPreset}". Valid presets: ${DEPTH_PRESETS_CATALOG.join(', ')}`,
    );
  }

  const presetValues = PRESETS_CATALOG[preset] ?? PRESETS_CATALOG.flowstate;
  const clampedElev = Math.max(0, Math.min(1.5, Number(depthElevation) || 0.88));
  const clampedZMotion = Math.max(0, Math.min(2.2, Number(zMotion) || 1.0));
  const clampedRes = Math.max(24, Math.min(144, Math.round(Number(resolution) || 84)));
  const clampedSpeed = Math.max(0, Math.min(2.5, Number(animationSpeed) ?? 0.75));
  const clampedSmooth = Math.max(0, Math.min(1, Number(smoothness) ?? 0.78));

  const config = {
    engine: 'WebFlowEngine',
    version: '1.0.0',
    mode: 'png-carousel',
    voxel: {
      preset,
      shape,
      resolution: clampedRes,
      depthMode: 'depth-map',
      depthScale: 1.0,
      gap: 0.11,
      specular: presetValues.specular,
      tiltStrength: Math.max(0.75, presetValues.tiltStrength),
      autoKeyBackdrop: false,
    },
    fluid: {
      animationSpeed: Number(clampedSpeed.toFixed(2)),
      smoothness: Number(clampedSmooth.toFixed(2)),
      flowSpeed: presetValues.flowSpeed,
      flowAmplitude: presetValues.flowAmplitude,
      swirl: presetValues.swirl,
      viscosity: presetValues.viscosity,
      linger: presetValues.linger,
      stardust: presetValues.stardust,
      bloomIntensity: 0.9,
      motionWake: 0.8,
    },
    depth3d: {
      preset: depthPreset,
      hasExternalDepthMap: Boolean(depthMap),
      customDepthSource: depthMap,
      depthElevation: Number(clampedElev.toFixed(2)),
      depthAnimation,
      zMotion: Number(clampedZMotion.toFixed(2)),
      invertDepth: Boolean(invertDepth),
      depthChannel,
    },
  };

  const depthMapAttr = depthMap ? ` depth-map="${depthMap}"` : '';
  const invertAttr = invertDepth ? ' invert-depth' : '';
  const channelAttr = depthChannel !== 'luma' ? ` depth-channel="${depthChannel}"` : '';
  const htmlSnippet = `<voxel-art src="${src}"${depthMapAttr} depth-mode="depth-map" depth-elevation="${clampedElev.toFixed(2)}" depth-animation="${depthAnimation}" z-motion="${clampedZMotion.toFixed(2)}" speed="${clampedSpeed.toFixed(2)}" smoothness="${clampedSmooth.toFixed(2)}"${invertAttr}${channelAttr} preset="${preset}" shape="${shape}" resolution="${clampedRes}"></voxel-art>`;

  const jsSnippet = depthMap
    ? `const el = document.querySelector('voxel-art');\nawait el.loadWithDepthMap(${JSON.stringify(src)}, ${JSON.stringify(depthMap)});\nawait el.updateSettings({ depthElevation: ${clampedElev.toFixed(2)}, depthAnimation: '${depthAnimation}', zMotion: ${clampedZMotion.toFixed(2)} });`
    : `import { createProceduralDepthGrid } from './webflow-engine.js';\nconst el = document.querySelector('voxel-art');\nconst depth = ${depthPreset === 'orb-sphere' || depthPreset === 'z-ripple' || depthPreset === 'portal-stage' ? `createProceduralDepthGrid('${depthPreset}', 96)` : 'null'};\nawait el.setDepthMap(depth, { elevation: ${clampedElev.toFixed(2)} });\nawait el.updateSettings({ depthMode: 'depth-map', depthAnimation: '${depthAnimation}', zMotion: ${clampedZMotion.toFixed(2)} });`;

  let resolvedOutputPath = null;
  if (outputPath) {
    resolvedOutputPath = path.resolve(outputPath);
    fs.mkdirSync(path.dirname(resolvedOutputPath), { recursive: true });
    fs.writeFileSync(resolvedOutputPath, JSON.stringify(config, null, 2));
  }

  return {
    src,
    depthMap,
    depthPreset,
    depthElevation: Number(clampedElev.toFixed(2)),
    depthAnimation,
    zMotion: Number(clampedZMotion.toFixed(2)),
    invertDepth: Boolean(invertDepth),
    depthChannel,
    config,
    htmlSnippet,
    jsSnippet,
    outputPath: resolvedOutputPath,
  };
}
