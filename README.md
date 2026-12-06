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

## Know Thyself Oracle Asset Pack

`public/know-thyself/` bundles a complete ready-to-deploy asset pack for `trippy.ch/know-thyself`:

- `public/know-thyself/cards/{venus,mars}/<slug>.png` — 28 web-optimized `256×384` (2:3) tarot card faces (16 Venus + 12 Mars)
- `public/know-thyself/lottie/{venus,mars}/<slug>.json` — 28 bespoke Bodymovin v5.7.4 Lottie kinetic sigils styled in aubergine, champagne gold, electric cobalt, violet, and coral
- `public/know-thyself/ui/` — 4 ambient UI emblem Lotties (`consulting-stars.json`, `deck-venus.json`, `deck-mars.json`, `deck-both.json`)
- `public/know-thyself/configs/{venus,mars}/<slug>.json` — 28 curated `WebFlowEngine` preset/fluid configs
- `public/know-thyself/manifest.json` — Master index of all 28 archetypes and 4 UI emblems

Regenerate from source PNGs on macOS with `node scripts/generate-know-thyself-assets.mjs`.

## MCP Server & Fast Agent Handover

WebFlowEngine ships a **zero-dependency stdio MCP Server** (`mcp/server.mjs`), a standalone single-file ESM runtime (`dist-lib/webflow-engine.js`, ~24 KB gzip), and a fast CLI (`bin/webflow-cli.mjs`) so other coding agents can list, generate, convert, and drop assets straight into any site.

### Connect via MCP (`mcpServers`)

```json
{
  "mcpServers": {
    "webflow": {
      "command": "npx",
      "args": ["-y", "github:menschenkreis/WebFlowEngine"]
    }
  }
}
```

Or locally from a cloned repo:

```json
{
  "mcpServers": {
    "webflow": {
      "command": "node",
      "args": ["/path/to/WebFlowEngine/mcp/server.mjs"]
    }
  }
}
```

### Available MCP Tools
- `webflow_list_assets` — List all presets, shapes, depth modes, 28 Know Thyself cards, and 4 UI emblems
- `webflow_get_asset_bundle` — Get config, PNG/Lottie JSON payload, and `<voxel-art>` HTML/JS snippets for any card or emblem
- `webflow_convert_png_batch` — Rapidly optimize a folder/list of PNGs + generate configs, `manifest.json`, and carousel snippets
- `webflow_generate_lottie` — Synthesize a Bodymovin v5.7.4 Lottie `.json` kinetic sigil (`orbital-3d-helix`, `orb-orbit`, `trim-ring`, `starburst`, `pulse-heart`, `wave-ribbon`, `crescent-moon`, `eclipse-halo`) with optional `ddd: 1` 3D `[x,y,z]` tracks
- `webflow_export_handover` — Export `webflow-engine.js` + cards + Lotties + `manifest.json` + `HANDOVER.md` straight into another repo
- `webflow_render_text_config` — Generate pixel-compatible 2.5D Voxel Text Scene JSON & `<voxel-art>` snippets (`oracle-serif`, `pixel-grotesk`, `arcade-bold`, `silkscreen`)
- `webflow_depth_map_config` — Generate true 3D depth-map Scene JSON & `<voxel-art>` snippets (`parallax-wave`, `floating`, `z-ripple`, `strata-orbit`)

### Available MCP Resources
- `webflow://manifest` (`application/json`)
- `webflow://presets` (`application/json`)
- `webflow://embed-guide` (`text/markdown`)

### Fast CLI Usage

```bash
npm run export -- list --deck venus
npm run export -- bundle witch
npm run export -- lottie --name "Helix 3D" --motif orbital-3d-helix --3d --out ./helix-3d.json
npm run export -- handover --pack know-thyself --out ../my-site/assets/webflow --base /assets/webflow
npm run export -- text --text "KNOW\nTHYSELF" --font oracle-serif --palette oracle-gold --speed 0.75 --smoothness 0.78
npm run export -- depth --src ./cards/venus/witch.png --depth-map ./cards/venus/witch-depth.png --elevation 0.9 --anim parallax-wave --speed 0.75
```

### Adaptive Precision, Speed & Asset Workbench

- **Silky 64×64 `RGBA16F` Fluid & Temporal Smoothing**: Desktop GPUs automatically upgrade to a 64×64 half-float fluid field with EMA temporal smoothing; tune master `speed` (`0.0`–`2.0×`) and `smoothness` (`0.0`–`1.0`) via attributes or Studio sliders.
- **Paired Asset Workbench**: Drop a Color PNG + Depth PNG pair (`art.png` + `art-depth.png`) or 3D Lottie `.json` onto Studio, inspect side-by-side thumbnails, and export **Color PNG**, **Grayscale 3D Depth PNG**, **Bodymovin `ddd: 1` 3D Lottie `.json`**, or a complete Asset Kit.

### 3D Depth Maps & Z-Axis Animation

Lift voxels out of the 2.5D plane into true 3D Z-space using any grayscale depth PNG, normalized `DepthMapGrid`, `ddd: 1` 3D Lottie JSON, or procedural depth preset (`auto-3d`, `orb-sphere`, `z-ripple`, `portal-stage`) with Z-axis animation (`parallax-wave`, `floating`, `z-ripple`, `strata-orbit`):

```html
<voxel-art
  src="./artwork.png"
  depth-map="./artwork-depth.png"
  depth-mode="depth-map"
  depth-elevation="0.90"
  depth-animation="parallax-wave"
  z-motion="1.15"
  speed="0.75"
  smoothness="0.78"
  preset="flowstate"
></voxel-art>
```

Or programmatically:

```js
await el.loadWithDepthMap('./artwork.png', './artwork-depth.png');
```

### Pixel-Compatible Voxel Text

Sculpt crisp typography directly into 2.5D voxels using integer-grid bitmap fonts (`oracle-serif` 7×9, `pixel-grotesk` 5×7, `arcade-bold` 7×7, and thresholded `silkscreen`) with zero anti-aliasing blur:

```html
<voxel-art
  text="KNOW\nTHYSELF"
  font="oracle-serif"
  palette="oracle-gold"
  pixel-scale="2"
  preset="liquid-silk"
  shape="bevel"
></voxel-art>
```

## License

MIT — see [LICENSE](./LICENSE).
