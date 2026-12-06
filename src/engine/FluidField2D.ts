export interface FluidStepParams {
  flowSpeed: number;
  swirl: number;
  viscosity: number;
  linger: number;
  vortexBias?: number;
}

/**
 * Compact 48x48 2D Navier-Stokes + vorticity confinement + surface wave solver.
 * Runs cleanly on CPU Float32Arrays (< 0.35ms/frame) so every browser and mobile
 * GPU gets identical silky liquid dynamics without float-FBO portability quirks.
 */
export class FluidField2D {
  readonly size: number;
  readonly count: number;

  private vx: Float32Array;
  private vy: Float32Array;
  private vx0: Float32Array;
  private vy0: Float32Array;
  private div: Float32Array;
  private p: Float32Array;
  private curl: Float32Array;
  private wave: Float32Array;
  private waveVel: Float32Array;
  private time = 0;

  constructor(size = 48) {
    this.size = size;
    this.count = size * size;
    this.vx = new Float32Array(this.count);
    this.vy = new Float32Array(this.count);
    this.vx0 = new Float32Array(this.count);
    this.vy0 = new Float32Array(this.count);
    this.div = new Float32Array(this.count);
    this.p = new Float32Array(this.count);
    this.curl = new Float32Array(this.count);
    this.wave = new Float32Array(this.count);
    this.waveVel = new Float32Array(this.count);
  }

  reset(): void {
    this.vx.fill(0);
    this.vy.fill(0);
    this.vx0.fill(0);
    this.vy0.fill(0);
    this.div.fill(0);
    this.p.fill(0);
    this.curl.fill(0);
    this.wave.fill(0);
    this.waveVel.fill(0);
  }

  /** Inject directional pointer stir impulse + subtle surface wave at normalized [0..1] coords. */
  splat(u: number, v: number, dx: number, dy: number, radius = 0.14, strength = 1.0): void {
    const N = this.size;
    const cx = u * (N - 1);
    const cy = v * (N - 1);
    const rCells = Math.max(2.0, radius * N);
    const rSq = rCells * rCells;

    const minX = Math.max(1, Math.floor(cx - rCells));
    const maxX = Math.min(N - 2, Math.ceil(cx + rCells));
    const minY = Math.max(1, Math.floor(cy - rCells));
    const maxY = Math.min(N - 2, Math.ceil(cy + rCells));

    const speed = Math.hypot(dx, dy);
    const impX = Math.max(-2.6, Math.min(2.6, dx * strength));
    const impY = Math.max(-2.6, Math.min(2.6, dy * strength));

    for (let j = minY; j <= maxY; j++) {
      const dyc = j - cy;
      const row = j * N;
      for (let i = minX; i <= maxX; i++) {
        const dxc = i - cx;
        const d2 = dxc * dxc + dyc * dyc;
        if (d2 >= rSq) continue;
        const falloff = Math.exp((-d2 * 2.8) / rSq);
        const idx = row + i;
        this.vx[idx] += impX * falloff;
        this.vy[idx] += impY * falloff;
        this.waveVel[idx] += Math.min(1.4, speed * 0.42 + 0.15) * strength * falloff;
      }
    }
  }

  /** Apply swirling tangential vortex around (u, v) — used for hold-to-vortex interaction. */
  vortex(u: number, v: number, radius = 0.28, strength = 1.0, clockwise = false): void {
    const N = this.size;
    const cx = u * (N - 1);
    const cy = v * (N - 1);
    const rCells = Math.max(3.0, radius * N);
    const rSq = rCells * rCells;
    const dir = clockwise ? -1 : 1;

    const minX = Math.max(1, Math.floor(cx - rCells));
    const maxX = Math.min(N - 2, Math.ceil(cx + rCells));
    const minY = Math.max(1, Math.floor(cy - rCells));
    const maxY = Math.min(N - 2, Math.ceil(cy + rCells));

    for (let j = minY; j <= maxY; j++) {
      const dyc = j - cy;
      const row = j * N;
      for (let i = minX; i <= maxX; i++) {
        const dxc = i - cx;
        const d2 = dxc * dxc + dyc * dyc;
        if (d2 >= rSq || d2 < 0.0001) continue;
        const dist = Math.sqrt(d2);
        const falloff = Math.exp((-d2 * 2.2) / rSq);
        const tx = (-dyc / dist) * dir;
        const ty = (dxc / dist) * dir;
        // Slight inward pull creates cohesive swirling rings like flowstate
        const pull = -0.18;
        const rx = (dxc / dist) * pull;
        const ry = (dyc / dist) * pull;
        const idx = row + i;
        this.vx[idx] += (tx + rx) * strength * falloff;
        this.vy[idx] += (ty + ry) * strength * falloff;
        this.waveVel[idx] += 0.25 * strength * falloff;
      }
    }
  }

