import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';

const SERVER_PATH = path.resolve(process.cwd(), 'mcp/server.mjs');

function createMcpClient() {
  const child = spawn(process.execPath, [SERVER_PATH], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  let nextId = 1;
  const pending = new Map();
  let stderrLog = '';

  child.stderr.on('data', (chunk) => {
    stderrLog += chunk.toString();
  });

  const rl = readline.createInterface({ input: child.stdout });
  rl.on('line', (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const msg = JSON.parse(trimmed);
    const handler = pending.get(msg.id);
    if (handler) {
      pending.delete(msg.id);
      if (msg.error) handler.reject(new Error(`${msg.error.code}: ${msg.error.message}`));
      else handler.resolve(msg.result);
    }
  });

  const call = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
    });

  const notify = (method, params = {}) => {
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method, params })}\n`);
  };

  const close = () => {
    rl.close();
    child.kill();
  };

  return { call, notify, close, getStderr: () => stderrLog };
}

async function run() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'webflow-mcp-test-'));
  const client = createMcpClient();

  try {
    // 1. Initialize & ping
    const init = await client.call('initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'test-client', version: '1.0.0' },
    });
    assert.equal(init.serverInfo.name, 'webflow-engine-mcp');
    client.notify('notifications/initialized');
    await client.call('ping');

    // 2. Tools list
    const toolsRes = await client.call('tools/list');
    const toolNames = toolsRes.tools.map((t) => t.name);
    assert.deepEqual(toolNames, [
      'webflow_list_assets',
      'webflow_get_asset_bundle',
      'webflow_convert_png_batch',
      'webflow_generate_lottie',
      'webflow_export_handover',
      'webflow_render_text_config',
      'webflow_depth_map_config',
    ]);

    // 3. Resources list & read
    const resList = await client.call('resources/list');
    assert.equal(resList.resources.length, 3);
    for (const r of resList.resources) {
      const content = await client.call('resources/read', { uri: r.uri });
      assert.ok(content.contents[0].text.length > 50);
    }

    // 4. webflow_list_assets
    const listCall = await client.call('tools/call', {
      name: 'webflow_list_assets',
      arguments: { deck: 'all' },
    });
    const listData = JSON.parse(listCall.content[0].text);
    assert.equal(listData.counts.cards, 28);
    assert.equal(listData.counts.uiEmblems, 4);

    // 5. webflow_get_asset_bundle
    const bundleCall = await client.call('tools/call', {
      name: 'webflow_get_asset_bundle',
      arguments: { id: 'witch', includeLottie: true, baseUrl: '/assets/oracle' },
    });
    const bundleData = JSON.parse(bundleCall.content[0].text);
    assert.equal(bundleData.id, 'witch');
    assert.equal(bundleData.lottieJson.v, '5.7.4');
    assert.ok(bundleData.htmlSnippet.includes('/assets/oracle/cards/venus/witch.png'));

    // 6. webflow_generate_lottie
    const lottieOut = path.join(tmpDir, 'sigil.json');
    const lottieCall = await client.call('tools/call', {
      name: 'webflow_generate_lottie',
      arguments: {
        name: 'Test Orb',
        motif: 'orb-orbit',
        outputPath: lottieOut,
      },
    });
    const lottieData = JSON.parse(lottieCall.content[0].text);
    assert.equal(lottieData.lottieJson.v, '5.7.4');
    assert.ok(fs.existsSync(lottieOut));

    // 6b. webflow_generate_lottie 3D (ddd: 1)
    const lottie3dCall = await client.call('tools/call', {
      name: 'webflow_generate_lottie',
      arguments: {
        name: 'Helix 3D Test',
        motif: 'orbital-3d-helix',
        enable3D: true,
      },
    });
    const lottie3dData = JSON.parse(lottie3dCall.content[0].text);
    assert.equal(lottie3dData.lottieJson.ddd, 1);
    assert.equal(lottie3dData.lottieJson.layers[1].ks.p.k[0].s.length, 3);

    // 7. webflow_convert_png_batch
    const convertDir = path.join(tmpDir, 'converted');
    const convertCall = await client.call('tools/call', {
      name: 'webflow_convert_png_batch',
      arguments: {
        files: [path.resolve(process.cwd(), 'public/know-thyself/cards/venus/witch.png')],
        outputDir: convertDir,
        maxDimension: 192,
      },
    });
    const convertData = JSON.parse(convertCall.content[0].text);
    assert.equal(convertData.count, 1);
    assert.ok(fs.existsSync(convertData.items[0].outputPng));
    assert.ok(fs.existsSync(convertData.manifestPath));

    // 8. webflow_export_handover
    const handoverDir = path.join(tmpDir, 'handover-venus');
    const handoverCall = await client.call('tools/call', {
      name: 'webflow_export_handover',
      arguments: {
        targetDir: handoverDir,
        pack: 'venus',
        baseUrl: '/oracle-assets',
        includeRuntime: true,
      },
    });
    const handoverData = JSON.parse(handoverCall.content[0].text);
    assert.equal(handoverData.counts.cards, 16);
    assert.ok(fs.existsSync(handoverData.runtimePath));
    assert.ok(fs.existsSync(handoverData.manifestPath));
    assert.ok(fs.existsSync(handoverData.handoverGuidePath));

    // 9. webflow_render_text_config
    const textOut = path.join(tmpDir, 'voxel-text.json');
    const textCall = await client.call('tools/call', {
      name: 'webflow_render_text_config',
      arguments: {
        text: 'KNOW\\nTHYSELF',
        font: 'oracle-serif',
        palette: 'oracle-gold',
        pixelScale: 2,
        outputPath: textOut,
      },
    });
    const textData = JSON.parse(textCall.content[0].text);
    assert.equal(textData.pixelAligned, true);
    assert.equal(textData.config.mode, 'voxel-text');
    assert.equal(textData.config.text.font, 'oracle-serif');
    assert.ok(textData.htmlSnippet.includes('font="oracle-serif"'));
    assert.ok(fs.existsSync(textOut));

    // 10. webflow_depth_map_config
    const depthOut = path.join(tmpDir, 'depth3d.json');
    const depthCall = await client.call('tools/call', {
      name: 'webflow_depth_map_config',
      arguments: {
        src: './cards/venus/witch.png',
        depthMap: './cards/venus/witch-depth.png',
        depthElevation: 0.92,
        depthAnimation: 'strata-orbit',
        zMotion: 1.2,
        animationSpeed: 0.55,
        smoothness: 0.85,
        outputPath: depthOut,
      },
    });
    const depthData = JSON.parse(depthCall.content[0].text);
    assert.equal(depthData.depthAnimation, 'strata-orbit');
    assert.equal(depthData.config.depth3d.depthElevation, 0.92);
    assert.equal(depthData.config.fluid.animationSpeed, 0.55);
    assert.equal(depthData.config.fluid.smoothness, 0.85);
    assert.ok(depthData.htmlSnippet.includes('depth-map="./cards/venus/witch-depth.png"'));
    assert.ok(depthData.htmlSnippet.includes('speed="0.55"'));
    assert.ok(fs.existsSync(depthOut));

    assert.equal(client.getStderr(), '');
    console.log('ALL MCP TESTS PASSED (7 tools, 3 resources, CLI handover, text & depth3d verified)');
  } finally {
    client.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
