import type { VoxelEngine } from './VoxelEngine';

export interface StageClient {
  engine: VoxelEngine;
  canvas2d: HTMLCanvasElement;
  ctx2d: CanvasRenderingContext2D;
  getLogicalSize: () => { width: number; height: number };
  isVisible: boolean;
}

/**
 * Shared single-WebGL2-context coordinator.
 * Renders every visible `<voxel-art>` UI element on a single offscreen WebGL2
 * canvas and blits each viewport cleanly to its 2D target canvas, so pages with
 * 10-30 animated voxel UI elements never exhaust browser WebGL context limits.
 */
class SharedVoxelStageImpl {
  private glCanvas: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private clients = new Set<StageClient>();
  private rafId = 0;
  private lastTime = 0;

  private ensureContext(): WebGL2RenderingContext {
    if (this.gl && !this.gl.isContextLost()) {
      return this.gl;
    }

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      throw new Error('WebGL2 is required for WebVoxelEngine.');
    }

    gl.enable(gl.SCISSOR_TEST);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    this.glCanvas = canvas;
    this.gl = gl;
    return gl;
  }

  register(client: StageClient): void {
    this.clients.add(client);
    if (!this.rafId) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  unregister(client: StageClient): void {
    this.clients.delete(client);
    if (this.clients.size === 0 && this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private tick = (now: number): void => {
    this.rafId = requestAnimationFrame(this.tick);
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    if (this.clients.size === 0) return;

    let gl: WebGL2RenderingContext;
    try {
      gl = this.ensureContext();
    } catch {
      return;
    }
    const glCanvas = this.glCanvas!;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let maxW = 64;
    let maxH = 64;

    const active: Array<{ client: StageClient; pw: number; ph: number }> = [];
    for (const client of this.clients) {
      if (!client.isVisible || client.engine.getVoxelCount() === 0) continue;
      const { width, height } = client.getLogicalSize();
      if (width < 2 || height < 2) continue;
      const pw = Math.min(2048, Math.max(2, Math.round(width * dpr)));
      const ph = Math.min(2048, Math.max(2, Math.round(height * dpr)));
      if (pw > maxW) maxW = pw;
      if (ph > maxH) maxH = ph;
      active.push({ client, pw, ph });
    }

    if (active.length === 0) return;

    if (glCanvas.width < maxW || glCanvas.height < maxH) {
      glCanvas.width = Math.min(2048, Math.max(glCanvas.width, maxW));
      glCanvas.height = Math.min(2048, Math.max(glCanvas.height, maxH));
    }

    const glH = glCanvas.height;

    for (const { client, pw, ph } of active) {
      client.engine.step(dt);

      if (client.canvas2d.width !== pw || client.canvas2d.height !== ph) {
        client.canvas2d.width = pw;
        client.canvas2d.height = ph;
      }

      // Render into the top-left [0, 0, pw, ph] region in 2D image coordinates
      const glY = glH - ph;
      gl.viewport(0, glY, pw, ph);
      gl.scissor(0, glY, pw, ph);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      client.engine.renderToGL(gl, pw, ph, dpr);

      client.ctx2d.clearRect(0, 0, pw, ph);
      client.ctx2d.drawImage(glCanvas, 0, 0, pw, ph, 0, 0, pw, ph);
    }
  };
}

export const sharedVoxelStage = new SharedVoxelStageImpl();