  /** Radial liquid bloom ripple + crest impulse at (u, v). */
  bloom(u: number, v: number, strength = 1.0): void {
    const N = this.size;
    const cx = u * (N - 1);
    const cy = v * (N - 1);
    const rCells = 0.34 * N;
    const rSq = rCells * rCells;

    const minX = Math.max(1, Math.floor(cx - rCells));
    const maxX = Math.min(N - 2, Math.ceil(cx + rCells));
    const minY = Math.max(1, Math.floor(cy - rCells));
    const maxY = Math.min(N - 2, Math.ceil(cy + rCells));

    for (let j = minY; j <= maxY; j++) {
      const dyc = j - cy;
      const row = j * N;
      for (let i = minX; i <= maxX; i++) {
        const dxc = i - cx;
        const d2 = dxc * dxc + dyc * dyc;
        if (d2 >= rSq) continue;
        const dist = Math.sqrt(d2) + 0.001;
        const falloff = Math.exp((-d2 * 2.4) / rSq);
        const idx = row + i;
        this.vx[idx] += (dxc / dist) * 1.45 * strength * falloff;
        this.vy[idx] += (dyc / dist) * 1.45 * strength * falloff;
        this.waveVel[idx] += 1.6 * strength * falloff;
      }
    }
  }

  step(dt: number, params: FluidStepParams): void {
    const clampedDt = Math.min(0.033, Math.max(0.002, dt));
    const timeStep = clampedDt * (0.45 + params.flowSpeed * 0.75);
    this.time += timeStep;

    // 1. Gentle silk-like laminar idle current + subtle orbital bias
    this.injectIdleFlow(timeStep, params.flowSpeed, params.vortexBias ?? 0);

    // 2. Vorticity confinement (creates crisp curling eddies like flowstate)
    this.applyVorticity(timeStep, params.swirl);

    // 3. Semi-Lagrangian advection + viscous damping
    const velDamp = Math.pow(0.28 + 0.69 * params.linger, clampedDt * 2.2) * (1.0 - params.viscosity * 0.035);
    this.advectVelocity(timeStep, velDamp);

    // 4. Incompressibility projection (6 Gauss-Seidel passes)
    this.project(6);

    // 5. Coupled 2D liquid elevation wave field
    this.stepWaveField(clampedDt, params.flowSpeed, params.linger);
  }

  private injectIdleFlow(dt: number, flowSpeed: number, vortexBias: number): void {
    if (flowSpeed <= 0.001 && vortexBias <= 0.001) return;
    const N = this.size;
    const t = this.time * 0.65;
    const amp = flowSpeed * 0.48 * dt;

    for (let j = 1; j < N - 1; j++) {
      const ny = j / (N - 1);
      const yCentered = ny - 0.5;
      const row = j * N;
      for (let i = 1; i < N - 1; i++) {
        const nx = i / (N - 1);
        const xCentered = nx - 0.5;

        // Smooth divergence-free-ish dual harmonic curl drift
        const p1 = nx * 4.4 + t * 0.9;
        const p2 = ny * 4.4 - t * 0.7;
        const fx = Math.sin(p2) * 0.65 + Math.cos(nx * 2.7 + ny * 3.1 + t * 1.15) * 0.35;
        const fy = Math.cos(p1) * 0.65 + Math.sin(nx * 3.3 - ny * 2.5 - t * 0.95) * 0.35;

        const idx = row + i;
        this.vx[idx] += fx * amp;
        this.vy[idx] += fy * amp;

        if (vortexBias > 0.01) {
          const r2 = xCentered * xCentered + yCentered * yCentered + 0.04;
          const orb = (vortexBias * dt * 0.55) / Math.sqrt(r2);
          this.vx[idx] += -yCentered * orb;
          this.vy[idx] += xCentered * orb;
        }
      }
    }
  }

