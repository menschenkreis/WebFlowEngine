var gt = Object.defineProperty;
var bt = (o, t, e) => t in o ? gt(o, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : o[t] = e;
var p = (o, t, e) => bt(o, typeof t != "symbol" ? t + "" : t, e);
function ht(o, t, e, i, s) {
  if (s <= 0) return 0;
  if (s >= 1) return 1;
  if (o === t && e === i) return s;
  const r = (a) => {
    const h = 1 - a;
    return 3 * h * h * a * o + 3 * h * a * a * e + a * a * a;
  }, n = (a) => {
    const h = 1 - a;
    return 3 * h * h * o + 6 * h * a * (e - o) + 3 * a * a * (1 - e);
  }, l = (a) => {
    const h = 1 - a;
    return 3 * h * h * a * t + 3 * h * a * a * i + a * a * a;
  };
  let c = s;
  for (let a = 0; a < 6; a++) {
    const h = r(c) - s;
    if (Math.abs(h) < 1e-4) return l(c);
    const d = n(c);
    if (Math.abs(d) < 1e-5) break;
    c -= h / d;
  }
  let f = 0, u = 1;
  c = s;
  for (let a = 0; a < 12; a++) {
    const h = r(c);
    if (Math.abs(h - s) < 1e-4) break;
    h < s ? f = c : u = c, c = 0.5 * (f + u);
  }
  return l(c);
}
function W(o, t) {
  return o === void 0 ? t : Array.isArray(o) ? o[0] ?? t : o;
}
function it(o, t) {
  var i, s, r, n;
  if (o.length === 0) return 0;
  if (t <= o[0].t || o.length === 1) return o[0].s;
  const e = o[o.length - 1];
  if (t >= e.t)
    return e.e ?? e.s;
  for (let l = 0; l < o.length - 1; l++) {
    const c = o[l], f = o[l + 1];
    if (t >= c.t && t <= f.t) {
      if (c.h === 1) return c.s;
      const u = Math.max(1e-5, f.t - c.t), a = (t - c.t) / u, h = W((i = c.o) == null ? void 0 : i.x, 0.33), d = W((s = c.o) == null ? void 0 : s.y, 0), b = W((r = c.i) == null ? void 0 : r.x, 0.67), y = W((n = c.i) == null ? void 0 : n.y, 1), v = ht(h, d, b, y, a), m = c.s, g = c.e ?? f.s;
      return typeof m == "number" && typeof g == "number" ? m + (g - m) * v : Array.isArray(m) && Array.isArray(g) ? m.map((w, T) => w + ((g[T] ?? w) - w) * v) : c.s;
    }
  }
  return e.s;
}
function L(o, t, e) {
  if (!o) return e;
  if (o.a === 1 && Array.isArray(o.k)) {
    const i = o.k, s = it(i, t);
    return Array.isArray(s) ? s : [Number(s)];
  }
  if (typeof o.k == "number") return [o.k];
  if (Array.isArray(o.k)) {
    if (o.k.length > 0 && typeof o.k[0] == "object" && o.k[0] !== null) {
      const i = o.k, s = it(i, t);
      return Array.isArray(s) ? s : [Number(s)];
    }
    return o.k.map(Number);
  }
  return e;
}
function Q(o, t, e) {
  return [o[0] + (t[0] - o[0]) * e, o[1] + (t[1] - o[1]) * e];
}
function Mt(o, t) {
  var e, i, s, r;
  if (!o || !o.k) return null;
  if (Array.isArray(o.k) && o.k.length > 0) {
    const n = o.k, l = (f) => f ? Array.isArray(f) ? f[0] ?? null : f : null;
    if (t <= n[0].t || n.length === 1) return l(n[0].s);
    const c = n[n.length - 1];
    if (t >= c.t) return l(c.e ?? c.s);
    for (let f = 0; f < n.length - 1; f++) {
      const u = n[f], a = n[f + 1];
      if (t >= u.t && t <= a.t) {
        const h = l(u.s);
        if (!h || u.h === 1) return h;
        const d = l(u.e ?? a.s);
        if (!d || h.v.length !== d.v.length) return h;
        const b = Math.max(1e-5, a.t - u.t), y = (t - u.t) / b, v = ht(
          W((e = u.o) == null ? void 0 : e.x, 0.33),
          W((i = u.o) == null ? void 0 : i.y, 0),
          W((s = u.i) == null ? void 0 : s.x, 0.67),
          W((r = u.i) == null ? void 0 : r.y, 1),
          y
        ), m = h.v.map((w, T) => Q(w, d.v[T], v)), g = h.i.map((w, T) => {
          var F;
          return Q(w, ((F = d.i) == null ? void 0 : F[T]) ?? w, v);
        }), M = h.o.map((w, T) => {
          var F;
          return Q(w, ((F = d.o) == null ? void 0 : F[T]) ?? w, v);
        });
        return { v: m, i: g, o: M, c: h.c };
      }
    }
    return l(c.s);
  }
  return o.k;
}
function st(o, t) {
  const e = L(o, t, [0.96, 0.91, 0.86, 1]), i = Math.round(Math.max(0, Math.min(1, e[0] ?? 1)) * 255), s = Math.round(Math.max(0, Math.min(1, e[1] ?? 1)) * 255), r = Math.round(Math.max(0, Math.min(1, e[2] ?? 1)) * 255), n = e.length > 3 ? Math.max(0, Math.min(1, e[3])) : 1;
  return `rgba(${i}, ${s}, ${r}, ${n})`;
}
function ut(o, t, e) {
  if (!t) return 1;
  const i = L(t.p, e, [0, 0]), s = L(t.a, e, [0, 0]), r = L(t.s, e, [100, 100]), n = L(t.r, e, [0])[0] ?? 0, l = L(t.o, e, [100])[0] ?? 100;
  return o.translate(i[0] ?? 0, i[1] ?? 0), n !== 0 && o.rotate(n * Math.PI / 180), o.scale((r[0] ?? 100) / 100, (r[1] ?? 100) / 100), o.translate(-(s[0] ?? 0), -(s[1] ?? 0)), Math.max(0, Math.min(1, l / 100));
}
function yt(o, t, e) {
  const i = t.ty;
  if (i === "el") {
    const s = L(t.p, e, [0, 0]), r = L(t.s, e, [40, 40]), n = Math.abs(r[0]) * 0.5, l = Math.abs(r[1]) * 0.5;
    return o.ellipse(s[0], s[1], n, l, 0, 0, Math.PI * 2), Math.PI * (3 * (n + l) - Math.sqrt(Math.max(0, (3 * n + l) * (n + 3 * l))));
  } else if (i === "rc") {
    const s = L(t.p, e, [0, 0]), r = L(t.s, e, [40, 40]), n = L(t.r, e, [0])[0] ?? 0;
    return o.roundRect(s[0] - r[0] * 0.5, s[1] - r[1] * 0.5, r[0], r[1], n), 2 * (Math.abs(r[0]) + Math.abs(r[1]));
  } else if (i === "sr") {
    const s = L(t.p, e, [0, 0]), r = Math.max(3, Math.round(L(t.pt, e, [5])[0] ?? 5)), n = L(t.or, e, [40])[0] ?? 40, l = L(t.ir, e, [18])[0] ?? 18, c = (L(t.r, e, [0])[0] ?? 0) * Math.PI / 180, f = t.sy !== 2, u = f ? r * 2 : r;
    let a = 0, h = 0, d = 0, b = 0, y = 0;
    for (let v = 0; v < u; v++) {
      const m = f && v % 2 === 1 ? l : n, g = v / u * Math.PI * 2 - Math.PI / 2 + c, M = s[0] + Math.cos(g) * m, w = s[1] + Math.sin(g) * m;
      v === 0 ? (o.moveTo(M, w), b = M, y = w) : (o.lineTo(M, w), a += Math.hypot(M - h, w - d)), h = M, d = w;
    }
    return o.closePath(), a + Math.hypot(b - h, y - d);
  } else if (i === "sh") {
    const s = Mt(t.ks, e);
    if (!s || !s.v || s.v.length === 0) return 0;
    const r = s.v, n = s.i ?? [], l = s.o ?? [];
    let c = 0;
    o.moveTo(r[0][0], r[0][1]);
    for (let f = 0; f < r.length - 1; f++) {
      const u = r[f], a = r[f + 1], h = l[f] ?? [0, 0], d = n[f + 1] ?? [0, 0];
      o.bezierCurveTo(u[0] + h[0], u[1] + h[1], a[0] + d[0], a[1] + d[1], a[0], a[1]), c += Math.hypot(a[0] - u[0], a[1] - u[1]) * 1.12;
    }
    if (s.c && r.length > 1) {
      const f = r.length - 1, u = r[f], a = r[0], h = l[f] ?? [0, 0], d = n[0] ?? [0, 0];
      o.bezierCurveTo(u[0] + h[0], u[1] + h[1], a[0] + d[0], a[1] + d[1], a[0], a[1]), o.closePath(), c += Math.hypot(a[0] - u[0], a[1] - u[1]) * 1.12;
    }
    return c;
  }
  return 0;
}
function ft(o, t, e) {
  const i = [];
  let s = null, r = null, n = null, l = null;
  for (const f of t) {
    if (f.hd) continue;
    const u = f.ty;
    if (u === "gr") {
      o.save();
      const a = f.it ?? [];
      ft(o, a, e), o.restore();
    } else if (u === "tr")
      l = f;
    else if (u === "fl")
      s = f;
    else if (u === "st")
      r = f;
    else if (u === "tm") {
      const a = L(f.s, e, [0])[0] ?? 0, h = L(f.e, e, [100])[0] ?? 100, d = L(f.o, e, [0])[0] ?? 0;
      n = { start: a / 100, end: h / 100, offset: d / 360 % 1 };
    } else (u === "el" || u === "rc" || u === "sr" || u === "sh") && i.push(f);
  }
  if (i.length === 0) return;
  if (o.save(), l) {
    const f = ut(o, l, e);
    o.globalAlpha *= f;
  }
  o.beginPath();
  let c = 0;
  for (const f of i)
    c += yt(o, f, e);
  if (s) {
    const f = (L(s.o, e, [100])[0] ?? 100) / 100;
    o.save(), o.globalAlpha *= f, o.fillStyle = st(s.c, e), o.fill(s.r === 2 ? "evenodd" : "nonzero"), o.restore();
  }
  if (r) {
    const f = (L(r.o, e, [100])[0] ?? 100) / 100, u = L(r.w, e, [4])[0] ?? 4;
    if (o.save(), o.globalAlpha *= f, o.strokeStyle = st(r.c, e), o.lineWidth = Math.max(1.5, u), o.lineCap = r.lc === 2 ? "round" : r.lc === 3 ? "square" : "butt", o.lineJoin = r.lj === 2 ? "round" : r.lj === 3 ? "bevel" : "miter", n && Math.abs(n.end - n.start) < 0.995) {
      const a = Math.max(12, c), h = Math.max(0.5, n.end - n.start) * a;
      o.setLineDash([h, a * 2]), o.lineDashOffset = -(n.start + n.offset) * a;
    }
    o.stroke(), o.restore();
  }
  o.restore();
}
function wt(o, t = "Lottie JSON") {
  if (!o || typeof o != "object")
    throw new Error("Invalid Lottie JSON object.");
  const e = o, i = Number(e.fr) || 30, s = Number(e.ip) || 0, r = Number(e.op) || i * 3, n = Number(e.w) || 512, l = Number(e.h) || 512, c = Array.isArray(e.layers) ? e.layers : [], f = Math.max(0.6, (r - s) / Math.max(1, i)), u = typeof e.nm == "string" && e.nm.trim() ? e.nm.trim().slice(0, 20) : t;
  return {
    id: `lottie-${Date.now()}`,
    label: u,
    subtitle: `${Math.round(n)}×${Math.round(l)} · ${Math.round(i)}fps Lottie`,
    duration: f,
    fps: i,
    rawJson: o,
    render(a, h, d) {
      const b = s + d * (r - s), y = h / Math.max(n, l), v = (h - n * y) * 0.5, m = (h - l * y) * 0.5;
      a.save(), a.translate(v, m), a.scale(y, y);
      for (let g = c.length - 1; g >= 0; g--) {
        const M = c[g];
        if (M.hd || M.ty !== 4) continue;
        const w = typeof M.ip == "number" ? M.ip : s, T = typeof M.op == "number" ? M.op : r;
        if (b < w || b > T) continue;
        a.save();
        const F = ut(a, M.ks, b);
        a.globalAlpha *= F;
        const I = Array.isArray(M.shapes) ? M.shapes : [];
        ft(a, I, b), a.restore();
      }
      a.restore();
    }
  };
}
class xt {
  constructor(t) {
    p(this, "engine");
    p(this, "canvas");
    p(this, "ctx");
    p(this, "clip", null);
    p(this, "progress", 0);
    p(this, "direction", 1);
    p(this, "speed", 1);
    p(this, "playing", !0);
    p(this, "trigger", "loop");
    p(this, "hovered", !1);
    p(this, "oneShotActive", !1);
    p(this, "elapsedSec", 0);
    p(this, "lastRenderedProgress", -1);
    p(this, "lastRenderedSize", 0);
    p(this, "onProgress");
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
    this.clip = t, this.trigger = e.trigger ?? this.trigger, this.speed = e.speed ?? this.speed, this.progress = 0, this.direction = 1, this.oneShotActive = !1, this.lastRenderedProgress = -1, e.autoplay !== void 0 ? this.playing = e.autoplay : this.playing = this.trigger === "loop" || this.trigger === "ping-pong", this.engine.setLiveFrameCallback((i) => this.step(i)), this.renderCurrentFrame(!0);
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
    var i;
    if (!this.clip) return;
    this.elapsedSec += t;
    let e = !1;
    if (this.trigger === "loop" || this.trigger === "ping-pong" ? e = this.playing : this.trigger === "hover" ? e = this.hovered || this.progress > 5e-3 : this.trigger === "click" && (e = this.oneShotActive), e) {
      const s = t * this.speed / Math.max(0.2, this.clip.duration);
      this.trigger === "loop" ? this.progress = (this.progress + s) % 1 : this.trigger === "ping-pong" ? (this.progress += s * this.direction, this.progress >= 1 ? (this.progress = 1, this.direction = -1) : this.progress <= 0 && (this.progress = 0, this.direction = 1)) : this.trigger === "hover" ? this.hovered ? this.progress = (this.progress + s) % 1 : this.progress = Math.max(0, this.progress - s * 1.6) : this.trigger === "click" && (this.progress += s, this.progress >= 1 && (this.progress = 0, this.oneShotActive = !1, this.playing = !1)), this.renderCurrentFrame(!1), (i = this.onProgress) == null || i.call(this, this.progress);
    } else this.lastRenderedProgress < 0 && this.renderCurrentFrame(!0);
  }
  renderCurrentFrame(t = !1) {
    if (!this.clip) return;
    const e = Math.max(28, Math.min(72, Math.round(this.engine.settings.resolution)));
    if ((this.canvas.width !== e || this.canvas.height !== e) && (this.canvas.width = e, this.canvas.height = e, t = !0), !t && Math.abs(this.progress - this.lastRenderedProgress) < 1e-3 && this.lastRenderedSize === e)
      return;
    this.lastRenderedProgress = this.progress, this.lastRenderedSize = e;
    const i = this.ctx;
    i.clearRect(0, 0, e, e), this.clip.render(i, e, this.progress, this.elapsedSec), this.engine.updateFromLiveCanvas(this.canvas, this.engine.settings.motionWake);
  }
}
const At = {
  resolution: 84,
  alphaThreshold: 24,
  depthMode: "sculpt",
  autoKeyBackdrop: !1,
  keyTolerance: 28,
  depthScale: 1
}, j = /* @__PURE__ */ new Map(), Tt = 48;
function Ct(o) {
  return typeof o == "string" ? o.length > 256 ? `str:${o.length}:${o.slice(0, 64)}:${o.slice(-64)}` : o : o instanceof File ? `file:${o.name}:${o.size}:${o.lastModified}` : o instanceof Blob ? `blob:${o.size}:${o.type}` : o instanceof HTMLImageElement ? `img:${o.src.slice(0, 128)}:${o.naturalWidth}x${o.naturalHeight}` : o instanceof HTMLCanvasElement ? `canvas:${o.width}x${o.height}` : `bitmap:${o.width}x${o.height}`;
}
function Pt(o) {
  return `${o.resolution}|${o.alphaThreshold}|${o.depthMode}|${o.autoKeyBackdrop ? 1 : 0}|${o.keyTolerance}|${o.depthScale.toFixed(2)}`;
}
async function Ft(o) {
  if (o instanceof HTMLCanvasElement)
    return { drawable: o, width: o.width, height: o.height };
  if (typeof ImageBitmap < "u" && o instanceof ImageBitmap)
    return { drawable: o, width: o.width, height: o.height };
  if (o instanceof HTMLImageElement)
    return o.complete && o.naturalWidth > 0 ? { drawable: o, width: o.naturalWidth, height: o.naturalHeight } : (await o.decode(), { drawable: o, width: o.naturalWidth, height: o.naturalHeight });
  if (o instanceof Blob) {
    const e = URL.createObjectURL(o);
    try {
      const i = new Image();
      return i.decoding = "async", i.src = e, await i.decode(), {
        drawable: i,
        width: i.naturalWidth,
        height: i.naturalHeight,
        cleanup: () => URL.revokeObjectURL(e)
      };
    } catch (i) {
      throw URL.revokeObjectURL(e), i;
    }
  }
  if (typeof o != "string")
    throw new Error("Unsupported image source.");
  const t = new Image();
  return t.decoding = "async", !o.startsWith("data:") && !o.startsWith("blob:") && (t.crossOrigin = "anonymous"), t.src = o, await t.decode(), { drawable: t, width: t.naturalWidth, height: t.naturalHeight };
}
function St(o, t, e, i) {
  const s = Math.max(16, Math.min(144, Math.round(i))), r = t / Math.max(1, e), n = r >= 1 ? s : Math.max(8, Math.round(s * r)), l = r >= 1 ? Math.max(8, Math.round(s / r)) : s, c = document.createElement("canvas");
  c.width = n, c.height = l;
  const f = c.getContext("2d", { willReadFrequently: !0 });
  if (!f)
    throw new Error("Could not acquire 2D context for PNG voxelization.");
  f.imageSmoothingEnabled = !0, f.imageSmoothingQuality = "high", f.clearRect(0, 0, n, l), f.drawImage(o, 0, 0, n, l);
  const u = f.getImageData(0, 0, n, l);
  return {
    cols: n,
    rows: l,
    aspect: n / Math.max(1, l),
    rgba: u.data
  };
}
function Rt(o, t, e, i) {
  const s = t * e, r = new Uint8Array(s), n = new Uint8Array(s), l = new Int32Array(s);
  let c = 0, f = 0;
  const u = [0, t - 1, (e - 1) * t, e * t - 1];
  let a = 0, h = 0, d = 0, b = 0;
  for (const m of u) {
    const g = m * 4;
    o[g + 3] > 200 && (a += o[g], h += o[g + 1], d += o[g + 2], b++);
  }
  if (b === 0) return;
  a /= b, h /= b, d /= b;
  const y = i * i * 3, v = (m) => {
    if (r[m]) return;
    r[m] = 1;
    const g = m * 4;
    if (o[g + 3] < 20) {
      n[m] = 1, l[f++] = m;
      return;
    }
    const M = o[g] - a, w = o[g + 1] - h, T = o[g + 2] - d;
    M * M + w * w + T * T <= y && (n[m] = 1, l[f++] = m);
  };
  for (let m = 0; m < t; m++)
    v(m), v((e - 1) * t + m);
  for (let m = 1; m < e - 1; m++)
    v(m * t), v(m * t + t - 1);
  for (; c < f; ) {
    const m = l[c++], g = m % t, M = m / t | 0;
    g > 0 && v(m - 1), g < t - 1 && v(m + 1), M > 0 && v(m - t), M < e - 1 && v(m + t);
  }
  for (let m = 0; m < s; m++)
    n[m] && (o[m * 4 + 3] = 0);
  for (let m = 1; m < e - 1; m++)
    for (let g = 1; g < t - 1; g++) {
      const M = m * t + g;
      if (n[M]) continue;
      if (n[M - 1] + n[M + 1] + n[M - t] + n[M + t] > 0) {
        const T = M * 4, F = o[T] - a, I = o[T + 1] - h, P = o[T + 2] - d, N = Math.sqrt((F * F + I * I + P * P) / 3), k = Math.max(0.25, Math.min(1, N / Math.max(12, i * 1.4)));
        o[T + 3] = Math.round(o[T + 3] * k);
      }
    }
}
function Et(o, t, e, i, s, r, n) {
  let l = 0;
  switch (o) {
    case "sculpt":
      l = 0.42 * i + 0.36 * t + 0.14 * e + 0.16 * s;
      break;
    case "luminance":
      l = 0.78 * t + 0.22 * i;
      break;
    case "chroma":
      l = 0.68 * e + 0.22 * t + 0.16 * i;
      break;
    case "layered": {
      const c = 0.52 * t + 0.48 * i;
      l = Math.round(c * 5) / 5;
      break;
    }
    case "flat-bevel":
      l = 0.32 + 0.18 * i;
      break;
  }
  return Math.max(0.06, l * r * n);
}
function kt(o, t) {
  const e = Math.sin(o * 127.1 + t * 311.7) * 43758.5453123;
  return e - Math.floor(e);
}
function Lt(o, t, e) {
  const { cols: i, rows: s, aspect: r, rgba: n } = o, l = i * s;
  t.autoKeyBackdrop && Rt(n, i, s, t.keyTolerance);
  const c = new Uint8Array(l), f = new Float32Array(l), u = new Float32Array(l), a = new Float32Array(l);
  let h = 0;
  for (let A = 0; A < l; A++) {
    const R = A * 4, x = n[R + 3];
    if (x < t.alphaThreshold) continue;
    c[A] = 1, h++;
    const S = n[R] / 255, C = n[R + 1] / 255, z = n[R + 2] / 255;
    a[A] = x / 255, f[A] = 0.2126 * S + 0.7152 * C + 0.0722 * z;
    const _ = Math.max(S, C, z), q = Math.min(S, C, z);
    u[A] = _ > 1e-3 ? (_ - q) / _ : 0;
  }
  if (h === 0)
    return {
      positions: new Float32Array([0, 0, 0.1, 0.04]),
      colors: new Float32Array([0.96, 0.91, 0.86, 0]),
      metrics: new Float32Array([1, 1, 0.5, 1]),
      count: 1,
      aspect: r,
      cols: i,
      rows: s,
      sourceKey: e
    };
  const d = new Float32Array(l), b = 1e6;
  for (let A = 0; A < s; A++)
    for (let R = 0; R < i; R++) {
      const x = A * i + R;
      c[x] ? R === 0 || A === 0 || R === i - 1 || A === s - 1 ? d[x] = 1 : d[x] = b : d[x] = 0;
    }
  for (let A = 1; A < s - 1; A++) {
    const R = A * i;
    for (let x = 1; x < i - 1; x++) {
      const S = R + x;
      if (!c[S]) continue;
      let C = d[S];
      C = Math.min(C, d[S - 1] + 1), C = Math.min(C, d[S - i] + 1), C = Math.min(C, d[S - i - 1] + 1.414), C = Math.min(C, d[S - i + 1] + 1.414), d[S] = C;
    }
  }
  let y = 1;
  for (let A = s - 2; A >= 1; A--) {
    const R = A * i;
    for (let x = i - 2; x >= 1; x--) {
      const S = R + x;
      if (!c[S]) continue;
      let C = d[S];
      C = Math.min(C, d[S + 1] + 1), C = Math.min(C, d[S + i] + 1), C = Math.min(C, d[S + i - 1] + 1.414), C = Math.min(C, d[S + i + 1] + 1.414), d[S] = C, C < b && C > y && (y = C);
    }
  }
  const v = new Float32Array(l), m = new Float32Array(l), g = Math.max(4, Math.min(y, Math.max(i, s) * 0.24));
  for (let A = 0; A < s; A++)
    for (let R = 0; R < i; R++) {
      const x = A * i + R;
      if (!c[x]) continue;
      let S = 0;
      if (R > 0 && R < i - 1 && A > 0 && A < s - 1) {
        const z = f[x - i - 1], _ = f[x - i], q = f[x - i + 1], O = f[x - 1], G = f[x + 1], Y = f[x + i - 1], V = f[x + i], H = f[x + i + 1], J = -z - 2 * O - Y + q + 2 * G + H, vt = -z - 2 * _ - q + Y + 2 * V + H;
        S = Math.min(1, Math.hypot(J, vt) * 0.75);
      }
      const C = Math.pow(Math.min(1, d[x] / g), 0.65);
      m[x] = C, v[x] = Et(
        t.depthMode,
        f[x],
        u[x],
        C,
        S,
        a[x],
        t.depthScale
      );
    }
  const M = new Int32Array(h), w = new Float32Array(h);
  let T = 0;
  const F = 1 / Math.max(1, i - 1), I = 1 / Math.max(1, s - 1);
  for (let A = 0; A < s; A++) {
    const R = (A * I - 0.5) * 2;
    for (let x = 0; x < i; x++) {
      const S = A * i + x;
      if (!c[S]) continue;
      const C = (x * F - 0.5) * 2, z = Math.hypot(C, R), _ = (Math.atan2(R, C) + Math.PI) / (2 * Math.PI), O = Math.floor(z * 7.5) + _ * 0.92 + f[S] * 0.06;
      M[T] = S, w[T] = O, T++;
    }
  }
  const P = new Int32Array(h);
  for (let A = 0; A < h; A++) P[A] = A;
  P.sort((A, R) => w[A] - w[R]);
  const N = new Float32Array(h * 4), k = new Float32Array(h * 4), E = new Float32Array(h * 4), D = 2 / Math.max(i, s), $ = (i - 1) * 0.5, U = (s - 1) * 0.5;
  for (let A = 0; A < h; A++) {
    const R = P[A], x = M[R], S = x % i, C = x / i | 0, z = (S - $) * D, _ = (U - C) * D, q = v[x];
    let O = 0;
    const G = q;
    S > 0 && c[x - 1] && (O += Math.max(0, v[x - 1] - G)), S < i - 1 && c[x + 1] && (O += Math.max(0, v[x + 1] - G)), C > 0 && c[x - i] && (O += Math.max(0, v[x - i] - G)), C < s - 1 && c[x + i] && (O += Math.max(0, v[x + i] - G));
    const Y = Math.max(0.52, 1 - O * 0.72), V = A * 4;
    N[V] = z, N[V + 1] = _, N[V + 2] = q, N[V + 3] = D;
    const H = x * 4;
    k[V] = n[H] / 255, k[V + 1] = n[H + 1] / 255, k[V + 2] = n[H + 2] / 255, k[V + 3] = a[x], E[V] = Y, E[V + 1] = m[x], E[V + 2] = kt(S, C), E[V + 3] = 0.88 + 0.24 * a[x];
  }
  return {
    positions: N,
    colors: k,
    metrics: E,
    count: h,
    aspect: r,
    cols: i,
    rows: s,
    sourceKey: e
  };
}
async function dt(o, t = {}) {
  var l;
  const e = { ...At, ...t }, i = Ct(o), s = `${i}::${Pt(e)}`, r = j.get(s);
  if (r)
    return j.delete(s), j.set(s, r), r;
  const n = await Ft(o);
  try {
    const c = St(n.drawable, n.width, n.height, e.resolution), f = Lt(c, e, i);
    if (j.size >= Tt) {
      const u = j.keys().next().value;
      u !== void 0 && j.delete(u);
    }
    return j.set(s, f), f;
  } finally {
    (l = n.cleanup) == null || l.call(n);
  }
}
function Wt() {
  j.clear();
}
class Vt {
  constructor() {
    p(this, "glCanvas", null);
    p(this, "gl", null);
    p(this, "clients", /* @__PURE__ */ new Set());
    p(this, "rafId", 0);
    p(this, "lastTime", 0);
    p(this, "tick", (t) => {
      this.rafId = requestAnimationFrame(this.tick);
      const e = Math.min(0.05, Math.max(1e-3, (t - this.lastTime) / 1e3));
      if (this.lastTime = t, this.clients.size === 0) return;
      let i;
      try {
        i = this.ensureContext();
      } catch {
        return;
      }
      const s = this.glCanvas, r = Math.min(2, window.devicePixelRatio || 1);
      let n = 64, l = 64;
      const c = [];
      for (const u of this.clients) {
        if (!u.isVisible || u.engine.getVoxelCount() === 0) continue;
        const { width: a, height: h } = u.getLogicalSize();
        if (a < 2 || h < 2) continue;
        const d = Math.min(2048, Math.max(2, Math.round(a * r))), b = Math.min(2048, Math.max(2, Math.round(h * r)));
        d > n && (n = d), b > l && (l = b), c.push({ client: u, pw: d, ph: b });
      }
      if (c.length === 0) return;
      (s.width < n || s.height < l) && (s.width = Math.min(2048, Math.max(s.width, n)), s.height = Math.min(2048, Math.max(s.height, l)));
      const f = s.height;
      for (const { client: u, pw: a, ph: h } of c) {
        u.engine.step(e), (u.canvas2d.width !== a || u.canvas2d.height !== h) && (u.canvas2d.width = a, u.canvas2d.height = h);
        const d = f - h;
        i.viewport(0, d, a, h), i.scissor(0, d, a, h), i.clearColor(0, 0, 0, 0), i.clear(i.COLOR_BUFFER_BIT | i.DEPTH_BUFFER_BIT), u.engine.renderToGL(i, a, h, r), u.ctx2d.clearRect(0, 0, a, h), u.ctx2d.drawImage(s, 0, 0, a, h, 0, 0, a, h);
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
const ot = new Vt();
class Bt {
  constructor(t = 48) {
    p(this, "size");
    p(this, "count");
    p(this, "vx");
    p(this, "vy");
    p(this, "vx0");
    p(this, "vy0");
    p(this, "div");
    p(this, "p");
    p(this, "curl");
    p(this, "wave");
    p(this, "waveVel");
    p(this, "time", 0);
    this.size = t, this.count = t * t, this.vx = new Float32Array(this.count), this.vy = new Float32Array(this.count), this.vx0 = new Float32Array(this.count), this.vy0 = new Float32Array(this.count), this.div = new Float32Array(this.count), this.p = new Float32Array(this.count), this.curl = new Float32Array(this.count), this.wave = new Float32Array(this.count), this.waveVel = new Float32Array(this.count);
  }
  reset() {
    this.vx.fill(0), this.vy.fill(0), this.vx0.fill(0), this.vy0.fill(0), this.div.fill(0), this.p.fill(0), this.curl.fill(0), this.wave.fill(0), this.waveVel.fill(0);
  }
  /** Inject directional pointer stir impulse + subtle surface wave at normalized [0..1] coords. */
  splat(t, e, i, s, r = 0.14, n = 1) {
    const l = this.size, c = t * (l - 1), f = e * (l - 1), u = Math.max(2, r * l), a = u * u, h = Math.max(1, Math.floor(c - u)), d = Math.min(l - 2, Math.ceil(c + u)), b = Math.max(1, Math.floor(f - u)), y = Math.min(l - 2, Math.ceil(f + u)), v = Math.hypot(i, s), m = Math.max(-2.6, Math.min(2.6, i * n)), g = Math.max(-2.6, Math.min(2.6, s * n));
    for (let M = b; M <= y; M++) {
      const w = M - f, T = M * l;
      for (let F = h; F <= d; F++) {
        const I = F - c, P = I * I + w * w;
        if (P >= a) continue;
        const N = Math.exp(-P * 2.8 / a), k = T + F;
        this.vx[k] += m * N, this.vy[k] += g * N, this.waveVel[k] += Math.min(1.4, v * 0.42 + 0.15) * n * N;
      }
    }
  }
  /** Apply swirling tangential vortex around (u, v) — used for hold-to-vortex interaction. */
  vortex(t, e, i = 0.28, s = 1, r = !1) {
    const n = this.size, l = t * (n - 1), c = e * (n - 1), f = Math.max(3, i * n), u = f * f, a = r ? -1 : 1, h = Math.max(1, Math.floor(l - f)), d = Math.min(n - 2, Math.ceil(l + f)), b = Math.max(1, Math.floor(c - f)), y = Math.min(n - 2, Math.ceil(c + f));
    for (let v = b; v <= y; v++) {
      const m = v - c, g = v * n;
      for (let M = h; M <= d; M++) {
        const w = M - l, T = w * w + m * m;
        if (T >= u || T < 1e-4) continue;
        const F = Math.sqrt(T), I = Math.exp(-T * 2.2 / u), P = -m / F * a, N = w / F * a, k = -0.18, E = w / F * k, B = m / F * k, D = g + M;
        this.vx[D] += (P + E) * s * I, this.vy[D] += (N + B) * s * I, this.waveVel[D] += 0.25 * s * I;
      }
    }
  }
  /** Radial liquid bloom ripple + crest impulse at (u, v). */
  bloom(t, e, i = 1) {
    const s = this.size, r = t * (s - 1), n = e * (s - 1), l = 0.34 * s, c = l * l, f = Math.max(1, Math.floor(r - l)), u = Math.min(s - 2, Math.ceil(r + l)), a = Math.max(1, Math.floor(n - l)), h = Math.min(s - 2, Math.ceil(n + l));
    for (let d = a; d <= h; d++) {
      const b = d - n, y = d * s;
      for (let v = f; v <= u; v++) {
        const m = v - r, g = m * m + b * b;
        if (g >= c) continue;
        const M = Math.sqrt(g) + 1e-3, w = Math.exp(-g * 2.4 / c), T = y + v;
        this.vx[T] += m / M * 1.45 * i * w, this.vy[T] += b / M * 1.45 * i * w, this.waveVel[T] += 1.6 * i * w;
      }
    }
  }
  step(t, e) {
    const i = Math.min(0.033, Math.max(2e-3, t)), s = i * (0.45 + e.flowSpeed * 0.75);
    this.time += s, this.injectIdleFlow(s, e.flowSpeed, e.vortexBias ?? 0), this.applyVorticity(s, e.swirl);
    const r = Math.pow(0.28 + 0.69 * e.linger, i * 2.2) * (1 - e.viscosity * 0.035);
    this.advectVelocity(s, r), this.project(6), this.stepWaveField(i, e.flowSpeed, e.linger);
  }
  injectIdleFlow(t, e, i) {
    if (e <= 1e-3 && i <= 1e-3) return;
    const s = this.size, r = this.time * 0.65, n = e * 0.48 * t;
    for (let l = 1; l < s - 1; l++) {
      const c = l / (s - 1), f = c - 0.5, u = l * s;
      for (let a = 1; a < s - 1; a++) {
        const h = a / (s - 1), d = h - 0.5, b = h * 4.4 + r * 0.9, y = c * 4.4 - r * 0.7, v = Math.sin(y) * 0.65 + Math.cos(h * 2.7 + c * 3.1 + r * 1.15) * 0.35, m = Math.cos(b) * 0.65 + Math.sin(h * 3.3 - c * 2.5 - r * 0.95) * 0.35, g = u + a;
        if (this.vx[g] += v * n, this.vy[g] += m * n, i > 0.01) {
          const M = d * d + f * f + 0.04, w = i * t * 0.55 / Math.sqrt(M);
          this.vx[g] += -f * w, this.vy[g] += d * w;
        }
      }
    }
  }
  applyVorticity(t, e) {
    const i = this.size, s = this.curl, r = this.vx, n = this.vy;
    for (let c = 1; c < i - 1; c++) {
      const f = c * i;
      for (let u = 1; u < i - 1; u++) {
        const a = f + u, h = (n[a + 1] - n[a - 1]) * 0.5, d = (r[a + i] - r[a - i]) * 0.5;
        s[a] = h - d;
      }
    }
    const l = e * 1.85 * t;
    if (!(l <= 1e-4))
      for (let c = 2; c < i - 2; c++) {
        const f = c * i;
        for (let u = 2; u < i - 2; u++) {
          const a = f + u, h = (Math.abs(s[a + 1]) - Math.abs(s[a - 1])) * 0.5, d = (Math.abs(s[a + i]) - Math.abs(s[a - i])) * 0.5, b = Math.hypot(h, d) + 1e-5, y = h / b, v = d / b, m = s[a];
          r[a] += v * m * l, n[a] -= y * m * l;
        }
      }
  }
  advectVelocity(t, e) {
    const i = this.size, s = t * (i - 2) * 0.45, r = i - 1.001;
    this.vx0.set(this.vx), this.vy0.set(this.vy);
    for (let n = 1; n < i - 1; n++) {
      const l = n * i;
      for (let c = 1; c < i - 1; c++) {
        const f = l + c;
        let u = c - s * this.vx0[f], a = n - s * this.vy0[f];
        u < 0.5 ? u = 0.5 : u > r && (u = r), a < 0.5 ? a = 0.5 : a > r && (a = r);
        const h = u | 0, d = a | 0, b = h + 1, y = d + 1, v = u - h, m = 1 - v, g = a - d, M = 1 - g, w = d * i, T = y * i, F = m * (M * this.vx0[w + h] + g * this.vx0[T + h]) + v * (M * this.vx0[w + b] + g * this.vx0[T + b]), I = m * (M * this.vy0[w + h] + g * this.vy0[T + h]) + v * (M * this.vy0[w + b] + g * this.vy0[T + b]);
        this.vx[f] = Math.max(-3, Math.min(3, F * e)), this.vy[f] = Math.max(-3, Math.min(3, I * e));
      }
    }
    this.setBoundaryZero(this.vx), this.setBoundaryZero(this.vy);
  }
  project(t) {
    const e = this.size, i = this.vx, s = this.vy, r = this.div, n = this.p;
    for (let l = 1; l < e - 1; l++) {
      const c = l * e;
      for (let f = 1; f < e - 1; f++) {
        const u = c + f;
        r[u] = -0.5 * (i[u + 1] - i[u - 1] + s[u + e] - s[u - e]), n[u] = 0;
      }
    }
    this.setBoundaryZero(r), this.setBoundaryZero(n);
    for (let l = 0; l < t; l++) {
      for (let c = 1; c < e - 1; c++) {
        const f = c * e;
        for (let u = 1; u < e - 1; u++) {
          const a = f + u;
          n[a] = (r[a] + n[a - 1] + n[a + 1] + n[a - e] + n[a + e]) * 0.25;
        }
      }
      this.setBoundaryZero(n);
    }
    for (let l = 1; l < e - 1; l++) {
      const c = l * e;
      for (let f = 1; f < e - 1; f++) {
        const u = c + f;
        i[u] -= 0.5 * (n[u + 1] - n[u - 1]), s[u] -= 0.5 * (n[u + e] - n[u - e]);
      }
    }
    this.setBoundaryZero(i), this.setBoundaryZero(s);
  }
  stepWaveField(t, e, i) {
    const s = this.size, r = this.wave, n = this.waveVel, l = 11.5, c = Math.pow(0.24 + 0.72 * i, t * 3), f = this.time;
    for (let u = 1; u < s - 1; u++) {
      const a = u * s, h = u / (s - 1);
      for (let d = 1; d < s - 1; d++) {
        const b = a + d, y = r[b - 1] + r[b + 1] + r[b - s] + r[b + s] - 4 * r[b], v = d / (s - 1), m = Math.sin(v * 5.2 + h * 3.8 + f * 1.4) * Math.cos(h * 4.5 - f * 1.1) * e * 0.18, g = y * l + (m - r[b]) * 1.85;
        n[b] = (n[b] + g * t) * c;
      }
    }
    for (let u = 1; u < s - 1; u++) {
      const a = u * s;
      for (let h = 1; h < s - 1; h++) {
        const d = a + h;
        r[d] = Math.max(-1.6, Math.min(1.6, r[d] + n[d] * t));
      }
    }
  }
  setBoundaryZero(t) {
    const e = this.size, i = e - 1;
    for (let s = 0; s < e; s++)
      t[s] = 0, t[i * e + s] = 0, t[s * e] = 0, t[s * e + i] = 0;
  }
  /**
   * Pack (vx, vy, wave, curl) into an RGBA8 buffer [0..255] with 128 = 0.0
   * for zero-overhead GPU upload via gl.texSubImage2D + LINEAR sampling.
   */
  packToRGBA8(t) {
    const e = this.count, i = this.vx, s = this.vy, r = this.wave, n = this.curl;
    for (let l = 0; l < e; l++) {
      const c = l * 4, f = 128 + i[l] * 78, u = 128 + s[l] * 78, a = 128 + r[l] * 72, h = 128 + n[l] * 92;
      t[c] = f < 0 ? 0 : f > 255 ? 255 : f | 0, t[c + 1] = u < 0 ? 0 : u > 255 ? 255 : u | 0, t[c + 2] = a < 0 ? 0 : a > 255 ? 255 : a | 0, t[c + 3] = h < 0 ? 0 : h > 255 ? 255 : h | 0;
    }
  }
  /** Bilinear CPU sampler at normalized [0..1] coords for stardust motes. */
  sample(t, e) {
    const i = this.size, s = Math.max(0, Math.min(i - 1.001, t * (i - 1))), r = Math.max(0, Math.min(i - 1.001, e * (i - 1))), n = s | 0, l = r | 0, c = n + 1, f = l + 1, u = s - n, a = r - l, h = l * i, d = f * i, b = h + n, y = h + c, v = d + n, m = d + c, g = (1 - u) * (1 - a), M = u * (1 - a), w = (1 - u) * a, T = u * a;
    return {
      vx: this.vx[b] * g + this.vx[y] * M + this.vx[v] * w + this.vx[m] * T,
      vy: this.vy[b] * g + this.vy[y] * M + this.vy[v] * w + this.vy[m] * T,
      wave: this.wave[b] * g + this.wave[y] * M + this.wave[v] * w + this.wave[m] * T
    };
  }
}
const nt = {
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
}, et = {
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
}, $t = Object.values(et), It = `#version 300 es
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
`, Dt = `#version 300 es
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
`, Ut = `#version 300 es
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
`, Nt = `#version 300 es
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
function zt(o, t, e, i, s, r, n, l, c) {
  const f = i - o, u = s - t, a = r - e, h = n - o, d = l - t, b = c - e;
  let y = u * b - a * d, v = a * h - f * b, m = f * d - u * h;
  const g = Math.hypot(y, v, m) || 1;
  return [y / g, v / g, m / g];
}
function Z(o, t, e = 0) {
  const i = [], s = [], r = (a, h, d, b, y, v, m) => {
    const g = i.length / 7;
    return i.push(a, h, d, b, y, v, m), g;
  }, n = (a, h, d, b, y) => {
    const [v, m, g] = zt(a[0], a[1], a[2], h[0], h[1], h[2], d[0], d[1], d[2]), M = r(a[0], a[1], a[2], v, m, g, y), w = r(h[0], h[1], h[2], v, m, g, y), T = r(d[0], d[1], d[2], v, m, g, y), F = r(b[0], b[1], b[2], v, m, g, y);
    s.push(M, w, T, M, T, F);
  }, l = o.length;
  for (let a = 0; a < l - 1; a++) {
    const h = o[a], d = o[a + 1], b = h.pts.length, v = a === l - 2 && l >= 3 ? 0.55 : 0;
    for (let m = 0; m < b; m++) {
      const g = (m + 1) % b, M = [h.pts[m][0], h.pts[m][1], h.z], w = [h.pts[g][0], h.pts[g][1], h.z], T = [d.pts[g][0], d.pts[g][1], d.z], F = [d.pts[m][0], d.pts[m][1], d.z];
      n(M, w, T, F, v);
    }
  }
  const c = o[l - 1], f = c.pts.length, u = r(0, 0, t + e, 0, 0, 1, 1);
  for (let a = 0; a < f; a++) {
    const h = c.pts[a];
    let d = 0, b = 0, y = 1;
    if (e > 1e-3) {
      const v = Math.hypot(h[0], h[1], 1.3) || 1;
      d = h[0] * 0.45 / v, b = h[1] * 0.45 / v, y = 1.3 / v;
    }
    r(h[0], h[1], c.z, d, b, y, 1);
  }
  for (let a = 0; a < f; a++) {
    const h = u + 1 + a, d = u + 1 + (a + 1) % f;
    s.push(u, h, d);
  }
  return {
    vertices: new Float32Array(i),
    indices: new Uint16Array(s),
    indexCount: s.length
  };
}
function X(o, t) {
  const e = o, i = o - t;
  return [
    [i, -e],
    [e, -i],
    [e, i],
    [i, e],
    [-i, e],
    [-e, i],
    [-e, -i],
    [-i, -e]
  ];
}
function tt(o) {
  const t = [];
  for (let e = 0; e < 8; e++) {
    const i = e / 8 * Math.PI * 2 + Math.PI / 8;
    t.push([Math.cos(i) * o, Math.sin(i) * o]);
  }
  return t;
}
const rt = /* @__PURE__ */ new Map();
function _t(o) {
  const t = rt.get(o);
  if (t) return t;
  let e;
  switch (o) {
    case "bevel":
      e = Z(
        [
          { pts: X(0.49, 0.08), z: 0 },
          { pts: X(0.5, 0.09), z: 0.82 },
          { pts: X(0.36, 0.08), z: 1 }
        ],
        1,
        0.02
      );
      break;
    case "pill":
      e = Z(
        [
          { pts: tt(0.46), z: 0 },
          { pts: tt(0.48), z: 0.78 },
          { pts: tt(0.32), z: 0.96 }
        ],
        1,
        0.09
      );
      break;
    case "tile":
      e = Z(
        [
          { pts: X(0.51, 0.05), z: 0 },
          { pts: X(0.52, 0.06), z: 0.72 },
          { pts: X(0.42, 0.06), z: 0.86 }
        ],
        0.86,
        0
      );
      break;
    case "cube":
      e = Z(
        [
          { pts: X(0.48, 0.025), z: 0 },
          { pts: X(0.48, 0.025), z: 0.94 },
          { pts: X(0.44, 0.025), z: 1 }
        ],
        1,
        0
      );
      break;
  }
  return rt.set(o, e), e;
}
const at = /* @__PURE__ */ new WeakMap();
function lt(o, t, e) {
  const i = o.createShader(t);
  if (!i) throw new Error("WebGL2 failed to create shader.");
  if (o.shaderSource(i, e), o.compileShader(i), !o.getShaderParameter(i, o.COMPILE_STATUS)) {
    const s = o.getShaderInfoLog(i) ?? "unknown error";
    throw o.deleteShader(i), new Error(`Shader compile error: ${s}`);
  }
  return i;
}
function ct(o, t, e) {
  const i = lt(o, o.VERTEX_SHADER, t), s = lt(o, o.FRAGMENT_SHADER, e), r = o.createProgram();
  if (!r) throw new Error("WebGL2 failed to create program.");
  if (o.attachShader(r, i), o.attachShader(r, s), o.linkProgram(r), o.deleteShader(i), o.deleteShader(s), !o.getProgramParameter(r, o.LINK_STATUS)) {
    const n = o.getProgramInfoLog(r) ?? "unknown link error";
    throw o.deleteProgram(r), new Error(`Program link error: ${n}`);
  }
  return r;
}
function Ot(o) {
  let t = at.get(o);
  if (t) return t;
  const e = ct(o, It, Dt), i = ct(o, Ut, Nt);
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
    moteProg: i,
    moteUniforms: {
      uViewProj: o.getUniformLocation(i, "uViewProj"),
      uModelRot: o.getUniformLocation(i, "uModelRot"),
      uPixelRatio: o.getUniformLocation(i, "uPixelRatio"),
      uMoteAlpha: o.getUniformLocation(i, "uMoteAlpha"),
      uTime: o.getUniformLocation(i, "uTime")
    }
  }, at.set(o, t), t;
}
function qt(o, t, e, i, s) {
  const r = 1 / Math.tan(o * 0.5), n = 1 / (e - i);
  s.fill(0), s[0] = r / Math.max(0.01, t), s[5] = r, s[10] = (i + e) * n, s[11] = -1, s[14] = 2 * i * e * n;
}
function Gt(o, t, e) {
  for (let i = 0; i < 4; i++) {
    const s = i * 4, r = t[s], n = t[s + 1], l = t[s + 2], c = t[s + 3];
    e[s] = o[0] * r + o[4] * n + o[8] * l + o[12] * c, e[s + 1] = o[1] * r + o[5] * n + o[9] * l + o[13] * c, e[s + 2] = o[2] * r + o[6] * n + o[10] * l + o[14] * c, e[s + 3] = o[3] * r + o[7] * n + o[11] * l + o[15] * c;
  }
}
function Yt(o, t, e) {
  const i = Math.cos(o), s = Math.sin(o), r = Math.cos(t), n = Math.sin(t);
  e[0] = r, e[1] = s * n, e[2] = -i * n, e[3] = 0, e[4] = i, e[5] = s, e[6] = n, e[7] = -s * r, e[8] = i * r;
}
const K = 52;
class Xt {
  constructor(t = {}) {
    p(this, "fluid", new Bt(48));
    p(this, "fluidBytes", new Uint8Array(2304 * 4));
    p(this, "settings");
    p(this, "paused", !1);
    p(this, "currentSource", null);
    p(this, "fromCloud", null);
    p(this, "toCloud", null);
    p(this, "instanceCount", 0);
    // Packed morph buffers uploaded to GPU
    p(this, "bufFromPos", new Float32Array(0));
    p(this, "bufFromCol", new Float32Array(0));
    p(this, "bufFromMeta", new Float32Array(0));
    p(this, "bufToPos", new Float32Array(0));
    p(this, "bufToCol", new Float32Array(0));
    p(this, "bufToMeta", new Float32Array(0));
    p(this, "morphProgress", 1);
    p(this, "morphActive", !1);
    p(this, "time", 0);
    // Pointer & liquid interactions
    p(this, "targetTiltX", 0);
    p(this, "targetTiltY", 0);
    p(this, "tiltX", 0);
    p(this, "tiltY", 0);
    p(this, "vortexHolding", !1);
    p(this, "pointerU", 0.5);
    p(this, "pointerV", 0.5);
    p(this, "bloomPulse", 0);
    p(this, "bloomU", 0.5);
    p(this, "bloomV", 0.5);
    // Stardust motes
    p(this, "moteData", new Float32Array(K * 4));
    p(this, "moteColors", new Float32Array(K * 3));
    p(this, "moteVel", new Float32Array(K * 2));
    // Math scratch matrices
    p(this, "projMat", new Float32Array(16));
    p(this, "viewMat", new Float32Array(16));
    p(this, "viewProjMat", new Float32Array(16));
    p(this, "rotMat3", new Float32Array(9));
    p(this, "glRes", null);
    p(this, "loadGeneration", 0);
    p(this, "liveFrameCallback", null);
    p(this, "livePrevLum", new Float32Array(0));
    p(this, "liveLumBuf", new Float32Array(0));
    p(this, "liveMaskBuf", new Uint8Array(0));
    p(this, "liveHeightBuf", new Float32Array(0));
    p(this, "liveGridCols", 0);
    p(this, "liveGridRows", 0);
    p(this, "liveAspect", 1);
    p(this, "onStatsChange");
    var s;
    const i = typeof window < "u" && ((s = window.matchMedia) == null ? void 0 : s.call(window, "(prefers-reduced-motion: reduce)").matches) ? { ...nt, ...et.calm.settings } : { ...nt };
    this.settings = { ...i, ...t }, this.initViewMatrix(), this.initMotes();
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
    for (let e = 0; e < K; e++) {
      const i = e * 4;
      this.moteData[i] = (Math.random() - 0.5) * 2.1, this.moteData[i + 1] = (Math.random() - 0.5) * 2.1, this.moteData[i + 2] = 2 + Math.random() * 4.2, this.moteData[i + 3] = Math.random();
      const s = t[e % t.length], r = e * 3;
      this.moteColors[r] = s[0], this.moteColors[r + 1] = s[1], this.moteColors[r + 2] = s[2];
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
    const i = t.width, s = t.height;
    if (i < 2 || s < 2) return;
    const r = t.getContext("2d", { willReadFrequently: !0 });
    if (!r) return;
    const n = i * s, l = r.getImageData(0, 0, i, s).data, c = this.liveGridCols !== i || this.liveGridRows !== s;
    (c || this.liveLumBuf.length !== n) && (this.liveLumBuf = new Float32Array(n), this.liveMaskBuf = new Uint8Array(n), this.liveHeightBuf = new Float32Array(n), this.livePrevLum = new Float32Array(n), this.liveGridCols = i, this.liveGridRows = s, this.liveAspect = i / Math.max(1, s));
    const f = this.liveLumBuf, u = this.liveMaskBuf, a = this.liveHeightBuf, h = this.livePrevLum;
    let d = 0;
    const b = 22, y = e * 0.9, v = Math.max(2, Math.round(i / 18));
    for (let P = 0; P < s; P++) {
      const N = P * i, k = 1 - P / Math.max(1, s - 1);
      for (let E = 0; E < i; E++) {
        const B = N + E, D = B * 4, $ = l[D + 3];
        if ($ < b) {
          if (u[B] = 0, f[B] = 0, !c && y > 0.01 && h[B] > 0.2 && E % v === 0 && P % v === 0) {
            const V = E / Math.max(1, i - 1);
            this.fluid.splat(V, k, (V - 0.5) * 0.35, (k - 0.5) * 0.35, 0.14, y * 0.32);
          }
          h[B] = 0;
          continue;
        }
        u[B] = 1, d++;
        const U = l[D] / 255, A = l[D + 1] / 255, R = l[D + 2] / 255, x = $ / 255, S = 0.2126 * U + 0.7152 * A + 0.0722 * R;
        f[B] = S;
        const C = Math.max(U, A, R), z = Math.min(U, A, R), _ = C > 1e-3 ? (C - z) / C : 0, q = Math.min(E, i - 1 - E, P, s - 1 - P), O = Math.min(1, q / 3);
        a[B] = Math.max(0.08, (0.32 * O + 0.48 * S + 0.24 * _) * x);
        const G = S * x + 0.15 * x, Y = G - h[B];
        if (!c && y > 0.01 && Math.abs(Y) > 0.14 && E % v === 0 && P % v === 0) {
          const V = E / Math.max(1, i - 1), H = (V - 0.5) * 0.45 + (Y > 0 ? 0.25 : -0.25), J = (k - 0.5) * 0.45 + Y * 0.5;
          this.fluid.splat(V, k, H, J, 0.15, Math.min(1.1, Math.abs(Y) * y * 0.75));
        }
        h[B] = G;
      }
    }
    d === 0 && (d = 1);
    const m = d * 4;
    if (this.bufToPos.length < m) {
      const P = Math.max(m, Math.ceil(m * 1.35));
      this.bufToPos = new Float32Array(P), this.bufToCol = new Float32Array(P), this.bufToMeta = new Float32Array(P), this.bufFromPos.length < P && (this.bufFromPos = new Float32Array(P), this.bufFromCol = new Float32Array(P), this.bufFromMeta = new Float32Array(P));
    }
    const M = 2 / Math.max(i, s), w = (i - 1) * 0.5, T = (s - 1) * 0.5;
    let F = 0;
    for (let P = 0; P < s; P++) {
      const N = P * i;
      for (let k = 0; k < i; k++) {
        const E = N + k;
        if (!u[E]) continue;
        const B = a[E];
        let D = 0;
        k > 0 && u[E - 1] && (D += Math.max(0, a[E - 1] - B)), k < i - 1 && u[E + 1] && (D += Math.max(0, a[E + 1] - B)), P > 0 && u[E - i] && (D += Math.max(0, a[E - i] - B)), P < s - 1 && u[E + i] && (D += Math.max(0, a[E + i] - B));
        const $ = Math.max(0.54, 1 - D * 0.72), U = F * 4, A = E * 4;
        this.bufToPos[U] = (k - w) * M, this.bufToPos[U + 1] = (T - P) * M, this.bufToPos[U + 2] = B, this.bufToPos[U + 3] = M, this.bufToCol[U] = l[A] / 255, this.bufToCol[U + 1] = l[A + 1] / 255, this.bufToCol[U + 2] = l[A + 2] / 255, this.bufToCol[U + 3] = l[A + 3] / 255;
        const R = (k * 73 + P * 137 & 255) / 255;
        this.bufToMeta[U] = $, this.bufToMeta[U + 1] = 1, this.bufToMeta[U + 2] = R, this.bufToMeta[U + 3] = 1, F++;
      }
    }
    F === 0 && (this.bufToPos[0] = 0, this.bufToPos[1] = 0, this.bufToPos[2] = 0.1, this.bufToPos[3] = 0.04, this.bufToCol[0] = 0.96, this.bufToCol[1] = 0.91, this.bufToCol[2] = 0.86, this.bufToCol[3] = 0, this.bufToMeta[0] = 1, this.bufToMeta[1] = 1, this.bufToMeta[2] = 0.5, this.bufToMeta[3] = 1, F = 1), this.instanceCount = F, this.morphActive = !1, this.morphProgress = 1, this.glRes && (this.glRes.liveOnlyDirty = !0), c && ((I = this.onStatsChange) == null || I.call(this, { voxelCount: F, cols: i, rows: s }));
  }
  setPreset(t) {
    const e = et[t];
    e && (this.settings = { ...this.settings, ...e.settings, preset: t });
  }
  async setSettings(t) {
    const e = t.resolution !== void 0 && t.resolution !== this.settings.resolution || t.depthMode !== void 0 && t.depthMode !== this.settings.depthMode || t.autoKeyBackdrop !== void 0 && t.autoKeyBackdrop !== this.settings.autoKeyBackdrop || t.keyTolerance !== void 0 && t.keyTolerance !== this.settings.keyTolerance;
    this.settings = { ...this.settings, ...t }, e && this.currentSource && await this.loadImage(this.currentSource, !1);
  }
  async loadImage(t, e = !1) {
    var r;
    this.liveFrameCallback = null, this.liveGridCols = 0, this.liveGridRows = 0;
    const i = ++this.loadGeneration;
    this.currentSource = t;
    const s = await dt(t, {
      resolution: this.settings.resolution,
      depthMode: this.settings.depthMode,
      autoKeyBackdrop: this.settings.autoKeyBackdrop,
      keyTolerance: this.settings.keyTolerance,
      depthScale: 1
    });
    i === this.loadGeneration && (e && this.toCloud ? this.startMorphTo(s) : (this.fromCloud = s, this.toCloud = s, this.morphProgress = 1, this.morphActive = !1, this.packClouds(s, s)), (r = this.onStatsChange) == null || r.call(this, {
      voxelCount: s.count,
      cols: s.cols,
      rows: s.rows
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
    const i = Math.max(t.count, e.count);
    this.instanceCount = i;
    const s = i * 4;
    this.bufFromPos.length < s && (this.bufFromPos = new Float32Array(s), this.bufFromCol = new Float32Array(s), this.bufFromMeta = new Float32Array(s), this.bufToPos = new Float32Array(s), this.bufToCol = new Float32Array(s), this.bufToMeta = new Float32Array(s));
    for (let r = 0; r < i; r++) {
      const n = Math.min(t.count - 1, Math.floor(r * t.count / i)) * 4, l = Math.min(e.count - 1, Math.floor(r * e.count / i)) * 4, c = r * 4;
      this.bufFromPos[c] = t.positions[n], this.bufFromPos[c + 1] = t.positions[n + 1], this.bufFromPos[c + 2] = t.positions[n + 2], this.bufFromPos[c + 3] = t.positions[n + 3], this.bufFromCol[c] = t.colors[n], this.bufFromCol[c + 1] = t.colors[n + 1], this.bufFromCol[c + 2] = t.colors[n + 2], this.bufFromCol[c + 3] = t.colors[n + 3], this.bufFromMeta[c] = t.metrics[n], this.bufFromMeta[c + 1] = t.metrics[n + 1], this.bufFromMeta[c + 2] = t.metrics[n + 2], this.bufFromMeta[c + 3] = t.metrics[n + 3], this.bufToPos[c] = e.positions[l], this.bufToPos[c + 1] = e.positions[l + 1], this.bufToPos[c + 2] = e.positions[l + 2], this.bufToPos[c + 3] = e.positions[l + 3], this.bufToCol[c] = e.colors[l], this.bufToCol[c + 1] = e.colors[l + 1], this.bufToCol[c + 2] = e.colors[l + 2], this.bufToCol[c + 3] = e.colors[l + 3], this.bufToMeta[c] = e.metrics[l], this.bufToMeta[c + 1] = e.metrics[l + 1], this.bufToMeta[c + 2] = e.metrics[l + 2], this.bufToMeta[c + 3] = e.metrics[l + 3];
    }
    this.glRes && (this.glRes.cloudDirty = !0);
  }
  stir(t, e, i, s) {
    this.settings.interactive && (this.pointerU = t, this.pointerV = e, this.targetTiltY = (t - 0.5) * 0.42 * this.settings.tiltStrength, this.targetTiltX = (e - 0.5) * 0.42 * this.settings.tiltStrength, this.fluid.splat(t, e, i * 16, -s * 16, 0.16, 1.1));
  }
  setVortexHold(t, e = 0.5, i = 0.5) {
    this.vortexHolding = t, this.pointerU = e, this.pointerV = i;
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
      const s = Math.max(0.25, this.settings.morphDuration);
      this.morphProgress += e / s, this.morphProgress >= 1 && (this.morphProgress = 1, this.morphActive = !1);
    }
    this.bloomPulse > 0 && (this.bloomPulse = Math.max(0, this.bloomPulse - e * 1.15));
    const i = 1 - Math.exp(-e * 6.5);
    if (this.tiltX += (this.targetTiltX - this.tiltX) * i, this.tiltY += (this.targetTiltY - this.tiltY) * i, this.settings.stardust > 0.01) {
      const s = 0.22 * (0.4 + this.settings.flowSpeed * 0.7);
      for (let r = 0; r < K; r++) {
        const n = r * 4, l = r * 2;
        let c = this.moteData[n], f = this.moteData[n + 1];
        const u = Math.max(0, Math.min(1, c * 0.45 + 0.5)), a = Math.max(0, Math.min(1, f * 0.45 + 0.5)), h = this.fluid.sample(u, a);
        this.moteVel[l] = this.moteVel[l] * 0.92 + h.vx * s * 0.08, this.moteVel[l + 1] = this.moteVel[l + 1] * 0.92 + h.vy * s * 0.08, c += (this.moteVel[l] + Math.sin(this.time * 0.45 + r) * 0.04) * e, f += (this.moteVel[l + 1] + Math.cos(this.time * 0.38 + r * 1.7) * 0.04) * e, c > 1.18 ? c = -1.18 : c < -1.18 && (c = 1.18), f > 1.18 ? f = -1.18 : f < -1.18 && (f = 1.18), this.moteData[n] = c, this.moteData[n + 1] = f;
      }
    }
  }
  ensureGLResources(t) {
    if (this.glRes && this.glRes.gl === t)
      return this.glRes;
    this.glRes && this.disposeGLResources();
    const e = t.createVertexArray(), i = t.createBuffer(), s = t.createBuffer(), r = t.createBuffer(), n = t.createBuffer(), l = t.createBuffer(), c = t.createBuffer(), f = t.createBuffer(), u = t.createBuffer(), a = t.createTexture();
    t.bindVertexArray(e), t.bindBuffer(t.ARRAY_BUFFER, i), t.enableVertexAttribArray(0), t.vertexAttribPointer(0, 3, t.FLOAT, !1, 28, 0), t.enableVertexAttribArray(1), t.vertexAttribPointer(1, 3, t.FLOAT, !1, 28, 12), t.enableVertexAttribArray(2), t.vertexAttribPointer(2, 1, t.FLOAT, !1, 28, 24), t.bindBuffer(t.ELEMENT_ARRAY_BUFFER, s);
    const h = (v, m) => {
      t.bindBuffer(t.ARRAY_BUFFER, m), t.enableVertexAttribArray(v), t.vertexAttribPointer(v, 4, t.FLOAT, !1, 16, 0), t.vertexAttribDivisor(v, 1);
    };
    h(3, r), h(4, n), h(5, l), h(6, c), h(7, f), h(8, u), t.bindVertexArray(null), t.bindTexture(t.TEXTURE_2D, a), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE), this.fluidBytes.fill(128), t.texImage2D(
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
    const d = t.createVertexArray(), b = t.createBuffer(), y = t.createBuffer();
    return t.bindVertexArray(d), t.bindBuffer(t.ARRAY_BUFFER, b), t.bufferData(t.ARRAY_BUFFER, this.moteData, t.DYNAMIC_DRAW), t.enableVertexAttribArray(0), t.vertexAttribPointer(0, 4, t.FLOAT, !1, 16, 0), t.bindBuffer(t.ARRAY_BUFFER, y), t.bufferData(t.ARRAY_BUFFER, this.moteColors, t.STATIC_DRAW), t.enableVertexAttribArray(1), t.vertexAttribPointer(1, 3, t.FLOAT, !1, 12, 0), t.bindVertexArray(null), this.glRes = {
      gl: t,
      voxelVao: e,
      meshVbo: i,
      meshIbo: s,
      fromPosVbo: r,
      fromColVbo: n,
      fromMetaVbo: l,
      toPosVbo: c,
      toColVbo: f,
      toMetaVbo: u,
      fluidTex: a,
      moteVao: d,
      moteVbo: b,
      moteColVbo: y,
      uploadedShape: null,
      uploadedMeshIndices: 0,
      allocatedFloatLen: 0,
      cloudDirty: !0,
      liveOnlyDirty: !1
    }, this.glRes;
  }
  renderToGL(t, e, i, s) {
    if (this.instanceCount === 0) return;
    const r = Ot(t), n = this.ensureGLResources(t);
    if (n.uploadedShape !== this.settings.shape) {
      const m = _t(this.settings.shape);
      t.bindBuffer(t.ARRAY_BUFFER, n.meshVbo), t.bufferData(t.ARRAY_BUFFER, m.vertices, t.STATIC_DRAW), t.bindBuffer(t.ELEMENT_ARRAY_BUFFER, n.meshIbo), t.bufferData(t.ELEMENT_ARRAY_BUFFER, m.indices, t.STATIC_DRAW), n.uploadedShape = this.settings.shape, n.uploadedMeshIndices = m.indexCount;
    }
    const l = this.instanceCount * 4;
    if (n.cloudDirty || n.liveOnlyDirty) {
      if (l > n.allocatedFloatLen) {
        n.allocatedFloatLen = Math.max(l, this.bufToPos.length);
        const g = (M, w) => {
          t.bindBuffer(t.ARRAY_BUFFER, M), t.bufferData(t.ARRAY_BUFFER, n.allocatedFloatLen * 4, t.DYNAMIC_DRAW), t.bufferSubData(t.ARRAY_BUFFER, 0, w.subarray(0, l));
        };
        g(n.fromPosVbo, this.bufFromPos), g(n.fromColVbo, this.bufFromCol), g(n.fromMetaVbo, this.bufFromMeta), g(n.toPosVbo, this.bufToPos), g(n.toColVbo, this.bufToCol), g(n.toMetaVbo, this.bufToMeta);
      } else {
        const g = (M, w) => {
          t.bindBuffer(t.ARRAY_BUFFER, M), t.bufferSubData(t.ARRAY_BUFFER, 0, w.subarray(0, l));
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
    const c = e / Math.max(1, i), f = c < 1 ? 24 * Math.PI / (180 * Math.max(0.55, c)) : 24 * Math.PI / 180;
    qt(Math.min(Math.PI * 0.42, f), c, 0.5, 20, this.projMat), Gt(this.projMat, this.viewMat, this.viewProjMat);
    const u = Math.sin(this.time * 0.55) * 0.032 * this.settings.flowAmplitude, a = Math.cos(this.time * 0.42) * 0.045 * this.settings.flowAmplitude;
    Yt(this.tiltX + u, this.tiltY + a, this.rotMat3);
    const h = this.toCloud ?? this.fromCloud, d = this.liveFrameCallback ? this.liveAspect : h ? h.aspect : 1, b = d < 1 ? d : 1, y = d > 1 ? 1 / d : 1;
    t.useProgram(r.voxelProg), t.bindVertexArray(n.voxelVao);
    const v = r.voxelUniforms;
    if (t.uniform1i(v.uFluidTex, 0), t.uniformMatrix4fv(v.uViewProj, !1, this.viewProjMat), t.uniformMatrix3fv(v.uModelRot, !1, this.rotMat3), t.uniform2f(v.uExtentScale, b, y), t.uniform1f(v.uTime, this.time), t.uniform1f(v.uMorphProgress, this.morphProgress), t.uniform1f(v.uMorphActive, this.morphActive ? 1 : 0), t.uniform1f(v.uFlowAmplitude, this.settings.flowAmplitude), t.uniform1f(v.uDepthScale, this.settings.depthScale), t.uniform1f(v.uGap, this.settings.gap), t.uniform1f(v.uBloomPulse, this.bloomPulse), t.uniform2f(v.uBloomCenter, this.bloomU, this.bloomV), t.uniform1f(v.uSpecular, this.settings.specular), t.drawElementsInstanced(
      t.TRIANGLES,
      n.uploadedMeshIndices,
      t.UNSIGNED_SHORT,
      0,
      this.instanceCount
    ), this.settings.stardust > 0.01) {
      t.depthMask(!1), t.useProgram(r.moteProg), t.bindVertexArray(n.moteVao), t.bindBuffer(t.ARRAY_BUFFER, n.moteVbo), t.bufferSubData(t.ARRAY_BUFFER, 0, this.moteData);
      const m = r.moteUniforms;
      t.uniformMatrix4fv(m.uViewProj, !1, this.viewProjMat), t.uniformMatrix3fv(m.uModelRot, !1, this.rotMat3), t.uniform1f(m.uPixelRatio, s), t.uniform1f(m.uMoteAlpha, this.settings.stardust * 0.65), t.uniform1f(m.uTime, this.time), t.drawArrays(t.POINTS, 0, K), t.depthMask(!0);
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
const mt = document.createElement("template");
mt.innerHTML = `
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
class pt extends HTMLElement {
  constructor() {
    super();
    p(this, "engine", new Xt());
    p(this, "kinetic", new xt(this.engine));
    p(this, "kineticActive", !1);
    p(this, "canvas");
    p(this, "ctx2d");
    p(this, "stageClient");
    p(this, "resizeObs", null);
    p(this, "intersectObs", null);
    p(this, "logicalWidth", 300);
    p(this, "logicalHeight", 300);
    p(this, "lastPointerU", 0.5);
    p(this, "lastPointerV", 0.5);
    p(this, "pointerDownTime", 0);
    p(this, "pointerDownPos", { x: 0, y: 0 });
    p(this, "isConnectedOnce", !1);
    // Carousel sequence state
    p(this, "sequenceList", []);
    p(this, "sequenceIndex", 0);
    p(this, "carouselAutoplay", !1);
    p(this, "carouselIntervalSec", 4);
    p(this, "pauseOnHover", !0);
    p(this, "isHovered", !1);
    p(this, "carouselElapsed", 0);
    p(this, "carouselTimerId", 0);
    p(this, "lastCarouselTickMs", 0);
    p(this, "prewarmedIndex", -1);
    p(this, "slideMorphing", !1);
    p(this, "onPointerMove", (e) => {
      const { u: i, v: s } = this.normalizedCoords(e), r = i - this.lastPointerU, n = s - this.lastPointerV;
      this.lastPointerU = i, this.lastPointerV = s, this.engine.stir(i, s, r, n);
    });
    p(this, "onPointerDown", (e) => {
      const { u: i, v: s } = this.normalizedCoords(e);
      this.lastPointerU = i, this.lastPointerV = s, this.pointerDownTime = performance.now(), this.pointerDownPos = { x: e.clientX, y: e.clientY }, this.engine.setVortexHold(!0, i, s);
    });
    p(this, "onPointerUp", (e) => {
      const { u: i, v: s } = this.normalizedCoords(e), r = performance.now() - this.pointerDownTime, n = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      this.engine.setVortexHold(!1, i, s), r < 260 && n < 10 && (this.engine.triggerBloom(i, s), this.kineticActive && this.kinetic.triggerOnce());
    });
    p(this, "onPointerEnter", () => {
      this.isHovered = !0, this.kineticActive && this.kinetic.setHovered(!0);
    });
    p(this, "onPointerLeave", () => {
      this.isHovered = !1, this.kineticActive && this.kinetic.setHovered(!1), this.engine.clearPointer();
    });
    const e = this.attachShadow({ mode: "open" });
    e.appendChild(mt.content.cloneNode(!0)), this.canvas = e.querySelector("canvas");
    const i = this.canvas.getContext("2d");
    if (!i) throw new Error("2D canvas context unavailable.");
    this.ctx2d = i, this.stageClient = {
      engine: this.engine,
      canvas2d: this.canvas,
      ctx2d: this.ctx2d,
      getLogicalSize: () => ({ width: this.logicalWidth, height: this.logicalHeight }),
      isVisible: !0
    }, this.engine.onStatsChange = (s) => {
      this.dispatchEvent(new CustomEvent("voxelready", { detail: s, bubbles: !0 }));
    };
  }
  connectedCallback() {
    this.isConnectedOnce || (this.syncAllAttributes(), this.isConnectedOnce = !0), this.measureSize(), this.setupObservers(), this.setupPointerEvents(), ot.register(this.stageClient), this.syncCarouselTimer();
  }
  disconnectedCallback() {
    var e, i;
    this.clearCarouselTimer(), ot.unregister(this.stageClient), (e = this.resizeObs) == null || e.disconnect(), this.resizeObs = null, (i = this.intersectObs) == null || i.disconnect(), this.intersectObs = null, this.teardownPointerEvents();
  }
  attributeChangedCallback(e, i, s) {
    if (i !== s)
      switch (e) {
        case "src":
          s && this.engine.morphTo(s);
          break;
        case "resolution": {
          const r = Number(s);
          Number.isFinite(r) && r >= 16 && this.engine.setSettings({ resolution: r });
          break;
        }
        case "depth-mode":
          s && this.engine.setSettings({ depthMode: s });
          break;
        case "preset":
          s && this.engine.setPreset(s);
          break;
        case "shape":
          s && this.engine.setSettings({ shape: s });
          break;
        case "tilt": {
          const r = Number(s);
          Number.isFinite(r) && this.engine.setSettings({ tiltStrength: r });
          break;
        }
        case "stardust": {
          const r = Number(s);
          Number.isFinite(r) && this.engine.setSettings({ stardust: r });
          break;
        }
        case "paused":
          this.engine.paused = this.hasAttribute("paused");
          break;
        case "interactive":
          this.engine.setSettings({ interactive: s !== "false" });
          break;
        case "auto-key":
          this.engine.setSettings({ autoKeyBackdrop: this.hasAttribute("auto-key") });
          break;
        case "sequence":
          if (s) {
            const r = this.parseSequenceAttribute(s);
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
          const r = Number(s);
          Number.isFinite(r) && r >= 0.8 && (this.carouselIntervalSec = r);
          break;
        }
        case "pause-on-hover":
          this.pauseOnHover = s !== "false";
          break;
      }
  }
  syncAllAttributes() {
    var b;
    const e = this.getAttribute("preset");
    e && this.engine.setPreset(e);
    const i = {}, s = this.getAttribute("resolution");
    s && Number.isFinite(Number(s)) && (i.resolution = Number(s));
    const r = this.getAttribute("depth-mode");
    r && (i.depthMode = r);
    const n = this.getAttribute("shape");
    n && (i.shape = n);
    const l = this.getAttribute("tilt");
    l && Number.isFinite(Number(l)) && (i.tiltStrength = Number(l));
    const c = this.getAttribute("stardust");
    c && Number.isFinite(Number(c)) && (i.stardust = Number(c)), this.hasAttribute("auto-key") && (i.autoKeyBackdrop = !0), this.getAttribute("interactive") === "false" && (i.interactive = !1), this.engine.paused = this.hasAttribute("paused"), this.engine.settings = { ...this.engine.settings, ...i };
    const f = this.getAttribute("src");
    f && this.engine.loadImage(f, !1);
    const u = this.getAttribute("interval");
    u && Number.isFinite(Number(u)) && Number(u) >= 0.8 && (this.carouselIntervalSec = Number(u)), this.getAttribute("pause-on-hover") === "false" && (this.pauseOnHover = !1);
    const a = this.getAttribute("sequence"), h = typeof window < "u" && ((b = window.matchMedia) == null ? void 0 : b.call(window, "(prefers-reduced-motion: reduce)").matches), d = this.hasAttribute("autoplay") && !h;
    if (a) {
      const y = this.parseSequenceAttribute(a);
      y.length > 0 && this.setSequence(y, { interval: this.carouselIntervalSec, autoplay: d });
    } else d && (this.carouselAutoplay = !0);
  }
  measureSize() {
    const e = this.getBoundingClientRect();
    e.width > 0 && e.height > 0 && (this.logicalWidth = e.width, this.logicalHeight = e.height);
  }
  setupObservers() {
    this.resizeObs = new ResizeObserver((e) => {
      for (const i of e) {
        const { width: s, height: r } = i.contentRect;
        s > 0 && r > 0 && (this.logicalWidth = s, this.logicalHeight = r);
      }
    }), this.resizeObs.observe(this), this.intersectObs = new IntersectionObserver(
      (e) => {
        for (const i of e)
          this.stageClient.isVisible = i.isIntersecting;
      },
      { rootMargin: "80px" }
    ), this.intersectObs.observe(this);
  }
  normalizedCoords(e) {
    const i = this.canvas.getBoundingClientRect(), s = Math.max(0, Math.min(1, (e.clientX - i.left) / Math.max(1, i.width))), r = Math.max(0, Math.min(1, (e.clientY - i.top) / Math.max(1, i.height)));
    return { u: s, v: r };
  }
  setupPointerEvents() {
    this.canvas.addEventListener("pointerenter", this.onPointerEnter), this.canvas.addEventListener("pointermove", this.onPointerMove), this.canvas.addEventListener("pointerdown", this.onPointerDown), window.addEventListener("pointerup", this.onPointerUp), this.canvas.addEventListener("pointerleave", this.onPointerLeave);
  }
  teardownPointerEvents() {
    this.canvas.removeEventListener("pointerenter", this.onPointerEnter), this.canvas.removeEventListener("pointermove", this.onPointerMove), this.canvas.removeEventListener("pointerdown", this.onPointerDown), window.removeEventListener("pointerup", this.onPointerUp), this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
  }
  parseSequenceAttribute(e) {
    const i = e.trim();
    if (!i) return [];
    if (i.startsWith("["))
      try {
        const s = JSON.parse(i);
        if (Array.isArray(s)) return s.map(String).filter(Boolean);
      } catch {
      }
    return i.includes("|") ? i.split("|").map((s) => s.trim()).filter(Boolean) : i.split(",").map((s) => s.trim()).filter(Boolean);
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
      const e = performance.now(), i = Math.min(0.25, Math.max(0, (e - this.lastCarouselTickMs) / 1e3));
      if (this.lastCarouselTickMs = e, !this.carouselAutoplay || this.engine.paused || !this.stageClient.isVisible || this.pauseOnHover && this.isHovered || this.sequenceList.length < 2 || this.engine.isMorphing() || this.slideMorphing)
        return;
      this.carouselElapsed += i;
      const s = (this.sequenceIndex + 1) % this.sequenceList.length;
      if (this.carouselElapsed >= this.carouselIntervalSec * 0.5 && this.prewarmedIndex !== s) {
        this.prewarmedIndex = s;
        const r = this.sequenceList[s], n = this.engine.settings;
        dt(r, {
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
  setSequence(e, i = {}) {
    if (this.clearKineticClip(), this.sequenceList = [...e], i.interval !== void 0 && Number.isFinite(i.interval) && i.interval >= 0.8 && (this.carouselIntervalSec = i.interval), this.carouselElapsed = 0, this.prewarmedIndex = -1, this.sequenceList.length > 0) {
      const s = Math.max(0, Math.min(this.sequenceList.length - 1, i.startIndex ?? 0));
      this.goToSlide(s, i.animateFirst ?? !1);
    }
    i.autoplay !== void 0 ? i.autoplay ? this.startCarousel() : this.stopCarousel() : this.syncCarouselTimer();
  }
  startCarousel() {
    this.carouselAutoplay = !0, this.syncCarouselTimer();
  }
  stopCarousel() {
    this.carouselAutoplay = !1, this.carouselElapsed = 0, this.clearCarouselTimer();
  }
  async goToSlide(e, i = !0) {
    if (this.sequenceList.length === 0) return;
    const s = this.sequenceList.length, r = (e % s + s) % s;
    this.sequenceIndex = r, this.carouselElapsed = 0, this.prewarmedIndex = -1;
    const n = this.sequenceList[r];
    this.clearKineticClip(), this.dispatchEvent(
      new CustomEvent("carouselchange", {
        detail: { index: r, total: s, source: n },
        bubbles: !0
      })
    ), this.slideMorphing = !0;
    try {
      i ? await this.engine.morphTo(n) : await this.engine.loadImage(n, !1);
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
  setKineticClip(e, i = {}) {
    this.stopCarousel(), this.kineticActive = !0, this.kinetic.loadClip(e, i);
  }
  loadLottieJson(e, i = {}) {
    const s = wt(e, i.name);
    return this.setKineticClip(s, i), s;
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
  // Public JS API
  morphTo(e, i) {
    return this.clearKineticClip(), this.engine.morphTo(e, i);
  }
  loadFile(e) {
    return this.clearKineticClip(), this.engine.morphTo(e);
  }
  triggerBloom(e = 0.5, i = 0.5) {
    this.engine.triggerBloom(e, i);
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
p(pt, "observedAttributes", [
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
  "pause-on-hover"
]);
function Ht(o = "voxel-art") {
  customElements.get(o) || customElements.define(o, pt);
}
typeof customElements < "u" && Ht("voxel-art");
export {
  nt as DEFAULT_SETTINGS,
  et as FLOW_PRESETS,
  Bt as FluidField2D,
  xt as LottieVoxelPlayer,
  $t as PRESET_LIST,
  pt as VoxelArtElement,
  Xt as VoxelEngine,
  Lt as buildVoxelCloudFromGrid,
  Wt as clearVoxelCache,
  ht as cubicBezierEase,
  it as evalKeyframeTrack,
  _t as getVoxelGeometry,
  wt as parseLottieJson,
  Ht as registerVoxelArtElement,
  ot as sharedVoxelStage,
  dt as voxelizeImage
};
