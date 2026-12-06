#!/usr/bin/env node
import {
  convertPngBatch,
  exportHandover,
  generateLottie,
  getAssetBundle,
  listAssets,
  renderDepthMapConfig,
  renderTextConfig,
} from '../mcp/tools.mjs';

function parseFlags(args) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(a);
    }
  }
  return { flags, positional };
}

function printHelp() {
  console.log(`WebFlowEngine CLI — fast asset & agent handover exporter

Commands:
  list [--deck all|venus|mars|ui]
  bundle <id> [--base <url>] [--no-lottie]
  convert --in <dir> --out <dir> [--preset liquid-silk] [--shape bevel] [--max 384] [--base .]
  lottie --name <name> [--motif trim-ring|orb-orbit|starburst|pulse-heart|wave-ribbon|crescent-moon|eclipse-halo] [--out <file>]
  handover --out <dir> [--pack know-thyself|venus|mars|ui-emblems|runtime-only] [--base .] [--no-runtime]
  text --text <str> [--font oracle-serif|pixel-grotesk|arcade-bold|silkscreen] [--palette oracle-gold|flowstate|celestial|ember|ivory] [--scale 2] [--spacing 1] [--preset liquid-silk] [--out <file>]
  depth --src <url> [--depth-map <url>] [--depth-preset custom|auto-3d|orb-sphere|z-ripple|portal-stage] [--elevation 0.88] [--anim parallax-wave|floating|z-ripple|strata-orbit|relief] [--z-motion 1.0] [--invert] [--out <file>]
`);
}

const [, , cmd, ...rest] = process.argv;
const { flags, positional } = parseFlags(rest);

try {
  let out;
  switch (cmd) {
    case 'list':
      out = listAssets({ deck: flags.deck ?? 'all' });
      break;
    case 'bundle':
      out = getAssetBundle({
        id: positional[0] ?? flags.id,
        includeLottie: !flags['no-lottie'],
        baseUrl: flags.base ?? '.',
      });
      break;
    case 'convert':
      out = convertPngBatch({
        inputDir: flags.in,
        outputDir: flags.out,
        maxDimension: flags.max ? Number(flags.max) : 384,
        preset: flags.preset ?? 'liquid-silk',
        shape: flags.shape ?? 'bevel',
        depthMode: flags['depth-mode'] ?? 'sculpt',
        resolution: flags.res ? Number(flags.res) : 84,
        autoKeyBackdrop: Boolean(flags['auto-key']),
        baseUrl: flags.base ?? '.',
      });
      break;
    case 'lottie':
      out = generateLottie({
        name: flags.name ?? positional[0] ?? 'WebFlow Emblem',
        motif: flags.motif ?? 'trim-ring',
        primaryHex: flags.primary ?? '#ff6549',
        secondaryHex: flags.secondary ?? '#e8bd7a',
        accentHex: flags.accent ?? '#8a5cff',
        durationSec: flags.duration ? Number(flags.duration) : 3.0,
        enable3D: Boolean(flags['3d']) || flags.motif === 'orbital-3d-helix',
        outputPath: flags.out,
      });
      break;
    case 'handover':
      out = exportHandover({
        targetDir: flags.out ?? positional[0],
        pack: flags.pack ?? 'know-thyself',
        baseUrl: flags.base ?? '.',
        includeRuntime: !flags['no-runtime'],
      });
      break;
    case 'text':
      out = renderTextConfig({
        text: flags.text ?? positional[0] ?? 'KNOW\\nTHYSELF',
        font: flags.font ?? 'oracle-serif',
        palette: flags.palette ?? 'oracle-gold',
        pixelScale: flags.scale ? Number(flags.scale) : 2,
        letterSpacing: flags.spacing !== undefined ? Number(flags.spacing) : 1,
        preset: flags.preset ?? 'liquid-silk',
        shape: flags.shape ?? 'bevel',
        depthMode: flags['depth-mode'] ?? 'sculpt',
        animationSpeed: flags.speed !== undefined ? Number(flags.speed) : 0.75,
        smoothness: flags.smoothness !== undefined ? Number(flags.smoothness) : 0.78,
        outputPath: flags.out,
      });
      break;
    case 'depth':
      out = renderDepthMapConfig({
        src: flags.src ?? positional[0] ?? './cards/venus/witch.png',
        depthMap: flags['depth-map'] ?? null,
        depthPreset: flags['depth-preset'] ?? (flags['depth-map'] ? 'custom' : 'auto-3d'),
        depthElevation: flags.elevation ? Number(flags.elevation) : 0.88,
        depthAnimation: flags.anim ?? 'parallax-wave',
        zMotion: flags['z-motion'] ? Number(flags['z-motion']) : 1.0,
        depthChannel: flags.channel ?? 'luma',
        invertDepth: Boolean(flags.invert),
        preset: flags.preset ?? 'flowstate',
        shape: flags.shape ?? 'bevel',
        resolution: flags.res ? Number(flags.res) : 84,
        animationSpeed: flags.speed !== undefined ? Number(flags.speed) : 0.75,
        smoothness: flags.smoothness !== undefined ? Number(flags.smoothness) : 0.78,
        outputPath: flags.out,
      });
      break;
    default:
      printHelp();
      process.exit(cmd ? 1 : 0);
  }
  console.log(JSON.stringify(out, null, 2));
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
