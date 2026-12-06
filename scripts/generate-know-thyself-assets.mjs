import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const SOURCE_DIR = '/Users/emanuelmalacarne/Downloads/Know Thyself Tarot Cards';
const OUT_ROOT = path.resolve(process.cwd(), 'public/know-thyself');

// Trippy.ch / Know Thyself palette in normalized [r, g, b, a]
const PAL = {
  aubergine: [0.09, 0.04, 0.14, 1],
  plum: [0.16, 0.07, 0.25, 1],
  plumSoft: [0.28, 0.14, 0.42, 0.85],
  gold: [0.91, 0.74, 0.48, 1],
  goldBright: [0.98, 0.88, 0.66, 1],
  ivory: [0.97, 0.92, 0.85, 1],
  cobalt: [0.18, 0.34, 0.92, 1],
  ultramarine: [0.27, 0.48, 1.0, 1],
  teal: [0.14, 0.66, 0.72, 1],
  violet: [0.54, 0.36, 1.0, 1],
  lilac: [0.76, 0.56, 0.98, 1],
  coral: [1.0, 0.40, 0.29, 1],
  ruby: [0.85, 0.16, 0.28, 1],
  apricot: [1.0, 0.70, 0.36, 1],
  copper: [0.84, 0.44, 0.28, 1],
  silver: [0.74, 0.82, 0.94, 1],
};

const EASE = { o: { x: [0.42], y: [0] }, i: { x: [0.58], y: [1] } };
const SPRING = { o: { x: [0.25], y: [0] }, i: { x: [0.22], y: [1] } };

const stat = (v) => ({ a: 0, k: v });
const kf = (t, s, e, ease = EASE) => ({ t, s: Array.isArray(s) ? s : [s], e: Array.isArray(e) ? e : [e], ...ease });
const animProp = (frames) => ({ a: 1, k: frames });

function loopScalar(v0, v1, mid = 45, end = 90, ease = EASE) {
  return animProp([kf(0, v0, v1, ease), kf(mid, v1, v0, ease), { t: end, s: [v0] }]);
}

function loopVec(v0, v1, mid = 45, end = 90, ease = EASE) {
  return animProp([kf(0, v0, v1, ease), kf(mid, v1, v0, ease), { t: end, s: v0 }]);
}

function rotLoop(from = 0, to = 360, end = 90) {
  return animProp([
    { t: 0, s: [from], e: [to], o: { x: [0], y: [0] }, i: { x: [1], y: [1] } },
    { t: end, s: [to] },
  ]);
}

function tr({ p = [0, 0], a = [0, 0], s = [100, 100], r = 0, o = 100 } = {}) {
  return {
    ty: 'tr',
    p: typeof p.a === 'number' ? p : stat(p),
    a: typeof a.a === 'number' ? a : stat(a),
    s: typeof s.a === 'number' ? s : stat(s),
    r: typeof r.a === 'number' ? r : stat(r),
    o: typeof o.a === 'number' ? o : stat(o),
  };
}

function fill(color, opacity = 100) {
  return {
    ty: 'fl',
    c: stat(color),
    o: typeof opacity.a === 'number' ? opacity : stat(opacity),
    r: 1,
  };
}

function stroke(color, width = 14, opacity = 100) {
  return {
    ty: 'st',
    c: stat(color),
    w: typeof width.a === 'number' ? width : stat(width),
    o: typeof opacity.a === 'number' ? opacity : stat(opacity),
    lc: 2,
    lj: 2,
  };
}

function trim(s = 0, e = 100, o = 0) {
  return {
    ty: 'tm',
    s: typeof s.a === 'number' ? s : stat(s),
    e: typeof e.a === 'number' ? e : stat(e),
    o: typeof o.a === 'number' ? o : stat(o),
  };
}

function ellipse(p, s) {
  return { ty: 'el', p: stat(p), s: typeof s.a === 'number' ? s : stat(s) };
}

function rect(p, s, r = 16) {
  return { ty: 'rc', p: stat(p), s: typeof s.a === 'number' ? s : stat(s), r: stat(r) };
}

function star(p, pt, or, ir, r = 0, sy = 1) {
  return {
    ty: 'sr',
    sy,
    p: stat(p),
    pt: stat(pt),
    or: typeof or.a === 'number' ? or : stat(or),
    ir: typeof ir.a === 'number' ? ir : stat(ir),
    r: typeof r.a === 'number' ? r : stat(r),
  };
}

function bezPath(pts, closed = true) {
  // pts: array of [vx, vy, ix, iy, ox, oy] or [vx, vy]
  const v = pts.map((q) => [q[0], q[1]]);
  const i = pts.map((q) => [q[2] ?? 0, q[3] ?? 0]);
  const o = pts.map((q) => [q[4] ?? 0, q[5] ?? 0]);
  return { ty: 'sh', ks: { a: 0, k: { v, i, o, c: closed } } };
}

function animBezPath(frames) {
  return {
    ty: 'sh',
    ks: {
      a: 1,
      k: frames,
    },
  };
}

function group(nm, items, transform = {}) {
  return { ty: 'gr', nm, it: [...items, tr(transform)] };
}

function shapeLayer(nm, shapes, transform = {}, ip = 0, op = 90) {
  return {
    ddd: 0,
    ty: 4,
    nm,
    sr: 1,
    ks: {
      p: typeof (transform.p ?? [256, 256]).a === 'number' ? transform.p : stat(transform.p ?? [256, 256]),
      a: typeof (transform.a ?? [0, 0]).a === 'number' ? transform.a : stat(transform.a ?? [0, 0]),
      s: typeof (transform.s ?? [100, 100]).a === 'number' ? transform.s : stat(transform.s ?? [100, 100]),
      r: typeof (transform.r ?? 0).a === 'number' ? transform.r : stat(transform.r ?? 0),
      o: typeof (transform.o ?? 100).a === 'number' ? transform.o : stat(transform.o ?? 100),
    },
    ao: 0,
    shapes,
    ip,
    op,
    st: 0,
  };
}

function lottieDoc(nm, layers, op = 90) {
  return {
    v: '5.7.4',
    fr: 30,
    ip: 0,
    op,
    w: 512,
    h: 512,
    nm,
    ddd: 0,
    assets: [],
    layers,
  };
}