  private applyVorticity(dt: number, swirl: number): void {
    const N = this.size;
    const curl = this.curl;
    const vx = this.vx;
    const vy = this.vy;

    for (let j = 1; j < N - 1; j++) {
      const row = j * N;
      for (let i = 1; i < N - 1; i++) {
        const idx = row + i;
        const dvydx = (vy[idx + 1] - vy[idx - 1]) * 0.5;
        const dvxdy = (vx[idx + N] - vx[idx - N]) * 0.5;
        curl[idx] = dvydx - dvxdy;
      }
    }

    const strength = swirl * 1.85 * dt;
    if (strength <= 0.0001) return;

    for (let j = 2; j < N - 2; j++) {
      const row = j * N;
      for (let i = 2; i < N - 2; i++) {
        const idx = row + i;
        const dx = (Math.abs(curl[idx + 1]) - Math.abs(curl[idx - 1])) * 0.5;
        const dy = (Math.abs(curl[idx + N]) - Math.abs(curl[idx - N])) * 0.5;
        const len = Math.hypot(dx, dy) + 1e-5;
        const nx = dx / len;
        const ny = dy / len;
        const c = curl[idx];
        // Force perpendicular to curl gradient
        vx[idx] += ny * c * strength;
        vy[idx] -= nx * c * strength;
      }
    }
  }

  private advectVelocity(dt: number, damping: number): void {
    const N = this.size;
    const scale = dt * (N - 2) * 0.45;
    const maxCoord = N - 1.001;

    this.vx0.set(this.vx);
    this.vy0.set(this.vy);

    for (let j = 1; j < N - 1; j++) {
      const row = j * N;
      for (let i = 1; i < N - 1; i++) {
        const idx = row + i;
        let x = i - scale * this.vx0[idx];
        let y = j - scale * this.vy0[idx];
        if (x < 0.5) x = 0.5;
        else if (x > maxCoord) x = maxCoord;
        if (y < 0.5) y = 0.5;
        else if (y > maxCoord) y = maxCoord;

        const i0 = x | 0;
        const j0 = y | 0;
        const i1 = i0 + 1;
        const j1 = j0 + 1;
        const s1 = x - i0;
        const s0 = 1 - s1;
        const t1 = y - j0;
        const t0 = 1 - t1;

        const r0 = j0 * N;
        const r1 = j1 * N;

        const nvx =
          s0 * (t0 * this.vx0[r0 + i0] + t1 * this.vx0[r1 + i0]) +
          s1 * (t0 * this.vx0[r0 + i1] + t1 * this.vx0[r1 + i1]);
        const nvy =
          s0 * (t0 * this.vy0[r0 + i0] + t1 * this.vy0[r1 + i0]) +
          s1 * (t0 * this.vy0[r0 + i1] + t1 * this.vy0[r1 + i1]);

        // Soft clamp for rock-solid numerical stability
        this.vx[idx] = Math.max(-3.0, Math.min(3.0, nvx * damping));
        this.vy[idx] = Math.max(-3.0, Math.min(3.0, nvy * damping));
      }
    }

    this.setBoundaryZero(this.vx);
    this.setBoundaryZero(this.vy);
  }

  private project(iterations: number): void {
    const N = this.size;
    const vx = this.vx;
    const vy = this.vy;
    const div = this.div;
    const p = this.p;

    for (let j = 1; j < N - 1; j++) {
      const row = j * N;
      for (let i = 1; i < N - 1; i++) {
        const idx = row + i;
        div[idx] = -0.5 * (vx[idx + 1] - vx[idx - 1] + vy[idx + N] - vy[idx - N]);
        p[idx] = 0;
      }
    }
    this.setBoundaryZero(div);
    this.setBoundaryZero(p);

    for (let k = 0; k < iterations; k++) {
      for (let j = 1; j < N - 1; j++) {
        const row = j * N;
        for (let i = 1; i < N - 1; i++) {
          const idx = row + i;
          p[idx] = (div[idx] + p[idx - 1] + p[idx + 1] + p[idx - N] + p[idx + N]) * 0.25;
        }
      }
      this.setBoundaryZero(p);
    }

    for (let j = 1; j < N - 1; j++) {
      const row = j * N;
      for (let i = 1; i < N - 1; i++) {
        const idx = row + i;
        vx[idx] -= 0.5 * (p[idx + 1] - p[idx - 1]);
        vy[idx] -= 0.5 * (p[idx + N] - p[idx - N]);
      }
    }
    this.setBoundaryZero(vx);
    this.setBoundaryZero(vy);
  }

