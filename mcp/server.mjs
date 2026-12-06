#!/usr/bin/env node
import readline from 'node:readline';
import {
  convertPngBatch,
  EMBED_GUIDE_MD,
  exportHandover,
  generateLottie,
  getAssetBundle,
  listAssets,
  PRESETS_CATALOG,
  readManifest,
  renderDepthMapConfig,
  renderTextConfig,
} from './tools.mjs';

const SERVER_INFO = {
  name: 'webflow-engine-mcp',
  version: '1.0.0',
};

const TOOL_DEFINITIONS = [
  {
    name: 'webflow_list_assets',
    description:
      'List all available WebFlowEngine presets, shapes, depth modes, Know Thyself tarot cards (28), and UI emblems (4).',
    inputSchema: {
      type: 'object',
      properties: {
        deck: {
          type: 'string',
          enum: ['all', 'venus', 'mars', 'ui'],
          description: 'Filter assets by deck or UI emblems (default: all).',
        },
      },
    },
  },
  {
    name: 'webflow_get_asset_bundle',
    description:
      'Fetch a complete self-contained handover bundle for one Know Thyself card or UI emblem (config, PNG path, Lottie JSON, and HTML/JS snippets).',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: {
          type: 'string',
          description: 'Archetype slug or emblem ID (e.g. "witch", "siren", "poet", "consulting-stars").',
        },
        includeLottie: {
          type: 'boolean',
          description: 'Include full Bodymovin Lottie JSON payload (default: true).',
        },
        baseUrl: {
          type: 'string',
          description: 'Base URL/path prefix for generated HTML/JS snippets (default: ".").',
        },
      },
    },
  },
  {
    name: 'webflow_convert_png_batch',
    description:
      'Rapidly convert 1 or more PNG/JPG/WebP images into web-optimized PNGs + WebFlowEngine configs + manifest.json + <voxel-art> carousel snippets.',
    inputSchema: {
      type: 'object',
      required: ['outputDir'],
      properties: {
        inputDir: { type: 'string', description: 'Directory containing input PNG/JPG/WebP files.' },
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'Explicit list of image file paths to convert (alternative to inputDir).',
        },
        outputDir: { type: 'string', description: 'Destination directory for converted assets.' },
        maxDimension: { type: 'number', description: 'Max pixel width/height (default: 384).' },
        preset: {
          type: 'string',
          enum: ['liquid-silk', 'flowstate', 'relief', 'vortex', 'calm'],
          description: 'Motion preset (default: liquid-silk).',
        },
        shape: {
          type: 'string',
          enum: ['bevel', 'pill', 'tile', 'cube'],
          description: 'Voxel geometry shape (default: bevel).',
        },
        depthMode: {
          type: 'string',
          enum: ['sculpt', 'luminance', 'chroma', 'layered', 'flat-bevel'],
          description: '2.5D relief sculpting mode (default: sculpt).',
        },
        resolution: { type: 'number', description: 'Voxel grid resolution (default: 84).' },
        autoKeyBackdrop: {
          type: 'boolean',
          description: 'Auto-cutout solid corner backgrounds (default: false).',
        },
        baseUrl: { type: 'string', description: 'Base URL prefix for generated snippets (default: ".").' },
      },
    },
  },
  {
    name: 'webflow_generate_lottie',
    description:
      'Synthesize a valid Bodymovin v5.7.4 Lottie .json kinetic sigil in WebFlowEngine/Oracle style, ready for LottieVoxelPlayer or any Lottie player.',
    inputSchema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', description: 'Display name for the Lottie animation.' },
        motif: {
          type: 'string',
          enum: [
            'orbital-3d-helix',
            'orb-orbit',
            'trim-ring',
            'starburst',
            'pulse-heart',
            'wave-ribbon',
            'crescent-moon',
            'eclipse-halo',
          ],
          description: 'Animated vector motif (default: trim-ring; orbital-3d-helix uses 3D [x,y,z] paths).',
        },
        primaryHex: { type: 'string', description: 'Primary hex color (default: #ff6549).' },
        secondaryHex: { type: 'string', description: 'Secondary hex color (default: #e8bd7a).' },
        accentHex: { type: 'string', description: 'Accent hex color (default: #8a5cff).' },
        durationSec: { type: 'number', description: 'Loop duration in seconds (default: 3.0).' },
        enable3D: { type: 'boolean', description: 'Emit Bodymovin ddd:1 3D layer transforms & [x,y,z] tracks.' },
        outputPath: { type: 'string', description: 'Optional file path to write the generated .json.' },
      },
    },
  },
  {
    name: 'webflow_export_handover',
    description:
      'Export a complete self-contained WebFlowEngine handover bundle (standalone webflow-engine.js runtime + cards + Lottie JSONs + manifest.json + HANDOVER.md) to a target project directory.',
    inputSchema: {
      type: 'object',
      required: ['targetDir'],
      properties: {
        targetDir: { type: 'string', description: 'Destination directory in the target project.' },
        pack: {
          type: 'string',
          enum: ['know-thyself', 'venus', 'mars', 'ui-emblems', 'runtime-only'],
          description: 'Which asset pack to export (default: know-thyself).',
        },
        baseUrl: {
          type: 'string',
          description: 'Base URL path where targetDir will be served (e.g. "/assets/webflow").',
        },
        includeRuntime: {
          type: 'boolean',
          description: 'Include standalone webflow-engine.js ESM runtime (default: true).',
        },
      },
    },
  },
  {
    name: 'webflow_render_text_config',
    description:
      'Generate a pixel-compatible WebFlowEngine Voxel Text configuration, Scene JSON, and ready-to-drop <voxel-art> HTML/JS snippets using integer-grid bitmap fonts.',
    inputSchema: {
      type: 'object',
      required: ['text'],
      properties: {
        text: { type: 'string', description: 'Text to sculpt in 2.5D voxels (use \\n for line breaks).' },
        font: {
          type: 'string',
          enum: ['oracle-serif', 'pixel-grotesk', 'arcade-bold', 'silkscreen'],
          description: 'Pixel-compatible font face (default: oracle-serif).',
        },
        palette: {
          type: 'string',
          enum: ['oracle-gold', 'flowstate', 'celestial', 'ember', 'ivory'],
          description: 'Curated voxel gradient palette (default: oracle-gold).',
        },
        pixelScale: { type: 'number', description: 'Integer pixel upscaling factor 1-3 (default: 2).' },
        letterSpacing: { type: 'number', description: 'Pixel gap between glyphs 0-4 (default: 1).' },
        preset: {
          type: 'string',
          enum: ['liquid-silk', 'flowstate', 'relief', 'vortex', 'calm'],
          description: 'Fluid motion preset (default: liquid-silk).',
        },
        shape: {
          type: 'string',
          enum: ['cube', 'bevel', 'column', 'orb'],
          description: 'Voxel geometry shape (default: bevel).',
        },
        depthMode: {
          type: 'string',
          enum: ['relief', 'extrude', 'sculpt'],
          description: '2.5D sculpting depth mode (default: sculpt).',
        },
        animationSpeed: { type: 'number', description: 'Master animation speed 0.0-2.5 (default: 0.75).' },
        smoothness: { type: 'number', description: 'Temporal & fluid smoothing 0.0-1.0 (default: 0.78).' },
        outputPath: { type: 'string', description: 'Optional file path to write the Scene JSON.' },
      },
    },
  },
  {
    name: 'webflow_depth_map_config',
    description:
      'Generate a true 3D depth-map WebFlowEngine configuration, Scene JSON (with depth3d Z-elevation & Z-axis animation), and ready-to-drop <voxel-art> HTML/JS snippets.',
    inputSchema: {
      type: 'object',
      properties: {
        src: { type: 'string', description: 'Color artwork PNG URL/path (default: ./cards/venus/witch.png).' },
        depthMap: { type: 'string', description: 'Optional grayscale depth-map PNG URL/path (white=near, black=far).' },
        depthPreset: {
          type: 'string',
          enum: ['custom', 'auto-3d', 'orb-sphere', 'z-ripple', 'portal-stage'],
          description: 'Procedural 3D depth field or custom depth PNG.',
        },
        depthElevation: { type: 'number', description: 'True 3D Z separation 0.0-1.5 (default: 0.88).' },
        depthAnimation: {
          type: 'string',
          enum: ['parallax-wave', 'floating', 'z-ripple', 'strata-orbit', 'relief'],
          description: '3rd-dimension Z-axis animation mode (default: parallax-wave).',
        },
        zMotion: { type: 'number', description: '3D Z wave/strata amplitude 0.0-2.0 (default: 1.0).' },
        depthChannel: {
          type: 'string',
          enum: ['luma', 'r', 'g', 'b', 'a'],
          description: 'Channel read from external depth map image (default: luma).',
        },
        invertDepth: { type: 'boolean', description: 'Invert near/far depth polarity.' },
        preset: {
          type: 'string',
          enum: ['liquid-silk', 'flowstate', 'relief', 'vortex', 'calm'],
          description: 'Fluid motion preset (default: flowstate).',
        },
        shape: {
          type: 'string',
          enum: ['bevel', 'pill', 'tile', 'cube'],
          description: 'Voxel geometry shape (default: bevel).',
        },
        resolution: { type: 'number', description: 'Grid resolution 24-144 (default: 84).' },
        animationSpeed: { type: 'number', description: 'Master animation speed 0.0-2.5 (default: 0.75).' },
        smoothness: { type: 'number', description: 'Temporal & fluid smoothing 0.0-1.0 (default: 0.78).' },
        outputPath: { type: 'string', description: 'Optional file path to write the Scene JSON.' },
      },
    },
  },
];