function backdropLayers(accentA = PAL.violet, accentB = PAL.gold) {
  return [
    // Trim-path gilded crest ring (top layer)
    shapeLayer('Gold Rim', [
      group('Trim Ring', [
        ellipse([0, 0], [412, 412]),
        stroke(accentB, 14),
        trim(stat(0), loopScalar(65, 96, 45, 90, SPRING), rotLoop(0, 360)),
      ]),
    ]),
    // Twinkling corner stars
    shapeLayer('Foil Stars', [
      group('Star NE', [star([148, -148], 4, 26, 8)], { s: loopVec([80, 80], [118, 118], 35, 90) }),
      group('Star SW', [star([-152, 138], 4, 20, 6)], { s: loopVec([115, 115], [72, 72], 50, 90) }),
      fill(PAL.goldBright),
    ]),
  ];
}

function wrapLottie(nm, motifLayers, accentA = PAL.violet, accentB = PAL.gold) {
  const [rimLayer, starsLayer] = backdropLayers(accentA, accentB);
  const medallionBg = shapeLayer('Medallion Disc', [
    group('Disc', [ellipse([0, 0], [386, 386]), fill(PAL.plum)]),
    group('Aura', [ellipse([0, 0], [290, 290]), fill(accentA, 28)], {
      s: loopVec([92, 92], [108, 108]),
    }),
  ]);
  // Top layers first in Lottie
  return lottieDoc(nm, [rimLayer, starsLayer, ...motifLayers, medallionBg]);
}

function crescentLayer(nm, color, radius = 115, offset = [56, -12], transform = {}) {
  return shapeLayer(
    nm,
    [
      group('OuterMoon', [
        ellipse([0, 0], [radius * 2, radius * 2]),
        fill(color),
      ]),
      group('ShadowCut', [
        ellipse(offset, [radius * 1.66, radius * 1.66]),
        fill(PAL.plum),
      ]),
    ],
    transform,
  );
}

// ---------------------------------------------------------------------------
// 28 Bespoke Archetype Definitions (Venus 16 + Mars 12) + 4 UI Kit Emblems
// ---------------------------------------------------------------------------

