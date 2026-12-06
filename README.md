# WebFlowEngine

A lightweight, **zero-runtime-dependency** TypeScript + WebGL2 **2.5D liquid voxel animation engine** that transforms PNG images and Lottie animations into sculpted, light-catching, fluid-morphing UI elements for websites.

Built for tactile depth without turning your site into a heavy 3D game engine.

## Features

- **PNG → 2.5D Sculpted Voxels**: Converts any transparent PNG (or opaque-backdrop image with `auto-key`) using Chamfer Signed Distance Fields, Sobel embossing, 4-neighbor crevice ambient occlusion, and 5 depth modes (`sculpt`, `luminance`, `chroma`, `layered`, `flat-bevel`).
- **Real-Time 2D Navier-Stokes Fluid Field**: A compact 48×48 semi-Lagrangian fluid solver with vorticity confinement and coupled wave elevation drives idle silk waves, hover stirring, hold-to-vortex, and click-to-bloom ripples.
- **Liquid Morph Carousel**: Smoothly morphs between a sequence of PNGs (`sequence`, `autoplay`, `interval`, `pause-on-hover`) along coherent spiral painterly ribbons.
- **Lottie Kinetic Mode + `.json` Support**: Zero-dependency cubic-bezier keyframe & Bodymovin `.json` parser (`LottieVoxelPlayer`, `parseLottieJson`) with `loop`, `ping-pong`, `hover`, and `click` triggers plus **motion-coupled fluid wakes** where the animation's own movement ripples the fluid field.
- **Single Shared WebGL2 Stage**: `SharedVoxelStage` renders every visible `<voxel-art>` element on a page through one offscreen WebGL2 context with `IntersectionObserver` culling—never exhausting browser WebGL context limits.
- **1-Click Scene & Animation JSON**: Copy, inspect, download, or paste back full scene & Lottie JSON configurations directly from the top bar or Studio drawer.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` and drop any PNG (or multiple PNGs) or Bodymovin Lottie `.json` file directly onto the stage.

### Scripts

- `npm run dev` — Start Vite dev server
- `npm run typecheck` — Run strict TypeScript check (`tsc --noEmit`)
- `npm run build` — Typecheck and bundle production assets to `dist/`

## Drop-in `<voxel-art>` Web Component

### Static or Liquid Morph Carousel

```html
<voxel-art
  sequence="oracle-eye.png, the-witch.png, the-poet.png"
  autoplay
  interval="4"
  preset="liquid-silk"
  depth-mode="sculpt"
  shape="bevel"
  resolution="84"
></voxel-art>
```

### Programmatic Lottie / Kinetic Clips

```ts
import { registerVoxelArtElement, parseLottieJson, type VoxelArtElement } from './src/engine';

registerVoxelArtElement('voxel-art');

const el = document.querySelector('voxel-art') as VoxelArtElement;
const lottieData = await fetch('/anim.json').then((r) => r.json());
el.loadLottieJson(lottieData, { trigger: 'hover', speed: 1.0 });
```

## License

MIT — see [LICENSE](./LICENSE).