const RESOURCES = [
  {
    uri: 'webflow://manifest',
    name: 'Know Thyself Oracle Pack Manifest',
    description: 'Master index of all 28 Know Thyself cards and 4 UI emblem Lottie animations.',
    mimeType: 'application/json',
  },
  {
    uri: 'webflow://presets',
    name: 'WebFlowEngine Motion Presets',
    description: 'Curated fluid and voxel presets (liquid-silk, flowstate, relief, vortex, calm).',
    mimeType: 'application/json',
  },
  {
    uri: 'webflow://embed-guide',
    name: 'WebFlowEngine Agent Embed Guide',
    description: 'Drop-in instructions for using webflow-engine.js, <voxel-art>, and Lottie mode.',
    mimeType: 'text/markdown',
  },
];

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

function sendResult(id, result) {
  send({ jsonrpc: '2.0', id, result });
}

function sendError(id, code, message) {
  send({ jsonrpc: '2.0', id, error: { code, message } });
}

function handleRequest(req) {
  const { id, method, params } = req;

  if (method === 'notifications/initialized' || method === 'notifications/cancelled') {
    return;
  }

  if (method === 'initialize') {
    const protocolVersion = params?.protocolVersion ?? '2024-11-05';
    return sendResult(id, {
      protocolVersion,
      capabilities: {
        tools: {},
        resources: {},
      },
      serverInfo: SERVER_INFO,
    });
  }

  if (method === 'ping') {
    return sendResult(id, {});
  }

  if (method === 'tools/list') {
    return sendResult(id, { tools: TOOL_DEFINITIONS });
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments ?? {};
    try {
      let data;
      switch (toolName) {
        case 'webflow_list_assets':
          data = listAssets(args);
          break;
        case 'webflow_get_asset_bundle':
          data = getAssetBundle(args);
          break;
        case 'webflow_convert_png_batch':
          data = convertPngBatch(args);
          break;
        case 'webflow_generate_lottie':
          data = generateLottie(args);
          break;
        case 'webflow_export_handover':
          data = exportHandover(args);
          break;
        case 'webflow_render_text_config':
          data = renderTextConfig(args);
          break;
        case 'webflow_depth_map_config':
          data = renderDepthMapConfig(args);
          break;
        default:
          return sendError(id, -32601, `Unknown tool: ${toolName}`);
      }
      return sendResult(id, {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
      });
    } catch (err) {
      return sendResult(id, {
        isError: true,
        content: [{ type: 'text', text: err instanceof Error ? err.message : String(err) }],
      });
    }
  }

  if (method === 'resources/list') {
    return sendResult(id, { resources: RESOURCES });
  }

  if (method === 'resources/read') {
    const uri = params?.uri;
    try {
      if (uri === 'webflow://manifest') {
        return sendResult(id, {
          contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(readManifest(), null, 2) }],
        });
      }
      if (uri === 'webflow://presets') {
        return sendResult(id, {
          contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(PRESETS_CATALOG, null, 2) }],
        });
      }
      if (uri === 'webflow://embed-guide') {
        return sendResult(id, {
          contents: [{ uri, mimeType: 'text/markdown', text: EMBED_GUIDE_MD }],
        });
      }
      return sendError(id, -32602, `Unknown resource URI: ${uri}`);
    } catch (err) {
      return sendError(id, -32603, err instanceof Error ? err.message : String(err));
    }
  }

  if (id !== undefined) {
    sendError(id, -32601, `Method not found: ${method}`);
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const req = JSON.parse(trimmed);
    handleRequest(req);
  } catch (err) {
    process.stderr.write(`WebFlow MCP parse error: ${err}\n`);
  }
});