const ARCHETYPES = [
  // === VENUS (16) ===
  {
    deck: 'venus',
    slug: 'girl-next-door',
    title: 'The Girl Next Door',
    tagline: 'Warm · Tender · Unassuming',
    preset: 'liquid-silk',
    shape: 'pill',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Girl Next Door',
        [
          shapeLayer('Peony Crown', [
            group('Left Peony', [ellipse([-78, -68], [92, 82]), fill(PAL.coral)], {
              s: loopVec([94, 94], [106, 106]),
            }),
            group('Right Peony', [ellipse([82, -62], [86, 76]), fill(PAL.apricot)], {
              s: loopVec([104, 104], [92, 92]),
            }),
          ]),
          shapeLayer('Cottage', [
            group('Roof', [
              bezPath([
                [-110, -8],
                [0, -96],
                [110, -8],
              ]),
              fill(PAL.violet),
              stroke(PAL.gold, 10),
            ]),
            group('Walls', [rect([0, 56], [166, 128], 12), fill(PAL.ivory)]),
            group('Doorway', [rect([18, 66], [48, 92], 14), fill(PAL.cobalt)]),
            group('Heart Window', [
              bezPath([
                [-46, 36, -12, -16, -24, -18],
                [-46, 72, -26, -16, 26, -16],
                [-46, 36, 24, -18, 12, -16],
              ]),
              fill(PAL.apricot),
            ]),
          ], { p: loopVec([256, 264], [256, 256]) }),
        ],
        PAL.coral,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'femme-fatale',
    title: 'The Femme Fatale',
    tagline: 'Magnetic · Velvet · Sharp',
    preset: 'flowstate',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Femme Fatale',
        [
          shapeLayer('Dew Drop', [
            group('Drop', [
              bezPath([
                [0, -24],
                [16, 12, 0, -14, 0, 12],
                [0, 28],
                [-16, 12, 0, 12, 0, -14],
              ]),
              fill(PAL.coral),
            ]),
          ], {
            p: animProp([kf(0, [306, 290], [306, 344]), kf(55, [306, 344], [306, 360]), { t: 90, s: [306, 290] }]),
            o: animProp([kf(0, 100, 100), kf(65, 100, 0), { t: 90, s: 100 }]),
          }),
          shapeLayer('Pearl', [
            group('Sphere', [ellipse([0, -6], [68, 68]), fill(PAL.ivory)]),
            group('Glint', [ellipse([-14, -18], [18, 18]), fill(PAL.goldBright)]),
          ], { s: loopVec([95, 95], [108, 108]) }),
          shapeLayer('Velvet Rose', [
            group('Outer Petals', [
              star([0, 0], 6, 138, 98, 0, 1),
              fill(PAL.ruby),
              stroke(PAL.coral, 10),
            ], { r: loopScalar(-5, 5), s: loopVec([96, 96], [104, 104]) }),
            group('Inner Petals', [star([0, 0], 5, 98, 68, 22, 1), fill(PAL.coral)]),
            group('Thorny Stem', [
              bezPath([
                [0, 110],
                [-18, 165, 22, -20, -22, 20],
              ], false),
              stroke(PAL.gold, 14),
            ]),
          ]),
        ],
        PAL.ruby,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'witch',
    title: 'The Witch',
    tagline: 'Independent · Mystical · Unconventional',
    preset: 'liquid-silk',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Witch',
        [
          shapeLayer('Cat Eye', [
            group('Eye', [ellipse([36, -24], [18, 12]), fill(PAL.apricot)], {
              s: animProp([
                kf(0, [100, 100], [100, 100]),
                kf(42, [100, 100], [100, 12]),
                kf(50, [100, 12], [100, 100]),
                { t: 90, s: [100, 100] },
              ]),
            }),
          ]),
          shapeLayer('Black Cat', [
            group('Body', [
              bezPath([
                [-44, 128],
                [-34, 24, -12, 34, 8, -28],
                [-18, -56],
                [-4, -28],
                [26, -28],
                [42, -56],
                [48, -14],
                [58, 14],
                [38, 36],
                [56, 128],
              ]),
              fill(PAL.aubergine),
              stroke(PAL.violet, 10),
            ]),
          ]),
          shapeLayer('Botanicals', [
            group('Lavender', [ellipse([-78, 96], [36, 74]), fill(PAL.lilac)], { r: loopScalar(-24, -14) }),
            group('Lily', [star([72, 92], 5, 44, 16), fill(PAL.coral)], { r: loopScalar(-6, 8) }),
          ]),
          crescentLayer('Cobalt Crescent', PAL.ultramarine, 116, [54, -12], {
            p: loopVec([246, 246], [246, 238]),
          }),
        ],
        PAL.ultramarine,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'princess',
    title: 'The Princess',
    tagline: 'Radiant · Dreamy · Regal',
    preset: 'liquid-silk',
    shape: 'pill',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Princess',
        [
          shapeLayer('Tiara', [
            group('Crown', [
              bezPath([
                [-96, 18],
                [-108, -46],
                [-52, -14],
                [0, -76],
                [52, -14],
                [108, -46],
                [96, 18],
              ]),
              fill(PAL.gold),
              stroke(PAL.goldBright, 8),
            ]),
            group('Sapphire', [ellipse([0, -16], [28, 36]), fill(PAL.ultramarine)]),
            group('Pearls', [
              ellipse([-52, 0], [18, 18]),
              ellipse([52, 0], [18, 18]),
              fill(PAL.ivory),
            ]),
          ], { p: loopVec([256, 224], [256, 206]) }),
          shapeLayer('Lilac Cloud', [
            group('Cloud', [
              ellipse([-58, 84], [96, 68]),
              ellipse([0, 74], [116, 82]),
              ellipse([60, 86], [92, 66]),
              fill(PAL.lilac),
            ]),
            group('Coral Ribbon', [
              bezPath([
                [-102, 112],
                [0, 88, -44, 24, 44, -24],
                [104, 122],
              ], false),
              stroke(PAL.coral, 16),
            ]),
          ], { p: loopVec([248, 256], [264, 256]) }),
        ],
        PAL.lilac,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'warrior-woman',
    title: 'The Warrior Woman',
    tagline: 'Fierce · Focused · Heroic',
    preset: 'flowstate',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Warrior Woman',
        [
          shapeLayer('Coral Arrow', [
            group('Shaft', [bezPath([[-132, 0], [134, 0]], false), stroke(PAL.coral, 16)]),
            group('Arrowhead', [
              bezPath([
                [104, -22],
                [144, 0],
                [104, 22],
              ]),
              fill(PAL.goldBright),
            ]),
          ], { p: loopVec([256, 256], [274, 256], 45, 90, SPRING) }),
          shapeLayer('Gold Bow', [
            group('Arc', [
              bezPath([
                [14, -124],
                [92, 0, -24, -56, -24, 56],
                [14, 124],
              ], false),
              stroke(PAL.gold, 18),
            ]),
            group('Bowstring', [bezPath([[14, -124], [-42, 0], [14, 124]], false), stroke(PAL.ivory, 7)]),
          ]),
          shapeLayer('Apricot Sun & Peaks', [
            group('Sun', [ellipse([0, -24], [148, 148]), fill(PAL.apricot)], {
              s: loopVec([94, 94], [108, 108]),
            }),
            group('Mountain', [
              bezPath([
                [-136, 104],
                [-54, 12],
                [0, 56],
                [64, 6],
                [136, 104],
              ]),
              fill(PAL.cobalt),
            ]),
          ]),
        ],
        PAL.apricot,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'nurse',
    title: 'The Nurse',
    tagline: 'Devoted · Healing · Luminous',
    preset: 'liquid-silk',
    shape: 'pill',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Nurse',
        [
          shapeLayer('Gold Cross', [
            group('V', [rect([0, -8], [22, 64], 6), fill(PAL.goldBright)]),
            group('H', [rect([0, -8], [64, 22], 6), fill(PAL.goldBright)]),
          ], { s: loopVec([92, 92], [116, 116], 25, 90, SPRING) }),
          shapeLayer('Bandage Ribbon', [
            group('Wrap', [
              bezPath([
                [-96, 18],
                [0, 54, -44, -12, 44, -12],
                [96, 18],
              ], false),
              stroke(PAL.ivory, 24),
            ]),
          ]),
          shapeLayer('Jewel Heart', [
            group('Heart', [
              bezPath([
                [0, -48, -42, -58, -94, -22],
                [0, 122, -98, -32, 98, -32],
                [0, -48, 94, -22, 42, -58],
              ]),
              fill(PAL.teal),
              stroke(PAL.ultramarine, 14),
            ]),
          ], { s: loopVec([94, 94], [108, 108], 22, 90, SPRING) }),
        ],
        PAL.teal,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'librarian',
    title: 'The Librarian',
    tagline: 'Curious · Poetic · Knowing',
    preset: 'relief',
    shape: 'tile',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Librarian',
        [
          shapeLayer('Apricot Door', [
            group('Arch', [rect([0, -76], [74, 98], 36), fill(PAL.cobalt), stroke(PAL.gold, 10)]),
            group('Glow', [rect([0, -70], [38, 68], 18), fill(PAL.apricot)], {
              o: loopScalar(65, 100),
            }),
          ]),
          shapeLayer('Golden Stairs', [
            group('Step1', [rect([-20, 42], [112, 22], 6), fill(PAL.gold)]),
            group('Step2', [rect([0, 14], [90, 22], 6), fill(PAL.goldBright)]),
            group('Step3', [rect([16, -14], [70, 22], 6), fill(PAL.gold)]),
          ], { p: loopVec([256, 262], [256, 250]) }),
          shapeLayer('Open Book', [
            group('LeftPage', [
              bezPath([
                [0, 88],
                [-128, 66],
                [-114, 124],
                [0, 134],
              ]),
              fill(PAL.ivory),
            ]),
            group('RightPage', [
              bezPath([
                [0, 88],
                [128, 66],
                [114, 124],
                [0, 134],
              ]),
              fill(PAL.goldBright),
            ]),
          ]),
        ],
        PAL.ultramarine,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'cowgirl',
    title: 'The Cowgirl',
    tagline: 'Untamed · Golden · Free',
    preset: 'liquid-silk',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Cowgirl',
        [
          shapeLayer('Center Star', [
            group('Star', [star([0, -28], 6, 36, 12), fill(PAL.ivory)], {
              r: rotLoop(0, 180),
              s: loopVec([86, 86], [116, 116]),
            }),
          ]),
          shapeLayer('Horseshoe', [
            group('U', [
              bezPath([
                [-72, -104],
                [-88, 22, 0, -56, 0, 56],
                [0, 68, -48, 0, 48, 0],
                [88, 22, 0, 56, 0, -56],
                [72, -104],
              ], false),
              stroke(PAL.gold, 34),
            ]),
          ], { p: loopVec([256, 246], [256, 232]) }),
          shapeLayer('Desert Mesa', [
            group('Mesa', [
              bezPath([
                [-140, 126],
                [-86, 76],
                [-16, 76],
                [28, 126],
              ]),
              fill(PAL.coral),
            ]),
            group('Cactus', [
              bezPath([
                [84, 126],
                [84, 64],
              ], false),
              stroke(PAL.teal, 18),
            ]),
          ]),
        ],
        PAL.coral,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'goth',
    title: 'The Goth',
    tagline: 'Nocturnal · Velvet · Unapologetic',
    preset: 'vortex',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Goth',
        [
          shapeLayer('Luna Moth', [
            group('Left Wing', [
              bezPath([
                [-8, -12],
                [-128, -56, 32, -28, -48, 36],
                [-88, 92],
                [-12, 24],
              ]),
              fill(PAL.ivory),
              stroke(PAL.lilac, 8),
            ], { s: loopVec([100, 100], [38, 100], 45, 90, SPRING) }),
            group('Right Wing', [
              bezPath([
                [8, -12],
                [128, -56, -32, -28, 48, 36],
                [88, 92],
                [12, 24],
              ]),
              fill(PAL.ivory),
              stroke(PAL.lilac, 8),
            ], { s: loopVec([100, 100], [38, 100], 45, 90, SPRING) }),
            group('Body', [ellipse([0, 12], [24, 88]), fill(PAL.goldBright)]),
          ], { p: loopVec([256, 272], [256, 258]) }),
          shapeLayer('Violet Eclipse', [
            group('Corona', [ellipse([0, -52], [164, 164]), fill(PAL.violet)]),
            group('Umbra', [ellipse([0, -52], [126, 126]), fill(PAL.aubergine)]),
          ], { s: loopVec([95, 95], [106, 106]) }),
        ],
        PAL.violet,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'hippie',
    title: 'The Hippie',
    tagline: 'Groovy · Sunlit · Open-Hearted',
    preset: 'flowstate',
    shape: 'pill',
    depthMode: 'chroma',
    buildLottie: () =>
      wrapLottie(
        'The Hippie',
        [
          shapeLayer('Peace Center', [
            group('Disc', [ellipse([0, 0], [82, 82]), fill(PAL.apricot), stroke(PAL.plum, 10)]),
            group('Lines', [
              bezPath([
                [0, -34],
                [0, 34],
              ], false),
              bezPath([
                [0, 0],
                [-24, 24],
              ], false),
              bezPath([
                [0, 0],
                [24, 24],
              ], false),
              stroke(PAL.plum, 8),
            ]),
          ]),
          shapeLayer('Daisy Petals', [
            group('PetalsA', [star([0, 0], 10, 146, 56), fill(PAL.ivory)]),
            group('Poppies', [
              ellipse([-108, -94], [52, 52]),
              ellipse([112, 86], [52, 52]),
              fill(PAL.coral),
            ]),
          ], { r: rotLoop(0, 180) }),
        ],
        PAL.apricot,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'muse',
    title: 'The Muse',
    tagline: 'Electric · Inspired · Untethered',
    preset: 'flowstate',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Muse',
        [
          shapeLayer('Color Ribbons', [
            group('Ribbon1', [
              bezPath([
                [-120, 86],
                [0, -94, -56, 32, 56, -32],
                [122, -62],
              ], false),
              stroke(PAL.coral, 20),
              trim(stat(0), loopScalar(35, 100)),
            ]),
            group('Ribbon2', [
              bezPath([
                [-108, -68],
                [0, 74, -48, -28, 48, 28],
                [114, 78],
              ], false),
              stroke(PAL.ultramarine, 18),
            ]),
          ]),
          shapeLayer('Gold Lyre', [
            group('Frame', [
              bezPath([
                [-68, -68],
                [-78, 36, 0, -36, 0, 36],
                [0, 88],
                [78, 36, 0, 36, 0, -36],
                [68, -68],
              ], false),
              stroke(PAL.gold, 18),
            ]),
            group('Strings', [
              bezPath([[-28, -56], [-28, 66]], false),
              bezPath([[0, -64], [0, 76]], false),
              bezPath([[28, -56], [28, 66]], false),
              stroke(PAL.ivory, 7),
            ]),
          ], { r: loopScalar(-6, 6) }),
        ],
        PAL.ultramarine,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'queen',
    title: 'The Queen',
    tagline: 'Sovereign · Gilded · Command',
    preset: 'relief',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Queen',
        [
          shapeLayer('Sun Scepter', [
            group('Staff', [rect([0, 42], [22, 174], 10), fill(PAL.gold)]),
            group('SunHead', [star([0, -56], 12, 74, 42), fill(PAL.goldBright)], {
              r: rotLoop(0, 90),
            }),
            group('Core', [ellipse([0, -56], [56, 56]), fill(PAL.apricot)]),
          ]),
          shapeLayer('Ruby Silk', [
            group('Sash', [
              bezPath([
                [-98, 22],
                [0, 82, -44, -22, 44, -22],
                [98, 12],
              ], false),
              stroke(PAL.ruby, 26),
            ]),
          ], { p: loopVec([256, 260], [256, 248]) }),
        ],
        PAL.ruby,
        PAL.gold,
      ),
  },
  {
    deck: 'venus',
    slug: 'tomboy',
    title: 'The Tomboy',
    tagline: 'Kinetic · Fearless · Playful',
    preset: 'flowstate',
    shape: 'tile',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Tomboy',
        [
          shapeLayer('Skateboard', [
            group('Deck', [rect([0, 0], [236, 64], 32), fill(PAL.cobalt), stroke(PAL.gold, 8)]),
            group('CoralStar', [star([0, 0], 5, 24, 10), fill(PAL.coral)]),
            group('WheelL', [ellipse([-68, 42], [38, 38]), fill(PAL.apricot)], { r: rotLoop(0, 360) }),
            group('WheelR', [ellipse([68, 42], [38, 38]), fill(PAL.apricot)], { r: rotLoop(0, 360) }),
          ], {
            p: loopVec([256, 268], [256, 226], 45, 90, SPRING),
            r: loopScalar(-34, -18),
          }),
        ],
        PAL.ultramarine,
        PAL.apricot,
      ),
  },
  {
    deck: 'venus',
    slug: 'siren',
    title: 'The Siren',
    tagline: 'Alluring · Oceanic · Mythic',
    preset: 'liquid-silk',
    shape: 'pill',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Siren',
        [
          shapeLayer('Pearl & Shell', [
            group('Shell', [
              star([0, -24], 7, 108, 72),
              fill(PAL.lilac),
              stroke(PAL.coral, 10),
            ], { s: loopVec([94, 94], [105, 105]) }),
            group('Pearl', [ellipse([0, -14], [42, 42]), fill(PAL.ivory)]),
          ]),
          shapeLayer('Sea Silk Waves', [
            group('Wave1', [
              bezPath([
                [-134, 68],
                [0, 34, -56, 28, 56, -28],
                [134, 72],
              ], false),
              stroke(PAL.ultramarine, 28),
            ]),
            group('Wave2', [
              bezPath([
                [-118, 104],
                [0, 78, -48, 22, 48, -22],
                [118, 106],
              ], false),
              stroke(PAL.teal, 20),
            ]),
          ], { p: loopVec([246, 258], [266, 250]) }),
        ],
        PAL.ultramarine,
        PAL.lilac,
      ),
  },
  {
    deck: 'venus',
    slug: 'rebel',
    title: 'The Rebel',
    tagline: 'Defiant · Sharp · Electric',
    preset: 'flowstate',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Rebel',
        [
          shapeLayer('Safety Pin', [
            group('Pin', [rect([0, 0], [192, 54], 27), stroke(PAL.gold, 18)]),
          ], { r: loopScalar(18, 28) }),
          shapeLayer('Lightning Bolt', [
            group('Bolt', [
              bezPath([
                [46, -138],
                [-52, -4],
                [6, -4],
                [-46, 138],
                [56, 4],
                [-4, 4],
              ]),
              fill(PAL.coral),
              stroke(PAL.ivory, 8),
            ]),
          ], { s: loopVec([92, 92], [112, 112], 20, 90, SPRING) }),
          shapeLayer('Electric Silk', [
            group('Arc', [
              bezPath([
                [-136, -48],
                [0, 48, -56, -32, 56, 32],
                [136, -36],
              ], false),
              stroke(PAL.violet, 18),
              trim(stat(0), loopScalar(40, 100)),
            ]),
          ]),
        ],
        PAL.coral,
        PAL.violet,
      ),
  },
  {
    deck: 'venus',
    slug: 'mother-goddess',
    title: 'The Mother Goddess',
    tagline: 'Generous · Rooted · Radiant',
    preset: 'liquid-silk',
    shape: 'pill',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Mother Goddess',
        [
          shapeLayer('Apricot Sun', [
            group('Sun', [ellipse([0, -28], [164, 164]), fill(PAL.apricot)], {
              s: loopVec([94, 94], [108, 108]),
            }),
            group('Sprout', [
              bezPath([
                [0, 32],
                [0, -48],
              ], false),
              stroke(PAL.goldBright, 12),
            ]),
            group('Leaves', [
              ellipse([-24, -46], [42, 24]),
              ellipse([24, -54], [42, 24]),
              fill(PAL.teal),
            ]),
          ]),
          shapeLayer('Cupping Hands', [
            group('Cup', [
              bezPath([
                [-110, 28],
                [-46, 102],
                [46, 102],
                [110, 28],
              ], false),
              stroke(PAL.ivory, 24),
            ]),
          ], { p: loopVec([256, 264], [256, 250]) }),
        ],
        PAL.apricot,
        PAL.gold,
      ),
  },

  // === MARS (12) ===
  {
    deck: 'mars',
    slug: 'pirate',
    title: 'The Pirate',
    tagline: 'Dashing · Bold · Uncharted',
    preset: 'flowstate',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Pirate',
        [
          shapeLayer('Coral Comet', [
            group('Streak', [bezPath([[124, -124], [38, -74]], false), stroke(PAL.coral, 14)]),
            group('Star', [star([38, -74], 4, 22, 8), fill(PAL.apricot)]),
          ], { p: loopVec([256, 256], [236, 272]) }),
          shapeLayer('Gilded Ship', [
            group('Hull', [
              bezPath([
                [-68, 12],
                [68, 12],
                [42, 54],
                [-42, 54],
              ]),
              fill(PAL.gold),
            ]),
            group('Sail', [
              bezPath([
                [-44, 4],
                [0, -76],
                [48, 4],
              ]),
              fill(PAL.ivory),
            ]),
          ], { r: loopScalar(-10, 10), p: loopVec([256, 252], [256, 240]) }),
          shapeLayer('Turquoise Wave', [
            group('Curl', [
              bezPath([
                [-134, 86],
                [0, 32, -56, 26, 56, -26],
                [134, 78],
              ], false),
              stroke(PAL.teal, 32),
            ]),
          ]),
        ],
        PAL.teal,
        PAL.coral,
      ),
  },
  {
    deck: 'mars',
    slug: 'vampire',
    title: 'The Vampire',
    tagline: 'Velvet · Theatrical · Immortal',
    preset: 'vortex',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Vampire',
        [
          crescentLayer('Violet Moon', PAL.violet, 88, [34, -10], { p: [256, 178] }),
          shapeLayer('Ruby Drop', [
            group('Drop', [ellipse([0, 0], [22, 30]), fill(PAL.ruby)]),
          ], {
            p: animProp([kf(0, [256, 300], [256, 360]), { t: 90, s: [256, 300] }]),
            o: animProp([kf(0, 100, 0), { t: 90, s: 100 }]),
          }),
          shapeLayer('Garnet Goblet', [
            group('Cup', [
              bezPath([
                [-68, -42],
                [68, -42],
                [42, 34],
                [-42, 34],
              ]),
              fill(PAL.ruby),
              stroke(PAL.gold, 10),
            ]),
            group('Stem', [rect([0, 74], [20, 78], 6), fill(PAL.gold)]),
            group('Base', [rect([0, 114], [94, 20], 10), fill(PAL.gold)]),
            group('Fangs', [
              bezPath([[-26, -42], [-18, -14], [-10, -42]]),
              bezPath([[10, -42], [18, -14], [26, -42]]),
              fill(PAL.ivory),
            ]),
          ]),
        ],
        PAL.ruby,
        PAL.violet,
      ),
  },
  {
    deck: 'mars',
    slug: 'lumberjack',
    title: 'The Lumberjack',
    tagline: 'Grounded · Warm · Tactile',
    preset: 'relief',
    shape: 'tile',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Lumberjack',
        [
          shapeLayer('Lilac Steam', [
            group('Curl', [
              bezPath([
                [-26, -54],
                [-42, -92, 16, 16, -16, -16],
                [-22, -132],
              ], false),
              stroke(PAL.lilac, 12),
              trim(stat(0), loopScalar(35, 100)),
            ]),
          ]),
          shapeLayer('Camp Mug & Stump', [
            group('Mug', [rect([-28, -28], [52, 46], 10), fill(PAL.coral), stroke(PAL.ivory, 6)]),
            group('Stump', [ellipse([0, 62], [210, 92]), fill(PAL.gold), stroke(PAL.copper, 12)]),
          ]),
          shapeLayer('Copper Axe', [
            group('Handle', [rect([46, 16], [22, 196], 10), fill(PAL.goldBright)], { r: 24 }),
            group('Blade', [
              bezPath([
                [18, -68],
                [88, -86],
                [98, -24],
                [26, -34],
              ]),
              fill(PAL.copper),
            ]),
          ], { r: loopScalar(-4, 6) }),
        ],
        PAL.copper,
        PAL.gold,
      ),
  },
  {
    deck: 'mars',
    slug: 'viking',
    title: 'The Viking',
    tagline: 'Mythic · Storm-Forged · Fearless',
    preset: 'flowstate',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Viking',
        [
          shapeLayer('Horned Helmet', [
            group('LeftHorn', [
              bezPath([
                [-52, -24],
                [-124, -104, 18, 42, -22, -32],
                [-72, 12],
              ]),
              fill(PAL.ivory),
            ]),
            group('RightHorn', [
              bezPath([
                [52, -24],
                [124, -104, -18, 42, 22, -32],
                [72, 12],
              ]),
              fill(PAL.ivory),
            ]),
            group('Dome', [ellipse([0, -10], [136, 118]), fill(PAL.gold), stroke(PAL.copper, 10)]),
            group('Nasal', [rect([0, 26], [26, 78], 8), fill(PAL.goldBright)]),
          ], { p: loopVec([256, 240], [256, 226]) }),
          shapeLayer('Fjord Dawn', [
            group('Sun', [ellipse([0, 96], [108, 64]), fill(PAL.coral)]),
            group('Water', [bezPath([[-128, 108], [128, 108]], false), stroke(PAL.ultramarine, 20)]),
          ]),
        ],
        PAL.ultramarine,
        PAL.gold,
      ),
  },
  {
    deck: 'mars',
    slug: 'cowboy',
    title: 'The Cowboy',
    tagline: 'Cinematic · Laconic · Free',
    preset: 'liquid-silk',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Cowboy',
        [
          shapeLayer('Apricot Horizon', [
            group('Sun', [ellipse([0, 64], [148, 96]), fill(PAL.apricot)]),
          ]),
          shapeLayer('Neckerchief', [
            group('Tails', [
              bezPath([
                [0, 12],
                [-68, 72],
                [-18, 62],
                [48, 86],
              ]),
              fill(PAL.coral),
            ]),
          ], { r: loopScalar(-8, 10) }),
          shapeLayer('Cobalt Stetson', [
            group('Crown', [rect([0, -48], [132, 86], 34), fill(PAL.cobalt), stroke(PAL.gold, 8)]),
            group('Brim', [ellipse([0, -14], [258, 56]), fill(PAL.ultramarine), stroke(PAL.gold, 8)]),
          ], { p: loopVec([256, 242], [256, 228]) }),
        ],
        PAL.apricot,
        PAL.gold,
      ),
  },
  {
    deck: 'mars',
    slug: 'knight',
    title: 'The Knight',
    tagline: 'Chivalrous · Steadfast · Protective',
    preset: 'relief',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Knight',
        [
          shapeLayer('Herald Shield', [
            group('Shield', [
              bezPath([
                [-96, -104],
                [96, -104],
                [96, 20],
                [0, 134],
                [-96, 20],
              ]),
              fill(PAL.cobalt),
              stroke(PAL.silver, 16),
            ]),
            group('GoldStar', [star([0, -14], 4, 52, 16), fill(PAL.goldBright)], {
              s: loopVec([92, 92], [116, 116]),
            }),
          ]),
          shapeLayer('Gauntlet Rose', [
            group('Rose', [star([-62, 68], 6, 36, 22), fill(PAL.coral)]),
          ], { r: loopScalar(-10, 10) }),
        ],
        PAL.silver,
        PAL.gold,
      ),
  },
  {
    deck: 'mars',
    slug: 'prince',
    title: 'The Prince',
    tagline: 'Romantic · Velvet · Charmed',
    preset: 'liquid-silk',
    shape: 'pill',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Prince',
        [
          shapeLayer('Velvet Box', [
            group('Box', [rect([0, 56], [194, 118], 22), fill(PAL.cobalt), stroke(PAL.gold, 10)]),
          ]),
          shapeLayer('Signet Ring', [
            group('Band', [ellipse([0, 8], [136, 136]), stroke(PAL.gold, 28)]),
            group('LavenderGem', [star([0, -44], 6, 52, 36, 0, 2), fill(PAL.lilac), stroke(PAL.ivory, 6)]),
          ], { s: loopVec([94, 94], [106, 106]) }),
          shapeLayer('Coral Sash', [
            group('Sash', [
              bezPath([
                [-116, 98],
                [0, 134, -44, -18, 44, -18],
                [116, 98],
              ], false),
              stroke(PAL.coral, 18),
            ]),
          ]),
        ],
        PAL.lilac,
        PAL.gold,
      ),
  },
  {
    deck: 'mars',
    slug: 'werewolf',
    title: 'The Werewolf',
    tagline: 'Wild · Lunar · Untamed',
    preset: 'flowstate',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Werewolf',
        [
          shapeLayer('Claw Crescents', [
            group('C1', [bezPath([[-112, -106], [-64, -76]], false), stroke(PAL.goldBright, 10)]),
            group('C2', [bezPath([[-94, -124], [-46, -94]], false), stroke(PAL.goldBright, 10)]),
          ], { o: loopScalar(45, 100) }),
          shapeLayer('Apricot Moon', [
            group('FullMoon', [ellipse([48, -56], [154, 154]), fill(PAL.apricot)]),
          ], { s: loopVec([94, 94], [108, 108]) }),
          shapeLayer('Wolf Silhouette', [
            group('Howl', [
              bezPath([
                [-82, 122],
                [-64, 12],
                [-16, -54],
                [-18, -94],
                [8, -64],
                [46, -98],
                [24, -48],
                [44, 24],
                [74, 122],
              ]),
              fill(PAL.cobalt),
              stroke(PAL.violet, 10),
            ]),
          ], { r: loopScalar(-4, 4) }),
        ],
        PAL.apricot,
        PAL.violet,
      ),
  },
  {
    deck: 'mars',
    slug: 'rockstar',
    title: 'The Rockstar',
    tagline: 'Electric · Magnetic · Loud',
    preset: 'flowstate',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Rockstar',
        [
          shapeLayer('Sound Waves', [
            group('WaveA', [
              ellipse([0, -24], [248, 148]),
              stroke(PAL.ultramarine, 16),
              trim(stat(0), loopScalar(45, 100)),
            ], { r: -18 }),
            group('WaveB', [
              ellipse([0, 18], [224, 124]),
              stroke(PAL.coral, 14),
            ], { r: 20 }),
          ]),
          shapeLayer('Vintage Mic', [
            group('Head', [rect([0, -34], [86, 118], 42), fill(PAL.gold), stroke(PAL.coral, 10)]),
            group('Stand', [rect([0, 74], [22, 110], 10), fill(PAL.goldBright)]),
            group('MicStar', [star([0, -36], 5, 22, 9), fill(PAL.coral)]),
          ], { r: loopScalar(-14, -6), s: loopVec([94, 94], [106, 106]) }),
        ],
        PAL.coral,
        PAL.ultramarine,
      ),
  },
  {
    deck: 'mars',
    slug: 'professor',
    title: 'The Professor',
    tagline: 'Observant · Cosmic · Wry',
    preset: 'relief',
    shape: 'pill',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Professor',
        [
          shapeLayer('Orrery Orbit', [
            group('OrbitRing', [ellipse([0, 28], [164, 62]), stroke(PAL.teal, 10)]),
            group('Planet', [ellipse([0, 28], [38, 38]), fill(PAL.teal)], {
              p: loopVec([184, 284], [328, 284]),
            }),
          ]),
          shapeLayer('Gold Spectacles', [
            group('LensL', [ellipse([-68, -32], [106, 106]), stroke(PAL.gold, 16)]),
            group('LensR', [ellipse([68, -32], [106, 106]), stroke(PAL.gold, 16)]),
            group('Bridge', [bezPath([[-16, -32], [16, -32]], false), stroke(PAL.gold, 14)]),
          ]),
          shapeLayer('Plum Bowtie', [
            group('Bow', [
              bezPath([
                [-64, 84],
                [0, 106],
                [64, 84],
                [64, 132],
                [0, 110],
                [-64, 132],
              ]),
              fill(PAL.violet),
            ]),
          ]),
        ],
        PAL.teal,
        PAL.gold,
      ),
  },
  {
    deck: 'mars',
    slug: 'warrior',
    title: 'The Warrior',
    tagline: 'Composed · Precise · Resolute',
    preset: 'relief',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Warrior',
        [
          shapeLayer('Crossed Swords', [
            group('SwordL', [rect([0, -8], [18, 240], 6), fill(PAL.ivory), stroke(PAL.gold, 6)], {
              r: loopScalar(-34, -28),
            }),
            group('SwordR', [rect([0, -8], [18, 240], 6), fill(PAL.ivory), stroke(PAL.gold, 6)], {
              r: loopScalar(34, 28),
            }),
          ]),
          shapeLayer('Vermilion Dawn', [
            group('Sun', [ellipse([0, -18], [156, 156]), fill(PAL.coral)], {
              s: loopVec([94, 94], [106, 106]),
            }),
            group('Peaks', [
              bezPath([
                [-140, 108],
                [-46, 36],
                [0, 68],
                [58, 32],
                [140, 108],
              ]),
              fill(PAL.cobalt),
            ]),
          ]),
        ],
        PAL.coral,
        PAL.gold,
      ),
  },
  {
    deck: 'mars',
    slug: 'poet',
    title: 'The Poet',
    tagline: 'Replies in Stanzas · Cries at Adverts',
    preset: 'liquid-silk',
    shape: 'bevel',
    depthMode: 'sculpt',
    buildLottie: () =>
      wrapLottie(
        'The Poet',
        [
          shapeLayer('Cobalt Ink River', [
            group('River', [
              bezPath([
                [-128, 86],
                [0, 48, -56, 28, 56, -28],
                [128, 78],
              ], false),
              stroke(PAL.ultramarine, 26),
              trim(stat(0), loopScalar(30, 100)),
            ]),
          ]),
          shapeLayer('Violet Quill', [
            group('Feather', [
              bezPath([
                [0, -118],
                [38, -36],
                [12, 22],
                [0, 46],
                [-12, 22],
                [-34, -38],
              ]),
              fill(PAL.violet),
              stroke(PAL.ivory, 6),
            ]),
          ], {
            p: loopVec([224, 248], [296, 242]),
            r: loopScalar(18, 32),
          }),
          crescentLayer('Crescent Face', PAL.ivory, 106, [-48, -10], {
            p: [268, 238],
            r: loopScalar(-5, 5),
          }),
        ],
        PAL.ultramarine,
        PAL.gold,
      ),
  },
];