  private stepWaveField(dt: number, flowSpeed: number, linger: number): void {
    const N = this.size;
    const wave = this.wave;
    const vel = this.waveVel;
    const tension = 11.5;
    const damp = Math.pow(0.24 + 0.72 * linger, dt * 3.0);
    const t = this.time;

    for (let j = 1; j < N - 1; j++) {
      const row = j * N;
      const ny = j / (N - 1);
      for (let i = 1; i < N - 1; i++) {
        const idx = row + i;
        const lap = wave[idx - 1] + wave[idx + 1] + wave[idx - N] + wave[idx + N] - 4 * wave[idx];
        // Subtle silk-wave harmonic breathing driven by fluid motion
        const nx = i / (N - 1);
        const silk =
          Math.sin(nx * 5.2 + ny * 3.8 + t * 1.4) *
          Math.cos(ny * 4.5 - t * 1.1) *
          flowSpeed *
          0.18;
        const accel = lap * tension + (silk - wave[idx]) * 1.85;
        vel[idx] = (vel[idx] + accel * dt) * damp;
      }
    }

    for (let j = 1; j < N - 1; j++) {
      const row = j * N;
      for (let i = 1; i < N - 1; i++) {
        const idx = row + i;
        wave[idx] = Math.max(-1.6, Math.min(1.6, wave[idx] + vel[idx] * dt));
      }
    }
  }

  private setBoundaryZero(field: Float32Array): void {
    const N = this.size;
    const last = N - 1;
    for (let i = 0; i < N; i++) {
      field[i] = 0;
      field[last * N + i] = 0;
      field[i * N] = 0;
      field[i * N + last] = 0;
    }
  }

  /**
   * Pack (vx, vy, wave, curl) into an RGBA8 buffer [0..255] with 128 = 0.0
   * for zero-overhead GPU upload via gl.texSubImage2D + LINEAR sampling.
   */
  packToRGBA8(out: Uint8Array): void {
    const count = this.count;
    const vx = this.vx;
    const vy = this.vy;
    const wave = this.wave;
    const curl = this.curl;

    for (let i = 0; i < count; i++) {
      const o = i * 4;
      const r = 128 + vx[i] * 78;
      const g = 128 + vy[i] * 78;
      const b = 128 + wave[i] * 72;
      const a = 128 + curl[i] * 92;
      out[o] = r < 0 ? 0 : r > 255 ? 255 : r | 0;
      out[o + 1] = g < 0 ? 0 : g > 255 ? 255 : g | 0;
      out[o + 2] = b < 0 ? 0 : b > 255 ? 255 : b | 0;
      out[o + 3] = a < 0 ? 0 : a > 255 ? 255 : a | 0;
    }
  }

  /** Bilinear CPU sampler at normalized [0..1] coords for stardust motes. */
  sample(u: number, v: number): { vx: number; vy: number; wave: number } {
    const N = this.size;
    const x = Math.max(0, Math.min(N - 1.001, u * (N - 1)));
    const y = Math.max(0, Math.min(N - 1.001, v * (N - 1)));
    const i0 = x | 0;
    const j0 = y | 0;
    const i1 = i0 + 1;
    const j1 = j0 + 1;
    const sx = x - i0;
    const sy = y - j0;
    const r0 = j0 * N;
    const r1 = j1 * N;

    const b00 = r0 + i0;
    const b10 = r0 + i1;
    const b01 = r1 + i0;
    const b11 = r1 + i1;

    const w00 = (1 - sx) * (1 - sy);
    const w10 = sx * (1 - sy);
    const w01 = (1 - sx) * sy;
    const w11 = sx * sy;

    return {
      vx: this.vx[b00] * w00 + this.vx[b10] * w10 + this.vx[b01] * w01 + this.vx[b11] * w11,
      vy: this.vy[b00] * w00 + this.vy[b10] * w10 + this.vy[b01] * w01 + this.vy[b11] * w11,
      wave: this.wave[b00] * w00 + this.wave[b10] * w10 + this.wave[b01] * w01 + this.wave[b11] * w11,
    };
  }
}
