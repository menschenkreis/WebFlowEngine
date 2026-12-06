var yt = Object.defineProperty;
var wt = (o, t, e) => t in o ? yt(o, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : o[t] = e;
var v = (o, t, e) => wt(o, typeof t != "symbol" ? t + "" : t, e);
function dt(o, t, e, s, i) {
  if (i <= 0) return 0;
  if (i >= 1) return 1;
  if (o === t && e === s) return i;
  const r = (a) => {
    const h = 1 - a;
    return 3 * h * h * a * o + 3 * h * a * a * e + a * a * a;
  }, n = (a) => {
    const h = 1 - a;
    return 3 * h * h * o + 6 * h * a * (e - o) + 3 * a * a * (1 - e);
  }, l = (a) => {
    const h = 1 - a;
    return 3 * h * h * a * t + 3 * h * a * a * s + a * a * a;
  };
  let c = i;
  for (let a = 0; a < 6; a++) {
    const h = r(c) - i;
    if (Math.abs(h) < 1e-4) return l(c);
    const f = n(c);
    if (Math.abs(f) < 1e-5) break;
    c -= h / f;
  }
  let d = 0, u = 1;
  c = i;
  for (let a = 0; a < 12; a++) {
    const h = r(c);
    if (Math.abs(h - i) < 1e-4) break;
    h < i ? d = c : u = c, c = 0.5 * (d + u);
  }
  return l(c);
}
function K(o, t) {
  return o === void 0 ? t : Array.isArray(o) ? o[0] ?? t : o;
}
function it(o, t) {
  var s, i, r, n;
  if (o.length === 0) return 0;
  if (t <= o[0].t || o.length === 1) return o[0].s;
  const e = o[o.length - 1];
  if (t >= e.t)
    return e.e ?? e.s;
  for (let l = 0; l < o.length - 1; l++) {
    const c = o[l], d = o[l + 1];
    if (t >= c.t && t <= d.t) {
      if (c.h === 1) return c.s;
      const u = Math.max(1e-5, d.t - c.t), a = (t - c.t) / u, h = K((s = c.o) == null ? void 0 : s.x, 0.33), f = K((i = c.o) == null ? void 0 : i.y, 0), b = K((r = c.i) == null ? void 0 : r.x, 0.67), M = K((n = c.i) == null ? void 0 : n.y, 1), m = dt(h, f, b, M, a), p = c.s, g = c.e ?? d.s;
      return typeof p == "number" && typeof g == "number" ? p + (g - p) * m : Array.isArray(p) && Array.isArray(g) ? p.map((y, A) => y + ((g[A] ?? y) - y) * m) : c.s;
    }
  }
  return e.s;
}
function B(o, t, e) {
  if (!o) return e;
  if (o.a === 1 && Array.isArray(o.k)) {
    const s = o.k, i = it(s, t);
    return Array.isArray(i) ? i : [Number(i)];
  }
  if (typeof o.k == "number") return [o.k];
  if (Array.isArray(o.k)) {
    if (o.k.length > 0 && typeof o.k[0] == "object" && o.k[0] !== null) {
      const s = o.k, i = it(s, t);
      return Array.isArray(i) ? i : [Number(i)];
    }
    return o.k.map(Number);
  }
  return e;
}
function tt(o, t, e) {
  return [o[0] + (t[0] - o[0]) * e, o[1] + (t[1] - o[1]) * e];
}
function At(o, t) {
  var e, s, i, r;
  if (!o || !o.k) return null;
  if (Array.isArray(o.k) && o.k.length > 0) {
    const n = o.k, l = (d) => d ? Array.isArray(d) ? d[0] ?? null : d : null;
    if (t <= n[0].t || n.length === 1) return l(n[0].s);
    const c = n[n.length - 1];
    if (t >= c.t) return l(c.e ?? c.s);
    for (let d = 0; d < n.length - 1; d++) {
      const u = n[d], a = n[d + 1];
      if (t >= u.t && t <= a.t) {
        const h = l(u.s);
        if (!h || u.h === 1) return h;
        const f = l(u.e ?? a.s);
        if (!f || h.v.length !== f.v.length) return h;
        const b = Math.max(1e-5, a.t - u.t), M = (t - u.t) / b, m = dt(
          K((e = u.o) == null ? void 0 : e.x, 0.33),
          K((s = u.o) == null ? void 0 : s.y, 0),
          K((i = u.i) == null ? void 0 : i.x, 0.67),
          K((r = u.i) == null ? void 0 : r.y, 1),
          M
        ), p = h.v.map((y, A) => tt(y, f.v[A], m)), g = h.i.map((y, A) => {
          var P;
          return tt(y, ((P = f.i) == null ? void 0 : P[A]) ?? y, m);
        }), x = h.o.map((y, A) => {
          var P;
          return tt(y, ((P = f.o) == null ? void 0 : P[A]) ?? y, m);
        });
        return { v: p, i: g, o: x, c: h.c };
      }
    }
    return l(c.s);
  }
  return o.k;
}
function ot(o, t) {
  const e = B(o, t, [0.96, 0.91, 0.86, 1]), s = Math.round(Math.max(0, Math.min(1, e[0] ?? 1)) * 255), i = Math.round(Math.max(0, Math.min(1, e[1] ?? 1)) * 255), r = Math.round(Math.max(0, Math.min(1, e[2] ?? 1)) * 255), n = e.length > 3 ? Math.max(0, Math.min(1, e[3])) : 1;
  return `rgba(${s}, ${i}, ${r}, ${n})`;
}
function ft(o, t, e) {
  if (!t) return 1;
  const s = B(t.p, e, [0, 0]), i = B(t.a, e, [0, 0]), r = B(t.s, e, [100, 100]), n = B(t.r, e, [0])[0] ?? 0, l = B(t.o, e, [100])[0] ?? 100;
  return o.translate(s[0] ?? 0, s[1] ?? 0), n !== 0 && o.rotate(n * Math.PI / 180), o.scale((r[0] ?? 100) / 100, (r[1] ?? 100) / 100), o.translate(-(i[0] ?? 0), -(i[1] ?? 0)), Math.max(0, Math.min(1, l / 100));
}
function Tt(o, t, e) {
  const s = t.ty;
  if (s === "el") {
    const i = B(t.p, e, [0, 0]), r = B(t.s, e, [40, 40]), n = Math.abs(r[0]) * 0.5, l = Math.abs(r[1]) * 0.5;
    return o.ellipse(i[0], i[1], n, l, 0, 0, Math.PI * 2), Math.PI * (3 * (n + l) - Math.sqrt(Math.max(0, (3 * n + l) * (n + 3 * l))));
  } else if (s === "rc") {
    const i = B(t.p, e, [0, 0]), r = B(t.s, e, [40, 40]), n = B(t.r, e, [0])[0] ?? 0;
    return o.roundRect(i[0] - r[0] * 0.5, i[1] - r[1] * 0.5, r[0], r[1], n), 2 * (Math.abs(r[0]) + Math.abs(r[1]));
  } else if (s === "sr") {
    const i = B(t.p, e, [0, 0]), r = Math.max(3, Math.round(B(t.pt, e, [5])[0] ?? 5)), n = B(t.or, e, [40])[0] ?? 40, l = B(t.ir, e, [18])[0] ?? 18, c = (B(t.r, e, [0])[0] ?? 0) * Math.PI / 180, d = t.sy !== 2, u = d ? r * 2 : r;
    let a = 0, h = 0, f = 0, b = 0, M = 0;
    for (let m = 0; m < u; m++) {
      const p = d && m % 2 === 1 ? l : n, g = m / u * Math.PI * 2 - Math.PI / 2 + c, x = i[0] + Math.cos(g) * p, y = i[1] + Math.sin(g) * p;
      m === 0 ? (o.moveTo(x, y), b = x, M = y) : (o.lineTo(x, y), a += Math.hypot(x - h, y - f)), h = x, f = y;
    }
    return o.closePath(), a + Math.hypot(b - h, M - f);
  } else if (s === "sh") {
    const i = At(t.ks, e);
    if (!i || !i.v || i.v.length === 0) return 0;
    const r = i.v, n = i.i ?? [], l = i.o ?? [];
    let c = 0;
    o.moveTo(r[0][0], r[0][1]);
    for (let d = 0; d < r.length - 1; d++) {
      const u = r[d], a = r[d + 1], h = l[d] ?? [0, 0], f = n[d + 1] ?? [0, 0];
      o.bezierCurveTo(u[0] + h[0], u[1] + h[1], a[0] + f[0], a[1] + f[1], a[0], a[1]), c += Math.hypot(a[0] - u[0], a[1] - u[1]) * 1.12;
    }
    if (i.c && r.length > 1) {
      const d = r.length - 1, u = r[d], a = r[0], h = l[d] ?? [0, 0], f = n[0] ?? [0, 0];
      o.bezierCurveTo(u[0] + h[0], u[1] + h[1], a[0] + f[0], a[1] + f[1], a[0], a[1]), o.closePath(), c += Math.hypot(a[0] - u[0], a[1] - u[1]) * 1.12;
    }
    return c;
  }
  return 0;
}
function mt(o, t, e) {
  const s = [];
  let i = null, r = null, n = null, l = null;
  for (const d of t) {
    if (d.hd) continue;
    const u = d.ty;
    if (u === "gr") {
      o.save();
      const a = d.it ?? [];
      mt(o, a, e), o.restore();
    } else if (u === "tr")
      l = d;
    else if (u === "fl")
      i = d;
    else if (u === "st")
      r = d;
    else if (u === "tm") {
      const a = B(d.s, e, [0])[0] ?? 0, h = B(d.e, e, [100])[0] ?? 100, f = B(d.o, e, [0])[0] ?? 0;
      n = { start: a / 100, end: h / 100, offset: f / 360 % 1 };
    } else (u === "el" || u === "rc" || u === "sr" || u === "sh") && s.push(d);
  }
  if (s.length === 0) return;
  if (o.save(), l) {
    const d = ft(o, l, e);
    o.globalAlpha *= d;
  }
  o.beginPath();
  let c = 0;
  for (const d of s)
    c += Tt(o, d, e);
  if (i) {
    const d = (B(i.o, e, [100])[0] ?? 100) / 100;
    o.save(), o.globalAlpha *= d, o.fillStyle = ot(i.c, e), o.fill(i.r === 2 ? "evenodd" : "nonzero"), o.restore();
  }
  if (r) {
    const d = (B(r.o, e, [100])[0] ?? 100) / 100, u = B(r.w, e, [4])[0] ?? 4;
    if (o.save(), o.globalAlpha *= d, o.strokeStyle = ot(r.c, e), o.lineWidth = Math.max(1.5, u), o.lineCap = r.lc === 2 ? "round" : r.lc === 3 ? "square" : "butt", o.lineJoin = r.lj === 2 ? "round" : r.lj === 3 ? "bevel" : "miter", n && Math.abs(n.end - n.start) < 0.995) {
      const a = Math.max(12, c), h = Math.max(0.5, n.end - n.start) * a;
      o.setLineDash([h, a * 2]), o.lineDashOffset = -(n.start + n.offset) * a;
    }
    o.stroke(), o.restore();
  }
  o.restore();
}
function Ct(o, t = "Lottie JSON") {
  if (!o || typeof o != "object")
    throw new Error("Invalid Lottie JSON object.");
  const e = o, s = Number(e.fr) || 30, i = Number(e.ip) || 0, r = Number(e.op) || s * 3, n = Number(e.w) || 512, l = Number(e.h) || 512, c = Array.isArray(e.layers) ? e.layers : [], d = Math.max(0.6, (r - i) / Math.max(1, s)), u = typeof e.nm == "string" && e.nm.trim() ? e.nm.trim().slice(0, 20) : t;
  return {
    id: `lottie-${Date.now()}`,
    label: u,
    subtitle: `${Math.round(n)}×${Math.round(l)} · ${Math.round(s)}fps Lottie`,
    duration: d,
    fps: s,
    rawJson: o,
    render(a, h, f) {
      const b = i + f * (r - i), M = h / Math.max(n, l), m = (h - n * M) * 0.5, p = (h - l * M) * 0.5;
      a.save(), a.translate(m, p), a.scale(M, M);
      for (let g = c.length - 1; g >= 0; g--) {
        const x = c[g];
        if (x.hd || x.ty !== 4) continue;
        const y = typeof x.ip == "number" ? x.ip : i, A = typeof x.op == "number" ? x.op : r;
        if (b < y || b > A) continue;
        a.save();
        const P = ft(a, x.ks, b);
        a.globalAlpha *= P;
        const I = Array.isArray(x.shapes) ? x.shapes : [];
        mt(a, I, b), a.restore();
      }
      a.restore();
    }
  };
}
class St {
  constructor(t) {
    v(this, "engine");
    v(this, "canvas");
    v(this, "ctx");
    v(this, "clip", null);
    v(this, "progress", 0);
    v(this, "direction", 1);
    v(this, "speed", 1);
    v(this, "playing", !0);
    v(this, "trigger", "loop");
    v(this, "hovered", !1);
    v(this, "oneShotActive", !1);
    v(this, "elapsedSec", 0);
    v(this, "lastRenderedProgress", -1);
    v(this, "lastRenderedSize", 0);
    v(this, "onProgress");
    this.engine = t, this.canvas = document.createElement("canvas"), this.canvas.width = 64, this.canvas.height = 64, this.ctx = this.canvas.getContext("2d", { willReadFrequently: !0 });
  }
  get currentClip() {
    return this.clip;
  }
  get currentProgress() {
    return this.progress;
  }
  get isPlaying() {
    return this.playing;
  }
  get triggerMode() {
    return this.trigger;
  }
  get playbackSpeed() {
    return this.speed;
  }
  loadClip(t, e = {}) {
    this.clip = t, this.trigger = e.trigger ?? this.trigger, this.speed = e.speed ?? this.speed, this.progress = 0, this.direction = 1, this.oneShotActive = !1, this.lastRenderedProgress = -1, e.autoplay !== void 0 ? this.playing = e.autoplay : this.playing = this.trigger === "loop" || this.trigger === "ping-pong", this.engine.setLiveFrameCallback((s) => this.step(s)), this.renderCurrentFrame(!0);
  }
  detach() {
    this.engine.setLiveFrameCallback(null);
  }
  play() {
    this.playing = !0;
  }
  pause() {
    this.playing = !1;
  }
  setTrigger(t) {
    this.trigger = t, this.direction = 1, this.oneShotActive = !1, t === "loop" || t === "ping-pong" ? this.playing = !0 : (this.playing = !1, this.seek(0));
  }
  setSpeed(t) {
    this.speed = Math.max(0.2, Math.min(3, t));
  }
  setHovered(t) {
    this.hovered = t, this.trigger === "hover" && (this.playing = t);
  }
  triggerOnce() {
    this.trigger === "click" && (this.progress = 0, this.direction = 1, this.oneShotActive = !0, this.playing = !0);
  }
  seek(t) {
    var e;
    this.progress = Math.max(0, Math.min(1, t)), this.renderCurrentFrame(!0), (e = this.onProgress) == null || e.call(this, this.progress);
  }
  step(t) {
    var s;
    if (!this.clip) return;
    this.elapsedSec += t;
    let e = !1;
    if (this.trigger === "loop" || this.trigger === "ping-pong" ? e = this.playing : this.trigger === "hover" ? e = this.hovered || this.progress > 5e-3 : this.trigger === "click" && (e = this.oneShotActive), e) {
      const i = t * this.speed / Math.max(0.2, this.clip.duration);
      this.trigger === "loop" ? this.progress = (this.progress + i) % 1 : this.trigger === "ping-pong" ? (this.progress += i * this.direction, this.progress >= 1 ? (this.progress = 1, this.direction = -1) : this.progress <= 0 && (this.progress = 0, this.direction = 1)) : this.trigger === "hover" ? this.hovered ? this.progress = (this.progress + i) % 1 : this.progress = Math.max(0, this.progress - i * 1.6) : this.trigger === "click" && (this.progress += i, this.progress >= 1 && (this.progress = 0, this.oneShotActive = !1, this.playing = !1)), this.renderCurrentFrame(!1), (s = this.onProgress) == null || s.call(this, this.progress);
    } else this.lastRenderedProgress < 0 && this.renderCurrentFrame(!0);
  }
  renderCurrentFrame(t = !1) {
    if (!this.clip) return;
    const e = Math.max(28, Math.min(72, Math.round(this.engine.settings.resolution)));
    if ((this.canvas.width !== e || this.canvas.height !== e) && (this.canvas.width = e, this.canvas.height = e, t = !0), !t && Math.abs(this.progress - this.lastRenderedProgress) < 1e-3 && this.lastRenderedSize === e)
      return;
    this.lastRenderedProgress = this.progress, this.lastRenderedSize = e;
    const s = this.ctx;
    s.clearRect(0, 0, e, e), this.clip.render(s, e, this.progress, this.elapsedSec), this.engine.updateFromLiveCanvas(this.canvas, this.engine.settings.motionWake);
  }
}
const Pt = {
  resolution: 84,
  alphaThreshold: 24,
  depthMode: "sculpt",
  autoKeyBackdrop: !1,
  keyTolerance: 28,
  depthScale: 1
}, W = /* @__PURE__ */ new Map(), Ft = 48;
function Rt(o) {
  return typeof o == "string" ? o.length > 256 ? `str:${o.length}:${o.slice(0, 64)}:${o.slice(-64)}` : o : o instanceof File ? `file:${o.name}:${o.size}:${o.lastModified}` : o instanceof Blob ? `blob:${o.size}:${o.type}` : o instanceof HTMLImageElement ? `img:${o.src.slice(0, 128)}:${o.naturalWidth}x${o.naturalHeight}` : o instanceof HTMLCanvasElement ? `canvas:${o.width}x${o.height}` : `bitmap:${o.width}x${o.height}`;
}
function kt(o) {
  return `${o.resolution}|${o.alphaThreshold}|${o.depthMode}|${o.autoKeyBackdrop ? 1 : 0}|${o.keyTolerance}|${o.depthScale.toFixed(2)}`;
}
async function Et(o) {
  if (o instanceof HTMLCanvasElement)
    return { drawable: o, width: o.width, height: o.height };
  if (typeof ImageBitmap < "u" && o instanceof ImageBitmap)
    return { drawable: o, width: o.width, height: o.height };
  if (o instanceof HTMLImageElement)
    return o.complete && o.naturalWidth > 0 ? { drawable: o, width: o.naturalWidth, height: o.naturalHeight } : (await o.decode(), { drawable: o, width: o.naturalWidth, height: o.naturalHeight });
  if (o instanceof Blob) {
    const e = URL.createObjectURL(o);
    try {
      const s = new Image();
      return s.decoding = "async", s.src = e, await s.decode(), {
        drawable: s,
        width: s.naturalWidth,
        height: s.naturalHeight,
        cleanup: () => URL.revokeObjectURL(e)
      };
    } catch (s) {
      throw URL.revokeObjectURL(e), s;
    }
  }
  if (typeof o != "string")
    throw new Error("Unsupported image source.");
  const t = new Image();
  return t.decoding = "async", !o.startsWith("data:") && !o.startsWith("blob:") && (t.crossOrigin = "anonymous"), t.src = o, await t.decode(), { drawable: t, width: t.naturalWidth, height: t.naturalHeight };
}
function Lt(o, t, e, s) {
  const i = Math.max(16, Math.min(144, Math.round(s))), r = t / Math.max(1, e), n = r >= 1 ? i : Math.max(8, Math.round(i * r)), l = r >= 1 ? Math.max(8, Math.round(i / r)) : i, c = document.createElement("canvas");
  c.width = n, c.height = l;
  const d = c.getContext("2d", { willReadFrequently: !0 });
  if (!d)
    throw new Error("Could not acquire 2D context for PNG voxelization.");
  d.imageSmoothingEnabled = !0, d.imageSmoothingQuality = "high", d.clearRect(0, 0, n, l), d.drawImage(o, 0, 0, n, l);
  const u = d.getImageData(0, 0, n, l);
  return {
    cols: n,
    rows: l,
    aspect: n / Math.max(1, l),
    rgba: u.data
  };
}
function Vt(o, t, e, s) {
  const i = t * e, r = new Uint8Array(i), n = new Uint8Array(i), l = new Int32Array(i);
  let c = 0, d = 0;
  const u = [0, t - 1, (e - 1) * t, e * t - 1];
  let a = 0, h = 0, f = 0, b = 0;
  for (const p of u) {
    const g = p * 4;
    o[g + 3] > 200 && (a += o[g], h += o[g + 1], f += o[g + 2], b++);
  }
  if (b === 0) return;
  a /= b, h /= b, f /= b;
  const M = s * s * 3, m = (p) => {
    if (r[p]) return;
    r[p] = 1;
    const g = p * 4;
    if (o[g + 3] < 20) {
      n[p] = 1, l[d++] = p;
      return;
    }
    const x = o[g] - a, y = o[g + 1] - h, A = o[g + 2] - f;
    x * x + y * y + A * A <= M && (n[p] = 1, l[d++] = p);
  };
  for (let p = 0; p < t; p++)
    m(p), m((e - 1) * t + p);
  for (let p = 1; p < e - 1; p++)
    m(p * t), m(p * t + t - 1);
  for (; c < d; ) {
    const p = l[c++], g = p % t, x = p / t | 0;
    g > 0 && m(p - 1), g < t - 1 && m(p + 1), x > 0 && m(p - t), x < e - 1 && m(p + t);
  }
  for (let p = 0; p < i; p++)
    n[p] && (o[p * 4 + 3] = 0);
  for (let p = 1; p < e - 1; p++)
    for (let g = 1; g < t - 1; g++) {
      const x = p * t + g;
      if (n[x]) continue;
      if (n[x - 1] + n[x + 1] + n[x - t] + n[x + t] > 0) {
        const A = x * 4, P = o[A] - a, I = o[A + 1] - h, S = o[A + 2] - f, O = Math.sqrt((P * P + I * I + S * S) / 3), E = Math.max(0.25, Math.min(1, O / Math.max(12, s * 1.4)));
        o[A + 3] = Math.round(o[A + 3] * E);
      }
    }
}
function It(o, t, e, s, i, r, n) {
  let l = 0;
  switch (o) {
    case "sculpt":
      l = 0.42 * s + 0.36 * t + 0.14 * e + 0.16 * i;
      break;
    case "luminance":
      l = 0.78 * t + 0.22 * s;
      break;
    case "chroma":
      l = 0.68 * e + 0.22 * t + 0.16 * s;
      break;
    case "layered": {
      const c = 0.52 * t + 0.48 * s;
      l = Math.round(c * 5) / 5;
      break;
    }
    case "flat-bevel":
      l = 0.32 + 0.18 * s;
      break;
  }
  return Math.max(0.06, l * r * n);
}
function Bt(o, t) {
  const e = Math.sin(o * 127.1 + t * 311.7) * 43758.5453123;
  return e - Math.floor(e);
}
function pt(o, t, e) {
  const { cols: s, rows: i, aspect: r, rgba: n } = o, l = s * i;
  t.autoKeyBackdrop && Vt(n, s, i, t.keyTolerance);
  const c = new Uint8Array(l), d = new Float32Array(l), u = new Float32Array(l), a = new Float32Array(l);
  let h = 0;
  for (let T = 0; T < l; T++) {
    const R = T * 4, w = n[R + 3];
    if (w < t.alphaThreshold) continue;
    c[T] = 1, h++;
    const F = n[R] / 255, C = n[R + 1] / 255, U = n[R + 2] / 255;
    a[T] = w / 255, d[T] = 0.2126 * F + 0.7152 * C + 0.0722 * U;
    const _ = Math.max(F, C, U), q = Math.min(F, C, U);
    u[T] = _ > 1e-3 ? (_ - q) / _ : 0;
  }
  if (h === 0)
    return {
      positions: new Float32Array([0, 0, 0.1, 0.04]),
      colors: new Float32Array([0.96, 0.91, 0.86, 0]),
      metrics: new Float32Array([1, 1, 0.5, 1]),
      count: 1,
      aspect: r,
      cols: s,
      rows: i,
      sourceKey: e
    };
  const f = new Float32Array(l), b = 1e6;
  for (let T = 0; T < i; T++)
    for (let R = 0; R < s; R++) {
      const w = T * s + R;
      c[w] ? R === 0 || T === 0 || R === s - 1 || T === i - 1 ? f[w] = 1 : f[w] = b : f[w] = 0;
    }
  for (let T = 1; T < i - 1; T++) {
    const R = T * s;
    for (let w = 1; w < s - 1; w++) {
      const F = R + w;
      if (!c[F]) continue;
      let C = f[F];
      C = Math.min(C, f[F - 1] + 1), C = Math.min(C, f[F - s] + 1), C = Math.min(C, f[F - s - 1] + 1.414), C = Math.min(C, f[F - s + 1] + 1.414), f[F] = C;
    }
  }
  let M = 1;
  for (let T = i - 2; T >= 1; T--) {
    const R = T * s;
    for (let w = s - 2; w >= 1; w--) {
      const F = R + w;
      if (!c[F]) continue;
      let C = f[F];
      C = Math.min(C, f[F + 1] + 1), C = Math.min(C, f[F + s] + 1), C = Math.min(C, f[F + s - 1] + 1.414), C = Math.min(C, f[F + s + 1] + 1.414), f[F] = C, C < b && C > M && (M = C);
    }
  }
  const m = new Float32Array(l), p = new Float32Array(l), g = Math.max(4, Math.min(M, Math.max(s, i) * 0.24));
  for (let T = 0; T < i; T++)
    for (let R = 0; R < s; R++) {
      const w = T * s + R;
      if (!c[w]) continue;
      let F = 0;
      if (R > 0 && R < s - 1 && T > 0 && T < i - 1) {
        const U = d[w - s - 1], _ = d[w - s], q = d[w - s + 1], z = d[w - 1], X = d[w + 1], Y = d[w + s - 1], N = d[w + s], j = d[w + s + 1], Q = -U - 2 * z - Y + q + 2 * X + j, Mt = -U - 2 * _ - q + Y + 2 * N + j;
        F = Math.min(1, Math.hypot(Q, Mt) * 0.75);
      }
      const C = Math.pow(Math.min(1, f[w] / g), 0.65);
      p[w] = C, m[w] = It(
        t.depthMode,
        d[w],
        u[w],
        C,
        F,
        a[w],
        t.depthScale
      );
    }
  const x = new Int32Array(h), y = new Float32Array(h);
  let A = 0;
  const P = 1 / Math.max(1, s - 1), I = 1 / Math.max(1, i - 1);
  for (let T = 0; T < i; T++) {
    const R = (T * I - 0.5) * 2;
    for (let w = 0; w < s; w++) {
      const F = T * s + w;
      if (!c[F]) continue;
      const C = (w * P - 0.5) * 2, U = Math.hypot(C, R), _ = (Math.atan2(R, C) + Math.PI) / (2 * Math.PI), z = Math.floor(U * 7.5) + _ * 0.92 + d[F] * 0.06;
      x[A] = F, y[A] = z, A++;
    }
  }
  const S = new Int32Array(h);
  for (let T = 0; T < h; T++) S[T] = T;
  S.sort((T, R) => y[T] - y[R]);
  const O = new Float32Array(h * 4), E = new Float32Array(h * 4), k = new Float32Array(h * 4), D = 2 / Math.max(s, i), G = (s - 1) * 0.5, V = (i - 1) * 0.5;
  for (let T = 0; T < h; T++) {
    const R = S[T], w = x[R], F = w % s, C = w / s | 0, U = (F - G) * D, _ = (V - C) * D, q = m[w];
    let z = 0;
    const X = q;
    F > 0 && c[w - 1] && (z += Math.max(0, m[w - 1] - X)), F < s - 1 && c[w + 1] && (z += Math.max(0, m[w + 1] - X)), C > 0 && c[w - s] && (z += Math.max(0, m[w - s] - X)), C < i - 1 && c[w + s] && (z += Math.max(0, m[w + s] - X));
    const Y = Math.max(0.52, 1 - z * 0.72), N = T * 4;
    O[N] = U, O[N + 1] = _, O[N + 2] = q, O[N + 3] = D;
    const j = w * 4;
    E[N] = n[j] / 255, E[N + 1] = n[j + 1] / 255, E[N + 2] = n[j + 2] / 255, E[N + 3] = a[w], k[N] = Y, k[N + 1] = p[w], k[N + 2] = Bt(F, C), k[N + 3] = 0.88 + 0.24 * a[w];
  }
  return {
    positions: O,
    colors: E,
    metrics: k,
    count: h,
    aspect: r,
    cols: s,
    rows: i,
    sourceKey: e
  };
}
async function vt(o, t = {}) {
  var l;
  const e = { ...Pt, ...t }, s = Rt(o), i = `${s}::${kt(e)}`, r = W.get(i);
  if (r)
    return W.delete(i), W.set(i, r), r;
  const n = await Et(o);
  try {
    const c = Lt(n.drawable, n.width, n.height, e.resolution), d = pt(c, e, s);
    if (W.size >= Ft) {
      const u = W.keys().next().value;
      u !== void 0 && W.delete(u);
    }
    return W.set(i, d), d;
  } finally {
    (l = n.cleanup) == null || l.call(n);
  }
}
function ne() {
  W.clear();
}
class Dt {
  constructor() {
    v(this, "glCanvas", null);
    v(this, "gl", null);
    v(this, "clients", /* @__PURE__ */ new Set());
    v(this, "rafId", 0);
    v(this, "lastTime", 0);
    v(this, "tick", (t) => {
      this.rafId = requestAnimationFrame(this.tick);
      const e = Math.min(0.05, Math.max(1e-3, (t - this.lastTime) / 1e3));
      if (this.lastTime = t, this.clients.size === 0) return;
      let s;
      try {
        s = this.ensureContext();
      } catch {
        return;
      }
      const i = this.glCanvas, r = Math.min(2, window.devicePixelRatio || 1);
      let n = 64, l = 64;
      const c = [];
      for (const u of this.clients) {
        if (!u.isVisible || u.engine.getVoxelCount() === 0) continue;
        const { width: a, height: h } = u.getLogicalSize();
        if (a < 2 || h < 2) continue;
        const f = Math.min(2048, Math.max(2, Math.round(a * r))), b = Math.min(2048, Math.max(2, Math.round(h * r)));
        f > n && (n = f), b > l && (l = b), c.push({ client: u, pw: f, ph: b });
      }
      if (c.length === 0) return;
      (i.width < n || i.height < l) && (i.width = Math.min(2048, Math.max(i.width, n)), i.height = Math.min(2048, Math.max(i.height, l)));
      const d = i.height;
      for (const { client: u, pw: a, ph: h } of c) {
        u.engine.step(e), (u.canvas2d.width !== a || u.canvas2d.height !== h) && (u.canvas2d.width = a, u.canvas2d.height = h);
        const f = d - h;
        s.viewport(0, f, a, h), s.scissor(0, f, a, h), s.clearColor(0, 0, 0, 0), s.clear(s.COLOR_BUFFER_BIT | s.DEPTH_BUFFER_BIT), u.engine.renderToGL(s, a, h, r), u.ctx2d.clearRect(0, 0, a, h), u.ctx2d.drawImage(i, 0, 0, a, h, 0, 0, a, h);
      }
    });
  }
  ensureContext() {
    if (this.gl && !this.gl.isContextLost())
      return this.gl;
    const t = document.createElement("canvas");
    t.width = 512, t.height = 512;
    const e = t.getContext("webgl2", {
      alpha: !0,
      antialias: !0,
      premultipliedAlpha: !0,
      preserveDrawingBuffer: !0,
      powerPreference: "high-performance"
    });
    if (!e)
      throw new Error("WebGL2 is required for WebVoxelEngine.");
    return e.enable(e.SCISSOR_TEST), e.enable(e.DEPTH_TEST), e.depthFunc(e.LEQUAL), e.enable(e.CULL_FACE), e.cullFace(e.BACK), e.enable(e.BLEND), e.blendFunc(e.ONE, e.ONE_MINUS_SRC_ALPHA), this.glCanvas = t, this.gl = e, e;
  }
  register(t) {
    this.clients.add(t), this.rafId || (this.lastTime = performance.now(), this.rafId = requestAnimationFrame(this.tick));
  }
  unregister(t) {
    this.clients.delete(t), this.clients.size === 0 && this.rafId && (cancelAnimationFrame(this.rafId), this.rafId = 0);
  }
}
const nt = new Dt();
class Nt {
  constructor(t = 48) {
    v(this, "size");
    v(this, "count");
    v(this, "vx");
    v(this, "vy");
    v(this, "vx0");
    v(this, "vy0");
    v(this, "div");
    v(this, "p");
    v(this, "curl");
    v(this, "wave");
    v(this, "waveVel");
    v(this, "time", 0);
    this.size = t, this.count = t * t, this.vx = new Float32Array(this.count), this.vy = new Float32Array(this.count), this.vx0 = new Float32Array(this.count), this.vy0 = new Float32Array(this.count), this.div = new Float32Array(this.count), this.p = new Float32Array(this.count), this.curl = new Float32Array(this.count), this.wave = new Float32Array(this.count), this.waveVel = new Float32Array(this.count);
  }
  reset() {
    this.vx.fill(0), this.vy.fill(0), this.vx0.fill(0), this.vy0.fill(0), this.div.fill(0), this.p.fill(0), this.curl.fill(0), this.wave.fill(0), this.waveVel.fill(0);
  }
  /** Inject directional pointer stir impulse + subtle surface wave at normalized [0..1] coords. */
  splat(t, e, s, i, r = 0.14, n = 1) {
    const l = this.size, c = t * (l - 1), d = e * (l - 1), u = Math.max(2, r * l), a = u * u, h = Math.max(1, Math.floor(c - u)), f = Math.min(l - 2, Math.ceil(c + u)), b = Math.max(1, Math.floor(d - u)), M = Math.min(l - 2, Math.ceil(d + u)), m = Math.hypot(s, i), p = Math.max(-2.6, Math.min(2.6, s * n)), g = Math.max(-2.6, Math.min(2.6, i * n));
    for (let x = b; x <= M; x++) {
      const y = x - d, A = x * l;
      for (let P = h; P <= f; P++) {
        const I = P - c, S = I * I + y * y;
        if (S >= a) continue;
        const O = Math.exp(-S * 2.8 / a), E = A + P;
        this.vx[E] += p * O, this.vy[E] += g * O, this.waveVel[E] += Math.min(1.4, m * 0.42 + 0.15) * n * O;
      }
    }
  }
  /** Apply swirling tangential vortex around (u, v) — used for hold-to-vortex interaction. */
  vortex(t, e, s = 0.28, i = 1, r = !1) {
    const n = this.size, l = t * (n - 1), c = e * (n - 1), d = Math.max(3, s * n), u = d * d, a = r ? -1 : 1, h = Math.max(1, Math.floor(l - d)), f = Math.min(n - 2, Math.ceil(l + d)), b = Math.max(1, Math.floor(c - d)), M = Math.min(n - 2, Math.ceil(c + d));
    for (let m = b; m <= M; m++) {
      const p = m - c, g = m * n;
      for (let x = h; x <= f; x++) {
        const y = x - l, A = y * y + p * p;
        if (A >= u || A < 1e-4) continue;
        const P = Math.sqrt(A), I = Math.exp(-A * 2.2 / u), S = -p / P * a, O = y / P * a, E = -0.18, k = y / P * E, L = p / P * E, D = g + x;
        this.vx[D] += (S + k) * i * I, this.vy[D] += (O + L) * i * I, this.waveVel[D] += 0.25 * i * I;
      }
    }
  }
  /** Radial liquid bloom ripple + crest impulse at (u, v). */
  bloom(t, e, s = 1) {
    const i = this.size, r = t * (i - 1), n = e * (i - 1), l = 0.34 * i, c = l * l, d = Math.max(1, Math.floor(r - l)), u = Math.min(i - 2, Math.ceil(r + l)), a = Math.max(1, Math.floor(n - l)), h = Math.min(i - 2, Math.ceil(n + l));
    for (let f = a; f <= h; f++) {
      const b = f - n, M = f * i;
      for (let m = d; m <= u; m++) {
        const p = m - r, g = p * p + b * b;
        if (g >= c) continue;
        const x = Math.sqrt(g) + 1e-3, y = Math.exp(-g * 2.4 / c), A = M + m;
        this.vx[A] += p / x * 1.45 * s * y, this.vy[A] += b / x * 1.45 * s * y, this.waveVel[A] += 1.6 * s * y;
      }
    }
  }
  step(t, e) {
    const s = Math.min(0.033, Math.max(2e-3, t)), i = s * (0.45 + e.flowSpeed * 0.75);
    this.time += i, this.injectIdleFlow(i, e.flowSpeed, e.vortexBias ?? 0), this.applyVorticity(i, e.swirl);
    const r = Math.pow(0.28 + 0.69 * e.linger, s * 2.2) * (1 - e.viscosity * 0.035);
    this.advectVelocity(i, r), this.project(6), this.stepWaveField(s, e.flowSpeed, e.linger);
  }
  injectIdleFlow(t, e, s) {
    if (e <= 1e-3 && s <= 1e-3) return;
    const i = this.size, r = this.time * 0.65, n = e * 0.48 * t;
    for (let l = 1; l < i - 1; l++) {
      const c = l / (i - 1), d = c - 0.5, u = l * i;
      for (let a = 1; a < i - 1; a++) {
        const h = a / (i - 1), f = h - 0.5, b = h * 4.4 + r * 0.9, M = c * 4.4 - r * 0.7, m = Math.sin(M) * 0.65 + Math.cos(h * 2.7 + c * 3.1 + r * 1.15) * 0.35, p = Math.cos(b) * 0.65 + Math.sin(h * 3.3 - c * 2.5 - r * 0.95) * 0.35, g = u + a;
        if (this.vx[g] += m * n, this.vy[g] += p * n, s > 0.01) {
          const x = f * f + d * d + 0.04, y = s * t * 0.55 / Math.sqrt(x);
          this.vx[g] += -d * y, this.vy[g] += f * y;
        }
      }
    }
  }
  applyVorticity(t, e) {
    const s = this.size, i = this.curl, r = this.vx, n = this.vy;
    for (let c = 1; c < s - 1; c++) {
      const d = c * s;
      for (let u = 1; u < s - 1; u++) {
        const a = d + u, h = (n[a + 1] - n[a - 1]) * 0.5, f = (r[a + s] - r[a - s]) * 0.5;
        i[a] = h - f;
      }
    }
    const l = e * 1.85 * t;
    if (!(l <= 1e-4))
      for (let c = 2; c < s - 2; c++) {
        const d = c * s;
        for (let u = 2; u < s - 2; u++) {
          const a = d + u, h = (Math.abs(i[a + 1]) - Math.abs(i[a - 1])) * 0.5, f = (Math.abs(i[a + s]) - Math.abs(i[a - s])) * 0.5, b = Math.hypot(h, f) + 1e-5, M = h / b, m = f / b, p = i[a];
          r[a] += m * p * l, n[a] -= M * p * l;
        }
      }
  }
  advectVelocity(t, e) {
    const s = this.size, i = t * (s - 2) * 0.45, r = s - 1.001;
    this.vx0.set(this.vx), this.vy0.set(this.vy);
    for (let n = 1; n < s - 1; n++) {
      const l = n * s;
      for (let c = 1; c < s - 1; c++) {
        const d = l + c;
        let u = c - i * this.vx0[d], a = n - i * this.vy0[d];
        u < 0.5 ? u = 0.5 : u > r && (u = r), a < 0.5 ? a = 0.5 : a > r && (a = r);
        const h = u | 0, f = a | 0, b = h + 1, M = f + 1, m = u - h, p = 1 - m, g = a - f, x = 1 - g, y = f * s, A = M * s, P = p * (x * this.vx0[y + h] + g * this.vx0[A + h]) + m * (x * this.vx0[y + b] + g * this.vx0[A + b]), I = p * (x * this.vy0[y + h] + g * this.vy0[A + h]) + m * (x * this.vy0[y + b] + g * this.vy0[A + b]);
        this.vx[d] = Math.max(-3, Math.min(3, P * e)), this.vy[d] = Math.max(-3, Math.min(3, I * e));
      }
    }
    this.setBoundaryZero(this.vx), this.setBoundaryZero(this.vy);
  }
  project(t) {
    const e = this.size, s = this.vx, i = this.vy, r = this.div, n = this.p;
    for (let l = 1; l < e - 1; l++) {
      const c = l * e;
      for (let d = 1; d < e - 1; d++) {
        const u = c + d;
        r[u] = -0.5 * (s[u + 1] - s[u - 1] + i[u + e] - i[u - e]), n[u] = 0;
      }
    }
    this.setBoundaryZero(r), this.setBoundaryZero(n);
    for (let l = 0; l < t; l++) {
      for (let c = 1; c < e - 1; c++) {
        const d = c * e;
        for (let u = 1; u < e - 1; u++) {
          const a = d + u;
          n[a] = (r[a] + n[a - 1] + n[a + 1] + n[a - e] + n[a + e]) * 0.25;
        }
      }
      this.setBoundaryZero(n);
    }
    for (let l = 1; l < e - 1; l++) {
      const c = l * e;
      for (let d = 1; d < e - 1; d++) {
        const u = c + d;
        s[u] -= 0.5 * (n[u + 1] - n[u - 1]), i[u] -= 0.5 * (n[u + e] - n[u - e]);
      }
    }
    this.setBoundaryZero(s), this.setBoundaryZero(i);
  }
  stepWaveField(t, e, s) {
    const i = this.size, r = this.wave, n = this.waveVel, l = 11.5, c = Math.pow(0.24 + 0.72 * s, t * 3), d = this.time;
    for (let u = 1; u < i - 1; u++) {
      const a = u * i, h = u / (i - 1);
      for (let f = 1; f < i - 1; f++) {
        const b = a + f, M = r[b - 1] + r[b + 1] + r[b - i] + r[b + i] - 4 * r[b], m = f / (i - 1), p = Math.sin(m * 5.2 + h * 3.8 + d * 1.4) * Math.cos(h * 4.5 - d * 1.1) * e * 0.18, g = M * l + (p - r[b]) * 1.85;
        n[b] = (n[b] + g * t) * c;
      }
    }
    for (let u = 1; u < i - 1; u++) {
      const a = u * i;
      for (let h = 1; h < i - 1; h++) {
        const f = a + h;
        r[f] = Math.max(-1.6, Math.min(1.6, r[f] + n[f] * t));
      }
    }
  }
  setBoundaryZero(t) {
    const e = this.size, s = e - 1;
    for (let i = 0; i < e; i++)
      t[i] = 0, t[s * e + i] = 0, t[i * e] = 0, t[i * e + s] = 0;
  }
  /**
   * Pack (vx, vy, wave, curl) into an RGBA8 buffer [0..255] with 128 = 0.0
   * for zero-overhead GPU upload via gl.texSubImage2D + LINEAR sampling.
   */
  packToRGBA8(t) {
    const e = this.count, s = this.vx, i = this.vy, r = this.wave, n = this.curl;
    for (let l = 0; l < e; l++) {
      const c = l * 4, d = 128 + s[l] * 78, u = 128 + i[l] * 78, a = 128 + r[l] * 72, h = 128 + n[l] * 92;
      t[c] = d < 0 ? 0 : d > 255 ? 255 : d | 0, t[c + 1] = u < 0 ? 0 : u > 255 ? 255 : u | 0, t[c + 2] = a < 0 ? 0 : a > 255 ? 255 : a | 0, t[c + 3] = h < 0 ? 0 : h > 255 ? 255 : h | 0;
    }
  }
  /** Bilinear CPU sampler at normalized [0..1] coords for stardust motes. */
  sample(t, e) {
    const s = this.size, i = Math.max(0, Math.min(s - 1.001, t * (s - 1))), r = Math.max(0, Math.min(s - 1.001, e * (s - 1))), n = i | 0, l = r | 0, c = n + 1, d = l + 1, u = i - n, a = r - l, h = l * s, f = d * s, b = h + n, M = h + c, m = f + n, p = f + c, g = (1 - u) * (1 - a), x = u * (1 - a), y = (1 - u) * a, A = u * a;
    return {
      vx: this.vx[b] * g + this.vx[M] * x + this.vx[m] * y + this.vx[p] * A,
      vy: this.vy[b] * g + this.vy[M] * x + this.vy[m] * y + this.vy[p] * A,
      wave: this.wave[b] * g + this.wave[M] * x + this.wave[m] * y + this.wave[p] * A
    };
  }
}
const re = [
  { id: "oracle-serif", label: "Oracle Serif", cellSpec: "7×9 pixel serif" },
  { id: "pixel-grotesk", label: "Pixel Grotesk", cellSpec: "5×7 neo-grotesk" },
  { id: "arcade-bold", label: "Arcade Bold", cellSpec: "7×7 chunky display" },
  { id: "silkscreen", label: "Silkscreen", cellSpec: "Pixel-snapped font" }
], rt = [
  {
    id: "oracle-gold",
    label: "Oracle Gold",
    stops: [
      [250, 240, 224],
      [234, 187, 122],
      [255, 114, 88]
    ]
  },
  {
    id: "flowstate",
    label: "Flowstate",
    stops: [
      [112, 242, 206],
      [142, 120, 255],
      [255, 78, 168]
    ]
  },
  {
    id: "celestial",
    label: "Celestial",
    stops: [
      [238, 244, 255],
      [96, 152, 255],
      [138, 92, 255]
    ]
  },
  {
    id: "ember",
    label: "Ember",
    stops: [
      [255, 228, 178],
      [255, 108, 72],
      [172, 42, 92]
    ]
  },
  {
    id: "ivory",
    label: "Ivory Print",
    stops: [
      [252, 246, 236],
      [232, 212, 184],
      [198, 162, 122]
    ]
  }
], Ot = {
  font: "oracle-serif",
  palette: "oracle-gold",
  pixelScale: 2,
  letterSpacing: 1,
  lineSpacing: 3,
  padding: 2,
  depthMode: "sculpt",
  depthScale: 1
}, Ut = {
  width: 7,
  height: 9,
  glyphs: {
    " ": [".......", ".......", ".......", ".......", ".......", ".......", ".......", ".......", "......."],
    A: ["..###..", ".##.##.", "##...##", "##...##", "#######", "##...##", "##...##", "##...##", "###.###"],
    B: ["#####..", ".##.##.", ".##..##", ".##.##.", ".####..", ".##.##.", ".##..##", ".##.##.", "#####.."],
    C: ["..####.", ".##..##", "##....#", "##.....", "##.....", "##.....", "##....#", ".##..##", "..####."],
    D: ["#####..", ".##.##.", ".##..##", ".##..##", ".##..##", ".##..##", ".##..##", ".##.##.", "#####.."],
    E: ["#######", ".##...#", ".##....", ".##.#..", ".####..", ".##.#..", ".##....", ".##...#", "#######"],
    F: ["#######", ".##...#", ".##....", ".##.#..", ".####..", ".##.#..", ".##....", ".##....", "####..."],
    G: ["..####.", ".##..##", "##....#", "##.....", "##.###.", "##...##", "##...##", ".##..##", "..####."],
    H: ["###.###", ".##.##.", ".##.##.", ".##.##.", ".#####.", ".##.##.", ".##.##.", ".##.##.", "###.###"],
    I: [".#####.", "..###..", "..###..", "..###..", "..###..", "..###..", "..###..", "..###..", ".#####."],
    J: ["..#####", "...###.", "...###.", "...###.", "...###.", "...###.", "##.###.", "##.###.", ".####.."],
    K: ["###.###", ".##.##.", ".####..", ".###...", ".###...", ".####..", ".##.##.", ".##.##.", "###.###"],
    L: ["####...", ".##....", ".##....", ".##....", ".##....", ".##....", ".##....", ".##...#", "#######"],
    M: ["##...##", "###.###", "#######", "#######", "##.#.##", "##...##", "##...##", "##...##", "###.###"],
    N: ["##..###", "###..#.", "####.#.", "##.###.", "##.###.", "##..##.", "##..##.", "##..##.", "###.###"],
    O: ["..###..", ".##.##.", "##...##", "##...##", "##...##", "##...##", "##...##", ".##.##.", "..###.."],
    P: ["#####..", ".##.##.", ".##..##", ".##.##.", ".####..", ".##....", ".##....", ".##....", "####..."],
    Q: ["..###..", ".##.##.", "##...##", "##...##", "##...##", "##.#.##", "##..##.", ".##.##.", "..###.#"],
    R: ["#####..", ".##.##.", ".##..##", ".##.##.", ".####..", ".##.##.", ".##..##", ".##..##", "###.###"],
    S: [".#####.", "##...##", "##.....", ".###...", "..###..", "...###.", ".....##", "##...##", ".#####."],
    T: ["#######", "#.###.#", "..###..", "..###..", "..###..", "..###..", "..###..", "..###..", ".#####."],
    U: ["###.###", ".##.##.", ".##.##.", ".##.##.", ".##.##.", ".##.##.", ".##.##.", ".##.##.", "..###.."],
    V: ["###.###", ".##.##.", ".##.##.", ".##.##.", ".##.##.", "..###..", "..###..", "...#...", "...#..."],
    W: ["###.###", ".##.##.", ".##.##.", "##.#.##", "##.#.##", "#######", ".#####.", ".#####.", ".##.##."],
    X: ["###.###", ".##.##.", "..###..", "...#...", "..###..", "..###..", ".##.##.", ".##.##.", "###.###"],
    Y: ["###.###", ".##.##.", "..###..", "..###..", "...#...", "...#...", "...#...", "...#...", "..###.."],
    Z: ["#######", "#...##.", "...##..", "..##...", "..##...", ".##....", ".##....", "##...##", "#######"],
    0: ["..###..", ".##.##.", "##..###", "##.####", "####.##", "###..##", "##...##", ".##.##.", "..###.."],
    1: ["..###..", ".####..", "##.##..", "...##..", "...##..", "...##..", "...##..", "...##..", ".######"],
    2: [".#####.", "##...##", ".....##", "....##.", "..###..", ".##....", "##.....", "##...##", "#######"],
    3: [".#####.", "##...##", ".....##", "..####.", ".....##", ".....##", ".....##", "##...##", ".#####."],
    4: ["....##.", "...###.", "..####.", ".##.##.", "##..##.", "#######", "....##.", "....##.", "...####"],
    5: ["#######", "##.....", "##.....", "######.", ".....##", ".....##", ".....##", "##...##", ".#####."],
    6: ["..####.", ".##....", "##.....", "######.", "##...##", "##...##", "##...##", ".##.##.", "..###.."],
    7: ["#######", "##...##", "....##.", "...##..", "..##...", "..##...", "..##...", "..##...", "..##..."],
    8: ["..###..", ".##.##.", ".##.##.", "..###..", ".##.##.", "##...##", "##...##", ".##.##.", "..###.."],
    9: ["..###..", ".##.##.", "##...##", "##...##", ".######", ".....##", "....##.", ".###...", ".##...."],
    Ä: [".#...#.", "..###..", ".##.##.", "##...##", "#######", "##...##", "##...##", "##...##", "###.###"],
    Ö: [".#...#.", "..###..", ".##.##.", "##...##", "##...##", "##...##", "##...##", ".##.##.", "..###.."],
    Ü: [".#...#.", "###.###", ".##.##.", ".##.##.", ".##.##.", ".##.##.", ".##.##.", ".##.##.", "..###.."],
    ß: ["..####.", ".##..##", ".##..##", ".####..", ".##.##.", ".##..##", ".##..##", ".##.##.", ".#....."],
    ".": [".......", ".......", ".......", ".......", ".......", ".......", ".......", "..##...", "..##..."],
    ",": [".......", ".......", ".......", ".......", ".......", ".......", "..##...", "..##...", ".##...."],
    ":": [".......", ".......", "..##...", "..##...", ".......", ".......", "..##...", "..##...", "......."],
    ";": [".......", ".......", "..##...", "..##...", ".......", "..##...", "..##...", ".##....", "......."],
    "!": ["..###..", "..###..", "..###..", "..###..", "..###..", "..###..", ".......", "..###..", "..###.."],
    "?": [".#####.", "##...##", ".....##", "....##.", "...##..", "...##..", ".......", "...##..", "...##.."],
    "-": [".......", ".......", ".......", ".......", ".#####.", ".......", ".......", ".......", "......."],
    _: [".......", ".......", ".......", ".......", ".......", ".......", ".......", ".......", "#######"],
    "+": [".......", ".......", "...#...", "...#...", ".#####.", "...#...", "...#...", ".......", "......."],
    "/": ["......#", ".....##", "....##.", "...##..", "..##...", ".##....", "##.....", "#......", "......."],
    "&": ["..###..", ".##.##.", ".##.##.", "..###..", ".####.#", "##..##.", "##...#.", "##..##.", ".###.##"],
    "'": ["..##...", "..##...", ".##....", ".......", ".......", ".......", ".......", ".......", "......."],
    '"': [".#..#..", ".#..#..", ".#..#..", ".......", ".......", ".......", ".......", ".......", "......."],
    "(": ["...##..", "..##...", ".##....", ".##....", ".##....", ".##....", ".##....", "..##...", "...##.."],
    ")": ["..##...", "...##..", "....##.", "....##.", "....##.", "....##.", "....##.", "...##..", "..##..."],
    "·": [".......", ".......", ".......", "...#...", "..###..", "...#...", ".......", ".......", "......."],
    "★": ["...#...", "...#...", "#######", ".#####.", "..###..", ".##.##.", "##...##", ".......", "......."],
    "✦": ["...#...", "...#...", "..###..", "#######", "..###..", "...#...", "...#...", ".......", "......."]
  }
}, _t = {
  width: 5,
  height: 7,
  glyphs: {
    " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
    A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
    C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
    D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
    E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
    F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
    G: [".####", "#....", "#....", "#..##", "#...#", "#...#", ".####"],
    H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
    I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
    J: ["..###", "...#.", "...#.", "...#.", "#..#.", "#..#.", ".##.."],
    K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
    L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
    M: ["#...#", "##.##", "#.#.#", "#...#", "#...#", "#...#", "#...#"],
    N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"],
    O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
    Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
    R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
    S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
    T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
    U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    V: ["#...#", "#...#", "#...#", "#...#", ".#.#.", ".#.#.", "..#.."],
    W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
    X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
    Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
    Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
    0: [".###.", "#..##", "#.#.#", "#.#.#", "##..#", "#...#", ".###."],
    1: ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
    2: [".###.", "#...#", "....#", "..##.", ".#...", "#....", "#####"],
    3: ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
    4: ["#...#", "#...#", "#...#", "#####", "....#", "....#", "....#"],
    5: ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
    6: [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
    7: ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
    8: [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
    9: [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
    Ä: [".#.#.", ".###.", "#...#", "#####", "#...#", "#...#", "#...#"],
    Ö: [".#.#.", ".###.", "#...#", "#...#", "#...#", "#...#", ".###."],
    Ü: [".#.#.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
    ß: [".###.", "#...#", "####.", "#...#", "#...#", "####.", "#...."],
    ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
    ",": [".....", ".....", ".....", ".....", "..#..", "..#..", ".#..."],
    ":": [".....", "..#..", "..#..", ".....", "..#..", "..#..", "....."],
    ";": [".....", "..#..", "..#..", ".....", "..#..", "..#..", ".#..."],
    "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
    "?": [".###.", "#...#", "....#", "..##.", "..#..", ".....", "..#.."],
    "-": [".....", ".....", ".....", ".###.", ".....", ".....", "....."],
    _: [".....", ".....", ".....", ".....", ".....", ".....", "#####"],
    "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
    "/": ["....#", "...#.", "...#.", "..#..", ".#...", ".#...", "#...."],
    "&": [".###.", "#...#", ".###.", ".#.#.", "#..#.", "#..#.", ".##.#"],
    "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
    '"': [".#.#.", ".#.#.", ".....", ".....", ".....", ".....", "....."],
    "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
    ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
    "·": [".....", ".....", "..#..", ".###.", "..#..", ".....", "....."],
    "★": ["..#..", "#####", ".###.", ".#.#.", "#...#", ".....", "....."],
    "✦": ["..#..", "..#..", "#####", "..#..", "..#..", ".....", "....."]
  }
}, zt = {
  width: 7,
  height: 7,
  glyphs: {
    " ": [".......", ".......", ".......", ".......", ".......", ".......", "......."],
    A: [".#####.", "##...##", "##...##", "#######", "##...##", "##...##", "##...##"],
    B: ["######.", "##...##", "##...##", "######.", "##...##", "##...##", "######."],
    C: [".######", "##.....", "##.....", "##.....", "##.....", "##.....", ".######"],
    D: ["#####..", "##..##.", "##...##", "##...##", "##...##", "##..##.", "#####.."],
    E: ["#######", "##.....", "##.....", "#####..", "##.....", "##.....", "#######"],
    F: ["#######", "##.....", "##.....", "#####..", "##.....", "##.....", "##....."],
    G: [".######", "##.....", "##.....", "##..###", "##...##", "##...##", ".#####."],
    H: ["##...##", "##...##", "##...##", "#######", "##...##", "##...##", "##...##"],
    I: [".#####.", "..###..", "..###..", "..###..", "..###..", "..###..", ".#####."],
    J: ["...####", "....##.", "....##.", "....##.", "##..##.", "##..##.", ".####.."],
    K: ["##...##", "##..##.", "##.##..", "####...", "##.##..", "##..##.", "##...##"],
    L: ["##.....", "##.....", "##.....", "##.....", "##.....", "##.....", "#######"],
    M: ["##...##", "###.###", "#######", "##.#.##", "##...##", "##...##", "##...##"],
    N: ["##...##", "###..##", "####.##", "##.####", "##..###", "##...##", "##...##"],
    O: [".#####.", "##...##", "##...##", "##...##", "##...##", "##...##", ".#####."],
    P: ["######.", "##...##", "##...##", "######.", "##.....", "##.....", "##....."],
    Q: [".#####.", "##...##", "##...##", "##...##", "##.#.##", "##..##.", ".####.#"],
    R: ["######.", "##...##", "##...##", "######.", "##.##..", "##..##.", "##...##"],
    S: [".######", "##.....", "##.....", ".#####.", ".....##", ".....##", "######."],
    T: ["#######", "..###..", "..###..", "..###..", "..###..", "..###..", "..###.."],
    U: ["##...##", "##...##", "##...##", "##...##", "##...##", "##...##", ".#####."],
    V: ["##...##", "##...##", "##...##", "##...##", ".##.##.", "..###..", "...#..."],
    W: ["##...##", "##...##", "##...##", "##.#.##", "#######", "###.###", "##...##"],
    X: ["##...##", ".##.##.", "..###..", "..###..", "..###..", ".##.##.", "##...##"],
    Y: ["##...##", ".##.##.", "..###..", "..###..", "..###..", "..###..", "..###.."],
    Z: ["#######", "....##.", "...##..", "..###..", ".##....", "##.....", "#######"],
    0: [".#####.", "##..###", "##.####", "####.##", "###..##", "##...##", ".#####."],
    1: ["..###..", ".####..", "..###..", "..###..", "..###..", "..###..", ".#####."],
    2: [".#####.", "##...##", "....##.", "..###..", ".##....", "##.....", "#######"],
    3: ["######.", ".....##", ".....##", ".#####.", ".....##", ".....##", "######."],
    4: ["##...##", "##...##", "##...##", "#######", ".....##", ".....##", ".....##"],
    5: ["#######", "##.....", "######.", ".....##", ".....##", "##...##", ".#####."],
    6: [".#####.", "##.....", "##.....", "######.", "##...##", "##...##", ".#####."],
    7: ["#######", "....##.", "...##..", "..##...", ".##....", ".##....", ".##...."],
    8: [".#####.", "##...##", "##...##", ".#####.", "##...##", "##...##", ".#####."],
    9: [".#####.", "##...##", "##...##", ".######", ".....##", ".....##", ".#####."],
    Ä: [".##.##.", ".#####.", "##...##", "#######", "##...##", "##...##", "##...##"],
    Ö: [".##.##.", ".#####.", "##...##", "##...##", "##...##", "##...##", ".#####."],
    Ü: [".##.##.", "##...##", "##...##", "##...##", "##...##", "##...##", ".#####."],
    ß: [".#####.", "##...##", "######.", "##...##", "##...##", "######.", "##....."],
    ".": [".......", ".......", ".......", ".......", ".......", "..##...", "..##..."],
    ",": [".......", ".......", ".......", ".......", "..##...", "..##...", ".##...."],
    ":": [".......", "..##...", "..##...", ".......", "..##...", "..##...", "......."],
    ";": [".......", "..##...", "..##...", ".......", "..##...", "..##...", ".##...."],
    "!": ["..###..", "..###..", "..###..", "..###..", "..###..", ".......", "..###.."],
    "?": [".#####.", "##...##", "....##.", "..###..", "..###..", ".......", "..###.."],
    "-": [".......", ".......", ".......", ".#####.", ".......", ".......", "......."],
    _: [".......", ".......", ".......", ".......", ".......", ".......", "#######"],
    "+": [".......", "..###..", "..###..", "#######", "..###..", "..###..", "......."],
    "/": [".....##", "....##.", "...##..", "..##...", ".##....", "##.....", "#......"],
    "&": [".####..", "##..##.", ".####..", ".####..", "##..##.", "##..##.", ".#####."],
    "'": ["..##...", "..##...", ".##....", ".......", ".......", ".......", "......."],
    '"': [".##.##.", ".##.##.", ".......", ".......", ".......", ".......", "......."],
    "(": ["...##..", "..##...", ".##....", ".##....", ".##....", "..##...", "...##.."],
    ")": ["..##...", "...##..", "....##.", "....##.", "....##.", "...##..", "..##..."],
    "·": [".......", ".......", "..###..", "..###..", "..###..", ".......", "......."],
    "★": ["...#...", "#######", ".#####.", "..###..", ".##.##.", "##...##", "......."],
    "✦": ["...#...", "..###..", "#######", "..###..", "...#...", ".......", "......."]
  }
}, Gt = {
  "oracle-serif": Ut,
  "pixel-grotesk": _t,
  "arcade-bold": zt
};
function gt(o, t, e) {
  const i = (rt.find((a) => a.id === o) ?? rt[0]).stops, n = Math.max(0, Math.min(1, e * 0.72 + t * 0.28)) * (i.length - 1), l = Math.min(i.length - 2, Math.floor(n)), c = n - l, d = i[l], u = i[l + 1];
  return [
    Math.round(d[0] + (u[0] - d[0]) * c),
    Math.round(d[1] + (u[1] - d[1]) * c),
    Math.round(d[2] + (u[2] - d[2]) * c)
  ];
}
function qt(o, t) {
  if (o.glyphs[t]) return o.glyphs[t];
  const e = t.toUpperCase();
  return o.glyphs[e] ? o.glyphs[e] : o.glyphs[" "] ?? Array.from({ length: o.height }, () => ".".repeat(o.width));
}
function J(o, t, e) {
  const s = Gt[e], r = o.replace(/\\n/g, `
`).split(`
`).slice(0, 6).map((m) => m.length > 0 ? m : " "), n = Math.max(1, Math.min(3, Math.round(t.pixelScale))), l = Math.max(0, Math.min(4, Math.round(t.letterSpacing))), c = Math.max(1, Math.min(8, Math.round(t.lineSpacing))), d = Math.max(1, Math.min(6, Math.round(t.padding))), u = r.map(
    (m) => Math.max(1, m.length * s.width + Math.max(0, m.length - 1) * l)
  ), a = Math.max(...u), h = r.length * s.height + Math.max(0, r.length - 1) * c, f = a * n + d * 2, b = h * n + d * 2, M = new Uint8ClampedArray(f * b * 4);
  for (let m = 0; m < r.length; m++) {
    const p = r[m], g = u[m], x = Math.floor((a - g) * 0.5), y = m * (s.height + c);
    for (let A = 0; A < p.length; A++) {
      const P = qt(s, p[A]), I = x + A * (s.width + l);
      for (let S = 0; S < s.height; S++) {
        const O = P[S] ?? "";
        for (let E = 0; E < s.width; E++)
          if (O[E] === "#")
            for (let k = 0; k < n; k++) {
              const L = d + (y + S) * n + k;
              if (L < 0 || L >= b) continue;
              const D = L / Math.max(1, b - 1);
              for (let G = 0; G < n; G++) {
                const V = d + (I + E) * n + G;
                if (V < 0 || V >= f) continue;
                const T = V / Math.max(1, f - 1), [R, w, F] = gt(t.palette, T, D), C = (L * f + V) * 4;
                M[C] = R, M[C + 1] = w, M[C + 2] = F, M[C + 3] = 255;
              }
            }
      }
    }
  }
  return {
    cols: f,
    rows: b,
    aspect: f / Math.max(1, b),
    rgba: M
  };
}
function Xt(o, t) {
  if (!(typeof document < "u" && typeof document.fonts < "u" && Array.from(document.fonts).some((m) => m.family.toLowerCase().includes("silkscreen") && m.status === "loaded")) || typeof document > "u")
    return J(o, t, "pixel-grotesk");
  const i = o.replace(/\\n/g, `
`).split(`
`).slice(0, 6).map((m) => m.length > 0 ? m : " "), n = 10 * Math.max(1, Math.min(3, Math.round(t.pixelScale))), l = Math.round(n * 1.25), c = Math.max(2, t.padding), d = document.createElement("canvas"), u = d.getContext("2d", { willReadFrequently: !0 });
  if (!u) return J(o, t, "pixel-grotesk");
  u.font = `400 ${n}px "Silkscreen", monospace`;
  const a = Math.max(16, ...i.map((m) => Math.ceil(u.measureText(m).width))), h = Math.min(144, a + c * 2), f = Math.min(120, i.length * l + c * 2);
  d.width = h, d.height = f, u.imageSmoothingEnabled = !1, u.font = `400 ${n}px "Silkscreen", monospace`, u.textBaseline = "top", u.textAlign = "center", u.fillStyle = "#ffffff", u.clearRect(0, 0, h, f);
  for (let m = 0; m < i.length; m++)
    u.fillText(i[m], Math.round(h * 0.5), c + m * l);
  const b = u.getImageData(0, 0, h, f).data;
  let M = 0;
  for (let m = 0; m < f; m++) {
    const p = m / Math.max(1, f - 1);
    for (let g = 0; g < h; g++) {
      const x = (m * h + g) * 4;
      if (b[x + 3] >= 115) {
        M++;
        const y = g / Math.max(1, h - 1), [A, P, I] = gt(t.palette, y, p);
        b[x] = A, b[x + 1] = P, b[x + 2] = I, b[x + 3] = 255;
      } else
        b[x + 3] = 0;
    }
  }
  return M === 0 ? J(o, t, "pixel-grotesk") : {
    cols: h,
    rows: f,
    aspect: h / Math.max(1, f),
    rgba: b
  };
}
function Yt(o, t = {}) {
  const e = { ...Ot, ...t }, s = (o && o.trim().length > 0 ? o : `KNOW
THYSELF`).slice(0, 120), i = e.font === "silkscreen" ? Xt(s, e) : J(s, e, e.font), r = `text:${e.font}:${e.palette}:${e.pixelScale}:${e.letterSpacing}:${s}`;
  return pt(
    i,
    {
      resolution: Math.max(i.cols, i.rows),
      alphaThreshold: 24,
      depthMode: e.depthMode,
      autoKeyBackdrop: !1,
      keyTolerance: 28,
      depthScale: e.depthScale
    },
    r
  );
}
const at = {
  preset: "liquid-silk",
  shape: "bevel",
  resolution: 84,
  depthMode: "sculpt",
  depthScale: 1,
  gap: 0.11,
  specular: 0.72,
  tiltStrength: 0.65,
  flowSpeed: 0.78,
  flowAmplitude: 0.72,
  swirl: 0.48,
  viscosity: 0.74,
  linger: 0.78,
  stardust: 0.35,
  morphDuration: 1.45,
  bloomIntensity: 0.85,
  autoKeyBackdrop: !1,
  keyTolerance: 28,
  interactive: !0,
  motionWake: 0.75
}, st = {
  "liquid-silk": {
    id: "liquid-silk",
    label: "Liquid Silk",
    tagline: "Laminar silk waves, velvety wake & gilded specular sheen",
    settings: {
      preset: "liquid-silk",
      flowSpeed: 0.78,
      flowAmplitude: 0.72,
      swirl: 0.48,
      viscosity: 0.74,
      linger: 0.78,
      specular: 0.74,
      tiltStrength: 0.65,
      stardust: 0.35,
      morphDuration: 1.45
    }
  },
  flowstate: {
    id: "flowstate",
    label: "Flowstate",
    tagline: "Deep Navier-Stokes curls, glowing crests & lingering eddies",
    settings: {
      preset: "flowstate",
      flowSpeed: 1.08,
      flowAmplitude: 1.15,
      swirl: 0.86,
      viscosity: 0.56,
      linger: 0.9,
      specular: 0.82,
      tiltStrength: 0.8,
      stardust: 0.68,
      morphDuration: 1.65
    }
  },
  relief: {
    id: "relief",
    label: "Relief",
    tagline: "Museum-grade 2.5D bas-relief with crisp legibility & hover parallax",
    settings: {
      preset: "relief",
      flowSpeed: 0.35,
      flowAmplitude: 0.25,
      swirl: 0.22,
      viscosity: 0.86,
      linger: 0.65,
      specular: 0.85,
      tiltStrength: 0.72,
      stardust: 0.14,
      morphDuration: 1.25
    }
  },
  vortex: {
    id: "vortex",
    label: "Vortex",
    tagline: "Hypnotic slow orbital current with luminous violet-gold crests",
    settings: {
      preset: "vortex",
      flowSpeed: 0.92,
      flowAmplitude: 0.98,
      swirl: 1,
      viscosity: 0.62,
      linger: 0.86,
      specular: 0.88,
      tiltStrength: 0.76,
      stardust: 0.54,
      morphDuration: 1.6
    }
  },
  calm: {
    id: "calm",
    label: "Calm",
    tagline: "Meditative micro-breath and gentle tactile response",
    settings: {
      preset: "calm",
      flowSpeed: 0.22,
      flowAmplitude: 0.16,
      swirl: 0.12,
      viscosity: 0.92,
      linger: 0.5,
      specular: 0.58,
      tiltStrength: 0.35,
      stardust: 0,
      morphDuration: 1.1
    }
  }
}, ae = Object.values(st), Ht = `#version 300 es
precision highp float;

// Per-vertex mesh attributes
layout(location = 0) in vec3 aVertPos;
layout(location = 1) in vec3 aVertNorm;
layout(location = 2) in float aFaceTag;

// Per-instance dual-state morph attributes
layout(location = 3) in vec4 aFromPosZ;   // x, y, baseZ, cellSize
layout(location = 4) in vec4 aFromColor;  // r, g, b, a
layout(location = 5) in vec4 aFromMeta;   // ao, edge, seed, sizeWeight

layout(location = 6) in vec4 aToPosZ;
layout(location = 7) in vec4 aToColor;
layout(location = 8) in vec4 aToMeta;

uniform sampler2D uFluidTex;
uniform mat4 uViewProj;
uniform mat3 uModelRot;
uniform vec2 uExtentScale;
uniform float uTime;
uniform float uMorphProgress;
uniform float uMorphActive;
uniform float uFlowAmplitude;
uniform float uDepthScale;
uniform float uGap;
uniform float uBloomPulse;
uniform vec2 uBloomCenter;

out vec3 vColor;
out float vAlpha;
out vec3 vNormal;
out vec3 vViewPos;
out float vAo;
out float vFaceTag;
out float vEnergy;
out float vMorphGlow;

float smootherstep(float e0, float e1, float x) {
  float t = clamp((x - e0) / max(0.0001, e1 - e0), 0.0, 1.0);
  return t * t * t * (t * (t * 6.0 - 15.0) + 10.0);
}

// Analytical 2D curl-like ribbon flow for artful liquid morph trajectories
vec2 morphCurl(vec2 p, float t, float seed) {
  float a = p.x * 3.1 + t * 2.4 + seed * 3.14;
  float b = p.y * 3.1 - t * 2.1 - seed * 2.31;
  return vec2(sin(b) + 0.55 * cos(a * 1.4), -cos(a) + 0.55 * sin(b * 1.4));
}

void main() {
  // Staggered spatial + seed morph timing so voxels glide in cohesive liquid ribbons
  float waveOrder = clamp((aFromPosZ.x * 0.25 + aToPosZ.y * 0.25 + 0.5) * 0.55 + aFromMeta.z * 0.45, 0.0, 1.0);
  float delay = waveOrder * 0.34;
  float localT = uMorphActive > 0.5 ? smootherstep(delay, delay + 0.66, uMorphProgress) : 1.0;

  vec4 posZ = mix(aFromPosZ, aToPosZ, localT);
  vec4 col = mix(aFromColor, aToColor, localT);
  vec4 meta = mix(aFromMeta, aToMeta, localT);

  // Liquid morph ribbon arc: lifts in Z and curls organically mid-flight
  float arc = sin(3.14159265 * localT) * uMorphActive;
  vec2 ribbonOffset = morphCurl(posZ.xy, uTime * 0.55, meta.z) * arc * 0.28;
  float arcLift = arc * 0.36;

  vec2 baseXY = posZ.xy + ribbonOffset;

  // Sample 2D Navier-Stokes + wave texture (normalized UV in [0..1])
  vec2 uv = clamp(baseXY * 0.5 / max(vec2(0.35), uExtentScale) + 0.5, 0.01, 0.99);
  vec4 fluid = texture(uFluidTex, uv);
  vec2 fVel = (fluid.rg - 0.5) * 2.4;
  float fWave = (fluid.b - 0.5) * 2.0;
  float fCurl = (fluid.a - 0.5) * 2.0;

  float speed = length(fVel);
  float amp = uFlowAmplitude;

  // Viscous lateral drift & silky vertical undulation
  vec2 liquidXY = baseXY + fVel * (0.045 * amp);
  float breath = sin(uTime * 1.35 + baseXY.x * 2.6 + baseXY.y * 2.1 + meta.z * 2.2) * (0.016 * amp);

  // Radial bloom ripple wave
  float bloomDist = length(uv - uBloomCenter);
  float bloomRing = exp(-pow((bloomDist - (1.0 - uBloomPulse) * 0.65) * 7.5, 2.0)) * uBloomPulse;

  float cell = posZ.w;
  float xyScale = cell * max(0.35, 1.0 - uGap) * (1.0 + arc * 0.22 + bloomRing * 0.14);
  float heightScale = max(0.035, (posZ.z * uDepthScale + 0.03) * 0.34 + fWave * 0.14 * amp + breath + arcLift + bloomRing * 0.16);

  // Liquid surface tilt based on local velocity & curl so specular highlights ripple across the surface
  float tiltX = clamp(-fVel.y * 0.22 * amp - fCurl * 0.10 * amp, -0.45, 0.45);
  float tiltY = clamp(fVel.x * 0.22 * amp + fCurl * 0.10 * amp, -0.45, 0.45);

  vec3 localP = vec3(
    aVertPos.x * xyScale,
    aVertPos.y * xyScale,
    aVertPos.z * heightScale
  );

  // Subtle tilt around voxel base before translating to world
  vec3 tiltedP = vec3(
    localP.x + localP.z * tiltY,
    localP.y - localP.z * tiltX,
    localP.z
  );

  vec3 tiltedN = normalize(vec3(
    aVertNorm.x + aVertNorm.z * tiltY * 1.4,
    aVertNorm.y - aVertNorm.z * tiltX * 1.4,
    aVertNorm.z
  ));

  vec3 worldCenter = vec3(liquidXY, 0.0);
  vec3 worldPos = uModelRot * (worldCenter + tiltedP);
  vec3 worldNorm = normalize(uModelRot * tiltedN);

  vColor = col.rgb;
  vAlpha = col.a * (1.0 - arc * 0.12);
  vNormal = worldNorm;
  vViewPos = worldPos;
  vAo = meta.x;
  vFaceTag = aFaceTag;
  vEnergy = clamp(speed * 0.85 + abs(fWave) * 0.55 + bloomRing * 0.9, 0.0, 1.5);
  vMorphGlow = arc;

  gl_Position = uViewProj * vec4(worldPos, 1.0);
}
`, jt = `#version 300 es
precision highp float;

in vec3 vColor;
in float vAlpha;
in vec3 vNormal;
in vec3 vViewPos;
in float vAo;
in float vFaceTag;
in float vEnergy;
in float vMorphGlow;

uniform float uSpecular;
uniform float uTime;

out vec4 fragColor;

void main() {
  if (vAlpha < 0.02) discard;

  vec3 N = normalize(vNormal);
  vec3 V = normalize(vec3(0.0, 0.0, 4.2) - vViewPos);

  // Key light (warm cream-gold from upper-left front)
  vec3 L1 = normalize(vec3(-0.55, 0.68, 0.92));
  // Rim/fill light (mystical violet-indigo from lower-right)
  vec3 L2 = normalize(vec3(0.75, -0.58, 0.45));

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);

  // Preserve crisp original artwork legibility on the front cap while giving side walls rich 2.5D depth
  float isSide = 1.0 - smoothstep(0.25, 0.75, vFaceTag);
  vec3 sideTint = mix(vColor, vColor * vec3(0.56, 0.48, 0.72), 0.58);
  vec3 albedo = mix(vColor, sideTint, isSide);

  vec3 keyLight = vec3(1.04, 0.98, 0.91) * (0.42 + 0.64 * diff1);
  vec3 rimLight = vec3(0.52, 0.36, 0.95) * (0.22 * diff2);
  vec3 lit = albedo * (keyLight + rimLight) * mix(0.68, 1.0, vAo);

  // Silk-like specular sheen on bevel shoulders & liquid crests
  vec3 H1 = normalize(L1 + V);
  float ndoth = max(dot(N, H1), 0.0);
  float specPow = mix(18.0, 38.0, vFaceTag);
  float spec = pow(ndoth, specPow) * uSpecular * (0.28 + 0.55 * (1.0 - abs(vFaceTag - 0.55) * 1.4));
  lit += vec3(1.0, 0.91, 0.78) * spec;

  // Subtle flowstate iridescent coral-gold & violet highlight on energized fluid crests & morph arcs
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);
  vec3 crestTint = mix(vec3(0.62, 0.38, 1.0), vec3(1.0, 0.46, 0.34), 0.5 + 0.5 * sin(uTime * 0.9 + vViewPos.x * 3.0));
  lit += crestTint * (fresnel * 0.22 * (0.4 + vEnergy) + vMorphGlow * 0.24);

  // Premultiplied alpha output eliminates dark edge halos against any webpage background
  float a = clamp(vAlpha, 0.0, 1.0);
  fragColor = vec4(lit * a, a);
}
`, Wt = `#version 300 es
precision highp float;

layout(location = 0) in vec4 aMote; // x, y, size, phase
layout(location = 1) in vec3 aMoteColor;

uniform mat4 uViewProj;
uniform mat3 uModelRot;
uniform float uPixelRatio;
uniform float uMoteAlpha;
uniform float uTime;

out vec3 vColor;
out float vAlpha;

void main() {
  vec3 pos = uModelRot * vec3(aMote.xy, 0.14 + 0.06 * sin(uTime * 1.5 + aMote.w));
  gl_Position = uViewProj * vec4(pos, 1.0);
  float twinkle = 0.55 + 0.45 * sin(uTime * 2.2 + aMote.w * 6.283);
  gl_PointSize = aMote.z * uPixelRatio * (0.85 + 0.35 * twinkle);
  vColor = aMoteColor;
  vAlpha = uMoteAlpha * twinkle;
}
`, Kt = `#version 300 es
precision highp float;

in vec3 vColor;
in float vAlpha;

out vec4 fragColor;

void main() {
  vec2 c = gl_PointCoord - vec2(0.5);
  float r2 = dot(c, c) * 4.0;
  if (r2 >= 1.0) discard;
  float halo = exp(-r2 * 3.2) * (1.0 - r2);
  float a = halo * vAlpha;
  fragColor = vec4(vColor * a, a);
}
`;
function $t(o, t, e, s, i, r, n, l, c) {
  const d = s - o, u = i - t, a = r - e, h = n - o, f = l - t, b = c - e;
  let M = u * b - a * f, m = a * h - d * b, p = d * f - u * h;
  const g = Math.hypot(M, m, p) || 1;
  return [M / g, m / g, p / g];
}
function Z(o, t, e = 0) {
  const s = [], i = [], r = (a, h, f, b, M, m, p) => {
    const g = s.length / 7;
    return s.push(a, h, f, b, M, m, p), g;
  }, n = (a, h, f, b, M) => {
    const [m, p, g] = $t(a[0], a[1], a[2], h[0], h[1], h[2], f[0], f[1], f[2]), x = r(a[0], a[1], a[2], m, p, g, M), y = r(h[0], h[1], h[2], m, p, g, M), A = r(f[0], f[1], f[2], m, p, g, M), P = r(b[0], b[1], b[2], m, p, g, M);
    i.push(x, y, A, x, A, P);
  }, l = o.length;
  for (let a = 0; a < l - 1; a++) {
    const h = o[a], f = o[a + 1], b = h.pts.length, m = a === l - 2 && l >= 3 ? 0.55 : 0;
    for (let p = 0; p < b; p++) {
      const g = (p + 1) % b, x = [h.pts[p][0], h.pts[p][1], h.z], y = [h.pts[g][0], h.pts[g][1], h.z], A = [f.pts[g][0], f.pts[g][1], f.z], P = [f.pts[p][0], f.pts[p][1], f.z];
      n(x, y, A, P, m);
    }
  }
  const c = o[l - 1], d = c.pts.length, u = r(0, 0, t + e, 0, 0, 1, 1);
  for (let a = 0; a < d; a++) {
    const h = c.pts[a];
    let f = 0, b = 0, M = 1;
    if (e > 1e-3) {
      const m = Math.hypot(h[0], h[1], 1.3) || 1;
      f = h[0] * 0.45 / m, b = h[1] * 0.45 / m, M = 1.3 / m;
    }
    r(h[0], h[1], c.z, f, b, M, 1);
  }
  for (let a = 0; a < d; a++) {
    const h = u + 1 + a, f = u + 1 + (a + 1) % d;
    i.push(u, h, f);
  }
  return {
    vertices: new Float32Array(s),
    indices: new Uint16Array(i),
    indexCount: i.length
  };
}
function H(o, t) {
  const e = o, s = o - t;
  return [
    [s, -e],
    [e, -s],
    [e, s],
    [s, e],
    [-s, e],
    [-e, s],
    [-e, -s],
    [-s, -e]
  ];
}
function et(o) {
  const t = [];
  for (let e = 0; e < 8; e++) {
    const s = e / 8 * Math.PI * 2 + Math.PI / 8;
    t.push([Math.cos(s) * o, Math.sin(s) * o]);
  }
  return t;
}
const lt = /* @__PURE__ */ new Map();
function Zt(o) {
  const t = lt.get(o);
  if (t) return t;
  let e;
  switch (o) {
    case "bevel":
      e = Z(
        [
          { pts: H(0.49, 0.08), z: 0 },
          { pts: H(0.5, 0.09), z: 0.82 },
          { pts: H(0.36, 0.08), z: 1 }
        ],
        1,
        0.02
      );
      break;
    case "pill":
      e = Z(
        [
          { pts: et(0.46), z: 0 },
          { pts: et(0.48), z: 0.78 },
          { pts: et(0.32), z: 0.96 }
        ],
        1,
        0.09
      );
      break;
    case "tile":
      e = Z(
        [
          { pts: H(0.51, 0.05), z: 0 },
          { pts: H(0.52, 0.06), z: 0.72 },
          { pts: H(0.42, 0.06), z: 0.86 }
        ],
        0.86,
        0
      );
      break;
    case "cube":
      e = Z(
        [
          { pts: H(0.48, 0.025), z: 0 },
          { pts: H(0.48, 0.025), z: 0.94 },
          { pts: H(0.44, 0.025), z: 1 }
        ],
        1,
        0
      );
      break;
  }
  return lt.set(o, e), e;
}
const ct = /* @__PURE__ */ new WeakMap();
function ht(o, t, e) {
  const s = o.createShader(t);
  if (!s) throw new Error("WebGL2 failed to create shader.");
  if (o.shaderSource(s, e), o.compileShader(s), !o.getShaderParameter(s, o.COMPILE_STATUS)) {
    const i = o.getShaderInfoLog(s) ?? "unknown error";
    throw o.deleteShader(s), new Error(`Shader compile error: ${i}`);
  }
  return s;
}
function ut(o, t, e) {
  const s = ht(o, o.VERTEX_SHADER, t), i = ht(o, o.FRAGMENT_SHADER, e), r = o.createProgram();
  if (!r) throw new Error("WebGL2 failed to create program.");
  if (o.attachShader(r, s), o.attachShader(r, i), o.linkProgram(r), o.deleteShader(s), o.deleteShader(i), !o.getProgramParameter(r, o.LINK_STATUS)) {
    const n = o.getProgramInfoLog(r) ?? "unknown link error";
    throw o.deleteProgram(r), new Error(`Program link error: ${n}`);
  }
  return r;
}
function Jt(o) {
  let t = ct.get(o);
  if (t) return t;
  const e = ut(o, Ht, jt), s = ut(o, Wt, Kt);
  return t = {
    voxelProg: e,
    voxelUniforms: {
      uFluidTex: o.getUniformLocation(e, "uFluidTex"),
      uViewProj: o.getUniformLocation(e, "uViewProj"),
      uModelRot: o.getUniformLocation(e, "uModelRot"),
      uExtentScale: o.getUniformLocation(e, "uExtentScale"),
      uTime: o.getUniformLocation(e, "uTime"),
      uMorphProgress: o.getUniformLocation(e, "uMorphProgress"),
      uMorphActive: o.getUniformLocation(e, "uMorphActive"),
      uFlowAmplitude: o.getUniformLocation(e, "uFlowAmplitude"),
      uDepthScale: o.getUniformLocation(e, "uDepthScale"),
      uGap: o.getUniformLocation(e, "uGap"),
      uBloomPulse: o.getUniformLocation(e, "uBloomPulse"),
      uBloomCenter: o.getUniformLocation(e, "uBloomCenter"),
      uSpecular: o.getUniformLocation(e, "uSpecular")
    },
    moteProg: s,
    moteUniforms: {
      uViewProj: o.getUniformLocation(s, "uViewProj"),
      uModelRot: o.getUniformLocation(s, "uModelRot"),
      uPixelRatio: o.getUniformLocation(s, "uPixelRatio"),
      uMoteAlpha: o.getUniformLocation(s, "uMoteAlpha"),
      uTime: o.getUniformLocation(s, "uTime")
    }
  }, ct.set(o, t), t;
}
function Qt(o, t, e, s, i) {
  const r = 1 / Math.tan(o * 0.5), n = 1 / (e - s);
  i.fill(0), i[0] = r / Math.max(0.01, t), i[5] = r, i[10] = (s + e) * n, i[11] = -1, i[14] = 2 * s * e * n;
}
function te(o, t, e) {
  for (let s = 0; s < 4; s++) {
    const i = s * 4, r = t[i], n = t[i + 1], l = t[i + 2], c = t[i + 3];
    e[i] = o[0] * r + o[4] * n + o[8] * l + o[12] * c, e[i + 1] = o[1] * r + o[5] * n + o[9] * l + o[13] * c, e[i + 2] = o[2] * r + o[6] * n + o[10] * l + o[14] * c, e[i + 3] = o[3] * r + o[7] * n + o[11] * l + o[15] * c;
  }
}
function ee(o, t, e) {
  const s = Math.cos(o), i = Math.sin(o), r = Math.cos(t), n = Math.sin(t);
  e[0] = r, e[1] = i * n, e[2] = -s * n, e[3] = 0, e[4] = s, e[5] = i, e[6] = n, e[7] = -i * r, e[8] = s * r;
}
const $ = 52;
class se {
  constructor(t = {}) {
    v(this, "fluid", new Nt(48));
    v(this, "fluidBytes", new Uint8Array(2304 * 4));
    v(this, "settings");
    v(this, "paused", !1);
    v(this, "currentSource", null);
    v(this, "currentTextSource", null);
    v(this, "fromCloud", null);
    v(this, "toCloud", null);
    v(this, "instanceCount", 0);
    // Packed morph buffers uploaded to GPU
    v(this, "bufFromPos", new Float32Array(0));
    v(this, "bufFromCol", new Float32Array(0));
    v(this, "bufFromMeta", new Float32Array(0));
    v(this, "bufToPos", new Float32Array(0));
    v(this, "bufToCol", new Float32Array(0));
    v(this, "bufToMeta", new Float32Array(0));
    v(this, "morphProgress", 1);
    v(this, "morphActive", !1);
    v(this, "time", 0);
    // Pointer & liquid interactions
    v(this, "targetTiltX", 0);
    v(this, "targetTiltY", 0);
    v(this, "tiltX", 0);
    v(this, "tiltY", 0);
    v(this, "vortexHolding", !1);
    v(this, "pointerU", 0.5);
    v(this, "pointerV", 0.5);
    v(this, "bloomPulse", 0);
    v(this, "bloomU", 0.5);
    v(this, "bloomV", 0.5);
    // Stardust motes
    v(this, "moteData", new Float32Array($ * 4));
    v(this, "moteColors", new Float32Array($ * 3));
    v(this, "moteVel", new Float32Array($ * 2));
    // Math scratch matrices
    v(this, "projMat", new Float32Array(16));
    v(this, "viewMat", new Float32Array(16));
    v(this, "viewProjMat", new Float32Array(16));
    v(this, "rotMat3", new Float32Array(9));
    v(this, "glRes", null);
    v(this, "loadGeneration", 0);
    v(this, "liveFrameCallback", null);
    v(this, "livePrevLum", new Float32Array(0));
    v(this, "liveLumBuf", new Float32Array(0));
    v(this, "liveMaskBuf", new Uint8Array(0));
    v(this, "liveHeightBuf", new Float32Array(0));
    v(this, "liveGridCols", 0);
    v(this, "liveGridRows", 0);
    v(this, "liveAspect", 1);
    v(this, "onStatsChange");
    var i;
    const s = typeof window < "u" && ((i = window.matchMedia) == null ? void 0 : i.call(window, "(prefers-reduced-motion: reduce)").matches) ? { ...at, ...st.calm.settings } : { ...at };
    this.settings = { ...s, ...t }, this.initViewMatrix(), this.initMotes();
  }
  initViewMatrix() {
    this.viewMat.fill(0), this.viewMat[0] = 1, this.viewMat[5] = 1, this.viewMat[10] = 1, this.viewMat[14] = -5.45, this.viewMat[15] = 1;
  }
  initMotes() {
    const t = [
      [1, 0.88, 0.72],
      // Warm gold
      [0.64, 0.45, 1],
      // Mystic violet
      [1, 0.46, 0.38],
      // Coral flame
      [0.45, 0.72, 1]
      // Cobalt star
    ];
    for (let e = 0; e < $; e++) {
      const s = e * 4;
      this.moteData[s] = (Math.random() - 0.5) * 2.1, this.moteData[s + 1] = (Math.random() - 0.5) * 2.1, this.moteData[s + 2] = 2 + Math.random() * 4.2, this.moteData[s + 3] = Math.random();
      const i = t[e % t.length], r = e * 3;
      this.moteColors[r] = i[0], this.moteColors[r + 1] = i[1], this.moteColors[r + 2] = i[2];
    }
  }
  getVoxelCount() {
    return this.instanceCount;
  }
  isMorphing() {
    return this.morphActive;
  }
  getGridDimensions() {
    if (this.liveGridCols > 0 && this.liveFrameCallback)
      return { cols: this.liveGridCols, rows: this.liveGridRows };
    const t = this.toCloud ?? this.fromCloud;
    return t ? { cols: t.cols, rows: t.rows } : { cols: 0, rows: 0 };
  }
  setLiveFrameCallback(t) {
    this.liveFrameCallback = t, t || (this.liveGridCols = 0, this.liveGridRows = 0);
  }
  /**
   * Stream a live 2D canvas (e.g., from LottieVoxelPlayer) directly into 2.5D voxels
   * with zero per-frame typed-array allocation and motion-coupled Navier-Stokes wakes.
   */
  updateFromLiveCanvas(t, e = this.settings.motionWake) {
    var I;
    const s = t.width, i = t.height;
    if (s < 2 || i < 2) return;
    const r = t.getContext("2d", { willReadFrequently: !0 });
    if (!r) return;
    const n = s * i, l = r.getImageData(0, 0, s, i).data, c = this.liveGridCols !== s || this.liveGridRows !== i;
    (c || this.liveLumBuf.length !== n) && (this.liveLumBuf = new Float32Array(n), this.liveMaskBuf = new Uint8Array(n), this.liveHeightBuf = new Float32Array(n), this.livePrevLum = new Float32Array(n), this.liveGridCols = s, this.liveGridRows = i, this.liveAspect = s / Math.max(1, i));
    const d = this.liveLumBuf, u = this.liveMaskBuf, a = this.liveHeightBuf, h = this.livePrevLum;
    let f = 0;
    const b = 22, M = e * 0.9, m = Math.max(2, Math.round(s / 18));
    for (let S = 0; S < i; S++) {
      const O = S * s, E = 1 - S / Math.max(1, i - 1);
      for (let k = 0; k < s; k++) {
        const L = O + k, D = L * 4, G = l[D + 3];
        if (G < b) {
          if (u[L] = 0, d[L] = 0, !c && M > 0.01 && h[L] > 0.2 && k % m === 0 && S % m === 0) {
            const N = k / Math.max(1, s - 1);
            this.fluid.splat(N, E, (N - 0.5) * 0.35, (E - 0.5) * 0.35, 0.14, M * 0.32);
          }
          h[L] = 0;
          continue;
        }
        u[L] = 1, f++;
        const V = l[D] / 255, T = l[D + 1] / 255, R = l[D + 2] / 255, w = G / 255, F = 0.2126 * V + 0.7152 * T + 0.0722 * R;
        d[L] = F;
        const C = Math.max(V, T, R), U = Math.min(V, T, R), _ = C > 1e-3 ? (C - U) / C : 0, q = Math.min(k, s - 1 - k, S, i - 1 - S), z = Math.min(1, q / 3);
        a[L] = Math.max(0.08, (0.32 * z + 0.48 * F + 0.24 * _) * w);
        const X = F * w + 0.15 * w, Y = X - h[L];
        if (!c && M > 0.01 && Math.abs(Y) > 0.14 && k % m === 0 && S % m === 0) {
          const N = k / Math.max(1, s - 1), j = (N - 0.5) * 0.45 + (Y > 0 ? 0.25 : -0.25), Q = (E - 0.5) * 0.45 + Y * 0.5;
          this.fluid.splat(N, E, j, Q, 0.15, Math.min(1.1, Math.abs(Y) * M * 0.75));
        }
        h[L] = X;
      }
    }
    f === 0 && (f = 1);
    const p = f * 4;
    if (this.bufToPos.length < p) {
      const S = Math.max(p, Math.ceil(p * 1.35));
      this.bufToPos = new Float32Array(S), this.bufToCol = new Float32Array(S), this.bufToMeta = new Float32Array(S), this.bufFromPos.length < S && (this.bufFromPos = new Float32Array(S), this.bufFromCol = new Float32Array(S), this.bufFromMeta = new Float32Array(S));
    }
    const x = 2 / Math.max(s, i), y = (s - 1) * 0.5, A = (i - 1) * 0.5;
    let P = 0;
    for (let S = 0; S < i; S++) {
      const O = S * s;
      for (let E = 0; E < s; E++) {
        const k = O + E;
        if (!u[k]) continue;
        const L = a[k];
        let D = 0;
        E > 0 && u[k - 1] && (D += Math.max(0, a[k - 1] - L)), E < s - 1 && u[k + 1] && (D += Math.max(0, a[k + 1] - L)), S > 0 && u[k - s] && (D += Math.max(0, a[k - s] - L)), S < i - 1 && u[k + s] && (D += Math.max(0, a[k + s] - L));
        const G = Math.max(0.54, 1 - D * 0.72), V = P * 4, T = k * 4;
        this.bufToPos[V] = (E - y) * x, this.bufToPos[V + 1] = (A - S) * x, this.bufToPos[V + 2] = L, this.bufToPos[V + 3] = x, this.bufToCol[V] = l[T] / 255, this.bufToCol[V + 1] = l[T + 1] / 255, this.bufToCol[V + 2] = l[T + 2] / 255, this.bufToCol[V + 3] = l[T + 3] / 255;
        const R = (E * 73 + S * 137 & 255) / 255;
        this.bufToMeta[V] = G, this.bufToMeta[V + 1] = 1, this.bufToMeta[V + 2] = R, this.bufToMeta[V + 3] = 1, P++;
      }
    }
    P === 0 && (this.bufToPos[0] = 0, this.bufToPos[1] = 0, this.bufToPos[2] = 0.1, this.bufToPos[3] = 0.04, this.bufToCol[0] = 0.96, this.bufToCol[1] = 0.91, this.bufToCol[2] = 0.86, this.bufToCol[3] = 0, this.bufToMeta[0] = 1, this.bufToMeta[1] = 1, this.bufToMeta[2] = 0.5, this.bufToMeta[3] = 1, P = 1), this.instanceCount = P, this.morphActive = !1, this.morphProgress = 1, this.glRes && (this.glRes.liveOnlyDirty = !0), c && ((I = this.onStatsChange) == null || I.call(this, { voxelCount: P, cols: s, rows: i }));
  }
  setPreset(t) {
    const e = st[t];
    e && (this.settings = { ...this.settings, ...e.settings, preset: t });
  }
  async setSettings(t) {
    const e = t.resolution !== void 0 && t.resolution !== this.settings.resolution || t.depthMode !== void 0 && t.depthMode !== this.settings.depthMode || t.autoKeyBackdrop !== void 0 && t.autoKeyBackdrop !== this.settings.autoKeyBackdrop || t.keyTolerance !== void 0 && t.keyTolerance !== this.settings.keyTolerance;
    this.settings = { ...this.settings, ...t }, e && this.currentSource ? await this.loadImage(this.currentSource, !1) : t.depthMode !== void 0 && this.currentTextSource && this.loadText(this.currentTextSource.text, this.currentTextSource.opts, !1);
  }
  loadText(t, e = {}, s = !1) {
    var r;
    this.liveFrameCallback = null, this.liveGridCols = 0, this.liveGridRows = 0, this.currentSource = null, this.currentTextSource = { text: t, opts: e }, ++this.loadGeneration;
    const i = Yt(t, {
      depthMode: this.settings.depthMode,
      depthScale: 1,
      ...e
    });
    s && this.toCloud ? this.startMorphTo(i) : (this.fromCloud = i, this.toCloud = i, this.morphProgress = 1, this.morphActive = !1, this.packClouds(i, i)), (r = this.onStatsChange) == null || r.call(this, {
      voxelCount: i.count,
      cols: i.cols,
      rows: i.rows
    });
  }
  morphToText(t, e = {}) {
    this.loadText(t, e, !0);
  }
  async loadImage(t, e = !1) {
    var r;
    this.liveFrameCallback = null, this.liveGridCols = 0, this.liveGridRows = 0, this.currentTextSource = null;
    const s = ++this.loadGeneration;
    this.currentSource = t;
    const i = await vt(t, {
      resolution: this.settings.resolution,
      depthMode: this.settings.depthMode,
      autoKeyBackdrop: this.settings.autoKeyBackdrop,
      keyTolerance: this.settings.keyTolerance,
      depthScale: 1
    });
    s === this.loadGeneration && (e && this.toCloud ? this.startMorphTo(i) : (this.fromCloud = i, this.toCloud = i, this.morphProgress = 1, this.morphActive = !1, this.packClouds(i, i)), (r = this.onStatsChange) == null || r.call(this, {
      voxelCount: i.count,
      cols: i.cols,
      rows: i.rows
    }));
  }
  async morphTo(t, e) {
    e !== void 0 && (this.settings.morphDuration = e), await this.loadImage(t, !0);
  }
  startMorphTo(t) {
    const e = this.toCloud ?? this.fromCloud ?? t;
    this.fromCloud = e, this.toCloud = t, this.morphProgress = 0, this.morphActive = !0, this.packClouds(e, t), this.fluid.bloom(0.5, 0.5, 0.72 * this.settings.bloomIntensity);
  }
  packClouds(t, e) {
    const s = Math.max(t.count, e.count);
    this.instanceCount = s;
    const i = s * 4;
    this.bufFromPos.length < i && (this.bufFromPos = new Float32Array(i), this.bufFromCol = new Float32Array(i), this.bufFromMeta = new Float32Array(i), this.bufToPos = new Float32Array(i), this.bufToCol = new Float32Array(i), this.bufToMeta = new Float32Array(i));
    for (let r = 0; r < s; r++) {
      const n = Math.min(t.count - 1, Math.floor(r * t.count / s)) * 4, l = Math.min(e.count - 1, Math.floor(r * e.count / s)) * 4, c = r * 4;
      this.bufFromPos[c] = t.positions[n], this.bufFromPos[c + 1] = t.positions[n + 1], this.bufFromPos[c + 2] = t.positions[n + 2], this.bufFromPos[c + 3] = t.positions[n + 3], this.bufFromCol[c] = t.colors[n], this.bufFromCol[c + 1] = t.colors[n + 1], this.bufFromCol[c + 2] = t.colors[n + 2], this.bufFromCol[c + 3] = t.colors[n + 3], this.bufFromMeta[c] = t.metrics[n], this.bufFromMeta[c + 1] = t.metrics[n + 1], this.bufFromMeta[c + 2] = t.metrics[n + 2], this.bufFromMeta[c + 3] = t.metrics[n + 3], this.bufToPos[c] = e.positions[l], this.bufToPos[c + 1] = e.positions[l + 1], this.bufToPos[c + 2] = e.positions[l + 2], this.bufToPos[c + 3] = e.positions[l + 3], this.bufToCol[c] = e.colors[l], this.bufToCol[c + 1] = e.colors[l + 1], this.bufToCol[c + 2] = e.colors[l + 2], this.bufToCol[c + 3] = e.colors[l + 3], this.bufToMeta[c] = e.metrics[l], this.bufToMeta[c + 1] = e.metrics[l + 1], this.bufToMeta[c + 2] = e.metrics[l + 2], this.bufToMeta[c + 3] = e.metrics[l + 3];
    }
    this.glRes && (this.glRes.cloudDirty = !0);
  }
  stir(t, e, s, i) {
    this.settings.interactive && (this.pointerU = t, this.pointerV = e, this.targetTiltY = (t - 0.5) * 0.42 * this.settings.tiltStrength, this.targetTiltX = (e - 0.5) * 0.42 * this.settings.tiltStrength, this.fluid.splat(t, e, s * 16, -i * 16, 0.16, 1.1));
  }
  setVortexHold(t, e = 0.5, s = 0.5) {
    this.vortexHolding = t, this.pointerU = e, this.pointerV = s;
  }
  clearPointer() {
    this.vortexHolding = !1, this.targetTiltX = 0, this.targetTiltY = 0;
  }
  triggerBloom(t = 0.5, e = 0.5) {
    this.bloomU = t, this.bloomV = 1 - e, this.bloomPulse = 1, this.fluid.bloom(t, 1 - e, 1.1 * this.settings.bloomIntensity);
  }
  step(t) {
    if (this.paused) return;
    const e = Math.min(0.05, Math.max(1e-3, t));
    if (this.time += e, this.liveFrameCallback && this.liveFrameCallback(e), this.vortexHolding && this.settings.interactive && this.fluid.vortex(this.pointerU, 1 - this.pointerV, 0.3, 1.65 * e * 18), this.fluid.step(e, {
      flowSpeed: this.settings.flowSpeed,
      swirl: this.settings.swirl,
      viscosity: this.settings.viscosity,
      linger: this.settings.linger,
      vortexBias: this.settings.preset === "vortex" ? 0.95 : 0
    }), this.morphActive) {
      const i = Math.max(0.25, this.settings.morphDuration);
      this.morphProgress += e / i, this.morphProgress >= 1 && (this.morphProgress = 1, this.morphActive = !1);
    }
    this.bloomPulse > 0 && (this.bloomPulse = Math.max(0, this.bloomPulse - e * 1.15));
    const s = 1 - Math.exp(-e * 6.5);
    if (this.tiltX += (this.targetTiltX - this.tiltX) * s, this.tiltY += (this.targetTiltY - this.tiltY) * s, this.settings.stardust > 0.01) {
      const i = 0.22 * (0.4 + this.settings.flowSpeed * 0.7);
      for (let r = 0; r < $; r++) {
        const n = r * 4, l = r * 2;
        let c = this.moteData[n], d = this.moteData[n + 1];
        const u = Math.max(0, Math.min(1, c * 0.45 + 0.5)), a = Math.max(0, Math.min(1, d * 0.45 + 0.5)), h = this.fluid.sample(u, a);
        this.moteVel[l] = this.moteVel[l] * 0.92 + h.vx * i * 0.08, this.moteVel[l + 1] = this.moteVel[l + 1] * 0.92 + h.vy * i * 0.08, c += (this.moteVel[l] + Math.sin(this.time * 0.45 + r) * 0.04) * e, d += (this.moteVel[l + 1] + Math.cos(this.time * 0.38 + r * 1.7) * 0.04) * e, c > 1.18 ? c = -1.18 : c < -1.18 && (c = 1.18), d > 1.18 ? d = -1.18 : d < -1.18 && (d = 1.18), this.moteData[n] = c, this.moteData[n + 1] = d;
      }
    }
  }
  ensureGLResources(t) {
    if (this.glRes && this.glRes.gl === t)
      return this.glRes;
    this.glRes && this.disposeGLResources();
    const e = t.createVertexArray(), s = t.createBuffer(), i = t.createBuffer(), r = t.createBuffer(), n = t.createBuffer(), l = t.createBuffer(), c = t.createBuffer(), d = t.createBuffer(), u = t.createBuffer(), a = t.createTexture();
    t.bindVertexArray(e), t.bindBuffer(t.ARRAY_BUFFER, s), t.enableVertexAttribArray(0), t.vertexAttribPointer(0, 3, t.FLOAT, !1, 28, 0), t.enableVertexAttribArray(1), t.vertexAttribPointer(1, 3, t.FLOAT, !1, 28, 12), t.enableVertexAttribArray(2), t.vertexAttribPointer(2, 1, t.FLOAT, !1, 28, 24), t.bindBuffer(t.ELEMENT_ARRAY_BUFFER, i);
    const h = (m, p) => {
      t.bindBuffer(t.ARRAY_BUFFER, p), t.enableVertexAttribArray(m), t.vertexAttribPointer(m, 4, t.FLOAT, !1, 16, 0), t.vertexAttribDivisor(m, 1);
    };
    h(3, r), h(4, n), h(5, l), h(6, c), h(7, d), h(8, u), t.bindVertexArray(null), t.bindTexture(t.TEXTURE_2D, a), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE), this.fluidBytes.fill(128), t.texImage2D(
      t.TEXTURE_2D,
      0,
      t.RGBA,
      this.fluid.size,
      this.fluid.size,
      0,
      t.RGBA,
      t.UNSIGNED_BYTE,
      this.fluidBytes
    );
    const f = t.createVertexArray(), b = t.createBuffer(), M = t.createBuffer();
    return t.bindVertexArray(f), t.bindBuffer(t.ARRAY_BUFFER, b), t.bufferData(t.ARRAY_BUFFER, this.moteData, t.DYNAMIC_DRAW), t.enableVertexAttribArray(0), t.vertexAttribPointer(0, 4, t.FLOAT, !1, 16, 0), t.bindBuffer(t.ARRAY_BUFFER, M), t.bufferData(t.ARRAY_BUFFER, this.moteColors, t.STATIC_DRAW), t.enableVertexAttribArray(1), t.vertexAttribPointer(1, 3, t.FLOAT, !1, 12, 0), t.bindVertexArray(null), this.glRes = {
      gl: t,
      voxelVao: e,
      meshVbo: s,
      meshIbo: i,
      fromPosVbo: r,
      fromColVbo: n,
      fromMetaVbo: l,
      toPosVbo: c,
      toColVbo: d,
      toMetaVbo: u,
      fluidTex: a,
      moteVao: f,
      moteVbo: b,
      moteColVbo: M,
      uploadedShape: null,
      uploadedMeshIndices: 0,
      allocatedFloatLen: 0,
      cloudDirty: !0,
      liveOnlyDirty: !1
    }, this.glRes;
  }
  renderToGL(t, e, s, i) {
    if (this.instanceCount === 0) return;
    const r = Jt(t), n = this.ensureGLResources(t);
    if (n.uploadedShape !== this.settings.shape) {
      const p = Zt(this.settings.shape);
      t.bindBuffer(t.ARRAY_BUFFER, n.meshVbo), t.bufferData(t.ARRAY_BUFFER, p.vertices, t.STATIC_DRAW), t.bindBuffer(t.ELEMENT_ARRAY_BUFFER, n.meshIbo), t.bufferData(t.ELEMENT_ARRAY_BUFFER, p.indices, t.STATIC_DRAW), n.uploadedShape = this.settings.shape, n.uploadedMeshIndices = p.indexCount;
    }
    const l = this.instanceCount * 4;
    if (n.cloudDirty || n.liveOnlyDirty) {
      if (l > n.allocatedFloatLen) {
        n.allocatedFloatLen = Math.max(l, this.bufToPos.length);
        const g = (x, y) => {
          t.bindBuffer(t.ARRAY_BUFFER, x), t.bufferData(t.ARRAY_BUFFER, n.allocatedFloatLen * 4, t.DYNAMIC_DRAW), t.bufferSubData(t.ARRAY_BUFFER, 0, y.subarray(0, l));
        };
        g(n.fromPosVbo, this.bufFromPos), g(n.fromColVbo, this.bufFromCol), g(n.fromMetaVbo, this.bufFromMeta), g(n.toPosVbo, this.bufToPos), g(n.toColVbo, this.bufToCol), g(n.toMetaVbo, this.bufToMeta);
      } else {
        const g = (x, y) => {
          t.bindBuffer(t.ARRAY_BUFFER, x), t.bufferSubData(t.ARRAY_BUFFER, 0, y.subarray(0, l));
        };
        n.cloudDirty && (g(n.fromPosVbo, this.bufFromPos), g(n.fromColVbo, this.bufFromCol), g(n.fromMetaVbo, this.bufFromMeta)), g(n.toPosVbo, this.bufToPos), g(n.toColVbo, this.bufToCol), g(n.toMetaVbo, this.bufToMeta);
      }
      n.cloudDirty = !1, n.liveOnlyDirty = !1;
    }
    this.fluid.packToRGBA8(this.fluidBytes), t.activeTexture(t.TEXTURE0), t.bindTexture(t.TEXTURE_2D, n.fluidTex), t.texSubImage2D(
      t.TEXTURE_2D,
      0,
      0,
      0,
      this.fluid.size,
      this.fluid.size,
      t.RGBA,
      t.UNSIGNED_BYTE,
      this.fluidBytes
    );
    const c = e / Math.max(1, s), d = c < 1 ? 24 * Math.PI / (180 * Math.max(0.55, c)) : 24 * Math.PI / 180;
    Qt(Math.min(Math.PI * 0.42, d), c, 0.5, 20, this.projMat), te(this.projMat, this.viewMat, this.viewProjMat);
    const u = Math.sin(this.time * 0.55) * 0.032 * this.settings.flowAmplitude, a = Math.cos(this.time * 0.42) * 0.045 * this.settings.flowAmplitude;
    ee(this.tiltX + u, this.tiltY + a, this.rotMat3);
    const h = this.toCloud ?? this.fromCloud, f = this.liveFrameCallback ? this.liveAspect : h ? h.aspect : 1, b = f < 1 ? f : 1, M = f > 1 ? 1 / f : 1;
    t.useProgram(r.voxelProg), t.bindVertexArray(n.voxelVao);
    const m = r.voxelUniforms;
    if (t.uniform1i(m.uFluidTex, 0), t.uniformMatrix4fv(m.uViewProj, !1, this.viewProjMat), t.uniformMatrix3fv(m.uModelRot, !1, this.rotMat3), t.uniform2f(m.uExtentScale, b, M), t.uniform1f(m.uTime, this.time), t.uniform1f(m.uMorphProgress, this.morphProgress), t.uniform1f(m.uMorphActive, this.morphActive ? 1 : 0), t.uniform1f(m.uFlowAmplitude, this.settings.flowAmplitude), t.uniform1f(m.uDepthScale, this.settings.depthScale), t.uniform1f(m.uGap, this.settings.gap), t.uniform1f(m.uBloomPulse, this.bloomPulse), t.uniform2f(m.uBloomCenter, this.bloomU, this.bloomV), t.uniform1f(m.uSpecular, this.settings.specular), t.drawElementsInstanced(
      t.TRIANGLES,
      n.uploadedMeshIndices,
      t.UNSIGNED_SHORT,
      0,
      this.instanceCount
    ), this.settings.stardust > 0.01) {
      t.depthMask(!1), t.useProgram(r.moteProg), t.bindVertexArray(n.moteVao), t.bindBuffer(t.ARRAY_BUFFER, n.moteVbo), t.bufferSubData(t.ARRAY_BUFFER, 0, this.moteData);
      const p = r.moteUniforms;
      t.uniformMatrix4fv(p.uViewProj, !1, this.viewProjMat), t.uniformMatrix3fv(p.uModelRot, !1, this.rotMat3), t.uniform1f(p.uPixelRatio, i), t.uniform1f(p.uMoteAlpha, this.settings.stardust * 0.65), t.uniform1f(p.uTime, this.time), t.drawArrays(t.POINTS, 0, $), t.depthMask(!0);
    }
    t.bindVertexArray(null);
  }
  disposeGLResources() {
    const t = this.glRes;
    if (!t) return;
    const { gl: e } = t;
    e.deleteVertexArray(t.voxelVao), e.deleteBuffer(t.meshVbo), e.deleteBuffer(t.meshIbo), e.deleteBuffer(t.fromPosVbo), e.deleteBuffer(t.fromColVbo), e.deleteBuffer(t.fromMetaVbo), e.deleteBuffer(t.toPosVbo), e.deleteBuffer(t.toColVbo), e.deleteBuffer(t.toMetaVbo), e.deleteTexture(t.fluidTex), e.deleteVertexArray(t.moteVao), e.deleteBuffer(t.moteVbo), e.deleteBuffer(t.moteColVbo), this.glRes = null;
  }
  dispose() {
    this.disposeGLResources();
  }
}
const bt = document.createElement("template");
bt.innerHTML = `
  <style>
    :host {
      display: block;
      position: relative;
      contain: layout style;
      --voxel-touch-action: pan-y;
    }
    :host([hidden]) {
      display: none;
    }
    :host([touch-mode="capture"]) {
      --voxel-touch-action: none;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      touch-action: var(--voxel-touch-action);
      -webkit-tap-highlight-color: transparent;
      user-select: none;
      -webkit-user-select: none;
    }
  </style>
  <canvas part="canvas"></canvas>
`;
class xt extends HTMLElement {
  constructor() {
    super();
    v(this, "engine", new se());
    v(this, "kinetic", new St(this.engine));
    v(this, "kineticActive", !1);
    v(this, "canvas");
    v(this, "ctx2d");
    v(this, "stageClient");
    v(this, "resizeObs", null);
    v(this, "intersectObs", null);
    v(this, "logicalWidth", 300);
    v(this, "logicalHeight", 300);
    v(this, "lastPointerU", 0.5);
    v(this, "lastPointerV", 0.5);
    v(this, "pointerDownTime", 0);
    v(this, "pointerDownPos", { x: 0, y: 0 });
    v(this, "isConnectedOnce", !1);
    // Carousel sequence state
    v(this, "sequenceList", []);
    v(this, "sequenceIndex", 0);
    v(this, "carouselAutoplay", !1);
    v(this, "carouselIntervalSec", 4);
    v(this, "pauseOnHover", !0);
    v(this, "isHovered", !1);
    v(this, "carouselElapsed", 0);
    v(this, "carouselTimerId", 0);
    v(this, "lastCarouselTickMs", 0);
    v(this, "prewarmedIndex", -1);
    v(this, "slideMorphing", !1);
    // Voxel text state
    v(this, "textValue", null);
    v(this, "textOptions", {});
    v(this, "onPointerMove", (e) => {
      const { u: s, v: i } = this.normalizedCoords(e), r = s - this.lastPointerU, n = i - this.lastPointerV;
      this.lastPointerU = s, this.lastPointerV = i, this.engine.stir(s, i, r, n);
    });
    v(this, "onPointerDown", (e) => {
      const { u: s, v: i } = this.normalizedCoords(e);
      this.lastPointerU = s, this.lastPointerV = i, this.pointerDownTime = performance.now(), this.pointerDownPos = { x: e.clientX, y: e.clientY }, this.engine.setVortexHold(!0, s, i);
    });
    v(this, "onPointerUp", (e) => {
      const { u: s, v: i } = this.normalizedCoords(e), r = performance.now() - this.pointerDownTime, n = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      this.engine.setVortexHold(!1, s, i), r < 260 && n < 10 && (this.engine.triggerBloom(s, i), this.kineticActive && this.kinetic.triggerOnce());
    });
    v(this, "onPointerEnter", () => {
      this.isHovered = !0, this.kineticActive && this.kinetic.setHovered(!0);
    });
    v(this, "onPointerLeave", () => {
      this.isHovered = !1, this.kineticActive && this.kinetic.setHovered(!1), this.engine.clearPointer();
    });
    const e = this.attachShadow({ mode: "open" });
    e.appendChild(bt.content.cloneNode(!0)), this.canvas = e.querySelector("canvas");
    const s = this.canvas.getContext("2d");
    if (!s) throw new Error("2D canvas context unavailable.");
    this.ctx2d = s, this.stageClient = {
      engine: this.engine,
      canvas2d: this.canvas,
      ctx2d: this.ctx2d,
      getLogicalSize: () => ({ width: this.logicalWidth, height: this.logicalHeight }),
      isVisible: !0
    }, this.engine.onStatsChange = (i) => {
      this.dispatchEvent(new CustomEvent("voxelready", { detail: i, bubbles: !0 }));
    };
  }
  connectedCallback() {
    this.isConnectedOnce || (this.syncAllAttributes(), this.isConnectedOnce = !0), this.measureSize(), this.setupObservers(), this.setupPointerEvents(), nt.register(this.stageClient), this.syncCarouselTimer();
  }
  disconnectedCallback() {
    var e, s;
    this.clearCarouselTimer(), nt.unregister(this.stageClient), (e = this.resizeObs) == null || e.disconnect(), this.resizeObs = null, (s = this.intersectObs) == null || s.disconnect(), this.intersectObs = null, this.teardownPointerEvents();
  }
  attributeChangedCallback(e, s, i) {
    if (s !== i)
      switch (e) {
        case "src":
          i && this.engine.morphTo(i);
          break;
        case "resolution": {
          const r = Number(i);
          Number.isFinite(r) && r >= 16 && this.engine.setSettings({ resolution: r });
          break;
        }
        case "depth-mode":
          i && this.engine.setSettings({ depthMode: i });
          break;
        case "preset":
          i && this.engine.setPreset(i);
          break;
        case "shape":
          i && this.engine.setSettings({ shape: i });
          break;
        case "tilt": {
          const r = Number(i);
          Number.isFinite(r) && this.engine.setSettings({ tiltStrength: r });
          break;
        }
        case "stardust": {
          const r = Number(i);
          Number.isFinite(r) && this.engine.setSettings({ stardust: r });
          break;
        }
        case "paused":
          this.engine.paused = this.hasAttribute("paused");
          break;
        case "interactive":
          this.engine.setSettings({ interactive: i !== "false" });
          break;
        case "auto-key":
          this.engine.setSettings({ autoKeyBackdrop: this.hasAttribute("auto-key") });
          break;
        case "sequence":
          if (i) {
            const r = this.parseSequenceAttribute(i);
            r.length > 0 && this.setSequence(r, {
              interval: this.carouselIntervalSec,
              autoplay: this.carouselAutoplay
            });
          }
          break;
        case "autoplay": {
          this.hasAttribute("autoplay") ? this.startCarousel() : this.stopCarousel();
          break;
        }
        case "interval": {
          const r = Number(i);
          Number.isFinite(r) && r >= 0.8 && (this.carouselIntervalSec = r);
          break;
        }
        case "pause-on-hover":
          this.pauseOnHover = i !== "false";
          break;
        case "text":
          i !== null && (this.textValue = i.replace(/\\n/g, `
`), this.setText(this.textValue, this.textOptions, !0));
          break;
        case "font":
          i && (this.textOptions = { ...this.textOptions, font: i }, this.textValue !== null && this.setText(this.textValue, this.textOptions, !0));
          break;
        case "palette":
          i && (this.textOptions = { ...this.textOptions, palette: i }, this.textValue !== null && this.setText(this.textValue, this.textOptions, !0));
          break;
        case "pixel-scale": {
          const r = Number(i);
          Number.isFinite(r) && r >= 1 && (this.textOptions = { ...this.textOptions, pixelScale: r }, this.textValue !== null && this.setText(this.textValue, this.textOptions, !0));
          break;
        }
        case "letter-spacing": {
          const r = Number(i);
          Number.isFinite(r) && r >= 0 && (this.textOptions = { ...this.textOptions, letterSpacing: r }, this.textValue !== null && this.setText(this.textValue, this.textOptions, !0));
          break;
        }
      }
  }
  syncAllAttributes() {
    var x;
    const e = this.getAttribute("preset");
    e && this.engine.setPreset(e);
    const s = {}, i = this.getAttribute("resolution");
    i && Number.isFinite(Number(i)) && (s.resolution = Number(i));
    const r = this.getAttribute("depth-mode");
    r && (s.depthMode = r);
    const n = this.getAttribute("shape");
    n && (s.shape = n);
    const l = this.getAttribute("tilt");
    l && Number.isFinite(Number(l)) && (s.tiltStrength = Number(l));
    const c = this.getAttribute("stardust");
    c && Number.isFinite(Number(c)) && (s.stardust = Number(c)), this.hasAttribute("auto-key") && (s.autoKeyBackdrop = !0), this.getAttribute("interactive") === "false" && (s.interactive = !1), this.engine.paused = this.hasAttribute("paused"), this.engine.settings = { ...this.engine.settings, ...s };
    const d = this.getAttribute("src");
    d && this.engine.loadImage(d, !1);
    const u = this.getAttribute("font");
    u && (this.textOptions.font = u);
    const a = this.getAttribute("palette");
    a && (this.textOptions.palette = a);
    const h = this.getAttribute("pixel-scale");
    h && Number.isFinite(Number(h)) && (this.textOptions.pixelScale = Number(h));
    const f = this.getAttribute("letter-spacing");
    f && Number.isFinite(Number(f)) && (this.textOptions.letterSpacing = Number(f));
    const b = this.getAttribute("text");
    b !== null && (this.textValue = b.replace(/\\n/g, `
`), this.setText(this.textValue, this.textOptions, !1));
    const M = this.getAttribute("interval");
    M && Number.isFinite(Number(M)) && Number(M) >= 0.8 && (this.carouselIntervalSec = Number(M)), this.getAttribute("pause-on-hover") === "false" && (this.pauseOnHover = !1);
    const m = this.getAttribute("sequence"), p = typeof window < "u" && ((x = window.matchMedia) == null ? void 0 : x.call(window, "(prefers-reduced-motion: reduce)").matches), g = this.hasAttribute("autoplay") && !p;
    if (m) {
      const y = this.parseSequenceAttribute(m);
      y.length > 0 && this.setSequence(y, { interval: this.carouselIntervalSec, autoplay: g });
    } else g && (this.carouselAutoplay = !0);
  }
  measureSize() {
    const e = this.getBoundingClientRect();
    e.width > 0 && e.height > 0 && (this.logicalWidth = e.width, this.logicalHeight = e.height);
  }
  setupObservers() {
    this.resizeObs = new ResizeObserver((e) => {
      for (const s of e) {
        const { width: i, height: r } = s.contentRect;
        i > 0 && r > 0 && (this.logicalWidth = i, this.logicalHeight = r);
      }
    }), this.resizeObs.observe(this), this.intersectObs = new IntersectionObserver(
      (e) => {
        for (const s of e)
          this.stageClient.isVisible = s.isIntersecting;
      },
      { rootMargin: "80px" }
    ), this.intersectObs.observe(this);
  }
  normalizedCoords(e) {
    const s = this.canvas.getBoundingClientRect(), i = Math.max(0, Math.min(1, (e.clientX - s.left) / Math.max(1, s.width))), r = Math.max(0, Math.min(1, (e.clientY - s.top) / Math.max(1, s.height)));
    return { u: i, v: r };
  }
  setupPointerEvents() {
    this.canvas.addEventListener("pointerenter", this.onPointerEnter), this.canvas.addEventListener("pointermove", this.onPointerMove), this.canvas.addEventListener("pointerdown", this.onPointerDown), window.addEventListener("pointerup", this.onPointerUp), this.canvas.addEventListener("pointerleave", this.onPointerLeave);
  }
  teardownPointerEvents() {
    this.canvas.removeEventListener("pointerenter", this.onPointerEnter), this.canvas.removeEventListener("pointermove", this.onPointerMove), this.canvas.removeEventListener("pointerdown", this.onPointerDown), window.removeEventListener("pointerup", this.onPointerUp), this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
  }
  parseSequenceAttribute(e) {
    const s = e.trim();
    if (!s) return [];
    if (s.startsWith("["))
      try {
        const i = JSON.parse(s);
        if (Array.isArray(i)) return i.map(String).filter(Boolean);
      } catch {
      }
    return s.includes("|") ? s.split("|").map((i) => i.trim()).filter(Boolean) : s.split(",").map((i) => i.trim()).filter(Boolean);
  }
  clearCarouselTimer() {
    this.carouselTimerId && (window.clearInterval(this.carouselTimerId), this.carouselTimerId = 0);
  }
  syncCarouselTimer() {
    if (!this.isConnected || !this.carouselAutoplay || this.sequenceList.length < 2) {
      this.clearCarouselTimer();
      return;
    }
    this.carouselTimerId || (this.lastCarouselTickMs = performance.now(), this.carouselTimerId = window.setInterval(() => {
      const e = performance.now(), s = Math.min(0.25, Math.max(0, (e - this.lastCarouselTickMs) / 1e3));
      if (this.lastCarouselTickMs = e, !this.carouselAutoplay || this.engine.paused || !this.stageClient.isVisible || this.pauseOnHover && this.isHovered || this.sequenceList.length < 2 || this.engine.isMorphing() || this.slideMorphing)
        return;
      this.carouselElapsed += s;
      const i = (this.sequenceIndex + 1) % this.sequenceList.length;
      if (this.carouselElapsed >= this.carouselIntervalSec * 0.5 && this.prewarmedIndex !== i) {
        this.prewarmedIndex = i;
        const r = this.sequenceList[i], n = this.engine.settings;
        vt(r, {
          resolution: n.resolution,
          depthMode: n.depthMode,
          autoKeyBackdrop: n.autoKeyBackdrop,
          keyTolerance: n.keyTolerance
        });
      }
      this.carouselElapsed >= this.carouselIntervalSec && (this.carouselElapsed = 0, this.prewarmedIndex = -1, this.nextSlide());
    }, 50));
  }
  // Public Carousel API
  get carouselIndex() {
    return this.sequenceIndex;
  }
  get carouselRunning() {
    return this.carouselAutoplay;
  }
  get carouselProgress() {
    return !this.carouselAutoplay || this.sequenceList.length < 2 ? 0 : Math.max(0, Math.min(1, this.carouselElapsed / Math.max(0.2, this.carouselIntervalSec)));
  }
  setSequence(e, s = {}) {
    if (this.textValue = null, this.clearKineticClip(), this.sequenceList = [...e], s.interval !== void 0 && Number.isFinite(s.interval) && s.interval >= 0.8 && (this.carouselIntervalSec = s.interval), this.carouselElapsed = 0, this.prewarmedIndex = -1, this.sequenceList.length > 0) {
      const i = Math.max(0, Math.min(this.sequenceList.length - 1, s.startIndex ?? 0));
      this.goToSlide(i, s.animateFirst ?? !1);
    }
    s.autoplay !== void 0 ? s.autoplay ? this.startCarousel() : this.stopCarousel() : this.syncCarouselTimer();
  }
  startCarousel() {
    this.carouselAutoplay = !0, this.syncCarouselTimer();
  }
  stopCarousel() {
    this.carouselAutoplay = !1, this.carouselElapsed = 0, this.clearCarouselTimer();
  }
  async goToSlide(e, s = !0) {
    if (this.sequenceList.length === 0) return;
    const i = this.sequenceList.length, r = (e % i + i) % i;
    this.sequenceIndex = r, this.carouselElapsed = 0, this.prewarmedIndex = -1;
    const n = this.sequenceList[r];
    this.clearKineticClip(), this.dispatchEvent(
      new CustomEvent("carouselchange", {
        detail: { index: r, total: i, source: n },
        bubbles: !0
      })
    ), this.slideMorphing = !0;
    try {
      s ? await this.engine.morphTo(n) : await this.engine.loadImage(n, !1);
    } finally {
      this.slideMorphing = !1;
    }
  }
  nextSlide() {
    return this.goToSlide(this.sequenceIndex + 1, !0);
  }
  prevSlide() {
    return this.goToSlide(this.sequenceIndex - 1, !0);
  }
  // Public Kinetic / Lottie API
  get kineticPlayer() {
    return this.kinetic;
  }
  get isKineticMode() {
    return this.kineticActive;
  }
  setKineticClip(e, s = {}) {
    this.textValue = null, this.stopCarousel(), this.kineticActive = !0, this.kinetic.loadClip(e, s);
  }
  loadLottieJson(e, s = {}) {
    const i = Ct(e, s.name);
    return this.setKineticClip(i, s), i;
  }
  clearKineticClip() {
    this.kineticActive && (this.kineticActive = !1, this.kinetic.detach());
  }
  seekKinetic(e) {
    this.kineticActive && this.kinetic.seek(e);
  }
  playKinetic() {
    this.kineticActive && this.kinetic.play();
  }
  pauseKinetic() {
    this.kineticActive && this.kinetic.pause();
  }
  // Public Voxel Text API
  setText(e, s = {}, i = !1) {
    var n;
    this.stopCarousel(), this.clearKineticClip();
    const r = e.replace(/\\n/g, `
`);
    this.textValue = r, this.textOptions = { ...this.textOptions, ...s }, this.engine.loadText(r, this.textOptions, i), this.textOptions.font === "silkscreen" && typeof document < "u" && ((n = document.fonts) != null && n.ready) && document.fonts.ready.then(() => {
      this.textValue === r && this.textOptions.font === "silkscreen" && this.engine.loadText(r, this.textOptions, !1);
    });
  }
  morphToText(e, s = {}) {
    this.setText(e, s, !0);
  }
  // Public JS API
  morphTo(e, s) {
    return this.textValue = null, this.clearKineticClip(), this.engine.morphTo(e, s);
  }
  loadFile(e) {
    return this.textValue = null, this.clearKineticClip(), this.engine.morphTo(e);
  }
  triggerBloom(e = 0.5, s = 0.5) {
    this.engine.triggerBloom(e, s);
  }
  pause() {
    this.setAttribute("paused", "");
  }
  play() {
    this.removeAttribute("paused");
  }
  async updateSettings(e) {
    await this.engine.setSettings(e), this.kineticActive && this.kinetic.renderCurrentFrame(!0);
  }
  exportSnapshot() {
    return this.canvas.toDataURL("image/png");
  }
}
v(xt, "observedAttributes", [
  "src",
  "resolution",
  "depth-mode",
  "preset",
  "shape",
  "tilt",
  "paused",
  "interactive",
  "auto-key",
  "stardust",
  "sequence",
  "autoplay",
  "interval",
  "pause-on-hover",
  "text",
  "font",
  "palette",
  "pixel-scale",
  "letter-spacing"
]);
function ie(o = "voxel-art") {
  customElements.get(o) || customElements.define(o, xt);
}
typeof customElements < "u" && ie("voxel-art");
export {
  at as DEFAULT_SETTINGS,
  st as FLOW_PRESETS,
  Nt as FluidField2D,
  St as LottieVoxelPlayer,
  re as PIXEL_FONT_LIST,
  ae as PRESET_LIST,
  rt as TEXT_PALETTE_LIST,
  xt as VoxelArtElement,
  se as VoxelEngine,
  pt as buildVoxelCloudFromGrid,
  ne as clearVoxelCache,
  dt as cubicBezierEase,
  it as evalKeyframeTrack,
  Zt as getVoxelGeometry,
  Ct as parseLottieJson,
  ie as registerVoxelArtElement,
  Yt as renderPixelTextToCloud,
  nt as sharedVoxelStage,
  vt as voxelizeImage
};