// === 4 UI KIT AMBIENT LOTTIE EMBLEMS ===
const UI_EMBLEMS = [
  {
    id: 'consulting-stars',
    title: 'Consulting the Stars',
    tagline: 'Oracle Loading & Ritual Orbit',
    preset: 'vortex',
    shape: 'bevel',
    buildLottie: () =>
      wrapLottie(
        'Consulting the Stars',
        [
          shapeLayer('Orbital Cards', [
            group('CardA', [rect([-64, -24], [64, 96], 10), fill(PAL.cobalt), stroke(PAL.gold, 8)], {
              r: loopScalar(-18, -8),
            }),
            group('CardB', [rect([64, 24], [64, 96], 10), fill(PAL.plum), stroke(PAL.gold, 8)], {
              r: loopScalar(12, 22),
            }),
          ], { r: rotLoop(0, 360) }),
          shapeLayer('Center Star', [
            group('Star', [star([0, 0], 8, 58, 18), fill(PAL.goldBright)], {
              r: rotLoop(0, -180),
              s: loopVec([86, 86], [116, 116]),
            }),
          ]),
        ],
        PAL.violet,
        PAL.gold,
      ),
  },
  {
    id: 'deck-venus',
    title: 'Venus Deck Emblem',
    tagline: '16 Feminine Archetypes',
    preset: 'liquid-silk',
    shape: 'pill',
    buildLottie: () =>
      wrapLottie(
        'Venus Deck',
        [
          shapeLayer('Venus Planet', [
            group('Orb', [ellipse([36, -34], [118, 118]), fill(PAL.coral)]),
            group('Ring', [ellipse([0, 4], [248, 64]), stroke(PAL.gold, 14)], { r: -18 }),
          ]),
          shapeLayer('Orchid Bloom', [
            group('Petals', [star([-34, 26], 5, 76, 32), fill(PAL.lilac), stroke(PAL.ivory, 8)], {
              r: loopScalar(-8, 8),
              s: loopVec([94, 94], [106, 106]),
            }),
            group('Core', [ellipse([-34, 26], [26, 26]), fill(PAL.coral)]),
          ]),
        ],
        PAL.coral,
        PAL.gold,
      ),
  },
  {
    id: 'deck-mars',
    title: 'Mars Deck Emblem',
    tagline: '12 Masculine Archetypes',
    preset: 'flowstate',
    shape: 'bevel',
    buildLottie: () =>
      wrapLottie(
        'Mars Deck',
        [
          shapeLayer('Solar Flames', [
            group('Flames', [
              bezPath([
                [-96, 98],
                [-52, 28],
                [-12, 68],
                [18, 12],
                [54, 68],
                [96, 36],
                [108, 98],
              ]),
              fill(PAL.coral),
            ]),
          ], { p: loopVec([256, 264], [256, 248]) }),
          shapeLayer('Cobalt Eclipse', [
            group('Corona', [ellipse([0, -18], [188, 188]), fill(PAL.ultramarine)]),
            group('Core', [ellipse([0, -18], [150, 150]), fill(PAL.aubergine)]),
          ], { s: loopVec([95, 95], [106, 106]) }),
        ],
        PAL.ultramarine,
        PAL.coral,
      ),
  },
  {
    id: 'deck-both',
    title: 'Both Decks Union',
    tagline: '28 Living Archetypes',
    preset: 'vortex',
    shape: 'tile',
    buildLottie: () =>
      wrapLottie(
        'Both Decks',
        [
          shapeLayer('Union Orbs', [
            group('MarsOrb', [ellipse([54, 0], [146, 146]), fill(PAL.ultramarine)], {
              p: loopVec([48, 0], [64, -10]),
            }),
            group('VenusOrb', [ellipse([-54, 0], [146, 146]), fill(PAL.coral)], {
              p: loopVec([-48, 0], [-64, 10]),
            }),
          ], { r: loopScalar(-8, 8) }),
        ],
        PAL.violet,
        PAL.gold,
      ),
  },
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function buildConfigForArchetype(item) {
  return {
    engine: 'WebFlowEngine',
    version: '1.0.0',
    id: item.slug,
    deck: item.deck,
    title: item.title,
    tagline: item.tagline,
    cardPng: `/know-thyself/cards/${item.deck}/${item.slug}.png`,
    lottieJson: `/know-thyself/lottie/${item.deck}/${item.slug}.json`,
    voxel: {
      preset: item.preset,
      shape: item.shape,
      resolution: 84,
      depthMode: item.depthMode,
      depthScale: 1.0,
      gap: 0.1,
      specular: 0.78,
      tiltStrength: 0.72,
      autoKeyBackdrop: false,
    },
    fluid: {
      flowSpeed: item.preset === 'flowstate' ? 1.05 : item.preset === 'vortex' ? 0.92 : 0.72,
      swirl: item.preset === 'vortex' ? 0.96 : item.preset === 'flowstate' ? 0.82 : 0.44,
      linger: 0.78,
      stardust: item.preset === 'relief' ? 0.18 : 0.42,
      motionWake: 0.8,
    },
  };
}

function main() {
  ensureDir(OUT_ROOT);
  ensureDir(path.join(OUT_ROOT, 'cards/venus'));
  ensureDir(path.join(OUT_ROOT, 'cards/mars'));
  ensureDir(path.join(OUT_ROOT, 'lottie/venus'));
  ensureDir(path.join(OUT_ROOT, 'lottie/mars'));
  ensureDir(path.join(OUT_ROOT, 'configs/venus'));
  ensureDir(path.join(OUT_ROOT, 'configs/mars'));
  ensureDir(path.join(OUT_ROOT, 'ui'));

  const manifestCards = [];

  for (const item of ARCHETYPES) {
    const srcPng = path.join(SOURCE_DIR, item.deck, `${item.slug}.png`);
    const dstPng = path.join(OUT_ROOT, 'cards', item.deck, `${item.slug}.png`);
    if (!fs.existsSync(srcPng)) {
      throw new Error(`Missing source PNG: ${srcPng}`);
    }

    // Web-optimize portrait 2:3 card to 256x384 PNG via macOS sips
    execFileSync('sips', ['-Z', '384', '-s', 'format', 'png', srcPng, '--out', dstPng], {
      stdio: 'ignore',
    });

    const lottiePath = path.join(OUT_ROOT, 'lottie', item.deck, `${item.slug}.json`);
    fs.writeFileSync(lottiePath, JSON.stringify(item.buildLottie(), null, 2));

    const cfg = buildConfigForArchetype(item);
    const cfgPath = path.join(OUT_ROOT, 'configs', item.deck, `${item.slug}.json`);
    fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));

    manifestCards.push(cfg);
  }

  const manifestEmblems = [];
  for (const emb of UI_EMBLEMS) {
    const lottiePath = path.join(OUT_ROOT, 'ui', `${emb.id}.json`);
    fs.writeFileSync(lottiePath, JSON.stringify(emb.buildLottie(), null, 2));

    manifestEmblems.push({
      id: emb.id,
      title: emb.title,
      tagline: emb.tagline,
      lottieJson: `/know-thyself/ui/${emb.id}.json`,
      voxel: {
        preset: emb.preset,
        shape: emb.shape,
        resolution: 64,
        depthMode: 'sculpt',
        motionWake: 0.85,
      },
    });
  }

  const manifest = {
    engine: 'WebFlowEngine',
    version: '1.0.0',
    pack: 'Know Thyself Tarot Pack',
    counts: {
      totalCards: manifestCards.length,
      venus: manifestCards.filter((c) => c.deck === 'venus').length,
      mars: manifestCards.filter((c) => c.deck === 'mars').length,
      uiEmblems: manifestEmblems.length,
    },
    cards: manifestCards,
    uiEmblems: manifestEmblems,
  };

  fs.writeFileSync(path.join(OUT_ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(
    `Generated ${manifestCards.length} cards (${manifest.counts.venus} Venus, ${manifest.counts.mars} Mars), ` +
      `${manifestCards.length} card Lotties, ${manifestEmblems.length} UI emblem Lotties, and manifest.json`,
  );
}

main();
