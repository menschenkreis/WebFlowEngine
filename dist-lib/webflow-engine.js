var Ot = Object.defineProperty;
var Ut = (s, t, e) => t in s ? Ot(s, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : s[t] = e;
var M = (s, t, e) => Ut(s, typeof t != "symbol" ? t + "" : t, e);
function Dt(s, t, e, o, i) {
  if (i <= 0) return 0;
  if (i >= 1) return 1;
  if (s === t && e === o) return i;
  const n = (h) => {
    const u = 1 - h;
    return 3 * u * u * h * s + 3 * u * h * h * e + h * h * h;
  }, a = (h) => {
    const u = 1 - h;
    return 3 * u * u * s + 6 * u * h * (e - s) + 3 * h * h * (1 - e);
  }, l = (h) => {
    const u = 1 - h;
    return 3 * u * u * h * t + 3 * u * h * h * o + h * h * h;
  };
  let c = i;
  for (let h = 0; h < 6; h++) {
    const u = n(c) - i;
    if (Math.abs(u) < 1e-4) return l(c);
    const v = a(c);
    if (Math.abs(v) < 1e-5) break;
    c -= u / v;
  }
  let d = 0, r = 1;
  c = i;
  for (let h = 0; h < 12; h++) {
    const u = n(c);
    if (Math.abs(u - i) < 1e-4) break;
    u < i ? d = c : r = c, c = 0.5 * (d + r);
  }
  return l(c);
}
function et(s, t) {
  return s === void 0 ? t : Array.isArray(s) ? s[0] ?? t : s;
}
function xt(s, t) {
  var o, i, n, a;
  if (s.length === 0) return 0;
  if (t <= s[0].t || s.length === 1) return s[0].s;
  const e = s[s.length - 1];
  if (t >= e.t)
    return e.e ?? e.s;
  for (let l = 0; l < s.length - 1; l++) {
    const c = s[l], d = s[l + 1];
    if (t >= c.t && t <= d.t) {
      if (c.h === 1) return c.s;
      const r = Math.max(1e-5, d.t - c.t), h = (t - c.t) / r, u = et((o = c.o) == null ? void 0 : o.x, 0.33), v = et((i = c.o) == null ? void 0 : i.y, 0), p = et((n = c.i) == null ? void 0 : n.x, 0.67), g = et((a = c.i) == null ? void 0 : a.y, 1), f = Dt(u, v, p, g, h), m = c.s, x = c.e ?? d.s;
      return typeof m == "number" && typeof x == "number" ? m + (x - m) * f : Array.isArray(m) && Array.isArray(x) ? m.map((y, w) => y + ((x[w] ?? y) - y) * f) : c.s;
    }
  }
  return e.s;
}
function N(s, t, e) {
  if (!s) return e;
  if (s.a === 1 && Array.isArray(s.k)) {
    const o = s.k, i = xt(o, t);
    return Array.isArray(i) ? i : [Number(i)];
  }
  if (typeof s.k == "number") return [s.k];
  if (Array.isArray(s.k)) {
    if (s.k.length > 0 && typeof s.k[0] == "object" && s.k[0] !== null) {
      const o = s.k, i = xt(o, t);
      return Array.isArray(i) ? i : [Number(i)];
    }
    return s.k.map(Number);
  }
  return e;
}
function ut(s, t, e) {
  return [s[0] + (t[0] - s[0]) * e, s[1] + (t[1] - s[1]) * e];
}
function _t(s, t) {
  var e, o, i, n;
  if (!s || !s.k) return null;
  if (Array.isArray(s.k) && s.k.length > 0) {
    const a = s.k, l = (d) => d ? Array.isArray(d) ? d[0] ?? null : d : null;
    if (t <= a[0].t || a.length === 1) return l(a[0].s);
    const c = a[a.length - 1];
    if (t >= c.t) return l(c.e ?? c.s);
    for (let d = 0; d < a.length - 1; d++) {
      const r = a[d], h = a[d + 1];
      if (t >= r.t && t <= h.t) {
        const u = l(r.s);
        if (!u || r.h === 1) return u;
        const v = l(r.e ?? h.s);
        if (!v || u.v.length !== v.v.length) return u;
        const p = Math.max(1e-5, h.t - r.t), g = (t - r.t) / p, f = Dt(
          et((e = r.o) == null ? void 0 : e.x, 0.33),
          et((o = r.o) == null ? void 0 : o.y, 0),
          et((i = r.i) == null ? void 0 : i.x, 0.67),
          et((n = r.i) == null ? void 0 : n.y, 1),
          g
        ), m = u.v.map((y, w) => ut(y, v.v[w], f)), x = u.i.map((y, w) => {
          var A;
          return ut(y, ((A = v.i) == null ? void 0 : A[w]) ?? y, f);
        }), b = u.o.map((y, w) => {
          var A;
          return ut(y, ((A = v.o) == null ? void 0 : A[w]) ?? y, f);
        });
        return { v: m, i: x, o: b, c: u.c };
      }
    }
    return l(c.s);
  }
  return s.k;
}
function bt(s, t) {
  const e = N(s, t, [0.96, 0.91, 0.86, 1]), o = Math.round(Math.max(0, Math.min(1, e[0] ?? 1)) * 255), i = Math.round(Math.max(0, Math.min(1, e[1] ?? 1)) * 255), n = Math.round(Math.max(0, Math.min(1, e[2] ?? 1)) * 255), a = e.length > 3 ? Math.max(0, Math.min(1, e[3])) : 1;
  return `rgba(${o}, ${i}, ${n}, ${a})`;
}
function Ft(s, t) {
  if (!s)
    return {
      px: 0,
      py: 0,
      pz: 0,
      sx: 1,
      sy: 1,
      rxRad: 0,
      ryRad: 0,
      rzRad: 0,
      ax: 0,
      ay: 0,
      opacity: 1
    };
  const e = N(s.p, t, [0, 0, 0]), o = N(s.a, t, [0, 0, 0]), i = N(s.s, t, [100, 100, 100]), n = N(s.rz ?? s.r, t, [0])[0] ?? 0, a = N(s.rx, t, [0])[0] ?? 0, l = N(s.ry, t, [0])[0] ?? 0, c = N(s.o, t, [100])[0] ?? 100;
  return {
    px: e[0] ?? 0,
    py: e[1] ?? 0,
    pz: e.length >= 3 ? e[2] ?? 0 : 0,
    sx: (i[0] ?? 100) / 100,
    sy: (i[1] ?? 100) / 100,
    rxRad: a * Math.PI / 180,
    ryRad: l * Math.PI / 180,
    rzRad: n * Math.PI / 180,
    ax: o[0] ?? 0,
    ay: o[1] ?? 0,
    opacity: Math.max(0, Math.min(1, c / 100))
  };
}
function pt(s, t, e) {
  s.translate(t.px, t.py), t.rzRad !== 0 && s.rotate(t.rzRad);
  const o = Math.cos(t.ryRad), i = Math.cos(t.rxRad);
  s.scale(t.sx * e * o, t.sy * e * i), s.translate(-t.ax, -t.ay);
}
function Gt(s, t, e) {
  if (!t) return 1;
  const o = Ft(t, e);
  return pt(s, o, 1), o.opacity;
}
function Ht(s, t, e) {
  const o = t.ty;
  if (o === "el") {
    const i = N(t.p, e, [0, 0]), n = N(t.s, e, [40, 40]), a = Math.abs(n[0]) * 0.5, l = Math.abs(n[1]) * 0.5;
    return s.ellipse(i[0], i[1], a, l, 0, 0, Math.PI * 2), Math.PI * (3 * (a + l) - Math.sqrt(Math.max(0, (3 * a + l) * (a + 3 * l))));
  } else if (o === "rc") {
    const i = N(t.p, e, [0, 0]), n = N(t.s, e, [40, 40]), a = N(t.r, e, [0])[0] ?? 0;
    return s.roundRect(i[0] - n[0] * 0.5, i[1] - n[1] * 0.5, n[0], n[1], a), 2 * (Math.abs(n[0]) + Math.abs(n[1]));
  } else if (o === "sr") {
    const i = N(t.p, e, [0, 0]), n = Math.max(3, Math.round(N(t.pt, e, [5])[0] ?? 5)), a = N(t.or, e, [40])[0] ?? 40, l = N(t.ir, e, [18])[0] ?? 18, c = (N(t.r, e, [0])[0] ?? 0) * Math.PI / 180, d = t.sy !== 2, r = d ? n * 2 : n;
    let h = 0, u = 0, v = 0, p = 0, g = 0;
    for (let f = 0; f < r; f++) {
      const m = d && f % 2 === 1 ? l : a, x = f / r * Math.PI * 2 - Math.PI / 2 + c, b = i[0] + Math.cos(x) * m, y = i[1] + Math.sin(x) * m;
      f === 0 ? (s.moveTo(b, y), p = b, g = y) : (s.lineTo(b, y), h += Math.hypot(b - u, y - v)), u = b, v = y;
    }
    return s.closePath(), h + Math.hypot(p - u, g - v);
  } else if (o === "sh") {
    const i = _t(t.ks, e);
    if (!i || !i.v || i.v.length === 0) return 0;
    const n = i.v, a = i.i ?? [], l = i.o ?? [];
    let c = 0;
    s.moveTo(n[0][0], n[0][1]);
    for (let d = 0; d < n.length - 1; d++) {
      const r = n[d], h = n[d + 1], u = l[d] ?? [0, 0], v = a[d + 1] ?? [0, 0];
      s.bezierCurveTo(r[0] + u[0], r[1] + u[1], h[0] + v[0], h[1] + v[1], h[0], h[1]), c += Math.hypot(h[0] - r[0], h[1] - r[1]) * 1.12;
    }
    if (i.c && n.length > 1) {
      const d = n.length - 1, r = n[d], h = n[0], u = l[d] ?? [0, 0], v = a[0] ?? [0, 0];
      s.bezierCurveTo(r[0] + u[0], r[1] + u[1], h[0] + v[0], h[1] + v[1], h[0], h[1]), s.closePath(), c += Math.hypot(h[0] - r[0], h[1] - r[1]) * 1.12;
    }
    return c;
  }
  return 0;
}
function mt(s, t, e, o) {
  const i = [];
  let n = null, a = null, l = null, c = null;
  for (const r of t) {
    if (r.hd) continue;
    const h = r.ty;
    if (h === "gr") {
      s.save();
      const u = r.it ?? [];
      mt(s, u, e, o), s.restore();
    } else if (h === "tr")
      c = r;
    else if (h === "fl")
      n = r;
    else if (h === "st")
      a = r;
    else if (h === "tm") {
      const u = N(r.s, e, [0])[0] ?? 0, v = N(r.e, e, [100])[0] ?? 100, p = N(r.o, e, [0])[0] ?? 0;
      l = { start: u / 100, end: v / 100, offset: p / 360 % 1 };
    } else (h === "el" || h === "rc" || h === "sr" || h === "sh") && i.push(r);
  }
  if (i.length === 0) return;
  if (s.save(), c) {
    const r = Gt(s, c, e);
    o === void 0 && (s.globalAlpha *= r);
  }
  s.beginPath();
  let d = 0;
  for (const r of i)
    d += Ht(s, r, e);
  if (n) {
    const r = (N(n.o, e, [100])[0] ?? 100) / 100;
    s.save(), o !== void 0 ? s.fillStyle = `rgb(${o}, ${o}, ${o})` : (s.globalAlpha *= r, s.fillStyle = bt(n.c, e)), s.fill(n.r === 2 ? "evenodd" : "nonzero"), s.restore();
  }
  if (a) {
    const r = (N(a.o, e, [100])[0] ?? 100) / 100, h = N(a.w, e, [4])[0] ?? 4;
    if (s.save(), o !== void 0 ? s.strokeStyle = `rgb(${o}, ${o}, ${o})` : (s.globalAlpha *= r, s.strokeStyle = bt(a.c, e)), s.lineWidth = Math.max(1.5, h), s.lineCap = a.lc === 2 ? "round" : a.lc === 3 ? "square" : "butt", s.lineJoin = a.lj === 2 ? "round" : a.lj === 3 ? "bevel" : "miter", l && Math.abs(l.end - l.start) < 0.995) {
      const u = Math.max(12, d), v = Math.max(0.5, l.end - l.start) * u;
      s.setLineDash([v, u * 2]), s.lineDashOffset = -(l.start + l.offset) * u;
    }
    s.stroke(), s.restore();
  }
  s.restore();
}
function qt(s) {
  var o;
  if (s.ddd === 1) return !0;
  const t = s.ks;
  if (!t) return !1;
  if (t.rx || t.ry) return !0;
  const e = (o = t.p) == null ? void 0 : o.k;
  if (Array.isArray(e) && e.length >= 3 && typeof e[0] == "number") return !0;
  if (Array.isArray(e) && e.length > 0 && typeof e[0] == "object" && e[0] !== null) {
    const i = e[0];
    if (Array.isArray(i.s) && i.s.length >= 3) return !0;
  }
  return !1;
}
function Wt(s, t = "Lottie JSON") {
  if (!s || typeof s != "object")
    throw new Error("Invalid Lottie JSON object.");
  const e = s, o = Number(e.fr) || 30, i = Number(e.ip) || 0, n = Number(e.op) || o * 3, a = Number(e.w) || 512, l = Number(e.h) || 512, c = Array.isArray(e.layers) ? e.layers : [], d = e.ddd === 1 || c.some(qt), r = Math.max(0.6, (n - i) / Math.max(1, o)), h = typeof e.nm == "string" && e.nm.trim() ? e.nm.trim().slice(0, 20) : t;
  return {
    id: `lottie-${Date.now()}`,
    label: h,
    subtitle: `${Math.round(a)}×${Math.round(l)} · ${Math.round(o)}fps${d ? " · 3D Path" : ""} Lottie`,
    duration: r,
    fps: o,
    has3DPaths: d,
    rawJson: s,
    exportLottie3DJson: () => s,
    render(u, v, p, g, f) {
      const m = i + p * (n - i), x = v / Math.max(a, l), b = (v - a * x) * 0.5, y = (v - l * x) * 0.5, w = [];
      for (let A = 0; A < c.length; A++) {
        const C = c[A];
        if (C.hd || C.ty !== 4) continue;
        const D = typeof C.ip == "number" ? C.ip : i, R = typeof C.op == "number" ? C.op : n;
        if (m < D || m > R) continue;
        const k = Ft(C.ks, m), I = Math.max(0.06, Math.min(0.98, 0.5 + k.pz / 420));
        w.push({ layer: C, origIdx: A, tr: k, zNorm: I });
      }
      w.sort((A, C) => Math.abs(A.tr.pz - C.tr.pz) > 0.5 ? A.tr.pz - C.tr.pz : C.origIdx - A.origIdx), u.save(), u.translate(b, y), u.scale(x, x), f && (f.save(), f.translate(b, y), f.scale(x, x));
      for (const A of w) {
        const { layer: C, tr: D, zNorm: R } = A, k = d ? Math.max(0.68, Math.min(1.36, 1 + (R - 0.5) * 0.34)) : 1, I = Array.isArray(C.shapes) ? C.shapes : [];
        if (u.save(), pt(u, D, k), u.globalAlpha *= D.opacity, mt(u, I, m), u.restore(), f && D.opacity > 0.08) {
          const z = Math.round(R * 255);
          f.save(), pt(f, D, k), mt(f, I, m, z), f.restore();
        }
      }
      u.restore(), f && f.restore();
    }
  };
}
class Yt {
  constructor(t) {
    M(this, "engine");
    M(this, "canvas");
    M(this, "ctx");
    M(this, "depthCanvas");
    M(this, "depthCtx");
    M(this, "clip", null);
    M(this, "progress", 0);
    M(this, "direction", 1);
    M(this, "speed", 1);
    M(this, "playing", !0);
    M(this, "trigger", "loop");
    M(this, "hovered", !1);
    M(this, "oneShotActive", !1);
    M(this, "elapsedSec", 0);
    M(this, "lastRenderedProgress", -1);
    M(this, "lastRenderedSize", 0);
    M(this, "onProgress");
    this.engine = t, this.canvas = document.createElement("canvas"), this.canvas.width = 64, this.canvas.height = 64, this.ctx = this.canvas.getContext("2d", { willReadFrequently: !0 }), this.depthCanvas = document.createElement("canvas"), this.depthCanvas.width = 64, this.depthCanvas.height = 64, this.depthCtx = this.depthCanvas.getContext("2d", { willReadFrequently: !0 });
  }
  getColorCanvas() {
    return this.canvas;
  }
  getDepthCanvas() {
    return this.depthCanvas;
  }
  hasActive3DDepth() {
    var t;
    return !!((t = this.clip) != null && t.has3DPaths);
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
    this.clip = t, this.trigger = e.trigger ?? this.trigger, this.speed = e.speed ?? this.speed, this.progress = 0, this.direction = 1, this.oneShotActive = !1, this.lastRenderedProgress = -1, e.autoplay !== void 0 ? this.playing = e.autoplay : this.playing = this.trigger === "loop" || this.trigger === "ping-pong", this.engine.setLiveFrameCallback((o) => this.step(o)), this.renderCurrentFrame(!0);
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
    var o;
    if (!this.clip) return;
    this.elapsedSec += t;
    let e = !1;
    if (this.trigger === "loop" || this.trigger === "ping-pong" ? e = this.playing : this.trigger === "hover" ? e = this.hovered || this.progress > 5e-3 : this.trigger === "click" && (e = this.oneShotActive), e) {
      const i = t * this.speed / Math.max(0.2, this.clip.duration);
      this.trigger === "loop" ? this.progress = (this.progress + i) % 1 : this.trigger === "ping-pong" ? (this.progress += i * this.direction, this.progress >= 1 ? (this.progress = 1, this.direction = -1) : this.progress <= 0 && (this.progress = 0, this.direction = 1)) : this.trigger === "hover" ? this.hovered ? this.progress = (this.progress + i) % 1 : this.progress = Math.max(0, this.progress - i * 1.6) : this.trigger === "click" && (this.progress += i, this.progress >= 1 && (this.progress = 0, this.oneShotActive = !1, this.playing = !1)), this.renderCurrentFrame(!1), (o = this.onProgress) == null || o.call(this, this.progress);
    } else this.lastRenderedProgress < 0 && this.renderCurrentFrame(!0);
  }
  renderCurrentFrame(t = !1) {
    if (!this.clip) return;
    const e = typeof navigator > "u" ? !0 : (navigator.hardwareConcurrency ?? 4) >= 6, o = this.engine.settings.quality === "balanced" ? 72 : e ? 96 : 72, i = Math.max(32, Math.min(o, Math.round(this.engine.settings.resolution)));
    if ((this.canvas.width !== i || this.canvas.height !== i) && (this.canvas.width = i, this.canvas.height = i, this.depthCanvas.width = i, this.depthCanvas.height = i, t = !0), !t && Math.abs(this.progress - this.lastRenderedProgress) < 1e-3 && this.lastRenderedSize === i)
      return;
    this.lastRenderedProgress = this.progress, this.lastRenderedSize = i;
    const n = this.ctx;
    n.clearRect(0, 0, i, i), this.clip.has3DPaths ? (this.depthCtx.clearRect(0, 0, i, i), this.clip.render(n, i, this.progress, this.elapsedSec, this.depthCtx), this.engine.updateFromLiveCanvas(this.canvas, this.engine.settings.motionWake, this.depthCanvas)) : (this.clip.render(n, i, this.progress, this.elapsedSec), this.engine.updateFromLiveCanvas(this.canvas, this.engine.settings.motionWake, null));
  }
}
const Rt = {
  resolution: 84,
  alphaThreshold: 24,
  depthMode: "sculpt",
  autoKeyBackdrop: !1,
  keyTolerance: 28,
  depthScale: 1,
  depthMap: null,
  depthChannel: "luma",
  invertDepth: !1,
  depthMapStrength: 1
}, tt = /* @__PURE__ */ new Map(), Xt = 48;
function Pt(s) {
  var t;
  if (typeof s == "string")
    return s.length > 256 ? `str:${s.length}:${s.slice(0, 64)}:${s.slice(-64)}` : s;
  if (s instanceof File)
    return `file:${s.name}:${s.size}:${s.lastModified}`;
  if (s instanceof Blob)
    return `blob:${s.size}:${s.type}`;
  if (s instanceof HTMLImageElement)
    return `img:${s.src.slice(0, 128)}:${s.naturalWidth}x${s.naturalHeight}`;
  if (s instanceof HTMLCanvasElement) {
    const e = (t = s.dataset) == null ? void 0 : t.voxelKey;
    return e ? `canvas:${e}:${s.width}x${s.height}` : `canvas:nocache:${Date.now()}:${Math.random()}`;
  }
  return `bitmap:${s.width}x${s.height}`;
}
function kt(s) {
  return typeof s == "object" && s !== null && "width" in s && "height" in s && "values" in s;
}
function Zt(s) {
  if (!s) return "none";
  if (kt(s)) {
    const t = s.values, e = t.length;
    let o = 0;
    const i = Math.max(1, Math.floor(e / 9));
    for (let n = 0; n < e; n += i)
      o = o * 31 + Math.round((t[n] ?? 0) * 1e3) | 0;
    return `grid:${s.width}x${s.height}:${o}`;
  }
  return Pt(s);
}
function jt(s) {
  return [
    s.resolution,
    s.alphaThreshold,
    s.depthMode,
    s.autoKeyBackdrop ? 1 : 0,
    s.keyTolerance,
    s.depthScale.toFixed(2),
    Zt(s.depthMap),
    s.depthChannel,
    s.invertDepth ? 1 : 0,
    s.depthMapStrength.toFixed(2)
  ].join("|");
}
async function at(s) {
  if (s instanceof HTMLCanvasElement)
    return { drawable: s, width: s.width, height: s.height };
  if (typeof ImageBitmap < "u" && s instanceof ImageBitmap)
    return { drawable: s, width: s.width, height: s.height };
  if (s instanceof HTMLImageElement)
    return s.complete && s.naturalWidth > 0 ? { drawable: s, width: s.naturalWidth, height: s.naturalHeight } : (await s.decode(), { drawable: s, width: s.naturalWidth, height: s.naturalHeight });
  if (s instanceof Blob) {
    const e = URL.createObjectURL(s);
    try {
      const o = new Image();
      return o.decoding = "async", o.src = e, await o.decode(), {
        drawable: o,
        width: o.naturalWidth,
        height: o.naturalHeight,
        cleanup: () => URL.revokeObjectURL(e)
      };
    } catch (o) {
      throw URL.revokeObjectURL(e), o;
    }
  }
  if (typeof s != "string")
    throw new Error("Unsupported image source.");
  const t = new Image();
  return t.decoding = "async", !s.startsWith("data:") && !s.startsWith("blob:") && (t.crossOrigin = "anonymous"), t.src = s, await t.decode(), { drawable: t, width: t.naturalWidth, height: t.naturalHeight };
}
function $t(s, t, e, o) {
  const i = Math.max(16, Math.min(144, Math.round(o))), n = t / Math.max(1, e), a = n >= 1 ? i : Math.max(8, Math.round(i * n)), l = n >= 1 ? Math.max(8, Math.round(i / n)) : i, c = document.createElement("canvas");
  c.width = a, c.height = l;
  const d = c.getContext("2d", { willReadFrequently: !0 });
  if (!d)
    throw new Error("Could not acquire 2D context for PNG voxelization.");
  d.imageSmoothingEnabled = !0, d.imageSmoothingQuality = "high", d.clearRect(0, 0, a, l), d.drawImage(s, 0, 0, a, l);
  const r = d.getImageData(0, 0, a, l);
  return {
    cols: a,
    rows: l,
    aspect: a / Math.max(1, l),
    rgba: r.data
  };
}
function Kt(s, t, e, o) {
  const i = t * e, n = new Uint8Array(i), a = new Uint8Array(i), l = new Int32Array(i);
  let c = 0, d = 0;
  const r = [0, t - 1, (e - 1) * t, e * t - 1];
  let h = 0, u = 0, v = 0, p = 0;
  for (const m of r) {
    const x = m * 4;
    s[x + 3] > 200 && (h += s[x], u += s[x + 1], v += s[x + 2], p++);
  }
  if (p === 0) return;
  h /= p, u /= p, v /= p;
  const g = o * o * 3, f = (m) => {
    if (n[m]) return;
    n[m] = 1;
    const x = m * 4;
    if (s[x + 3] < 20) {
      a[m] = 1, l[d++] = m;
      return;
    }
    const b = s[x] - h, y = s[x + 1] - u, w = s[x + 2] - v;
    b * b + y * y + w * w <= g && (a[m] = 1, l[d++] = m);
  };
  for (let m = 0; m < t; m++)
    f(m), f((e - 1) * t + m);
  for (let m = 1; m < e - 1; m++)
    f(m * t), f(m * t + t - 1);
  for (; c < d; ) {
    const m = l[c++], x = m % t, b = m / t | 0;
    x > 0 && f(m - 1), x < t - 1 && f(m + 1), b > 0 && f(m - t), b < e - 1 && f(m + t);
  }
  for (let m = 0; m < i; m++)
    a[m] && (s[m * 4 + 3] = 0);
  for (let m = 1; m < e - 1; m++)
    for (let x = 1; x < t - 1; x++) {
      const b = m * t + x;
      if (a[b]) continue;
      if (a[b - 1] + a[b + 1] + a[b - t] + a[b + t] > 0) {
        const w = b * 4, A = s[w] - h, C = s[w + 1] - u, D = s[w + 2] - v, R = Math.sqrt((A * A + C * C + D * D) / 3), k = Math.max(0.25, Math.min(1, R / Math.max(12, o * 1.4)));
        s[w + 3] = Math.round(s[w + 3] * k);
      }
    }
}
function Jt(s, t, e, o, i, n, a) {
  let l = 0;
  switch (s) {
    case "sculpt":
      l = 0.42 * o + 0.36 * t + 0.14 * e + 0.16 * i;
      break;
    case "luminance":
      l = 0.78 * t + 0.22 * o;
      break;
    case "chroma":
      l = 0.68 * e + 0.22 * t + 0.16 * o;
      break;
    case "layered": {
      const c = 0.52 * t + 0.48 * o;
      l = Math.round(c * 5) / 5;
      break;
    }
    case "flat-bevel":
      l = 0.32 + 0.18 * o;
      break;
    case "depth-map":
      l = 0.45 * o + 0.42 * t + 0.13 * e;
      break;
  }
  return Math.max(0.06, l * n * a);
}
async function vt(s, t, e, o = "luma", i = !1) {
  var l;
  const n = new Float32Array(t * e);
  if (kt(s)) {
    const { width: c, height: d, values: r } = s, h = s.min ?? 0, u = s.max ?? 1, v = Math.max(1e-5, u - h), p = r instanceof Uint8Array || r instanceof Uint8ClampedArray, g = (f, m) => {
      const x = Math.max(0, Math.min(c - 1, f)), b = Math.max(0, Math.min(d - 1, m)), y = r[b * c + x] ?? 0, w = p ? y / 255 : (y - h) / v;
      return Math.max(0, Math.min(1, w));
    };
    for (let f = 0; f < e; f++) {
      const m = f / Math.max(1, e - 1) * Math.max(0, d - 1), x = Math.floor(m), b = Math.min(d - 1, x + 1), y = m - x;
      for (let w = 0; w < t; w++) {
        const A = w / Math.max(1, t - 1) * Math.max(0, c - 1), C = Math.floor(A), D = Math.min(c - 1, C + 1), R = A - C, k = g(C, x), I = g(D, x), z = g(C, b), O = g(D, b), G = k + (I - k) * R, F = z + (O - z) * R, W = G + (F - G) * y;
        n[f * t + w] = i ? 1 - W : W;
      }
    }
    return n;
  }
  const a = await at(s);
  try {
    const c = document.createElement("canvas");
    c.width = t, c.height = e;
    const d = c.getContext("2d", { willReadFrequently: !0 });
    if (!d)
      throw new Error("Could not acquire 2D context for depth map sampling.");
    d.imageSmoothingEnabled = !0, d.imageSmoothingQuality = "high", d.clearRect(0, 0, t, e), d.drawImage(a.drawable, 0, 0, t, e);
    const r = d.getImageData(0, 0, t, e).data;
    for (let h = 0; h < n.length; h++) {
      const u = h * 4, v = r[u] / 255, p = r[u + 1] / 255, g = r[u + 2] / 255, f = r[u + 3] / 255;
      let m = 0.2126 * v + 0.7152 * p + 0.0722 * g;
      o === "r" ? m = v : o === "g" ? m = p : o === "b" ? m = g : o === "a" && (m = f), m = Math.max(0, Math.min(1, m)), n[h] = i ? 1 - m : m;
    }
    return n;
  } finally {
    (l = a.cleanup) == null || l.call(a);
  }
}
function Qt(s, t, e, o, i, n, a) {
  const l = i * n, c = new Float32Array(l), d = new Float32Array(l), r = 1 / Math.max(1, i - 1), h = 1 / Math.max(1, n - 1);
  for (let u = 0; u < n; u++) {
    const v = (u * h - 0.5) * 2;
    for (let p = 0; p < i; p++) {
      const g = u * i + p;
      if (!o[g]) continue;
      const f = (p * r - 0.5) * 2, m = Math.max(0, 1 - (f * f + v * v) * 0.55), x = Math.pow(Math.min(1, e[g] / a), 0.72);
      c[g] = Math.min(1, 0.44 * x + 0.32 * s[g] + 0.1 * t[g] + 0.2 * m);
    }
  }
  for (let u = 0; u < 2; u++) {
    const v = u === 0 ? c : d, p = u === 0 ? d : c;
    for (let g = 0; g < n; g++)
      for (let f = 0; f < i; f++) {
        const m = g * i + f;
        if (!o[m]) continue;
        let x = 0, b = 0;
        for (let y = -1; y <= 1; y++) {
          const w = g + y;
          if (!(w < 0 || w >= n))
            for (let A = -1; A <= 1; A++) {
              const C = f + A;
              if (C < 0 || C >= i) continue;
              const D = w * i + C;
              if (o[D]) {
                const R = A === 0 && y === 0 ? 2 : 1;
                x += v[D] * R, b += R;
              }
            }
        }
        p[m] = b > 0 ? x / b : v[m];
      }
  }
  return c;
}
function te(s, t) {
  const e = Math.sin(s * 127.1 + t * 311.7) * 43758.5453123;
  return e - Math.floor(e);
}
function Mt(s, t, e, o) {
  const i = { ...Rt, ...t }, { cols: n, rows: a, aspect: l, rgba: c } = s, d = n * a;
  i.autoKeyBackdrop && Kt(c, n, a, i.keyTolerance);
  const r = new Uint8Array(d), h = new Float32Array(d), u = new Float32Array(d), v = new Float32Array(d);
  let p = 0;
  for (let S = 0; S < d; S++) {
    const L = S * 4, T = c[L + 3];
    if (T < i.alphaThreshold) continue;
    r[S] = 1, p++;
    const E = c[L] / 255, P = c[L + 1] / 255, Y = c[L + 2] / 255;
    v[S] = T / 255, h[S] = 0.2126 * E + 0.7152 * P + 0.0722 * Y;
    const X = Math.max(E, P, Y), q = Math.min(E, P, Y);
    u[S] = X > 1e-3 ? (X - q) / X : 0;
  }
  if (p === 0)
    return {
      positions: new Float32Array([0, 0, 0.1, 0.04]),
      colors: new Float32Array([0.96, 0.91, 0.86, 0]),
      metrics: new Float32Array([1, 1, 0.5, 1]),
      count: 1,
      aspect: l,
      cols: n,
      rows: a,
      sourceKey: e
    };
  const g = new Float32Array(d), f = 1e6;
  for (let S = 0; S < a; S++)
    for (let L = 0; L < n; L++) {
      const T = S * n + L;
      r[T] ? L === 0 || S === 0 || L === n - 1 || S === a - 1 ? g[T] = 1 : g[T] = f : g[T] = 0;
    }
  for (let S = 1; S < a - 1; S++) {
    const L = S * n;
    for (let T = 1; T < n - 1; T++) {
      const E = L + T;
      if (!r[E]) continue;
      let P = g[E];
      P = Math.min(P, g[E - 1] + 1), P = Math.min(P, g[E - n] + 1), P = Math.min(P, g[E - n - 1] + 1.414), P = Math.min(P, g[E - n + 1] + 1.414), g[E] = P;
    }
  }
  let m = 1;
  for (let S = a - 2; S >= 1; S--) {
    const L = S * n;
    for (let T = n - 2; T >= 1; T--) {
      const E = L + T;
      if (!r[E]) continue;
      let P = g[E];
      P = Math.min(P, g[E + 1] + 1), P = Math.min(P, g[E + n] + 1), P = Math.min(P, g[E + n - 1] + 1.414), P = Math.min(P, g[E + n + 1] + 1.414), g[E] = P, P < f && P > m && (m = P);
    }
  }
  const x = new Float32Array(d), b = new Float32Array(d), y = new Float32Array(d), w = Math.max(4, Math.min(m, Math.max(n, a) * 0.24)), A = !o && i.depthMode === "depth-map" ? Qt(h, u, g, r, n, a, w) : null, C = Math.max(0, Math.min(1, i.depthMapStrength ?? 1));
  for (let S = 0; S < a; S++)
    for (let L = 0; L < n; L++) {
      const T = S * n + L;
      if (!r[T]) continue;
      let E = 0;
      if (L > 0 && L < n - 1 && S > 0 && S < a - 1) {
        const q = h[T - n - 1], Z = h[T - n], $ = h[T - n + 1], it = h[T - 1], _ = h[T + 1], J = h[T + n - 1], rt = h[T + n], st = h[T + n + 1], K = -q - 2 * it - J + $ + 2 * _ + st, ct = -q - 2 * Z - $ + J + 2 * rt + st;
        E = Math.min(1, Math.hypot(K, ct) * 0.75);
      }
      const P = Math.pow(Math.min(1, g[T] / w), 0.65);
      y[T] = P;
      const Y = i.depthMode === "depth-map" ? "sculpt" : i.depthMode, X = Jt(
        Y,
        h[T],
        u[T],
        P,
        E,
        v[T],
        i.depthScale
      );
      if (o) {
        const q = Math.max(0.02, o[T]), Z = Math.max(0.04, q * v[T] * i.depthScale);
        x[T] = X * (1 - C) + Z * C, b[T] = q;
      } else if (A) {
        const q = i.invertDepth ? 1 - A[T] : A[T];
        x[T] = Math.max(0.04, (0.04 + q * 0.96) * v[T] * i.depthScale), b[T] = q;
      } else
        x[T] = X, b[T] = Math.max(0, Math.min(1, X / Math.max(0.15, i.depthScale)));
    }
  const D = new Int32Array(p), R = new Float32Array(p);
  let k = 0;
  const I = 1 / Math.max(1, n - 1), z = 1 / Math.max(1, a - 1), O = !!o || i.depthMode === "depth-map";
  for (let S = 0; S < a; S++) {
    const L = (S * z - 0.5) * 2;
    for (let T = 0; T < n; T++) {
      const E = S * n + T;
      if (!r[E]) continue;
      const P = (T * I - 0.5) * 2, Y = Math.hypot(P, L), X = (Math.atan2(L, P) + Math.PI) / (2 * Math.PI), q = Math.floor(Y * 7.5), Z = O ? b[E] * 0.14 : 0, $ = q + X * 0.92 + h[E] * 0.06 + Z;
      D[k] = E, R[k] = $, k++;
    }
  }
  const G = new Int32Array(p);
  for (let S = 0; S < p; S++) G[S] = S;
  G.sort((S, L) => R[S] - R[L]);
  const F = new Float32Array(p * 4), W = new Float32Array(p * 4), U = new Float32Array(p * 4), V = 2 / Math.max(n, a), H = (n - 1) * 0.5, nt = (a - 1) * 0.5;
  for (let S = 0; S < p; S++) {
    const L = G[S], T = D[L], E = T % n, P = T / n | 0, Y = (E - H) * V, X = (nt - P) * V, q = x[T];
    let Z = 0;
    const $ = q;
    E > 0 && r[T - 1] && (Z += Math.max(0, x[T - 1] - $)), E < n - 1 && r[T + 1] && (Z += Math.max(0, x[T + 1] - $)), P > 0 && r[T - n] && (Z += Math.max(0, x[T - n] - $)), P < a - 1 && r[T + n] && (Z += Math.max(0, x[T + n] - $));
    const it = Math.max(0.52, 1 - Z * 0.72), _ = S * 4;
    F[_] = Y, F[_ + 1] = X, F[_ + 2] = q, F[_ + 3] = V;
    const J = T * 4;
    W[_] = c[J] / 255, W[_ + 1] = c[J + 1] / 255, W[_ + 2] = c[J + 2] / 255, W[_ + 3] = v[T], U[_] = it, U[_ + 1] = y[T], U[_ + 2] = te(E, P), U[_ + 3] = b[T];
  }
  return {
    positions: F,
    colors: W,
    metrics: U,
    count: p,
    aspect: l,
    cols: n,
    rows: a,
    sourceKey: e
  };
}
async function Et(s, t = {}) {
  var c;
  const e = { ...Rt, ...t }, o = Pt(s), i = !o.startsWith("canvas:nocache:"), n = `${o}::${jt(e)}`, a = i ? tt.get(n) : void 0;
  if (a)
    return tt.delete(n), tt.set(n, a), a;
  const l = await at(s);
  try {
    const d = $t(l.drawable, l.width, l.height, e.resolution), r = e.depthMap ? await vt(
      e.depthMap,
      d.cols,
      d.rows,
      e.depthChannel,
      e.invertDepth
    ) : null, h = Mt(d, e, o, r);
    if (i) {
      if (tt.size >= Xt) {
        const u = tt.keys().next().value;
        u !== void 0 && tt.delete(u);
      }
      tt.set(n, h);
    }
    return h;
  } finally {
    (c = l.cleanup) == null || c.call(l);
  }
}
function Fe() {
  tt.clear();
}
class ee {
  constructor() {
    M(this, "glCanvas", null);
    M(this, "gl", null);
    M(this, "clients", /* @__PURE__ */ new Set());
    M(this, "rafId", 0);
    M(this, "lastTime", 0);
    M(this, "smoothDt", 1 / 60);
    M(this, "maxDpr", 2);
    M(this, "visListenerAdded", !1);
    M(this, "isHighResource", typeof navigator > "u" ? !0 : (navigator.hardwareConcurrency ?? 4) >= 6);
    M(this, "tick", (t) => {
      if (this.rafId = 0, this.clients.size === 0 || typeof document < "u" && document.hidden)
        return;
      const e = Math.min(0.05, Math.max(1e-3, (t - this.lastTime) / 1e3));
      this.lastTime = t, this.smoothDt = this.smoothDt * 0.72 + e * 0.28;
      const o = this.smoothDt, i = Math.min(this.maxDpr, window.devicePixelRatio || 1);
      let n = 64, a = 64, l = !1;
      const c = [];
      for (const u of this.clients) {
        if (!u.isVisible || u.engine.getVoxelCount() === 0) continue;
        const v = !u.engine.paused, p = u.engine.consumeStaticRender();
        if (!v && !p) continue;
        const { width: g, height: f } = u.getLogicalSize();
        if (g < 2 || f < 2) continue;
        v && (l = !0);
        const m = Math.min(2048, Math.max(2, Math.round(g * i))), x = Math.min(2048, Math.max(2, Math.round(f * i)));
        m > n && (n = m), x > a && (a = x), c.push({ client: u, pw: m, ph: x });
      }
      if (c.length === 0)
        return;
      let d;
      try {
        d = this.ensureContext();
      } catch {
        return;
      }
      const r = this.glCanvas;
      (r.width < n || r.height < a) && (r.width = Math.min(2048, Math.max(r.width, n)), r.height = Math.min(2048, Math.max(r.height, a)));
      const h = r.height;
      for (const { client: u, pw: v, ph: p } of c) {
        u.engine.paused || u.engine.step(o), (u.canvas2d.width !== v || u.canvas2d.height !== p) && (u.canvas2d.width = v, u.canvas2d.height = p);
        const g = h - p;
        d.viewport(0, g, v, p), d.scissor(0, g, v, p), d.clearColor(0, 0, 0, 0), d.clear(d.COLOR_BUFFER_BIT | d.DEPTH_BUFFER_BIT), u.engine.renderToGL(d, v, p, i), u.ctx2d.clearRect(0, 0, v, p), u.ctx2d.drawImage(r, 0, 0, v, p, 0, 0, v, p);
      }
      l && (this.rafId = requestAnimationFrame(this.tick));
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
      powerPreference: "default"
    });
    if (!e)
      throw new Error("WebGL2 is required for WebVoxelEngine.");
    return e.enable(e.SCISSOR_TEST), e.enable(e.DEPTH_TEST), e.depthFunc(e.LEQUAL), e.enable(e.CULL_FACE), e.cullFace(e.BACK), e.enable(e.BLEND), e.blendFunc(e.ONE, e.ONE_MINUS_SRC_ALPHA), this.glCanvas = t, this.gl = e, e;
  }
  ensureVisListener() {
    this.visListenerAdded || typeof document > "u" || (this.visListenerAdded = !0, document.addEventListener("visibilitychange", () => {
      document.hidden ? this.rafId && (cancelAnimationFrame(this.rafId), this.rafId = 0) : this.wake();
    }));
  }
  setMaxDpr(t) {
    const e = Math.max(1, Math.min(2, Number(t) || 2));
    e !== this.maxDpr && (this.maxDpr = e, this.wake());
  }
  wake() {
    this.rafId || this.clients.size === 0 || typeof document < "u" && document.hidden || (this.lastTime = performance.now(), this.rafId = requestAnimationFrame(this.tick));
  }
  register(t) {
    this.ensureVisListener(), this.clients.add(t), this.wake();
  }
  unregister(t) {
    this.clients.delete(t), this.clients.size === 0 && this.rafId && (cancelAnimationFrame(this.rafId), this.rafId = 0);
  }
}
const j = new ee();
class ie {
  constructor(t = 48) {
    M(this, "size");
    M(this, "count");
    M(this, "vx");
    M(this, "vy");
    M(this, "vx0");
    M(this, "vy0");
    M(this, "div");
    M(this, "p");
    M(this, "curl");
    M(this, "wave");
    M(this, "waveVel");
    M(this, "outVx");
    M(this, "outVy");
    M(this, "outWave");
    M(this, "outCurl");
    M(this, "time", 0);
    this.size = t, this.count = t * t, this.vx = new Float32Array(this.count), this.vy = new Float32Array(this.count), this.vx0 = new Float32Array(this.count), this.vy0 = new Float32Array(this.count), this.div = new Float32Array(this.count), this.p = new Float32Array(this.count), this.curl = new Float32Array(this.count), this.wave = new Float32Array(this.count), this.waveVel = new Float32Array(this.count), this.outVx = new Float32Array(this.count), this.outVy = new Float32Array(this.count), this.outWave = new Float32Array(this.count), this.outCurl = new Float32Array(this.count);
  }
  reset() {
    this.vx.fill(0), this.vy.fill(0), this.vx0.fill(0), this.vy0.fill(0), this.div.fill(0), this.p.fill(0), this.curl.fill(0), this.wave.fill(0), this.waveVel.fill(0), this.outVx.fill(0), this.outVy.fill(0), this.outWave.fill(0), this.outCurl.fill(0);
  }
  /** Inject directional pointer stir impulse + subtle surface wave at normalized [0..1] coords. */
  splat(t, e, o, i, n = 0.14, a = 1) {
    const l = this.size, c = t * (l - 1), d = e * (l - 1), r = Math.max(2, n * l), h = r * r, u = Math.max(1, Math.floor(c - r)), v = Math.min(l - 2, Math.ceil(c + r)), p = Math.max(1, Math.floor(d - r)), g = Math.min(l - 2, Math.ceil(d + r)), f = Math.hypot(o, i), m = Math.max(-2.6, Math.min(2.6, o * a)), x = Math.max(-2.6, Math.min(2.6, i * a));
    for (let b = p; b <= g; b++) {
      const y = b - d, w = b * l;
      for (let A = u; A <= v; A++) {
        const C = A - c, D = C * C + y * y;
        if (D >= h) continue;
        const R = Math.exp(-D * 2.8 / h), k = w + A;
        this.vx[k] += m * R, this.vy[k] += x * R, this.waveVel[k] += Math.min(1.4, f * 0.42 + 0.15) * a * R;
      }
    }
  }
  /** Apply swirling tangential vortex around (u, v) — used for hold-to-vortex interaction. */
  vortex(t, e, o = 0.28, i = 1, n = !1) {
    const a = this.size, l = t * (a - 1), c = e * (a - 1), d = Math.max(3, o * a), r = d * d, h = n ? -1 : 1, u = Math.max(1, Math.floor(l - d)), v = Math.min(a - 2, Math.ceil(l + d)), p = Math.max(1, Math.floor(c - d)), g = Math.min(a - 2, Math.ceil(c + d));
    for (let f = p; f <= g; f++) {
      const m = f - c, x = f * a;
      for (let b = u; b <= v; b++) {
        const y = b - l, w = y * y + m * m;
        if (w >= r || w < 1e-4) continue;
        const A = Math.sqrt(w), C = Math.exp(-w * 2.2 / r), D = -m / A * h, R = y / A * h, k = -0.18, I = y / A * k, z = m / A * k, O = x + b;
        this.vx[O] += (D + I) * i * C, this.vy[O] += (R + z) * i * C, this.waveVel[O] += 0.25 * i * C;
      }
    }
  }
  /** Radial liquid bloom ripple + crest impulse at (u, v). */
  bloom(t, e, o = 1) {
    const i = this.size, n = t * (i - 1), a = e * (i - 1), l = 0.34 * i, c = l * l, d = Math.max(1, Math.floor(n - l)), r = Math.min(i - 2, Math.ceil(n + l)), h = Math.max(1, Math.floor(a - l)), u = Math.min(i - 2, Math.ceil(a + l));
    for (let v = h; v <= u; v++) {
      const p = v - a, g = v * i;
      for (let f = d; f <= r; f++) {
        const m = f - n, x = m * m + p * p;
        if (x >= c) continue;
        const b = Math.sqrt(x) + 1e-3, y = Math.exp(-x * 2.4 / c), w = g + f;
        this.vx[w] += m / b * 1.45 * o * y, this.vy[w] += p / b * 1.45 * o * y, this.waveVel[w] += 1.6 * o * y;
      }
    }
  }
  step(t, e) {
    if (t <= 1e-5) return;
    const o = Math.min(0.033, Math.max(5e-4, t)), i = o * (0.38 + e.flowSpeed * 0.62);
    this.time += i, this.injectIdleFlow(i, e.flowSpeed, e.vortexBias ?? 0), this.applyVorticity(i, e.swirl);
    const n = (0.45 + e.viscosity * 1.45) * (1.28 - e.linger * 0.85), a = Math.exp(-o * n);
    this.advectVelocity(i, a), this.project(6), this.stepWaveField(o, e.flowSpeed, e.linger);
    const c = 2.6 + (1 - Math.max(0, Math.min(1, e.smoothness ?? 0.78))) * 14, d = 1 - Math.exp(-o * c), r = this.count;
    for (let h = 0; h < r; h++)
      this.outVx[h] += (this.vx[h] - this.outVx[h]) * d, this.outVy[h] += (this.vy[h] - this.outVy[h]) * d, this.outWave[h] += (this.wave[h] - this.outWave[h]) * d, this.outCurl[h] += (this.curl[h] - this.outCurl[h]) * d;
  }
  injectIdleFlow(t, e, o) {
    if (e <= 1e-3 && o <= 1e-3) return;
    const i = this.size, n = this.time * 0.65, a = e * 0.48 * t;
    for (let l = 1; l < i - 1; l++) {
      const c = l / (i - 1), d = c - 0.5, r = l * i;
      for (let h = 1; h < i - 1; h++) {
        const u = h / (i - 1), v = u - 0.5, p = u * 4.4 + n * 0.9, g = c * 4.4 - n * 0.7, f = Math.sin(g) * 0.65 + Math.cos(u * 2.7 + c * 3.1 + n * 1.15) * 0.35, m = Math.cos(p) * 0.65 + Math.sin(u * 3.3 - c * 2.5 - n * 0.95) * 0.35, x = r + h;
        if (this.vx[x] += f * a, this.vy[x] += m * a, o > 0.01) {
          const b = v * v + d * d + 0.04, y = o * t * 0.55 / Math.sqrt(b);
          this.vx[x] += -d * y, this.vy[x] += v * y;
        }
      }
    }
  }
  applyVorticity(t, e) {
    const o = this.size, i = this.curl, n = this.vx, a = this.vy;
    for (let c = 1; c < o - 1; c++) {
      const d = c * o;
      for (let r = 1; r < o - 1; r++) {
        const h = d + r, u = (a[h + 1] - a[h - 1]) * 0.5, v = (n[h + o] - n[h - o]) * 0.5;
        i[h] = u - v;
      }
    }
    const l = e * 1.85 * t;
    if (!(l <= 1e-4))
      for (let c = 2; c < o - 2; c++) {
        const d = c * o;
        for (let r = 2; r < o - 2; r++) {
          const h = d + r, u = (Math.abs(i[h + 1]) - Math.abs(i[h - 1])) * 0.5, v = (Math.abs(i[h + o]) - Math.abs(i[h - o])) * 0.5, p = Math.hypot(u, v) + 1e-5, g = u / p, f = v / p, m = i[h];
          n[h] += f * m * l, a[h] -= g * m * l;
        }
      }
  }
  advectVelocity(t, e) {
    const o = this.size, i = t * (o - 2) * 0.45, n = o - 1.001;
    this.vx0.set(this.vx), this.vy0.set(this.vy);
    for (let a = 1; a < o - 1; a++) {
      const l = a * o;
      for (let c = 1; c < o - 1; c++) {
        const d = l + c;
        let r = c - i * this.vx0[d], h = a - i * this.vy0[d];
        r < 0.5 ? r = 0.5 : r > n && (r = n), h < 0.5 ? h = 0.5 : h > n && (h = n);
        const u = r | 0, v = h | 0, p = u + 1, g = v + 1, f = r - u, m = 1 - f, x = h - v, b = 1 - x, y = v * o, w = g * o, A = m * (b * this.vx0[y + u] + x * this.vx0[w + u]) + f * (b * this.vx0[y + p] + x * this.vx0[w + p]), C = m * (b * this.vy0[y + u] + x * this.vy0[w + u]) + f * (b * this.vy0[y + p] + x * this.vy0[w + p]);
        this.vx[d] = Math.max(-3, Math.min(3, A * e)), this.vy[d] = Math.max(-3, Math.min(3, C * e));
      }
    }
    this.setBoundaryZero(this.vx), this.setBoundaryZero(this.vy);
  }
  project(t) {
    const e = this.size, o = this.vx, i = this.vy, n = this.div, a = this.p;
    for (let l = 1; l < e - 1; l++) {
      const c = l * e;
      for (let d = 1; d < e - 1; d++) {
        const r = c + d;
        n[r] = -0.5 * (o[r + 1] - o[r - 1] + i[r + e] - i[r - e]), a[r] = 0;
      }
    }
    this.setBoundaryZero(n), this.setBoundaryZero(a);
    for (let l = 0; l < t; l++) {
      for (let c = 1; c < e - 1; c++) {
        const d = c * e;
        for (let r = 1; r < e - 1; r++) {
          const h = d + r;
          a[h] = (n[h] + a[h - 1] + a[h + 1] + a[h - e] + a[h + e]) * 0.25;
        }
      }
      this.setBoundaryZero(a);
    }
    for (let l = 1; l < e - 1; l++) {
      const c = l * e;
      for (let d = 1; d < e - 1; d++) {
        const r = c + d;
        o[r] -= 0.5 * (a[r + 1] - a[r - 1]), i[r] -= 0.5 * (a[r + e] - a[r - e]);
      }
    }
    this.setBoundaryZero(o), this.setBoundaryZero(i);
  }
  stepWaveField(t, e, o) {
    const i = this.size, n = this.wave, a = this.waveVel, l = 4.6, c = Math.exp(-t * (0.65 + (1 - o) * 2.4)), d = this.time * 0.55;
    for (let r = 1; r < i - 1; r++) {
      const h = r * i, u = r / (i - 1);
      for (let v = 1; v < i - 1; v++) {
        const p = h + v, g = n[p - 1] + n[p + 1] + n[p - i] + n[p + i] - 4 * n[p], f = v / (i - 1), m = Math.sin(f * 4.4 + u * 3.2 + d * 1.1) * Math.cos(u * 3.8 - d * 0.85) * e * 0.12, x = g * l + (m - n[p]) * 1.45;
        a[p] = (a[p] + x * t) * c;
      }
    }
    for (let r = 1; r < i - 1; r++) {
      const h = r * i;
      for (let u = 1; u < i - 1; u++) {
        const v = h + u;
        n[v] = Math.max(-1.4, Math.min(1.4, n[v] + a[v] * t));
      }
    }
  }
  setBoundaryZero(t) {
    const e = this.size, o = e - 1;
    for (let i = 0; i < e; i++)
      t[i] = 0, t[o * e + i] = 0, t[i * e] = 0, t[i * e + o] = 0;
  }
  /**
   * Pack smoothed (vx, vy, wave, curl) into high-precision Float32 RGBA [0..1]
   * centered at 0.5 for RGBA16F WebGL2 upload (eliminates 8-bit stair-stepping on slow silk waves).
   */
  packToFloatRGBA(t) {
    const e = this.count, o = this.outVx, i = this.outVy, n = this.outWave, a = this.outCurl, l = 78 / 255, c = 72 / 255, d = 92 / 255;
    for (let r = 0; r < e; r++) {
      const h = r * 4, u = 0.5 + o[r] * l, v = 0.5 + i[r] * l, p = 0.5 + n[r] * c, g = 0.5 + a[r] * d;
      t[h] = u < 0 ? 0 : u > 1 ? 1 : u, t[h + 1] = v < 0 ? 0 : v > 1 ? 1 : v, t[h + 2] = p < 0 ? 0 : p > 1 ? 1 : p, t[h + 3] = g < 0 ? 0 : g > 1 ? 1 : g;
    }
  }
  /**
   * Pack smoothed (vx, vy, wave, curl) into an RGBA8 buffer [0..255] with 128 = 0.0
   * fallback when half-float texture upload is unavailable.
   */
  packToRGBA8(t) {
    const e = this.count, o = this.outVx, i = this.outVy, n = this.outWave, a = this.outCurl;
    for (let l = 0; l < e; l++) {
      const c = l * 4, d = Math.round(128 + o[l] * 78), r = Math.round(128 + i[l] * 78), h = Math.round(128 + n[l] * 72), u = Math.round(128 + a[l] * 92);
      t[c] = d < 0 ? 0 : d > 255 ? 255 : d, t[c + 1] = r < 0 ? 0 : r > 255 ? 255 : r, t[c + 2] = h < 0 ? 0 : h > 255 ? 255 : h, t[c + 3] = u < 0 ? 0 : u > 255 ? 255 : u;
    }
  }
  /** Bilinear CPU sampler at normalized [0..1] coords for stardust motes. */
  sample(t, e) {
    const o = this.size, i = Math.max(0, Math.min(o - 1.001, t * (o - 1))), n = Math.max(0, Math.min(o - 1.001, e * (o - 1))), a = i | 0, l = n | 0, c = a + 1, d = l + 1, r = i - a, h = n - l, u = l * o, v = d * o, p = u + a, g = u + c, f = v + a, m = v + c, x = (1 - r) * (1 - h), b = r * (1 - h), y = (1 - r) * h, w = r * h;
    return {
      vx: this.outVx[p] * x + this.outVx[g] * b + this.outVx[f] * y + this.outVx[m] * w,
      vy: this.outVy[p] * x + this.outVy[g] * b + this.outVy[f] * y + this.outVy[m] * w,
      wave: this.outWave[p] * x + this.outWave[g] * b + this.outWave[f] * y + this.outWave[m] * w
    };
  }
}
const Re = [
  { id: "oracle-serif", label: "Oracle Serif", cellSpec: "7×9 pixel serif" },
  { id: "pixel-grotesk", label: "Pixel Grotesk", cellSpec: "5×7 neo-grotesk" },
  { id: "arcade-bold", label: "Arcade Bold", cellSpec: "7×7 chunky display" },
  { id: "silkscreen", label: "Silkscreen", cellSpec: "Pixel-snapped font" }
], yt = [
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
], se = {
  font: "oracle-serif",
  palette: "oracle-gold",
  pixelScale: 2,
  letterSpacing: 1,
  lineSpacing: 3,
  padding: 2,
  depthMode: "sculpt",
  depthScale: 1
}, oe = {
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
}, ne = {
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
}, ae = {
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
}, re = {
  "oracle-serif": oe,
  "pixel-grotesk": ne,
  "arcade-bold": ae
};
function Lt(s, t, e) {
  const i = (yt.find((h) => h.id === s) ?? yt[0]).stops, a = Math.max(0, Math.min(1, e * 0.72 + t * 0.28)) * (i.length - 1), l = Math.min(i.length - 2, Math.floor(a)), c = a - l, d = i[l], r = i[l + 1];
  return [
    Math.round(d[0] + (r[0] - d[0]) * c),
    Math.round(d[1] + (r[1] - d[1]) * c),
    Math.round(d[2] + (r[2] - d[2]) * c)
  ];
}
function he(s, t) {
  if (s.glyphs[t]) return s.glyphs[t];
  const e = t.toUpperCase();
  return s.glyphs[e] ? s.glyphs[e] : s.glyphs[" "] ?? Array.from({ length: s.height }, () => ".".repeat(s.width));
}
function lt(s, t, e) {
  const o = re[e], n = s.replace(/\\n/g, `
`).split(`
`).slice(0, 6).map((f) => f.length > 0 ? f : " "), a = Math.max(1, Math.min(3, Math.round(t.pixelScale))), l = Math.max(0, Math.min(4, Math.round(t.letterSpacing))), c = Math.max(1, Math.min(8, Math.round(t.lineSpacing))), d = Math.max(1, Math.min(6, Math.round(t.padding))), r = n.map(
    (f) => Math.max(1, f.length * o.width + Math.max(0, f.length - 1) * l)
  ), h = Math.max(...r), u = n.length * o.height + Math.max(0, n.length - 1) * c, v = h * a + d * 2, p = u * a + d * 2, g = new Uint8ClampedArray(v * p * 4);
  for (let f = 0; f < n.length; f++) {
    const m = n[f], x = r[f], b = Math.floor((h - x) * 0.5), y = f * (o.height + c);
    for (let w = 0; w < m.length; w++) {
      const A = he(o, m[w]), C = b + w * (o.width + l);
      for (let D = 0; D < o.height; D++) {
        const R = A[D] ?? "";
        for (let k = 0; k < o.width; k++)
          if (R[k] === "#")
            for (let I = 0; I < a; I++) {
              const z = d + (y + D) * a + I;
              if (z < 0 || z >= p) continue;
              const O = z / Math.max(1, p - 1);
              for (let G = 0; G < a; G++) {
                const F = d + (C + k) * a + G;
                if (F < 0 || F >= v) continue;
                const W = F / Math.max(1, v - 1), [U, B, V] = Lt(t.palette, W, O), H = (z * v + F) * 4;
                g[H] = U, g[H + 1] = B, g[H + 2] = V, g[H + 3] = 255;
              }
            }
      }
    }
  }
  return {
    cols: v,
    rows: p,
    aspect: v / Math.max(1, p),
    rgba: g
  };
}
function le(s, t) {
  if (!(typeof document < "u" && typeof document.fonts < "u" && Array.from(document.fonts).some((f) => f.family.toLowerCase().includes("silkscreen") && f.status === "loaded")) || typeof document > "u")
    return lt(s, t, "pixel-grotesk");
  const i = s.replace(/\\n/g, `
`).split(`
`).slice(0, 6).map((f) => f.length > 0 ? f : " "), a = 10 * Math.max(1, Math.min(3, Math.round(t.pixelScale))), l = Math.round(a * 1.25), c = Math.max(2, t.padding), d = document.createElement("canvas"), r = d.getContext("2d", { willReadFrequently: !0 });
  if (!r) return lt(s, t, "pixel-grotesk");
  r.font = `400 ${a}px "Silkscreen", monospace`;
  const h = Math.max(16, ...i.map((f) => Math.ceil(r.measureText(f).width))), u = Math.min(144, h + c * 2), v = Math.min(120, i.length * l + c * 2);
  d.width = u, d.height = v, r.imageSmoothingEnabled = !1, r.font = `400 ${a}px "Silkscreen", monospace`, r.textBaseline = "top", r.textAlign = "center", r.fillStyle = "#ffffff", r.clearRect(0, 0, u, v);
  for (let f = 0; f < i.length; f++)
    r.fillText(i[f], Math.round(u * 0.5), c + f * l);
  const p = r.getImageData(0, 0, u, v).data;
  let g = 0;
  for (let f = 0; f < v; f++) {
    const m = f / Math.max(1, v - 1);
    for (let x = 0; x < u; x++) {
      const b = (f * u + x) * 4;
      if (p[b + 3] >= 115) {
        g++;
        const y = x / Math.max(1, u - 1), [w, A, C] = Lt(t.palette, y, m);
        p[b] = w, p[b + 1] = A, p[b + 2] = C, p[b + 3] = 255;
      } else
        p[b + 3] = 0;
    }
  }
  return g === 0 ? lt(s, t, "pixel-grotesk") : {
    cols: u,
    rows: v,
    aspect: u / Math.max(1, v),
    rgba: p
  };
}
function Vt(s, t = {}) {
  const e = { ...se, ...t }, o = (s && s.trim().length > 0 ? s : `KNOW
THYSELF`).slice(0, 120), i = e.font === "silkscreen" ? le(o, e) : lt(o, e, e.font), n = `text:${e.font}:${e.palette}:${e.pixelScale}:${e.letterSpacing}:${o}`;
  return { grid: i, opts: e, sourceKey: n };
}
function ce(s, t = {}, e, o = !1) {
  const { grid: i, opts: n, sourceKey: a } = Vt(s, t);
  return Mt(
    i,
    {
      resolution: Math.max(i.cols, i.rows),
      alphaThreshold: 24,
      depthMode: n.depthMode,
      autoKeyBackdrop: !1,
      keyTolerance: 28,
      depthScale: n.depthScale,
      invertDepth: o
    },
    a,
    e
  );
}
const wt = {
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
  motionWake: 0.75,
  depthElevation: 0,
  invertDepth: !1,
  depthChannel: "luma",
  depthMapStrength: 1,
  depthAnimation: "parallax-wave",
  zMotion: 0.85,
  animationSpeed: 0.75,
  smoothness: 0.78,
  quality: "auto"
}, gt = {
  "liquid-silk": {
    id: "liquid-silk",
    label: "Liquid Silk",
    tagline: "Laminar silk waves, velvety wake & gilded specular sheen",
    settings: {
      preset: "liquid-silk",
      flowSpeed: 0.68,
      flowAmplitude: 0.64,
      swirl: 0.44,
      viscosity: 0.78,
      linger: 0.82,
      specular: 0.74,
      tiltStrength: 0.62,
      stardust: 0.35,
      morphDuration: 1.55
    }
  },
  flowstate: {
    id: "flowstate",
    label: "Flowstate",
    tagline: "Deep Navier-Stokes curls, glowing crests & lingering eddies",
    settings: {
      preset: "flowstate",
      flowSpeed: 0.94,
      flowAmplitude: 0.98,
      swirl: 0.82,
      viscosity: 0.62,
      linger: 0.9,
      specular: 0.82,
      tiltStrength: 0.76,
      stardust: 0.64,
      morphDuration: 1.7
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
}, Pe = Object.values(gt), ue = `#version 300 es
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
uniform float uDepthElevation;
uniform float uZMotion;
uniform float uDepthAnimMode;

out vec3 vColor;
out float vAlpha;
out vec3 vNormal;
out vec3 vViewPos;
out float vAo;
out float vFaceTag;
out float vEnergy;
out float vMorphGlow;
out float vDepth;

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

  // Liquid morph ribbon arc: lifts in 3D Z and curls organically mid-flight
  float depthNorm = clamp(meta.w, 0.0, 1.0);
  float arc = sin(3.14159265 * localT) * uMorphActive;
  vec2 ribbonOffset = morphCurl(posZ.xy, uTime * 0.55, meta.z) * arc * 0.28;
  float arcLift = arc * (0.36 + (depthNorm - 0.45) * 0.34 * uZMotion);

  vec2 baseXY = posZ.xy + ribbonOffset;

  // Sample 2D Navier-Stokes + wave texture (normalized UV in [0..1])
  vec2 uv = clamp(baseXY * 0.5 / max(vec2(0.35), uExtentScale) + 0.5, 0.01, 0.99);
  vec4 fluid = texture(uFluidTex, uv);
  vec2 fVel = (fluid.rg - 0.5) * 2.4;
  float fWave = (fluid.b - 0.5) * 2.0;
  float fCurl = (fluid.a - 0.5) * 2.0;

  float speed = length(fVel);
  float amp = uFlowAmplitude;

  // Radial bloom ripple wave
  float bloomDist = length(uv - uBloomCenter);
  float bloomRing = exp(-pow((bloomDist - (1.0 - uBloomPulse) * 0.65) * 7.5, 2.0)) * uBloomPulse;

  // 3rd-dimension animation modes utilizing per-voxel Z depth strata (spatially coherent, calm phase)
  float zMotion = clamp(uZMotion, 0.0, 2.2);
  float elev = clamp(uDepthElevation, 0.0, 1.5);
  float elevMix = clamp(elev, 0.0, 1.0);
  float coherentOffset = meta.z * 0.24;
  float breath = sin(uTime * 0.85 + baseXY.x * 2.1 + baseXY.y * 1.7 + coherentOffset) * (0.014 * amp);

  float zAnim = fWave * 0.13 * amp + breath;
  vec2 xyDepthOffset = vec2(0.0);
  float bloomZBoost = bloomRing * 0.15;

  if (uDepthAnimMode >= 0.5 && uDepthAnimMode < 1.5) {
    // Floating 3D: calm out-of-phase buoyant suspension across Z depth strata
    float phase = uTime * 0.85 + depthNorm * 3.8 + coherentOffset;
    zAnim = sin(phase) * (0.095 * zMotion) + fWave * (0.14 * amp * (0.4 + 0.6 * zMotion));
    xyDepthOffset = vec2(cos(phase * 0.7), sin(phase * 0.85)) * (0.011 * (0.3 + depthNorm) * zMotion);
    bloomZBoost = bloomRing * (0.18 + 0.15 * depthNorm);
  } else if (uDepthAnimMode >= 1.5 && uDepthAnimMode < 2.5) {
    // Parallax Wave: 3D Navier-Stokes fluid wave traveling through Z depth strata
    float strataWave = sin(uTime * 0.95 + baseXY.x * 2.2 - depthNorm * 3.2) * (0.055 * zMotion);
    zAnim = fWave * (0.18 * amp * (0.45 + 0.55 * zMotion)) + fCurl * (0.09 * (depthNorm - 0.3) * zMotion) + strataWave + breath;
    xyDepthOffset = fVel * (0.02 * amp * (depthNorm - 0.25) * zMotion);
    bloomZBoost = bloomRing * (0.18 + 0.2 * depthNorm);
  } else if (uDepthAnimMode >= 2.5 && uDepthAnimMode < 3.5) {
    // Z-Ripple Pulse: smooth radial 3D pressure waves in Z + volumetric bloom lift
    float rDist = length(baseXY);
    float pulse = sin(rDist * 4.4 - uTime * 1.5 + depthNorm * 2.8) * (0.12 * zMotion);
    zAnim = pulse + fWave * (0.14 * amp);
    bloomZBoost = bloomRing * (0.24 + 0.22 * depthNorm);
  } else if (uDepthAnimMode >= 3.5) {
    // Strata Orbit: foreground/midground/background layers orbital counter-glide in 3D space
    float orbitAng = uTime * 0.72 + depthNorm * 3.14159;
    float stratum = (depthNorm - 0.45) * zMotion;
    xyDepthOffset = vec2(cos(orbitAng), sin(orbitAng * 1.1)) * (0.048 * stratum);
    zAnim = sin(orbitAng + baseXY.y * 1.6) * (0.1 * zMotion) + fWave * (0.13 * amp);
    bloomZBoost = bloomRing * (0.2 + 0.18 * depthNorm);
  }

  vec2 liquidXY = baseXY + fVel * (0.038 * amp) + xyDepthOffset;

  float cell = posZ.w;
  float xyScale = cell * max(0.35, 1.0 - uGap) * (1.0 + arc * 0.2 + bloomRing * 0.12);
  float zBase = (posZ.z - 0.35) * uDepthScale * elev * 0.78 + (zAnim + bloomZBoost + arcLift) * elevMix;
  float columnH = max(0.035, (posZ.z * uDepthScale + 0.03) * 0.34 + (zAnim + bloomZBoost + arcLift) * (1.0 - elevMix));
  float blockH = max(0.045, cell * 1.55 + posZ.z * 0.14 * uDepthScale + bloomRing * 0.08);
  float heightScale = mix(columnH, blockH, elevMix);

  // Smooth liquid surface tilt based on velocity & curl so specular highlights glide across surfaces
  float tiltX = clamp(-fVel.y * 0.16 * amp - fCurl * 0.07 * amp, -0.30, 0.30);
  float tiltY = clamp(fVel.x * 0.16 * amp + fCurl * 0.07 * amp, -0.30, 0.30);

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

  vec3 worldCenter = vec3(liquidXY, zBase);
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
  vDepth = depthNorm;

  gl_Position = uViewProj * vec4(worldPos, 1.0);
}
`, de = `#version 300 es
precision highp float;

in vec3 vColor;
in float vAlpha;
in vec3 vNormal;
in vec3 vViewPos;
in float vAo;
in float vFaceTag;
in float vEnergy;
in float vMorphGlow;
in float vDepth;

uniform float uSpecular;
uniform float uTime;

out vec4 fragColor;

void main() {
  if (vAlpha < 0.02) discard;

  vec3 N = normalize(vNormal);
  vec3 V = normalize(vec3(0.0, 0.0, 5.45) - vViewPos);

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
  float depthShade = mix(0.86, 1.06, clamp(vDepth, 0.0, 1.0));
  vec3 depthTint = mix(vec3(0.86, 0.84, 1.02), vec3(1.03, 1.01, 0.98), clamp(vDepth, 0.0, 1.0));
  vec3 lit = albedo * depthTint * depthShade * (keyLight + rimLight) * mix(0.68, 1.0, vAo);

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
`, fe = `#version 300 es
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
  float zVol = mix(-0.18, 0.48, fract(aMote.w * 3.7));
  vec3 pos = uModelRot * vec3(aMote.xy, zVol + 0.06 * sin(uTime * 1.5 + aMote.w * 6.283));
  gl_Position = uViewProj * vec4(pos, 1.0);
  float twinkle = 0.55 + 0.45 * sin(uTime * 2.2 + aMote.w * 6.283);
  gl_PointSize = aMote.z * uPixelRatio * (0.85 + 0.35 * twinkle);
  vColor = aMoteColor;
  vAlpha = uMoteAlpha * twinkle;
}
`, pe = `#version 300 es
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
function me(s, t, e, o, i, n, a, l, c) {
  const d = o - s, r = i - t, h = n - e, u = a - s, v = l - t, p = c - e;
  let g = r * p - h * v, f = h * u - d * p, m = d * v - r * u;
  const x = Math.hypot(g, f, m) || 1;
  return [g / x, f / x, m / x];
}
function ht(s, t, e = 0) {
  const o = [], i = [], n = (p, g, f, m, x, b, y) => {
    const w = o.length / 7;
    return o.push(p, g, f, m, x, b, y), w;
  }, a = (p, g, f, m, x) => {
    const [b, y, w] = me(p[0], p[1], p[2], g[0], g[1], g[2], f[0], f[1], f[2]), A = n(p[0], p[1], p[2], b, y, w, x), C = n(g[0], g[1], g[2], b, y, w, x), D = n(f[0], f[1], f[2], b, y, w, x), R = n(m[0], m[1], m[2], b, y, w, x);
    i.push(A, C, D, A, D, R);
  }, l = s.length;
  for (let p = 0; p < l - 1; p++) {
    const g = s[p], f = s[p + 1], m = g.pts.length, b = p === l - 2 && l >= 3 ? 0.55 : 0;
    for (let y = 0; y < m; y++) {
      const w = (y + 1) % m, A = [g.pts[y][0], g.pts[y][1], g.z], C = [g.pts[w][0], g.pts[w][1], g.z], D = [f.pts[w][0], f.pts[w][1], f.z], R = [f.pts[y][0], f.pts[y][1], f.z];
      a(A, C, D, R, b);
    }
  }
  const c = s[l - 1], d = c.pts.length, r = n(0, 0, t + e, 0, 0, 1, 1);
  for (let p = 0; p < d; p++) {
    const g = c.pts[p];
    let f = 0, m = 0, x = 1;
    if (e > 1e-3) {
      const b = Math.hypot(g[0], g[1], 1.3) || 1;
      f = g[0] * 0.45 / b, m = g[1] * 0.45 / b, x = 1.3 / b;
    }
    n(g[0], g[1], c.z, f, m, x, 1);
  }
  for (let p = 0; p < d; p++) {
    const g = r + 1 + p, f = r + 1 + (p + 1) % d;
    i.push(r, g, f);
  }
  const h = s[0], u = h.pts.length, v = n(0, 0, h.z, 0, 0, -1, 0);
  for (let p = 0; p < u; p++) {
    const g = h.pts[p];
    n(g[0], g[1], h.z, 0, 0, -1, 0);
  }
  for (let p = 0; p < u; p++) {
    const g = v + 1 + p, f = v + 1 + (p + 1) % u;
    i.push(v, f, g);
  }
  return {
    vertices: new Float32Array(o),
    indices: new Uint16Array(i),
    indexCount: i.length
  };
}
function Q(s, t) {
  const e = s, o = s - t;
  return [
    [o, -e],
    [e, -o],
    [e, o],
    [o, e],
    [-o, e],
    [-e, o],
    [-e, -o],
    [-o, -e]
  ];
}
function dt(s) {
  const t = [];
  for (let e = 0; e < 8; e++) {
    const o = e / 8 * Math.PI * 2 + Math.PI / 8;
    t.push([Math.cos(o) * s, Math.sin(o) * s]);
  }
  return t;
}
const At = /* @__PURE__ */ new Map();
function ve(s) {
  const t = At.get(s);
  if (t) return t;
  let e;
  switch (s) {
    case "bevel":
      e = ht(
        [
          { pts: Q(0.49, 0.08), z: 0 },
          { pts: Q(0.5, 0.09), z: 0.82 },
          { pts: Q(0.36, 0.08), z: 1 }
        ],
        1,
        0.02
      );
      break;
    case "pill":
      e = ht(
        [
          { pts: dt(0.46), z: 0 },
          { pts: dt(0.48), z: 0.78 },
          { pts: dt(0.32), z: 0.96 }
        ],
        1,
        0.09
      );
      break;
    case "tile":
      e = ht(
        [
          { pts: Q(0.51, 0.05), z: 0 },
          { pts: Q(0.52, 0.06), z: 0.72 },
          { pts: Q(0.42, 0.06), z: 0.86 }
        ],
        0.86,
        0
      );
      break;
    case "cube":
      e = ht(
        [
          { pts: Q(0.48, 0.025), z: 0 },
          { pts: Q(0.48, 0.025), z: 0.94 },
          { pts: Q(0.44, 0.025), z: 1 }
        ],
        1,
        0
      );
      break;
  }
  return At.set(s, e), e;
}
function ge(s) {
  switch (s) {
    case "relief":
      return 0;
    case "floating":
      return 1;
    case "parallax-wave":
      return 2;
    case "z-ripple":
      return 3;
    case "strata-orbit":
      return 4;
  }
}
const Tt = /* @__PURE__ */ new WeakMap();
function Ct(s, t, e) {
  const o = s.createShader(t);
  if (!o) throw new Error("WebGL2 failed to create shader.");
  if (s.shaderSource(o, e), s.compileShader(o), !s.getShaderParameter(o, s.COMPILE_STATUS)) {
    const i = s.getShaderInfoLog(o) ?? "unknown error";
    throw s.deleteShader(o), new Error(`Shader compile error: ${i}`);
  }
  return o;
}
function St(s, t, e) {
  const o = Ct(s, s.VERTEX_SHADER, t), i = Ct(s, s.FRAGMENT_SHADER, e), n = s.createProgram();
  if (!n) throw new Error("WebGL2 failed to create program.");
  if (s.attachShader(n, o), s.attachShader(n, i), s.linkProgram(n), s.deleteShader(o), s.deleteShader(i), !s.getProgramParameter(n, s.LINK_STATUS)) {
    const a = s.getProgramInfoLog(n) ?? "unknown link error";
    throw s.deleteProgram(n), new Error(`Program link error: ${a}`);
  }
  return n;
}
function Me(s) {
  let t = Tt.get(s);
  if (t) return t;
  const e = St(s, ue, de), o = St(s, fe, pe);
  return t = {
    voxelProg: e,
    voxelUniforms: {
      uFluidTex: s.getUniformLocation(e, "uFluidTex"),
      uViewProj: s.getUniformLocation(e, "uViewProj"),
      uModelRot: s.getUniformLocation(e, "uModelRot"),
      uExtentScale: s.getUniformLocation(e, "uExtentScale"),
      uTime: s.getUniformLocation(e, "uTime"),
      uMorphProgress: s.getUniformLocation(e, "uMorphProgress"),
      uMorphActive: s.getUniformLocation(e, "uMorphActive"),
      uFlowAmplitude: s.getUniformLocation(e, "uFlowAmplitude"),
      uDepthScale: s.getUniformLocation(e, "uDepthScale"),
      uGap: s.getUniformLocation(e, "uGap"),
      uBloomPulse: s.getUniformLocation(e, "uBloomPulse"),
      uBloomCenter: s.getUniformLocation(e, "uBloomCenter"),
      uSpecular: s.getUniformLocation(e, "uSpecular"),
      uDepthElevation: s.getUniformLocation(e, "uDepthElevation"),
      uZMotion: s.getUniformLocation(e, "uZMotion"),
      uDepthAnimMode: s.getUniformLocation(e, "uDepthAnimMode")
    },
    moteProg: o,
    moteUniforms: {
      uViewProj: s.getUniformLocation(o, "uViewProj"),
      uModelRot: s.getUniformLocation(o, "uModelRot"),
      uPixelRatio: s.getUniformLocation(o, "uPixelRatio"),
      uMoteAlpha: s.getUniformLocation(o, "uMoteAlpha"),
      uTime: s.getUniformLocation(o, "uTime")
    }
  }, Tt.set(s, t), t;
}
function xe(s, t, e, o, i) {
  const n = 1 / Math.tan(s * 0.5), a = 1 / (e - o);
  i.fill(0), i[0] = n / Math.max(0.01, t), i[5] = n, i[10] = (o + e) * a, i[11] = -1, i[14] = 2 * o * e * a;
}
function be(s, t, e) {
  for (let o = 0; o < 4; o++) {
    const i = o * 4, n = t[i], a = t[i + 1], l = t[i + 2], c = t[i + 3];
    e[i] = s[0] * n + s[4] * a + s[8] * l + s[12] * c, e[i + 1] = s[1] * n + s[5] * a + s[9] * l + s[13] * c, e[i + 2] = s[2] * n + s[6] * a + s[10] * l + s[14] * c, e[i + 3] = s[3] * n + s[7] * a + s[11] * l + s[15] * c;
  }
}
function ye(s, t, e) {
  const o = Math.cos(s), i = Math.sin(s), n = Math.cos(t), a = Math.sin(t);
  e[0] = n, e[1] = i * a, e[2] = -o * a, e[3] = 0, e[4] = o, e[5] = i, e[6] = a, e[7] = -i * n, e[8] = o * n;
}
const ot = 52;
class we {
  constructor(t = {}) {
    M(this, "fluid");
    M(this, "fluidBytes");
    M(this, "fluidFloats");
    M(this, "settings");
    M(this, "paused", !1);
    M(this, "currentSource", null);
    M(this, "currentTextSource", null);
    M(this, "currentDepthMap", null);
    M(this, "liveDepthGrid", null);
    M(this, "liveDepthCols", 0);
    M(this, "liveDepthRows", 0);
    M(this, "liveDepthGen", 0);
    M(this, "fromCloud", null);
    M(this, "toCloud", null);
    M(this, "instanceCount", 0);
    // Packed morph buffers uploaded to GPU
    M(this, "bufFromPos", new Float32Array(0));
    M(this, "bufFromCol", new Float32Array(0));
    M(this, "bufFromMeta", new Float32Array(0));
    M(this, "bufToPos", new Float32Array(0));
    M(this, "bufToCol", new Float32Array(0));
    M(this, "bufToMeta", new Float32Array(0));
    M(this, "morphProgress", 1);
    M(this, "morphActive", !1);
    M(this, "time", 0);
    // Pointer & liquid interactions
    M(this, "targetTiltX", 0);
    M(this, "targetTiltY", 0);
    M(this, "tiltX", 0);
    M(this, "tiltY", 0);
    M(this, "vortexHolding", !1);
    M(this, "pointerU", 0.5);
    M(this, "pointerV", 0.5);
    M(this, "bloomPulse", 0);
    M(this, "bloomU", 0.5);
    M(this, "bloomV", 0.5);
    // Stardust motes
    M(this, "moteData", new Float32Array(ot * 4));
    M(this, "moteColors", new Float32Array(ot * 3));
    M(this, "moteVel", new Float32Array(ot * 2));
    // Math scratch matrices
    M(this, "projMat", new Float32Array(16));
    M(this, "viewMat", new Float32Array(16));
    M(this, "viewProjMat", new Float32Array(16));
    M(this, "rotMat3", new Float32Array(9));
    M(this, "glRes", null);
    M(this, "moteColorsDirty", !1);
    M(this, "needsStaticRender", !1);
    M(this, "loadGeneration", 0);
    M(this, "liveFrameCallback", null);
    M(this, "livePrevLum", new Float32Array(0));
    M(this, "liveLumBuf", new Float32Array(0));
    M(this, "liveMaskBuf", new Uint8Array(0));
    M(this, "liveHeightBuf", new Float32Array(0));
    M(this, "liveSmoothHeight", new Float32Array(0));
    M(this, "liveGridCols", 0);
    M(this, "liveGridRows", 0);
    M(this, "liveAspect", 1);
    M(this, "onStatsChange");
    var a;
    const o = typeof window < "u" && ((a = window.matchMedia) == null ? void 0 : a.call(window, "(prefers-reduced-motion: reduce)").matches) ? { ...wt, ...gt.calm.settings } : { ...wt };
    this.settings = { ...o, ...t };
    const i = typeof navigator > "u" ? !0 : (navigator.hardwareConcurrency ?? 4) >= 6, n = this.settings.quality === "balanced" ? 48 : this.settings.quality === "high" || i ? 64 : 48;
    this.fluid = new ie(n), this.fluidBytes = new Uint8Array(this.fluid.count * 4), this.fluidFloats = new Float32Array(this.fluid.count * 4), this.initViewMatrix(), this.initMotes();
  }
  getCurrentSource() {
    return this.currentSource;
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
    for (let e = 0; e < ot; e++) {
      const o = e * 4;
      this.moteData[o] = (Math.random() - 0.5) * 2.1, this.moteData[o + 1] = (Math.random() - 0.5) * 2.1, this.moteData[o + 2] = 2 + Math.random() * 4.2, this.moteData[o + 3] = Math.random();
      const i = t[e % t.length], n = e * 3;
      this.moteColors[n] = i[0], this.moteColors[n + 1] = i[1], this.moteColors[n + 2] = i[2];
    }
  }
  setMotePalette(t) {
    if (t.length) {
      for (let e = 0; e < ot; e++) {
        const o = t[e % t.length], i = e * 3;
        this.moteColors[i] = o[0], this.moteColors[i + 1] = o[1], this.moteColors[i + 2] = o[2];
      }
      this.moteColorsDirty = !0, this.needsStaticRender = !0;
    }
  }
  consumeStaticRender() {
    return this.needsStaticRender ? (this.needsStaticRender = !1, !0) : !1;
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
   * Stream a live 2D canvas (e.g., from LottieVoxelPlayer) directly into 2.5D/3D voxels
   * with temporal height smoothing, optional per-pixel 3D depth canvas, and calm fluid wakes.
   */
  updateFromLiveCanvas(t, e = this.settings.motionWake, o) {
    var G;
    const i = t.width, n = t.height;
    if (i < 2 || n < 2) return;
    const a = t.getContext("2d", { willReadFrequently: !0 });
    if (!a) return;
    const l = i * n, c = a.getImageData(0, 0, i, n).data;
    let d = null;
    if (o && o.width === i && o.height === n) {
      const F = o.getContext("2d", { willReadFrequently: !0 });
      F && (d = F.getImageData(0, 0, i, n).data);
    }
    const r = this.liveGridCols !== i || this.liveGridRows !== n;
    (r || this.liveLumBuf.length !== l) && (this.liveLumBuf = new Float32Array(l), this.liveMaskBuf = new Uint8Array(l), this.liveHeightBuf = new Float32Array(l), this.liveSmoothHeight = new Float32Array(l), this.livePrevLum = new Float32Array(l), this.liveGridCols = i, this.liveGridRows = n, this.liveAspect = i / Math.max(1, n)), this.currentDepthMap && (this.liveDepthCols !== i || this.liveDepthRows !== n || !this.liveDepthGrid) && this.ensureLiveDepthGrid(i, n);
    const h = this.currentDepthMap && this.liveDepthGrid && this.liveDepthCols === i && this.liveDepthRows === n ? this.liveDepthGrid : null, u = Math.max(0, Math.min(1, this.settings.depthMapStrength)), v = Math.max(0, Math.min(1, this.settings.smoothness)), p = 1 - Math.exp(-0.016 * (5.5 + (1 - v) * 14.5)), g = this.liveLumBuf, f = this.liveMaskBuf, m = this.liveHeightBuf, x = this.liveSmoothHeight, b = this.livePrevLum;
    let y = 0;
    const w = 22, A = e * 0.55, C = Math.max(2, Math.round(i / 16));
    for (let F = 0; F < n; F++) {
      const W = F * i, U = 1 - F / Math.max(1, n - 1);
      for (let B = 0; B < i; B++) {
        const V = W + B, H = V * 4, nt = c[H + 3];
        if (nt < w) {
          if (f[V] = 0, g[V] = 0, x[V] *= 0.85, !r && A > 0.01 && b[V] > 0.25 && B % C === 0 && F % C === 0) {
            const K = B / Math.max(1, i - 1);
            this.fluid.splat(K, U, (K - 0.5) * 0.25, (U - 0.5) * 0.25, 0.16, A * 0.24);
          }
          b[V] = 0;
          continue;
        }
        f[V] = 1, y++;
        const S = c[H] / 255, L = c[H + 1] / 255, T = c[H + 2] / 255, E = nt / 255, P = 0.2126 * S + 0.7152 * L + 0.0722 * T;
        g[V] = P;
        const Y = Math.max(S, L, T), X = Math.min(S, L, T), q = Y > 1e-3 ? (Y - X) / Y : 0, Z = Math.min(B, i - 1 - B, F, n - 1 - F), $ = Math.min(1, Z / 3), it = Math.max(0.08, (0.32 * $ + 0.48 * P + 0.24 * q) * E);
        let _ = it;
        if (h)
          _ = Math.max(0.04, (it * (1 - u) + h[V] * u) * E);
        else if (d) {
          let K = d[H] / 255;
          this.settings.invertDepth && (K = 1 - K), _ = Math.max(0.04, (it * 0.15 + K * 0.85) * E);
        }
        const J = r ? _ : x[V] > 0.01 ? x[V] + (_ - x[V]) * p : _;
        x[V] = J, m[V] = J;
        const rt = P * E + 0.15 * E, st = rt - b[V];
        if (!r && A > 0.01 && Math.abs(st) > 0.18 && B % C === 0 && F % C === 0) {
          const K = B / Math.max(1, i - 1), ct = (K - 0.5) * 0.35 + (st > 0 ? 0.18 : -0.18), zt = (U - 0.5) * 0.35 + st * 0.35;
          this.fluid.splat(K, U, ct, zt, 0.17, Math.min(0.75, Math.abs(st) * A * 0.55));
        }
        b[V] = rt;
      }
    }
    y === 0 && (y = 1);
    const D = y * 4;
    if (this.bufToPos.length < D) {
      const F = Math.max(D, Math.ceil(D * 1.35));
      this.bufToPos = new Float32Array(F), this.bufToCol = new Float32Array(F), this.bufToMeta = new Float32Array(F), this.bufFromPos.length < F && (this.bufFromPos = new Float32Array(F), this.bufFromCol = new Float32Array(F), this.bufFromMeta = new Float32Array(F));
    }
    const k = 2 / Math.max(i, n), I = (i - 1) * 0.5, z = (n - 1) * 0.5;
    let O = 0;
    for (let F = 0; F < n; F++) {
      const W = F * i;
      for (let U = 0; U < i; U++) {
        const B = W + U;
        if (!f[B]) continue;
        const V = m[B];
        let H = 0;
        U > 0 && f[B - 1] && (H += Math.max(0, m[B - 1] - V)), U < i - 1 && f[B + 1] && (H += Math.max(0, m[B + 1] - V)), F > 0 && f[B - i] && (H += Math.max(0, m[B - i] - V)), F < n - 1 && f[B + i] && (H += Math.max(0, m[B + i] - V));
        const nt = Math.max(0.54, 1 - H * 0.72), S = O * 4, L = B * 4;
        this.bufToPos[S] = (U - I) * k, this.bufToPos[S + 1] = (z - F) * k, this.bufToPos[S + 2] = V, this.bufToPos[S + 3] = k, this.bufToCol[S] = c[L] / 255, this.bufToCol[S + 1] = c[L + 1] / 255, this.bufToCol[S + 2] = c[L + 2] / 255, this.bufToCol[S + 3] = c[L + 3] / 255;
        const T = (U * 73 + F * 137 & 255) / 255;
        this.bufToMeta[S] = nt, this.bufToMeta[S + 1] = 1, this.bufToMeta[S + 2] = T, this.bufToMeta[S + 3] = h ? h[B] : Math.max(0, Math.min(1, V)), O++;
      }
    }
    O === 0 && (this.bufToPos[0] = 0, this.bufToPos[1] = 0, this.bufToPos[2] = 0.1, this.bufToPos[3] = 0.04, this.bufToCol[0] = 0.96, this.bufToCol[1] = 0.91, this.bufToCol[2] = 0.86, this.bufToCol[3] = 0, this.bufToMeta[0] = 1, this.bufToMeta[1] = 1, this.bufToMeta[2] = 0.5, this.bufToMeta[3] = 1, O = 1), this.instanceCount = O, this.morphActive = !1, this.morphProgress = 1, this.glRes && (this.glRes.liveOnlyDirty = !0), this.needsStaticRender = !0, r && ((G = this.onStatsChange) == null || G.call(this, { voxelCount: O, cols: i, rows: n }));
  }
  ensureLiveDepthGrid(t, e) {
    const o = this.currentDepthMap;
    if (!o) return;
    this.liveDepthCols = t, this.liveDepthRows = e;
    const i = ++this.liveDepthGen;
    vt(
      o,
      t,
      e,
      this.settings.depthChannel,
      this.settings.invertDepth
    ).then((n) => {
      i === this.liveDepthGen && this.currentDepthMap === o && (this.liveDepthGrid = n);
    });
  }
  getDepthMap() {
    return this.currentDepthMap;
  }
  async setDepthMap(t, e = {}) {
    this.currentDepthMap = t, this.liveDepthGrid = null, this.liveDepthCols = 0, this.liveDepthRows = 0, this.liveDepthGen++, e.invert !== void 0 && (this.settings.invertDepth = e.invert), e.channel !== void 0 && (this.settings.depthChannel = e.channel), e.strength !== void 0 && (this.settings.depthMapStrength = e.strength), e.elevation !== void 0 ? this.settings.depthElevation = e.elevation : t && this.settings.depthElevation < 0.08 && (this.settings.depthElevation = 0.78), e.autoEnableDepthMode !== !1 && t && (this.settings.depthMode = "depth-map"), this.currentSource ? await this.loadImage(this.currentSource, !1) : this.currentTextSource && this.loadText(this.currentTextSource.text, this.currentTextSource.opts, !1);
  }
  async loadImageWithDepth(t, e, o = !1) {
    this.currentDepthMap = e, this.liveDepthGrid = null, this.settings.depthElevation < 0.08 && (this.settings.depthElevation = 0.78), this.settings.depthMode = "depth-map", await this.loadImage(t, o);
  }
  async clearDepthMap() {
    this.currentDepthMap = null, this.liveDepthGrid = null, this.liveDepthCols = 0, this.liveDepthRows = 0, this.liveDepthGen++, this.settings.depthMode === "depth-map" && (this.settings.depthMode = "sculpt"), this.currentSource ? await this.loadImage(this.currentSource, !1) : this.currentTextSource && this.loadText(this.currentTextSource.text, this.currentTextSource.opts, !1);
  }
  setPreset(t) {
    const e = gt[t];
    e && (this.settings = { ...this.settings, ...e.settings, preset: t }, this.needsStaticRender = !0);
  }
  async setSettings(t) {
    const e = t.resolution !== void 0 && t.resolution !== this.settings.resolution || t.depthMode !== void 0 && t.depthMode !== this.settings.depthMode || t.autoKeyBackdrop !== void 0 && t.autoKeyBackdrop !== this.settings.autoKeyBackdrop || t.keyTolerance !== void 0 && t.keyTolerance !== this.settings.keyTolerance || t.invertDepth !== void 0 && t.invertDepth !== this.settings.invertDepth || t.depthChannel !== void 0 && t.depthChannel !== this.settings.depthChannel || t.depthMapStrength !== void 0 && t.depthMapStrength !== this.settings.depthMapStrength;
    this.settings = { ...this.settings, ...t }, this.needsStaticRender = !0, this.liveFrameCallback && (t.invertDepth !== void 0 || t.depthChannel !== void 0) && (this.liveDepthGrid = null), e && this.currentSource ? await this.loadImage(this.currentSource, !1) : e && this.currentTextSource && this.loadText(this.currentTextSource.text, this.currentTextSource.opts, !1);
  }
  loadText(t, e = {}, o = !1) {
    this.liveFrameCallback = null, this.liveGridCols = 0, this.liveGridRows = 0, this.currentSource = null, this.currentTextSource = { text: t, opts: e };
    const i = ++this.loadGeneration, n = {
      depthMode: this.settings.depthMode,
      depthScale: 1,
      ...e
    }, a = (c, d) => {
      var r;
      d && this.toCloud ? this.startMorphTo(c) : (this.fromCloud = c, this.toCloud = c, this.morphProgress = 1, this.morphActive = !1, this.packClouds(c, c)), (r = this.onStatsChange) == null || r.call(this, {
        voxelCount: c.count,
        cols: c.cols,
        rows: c.rows
      });
    }, l = ce(t, n, null, this.settings.invertDepth);
    if (a(l, o), this.currentDepthMap) {
      const c = this.currentDepthMap, { grid: d, opts: r, sourceKey: h } = Vt(t, n);
      vt(
        c,
        d.cols,
        d.rows,
        this.settings.depthChannel,
        this.settings.invertDepth
      ).then((u) => {
        if (i !== this.loadGeneration || this.currentDepthMap !== c) return;
        const v = Mt(
          d,
          {
            resolution: Math.max(d.cols, d.rows),
            alphaThreshold: 24,
            depthMode: r.depthMode,
            autoKeyBackdrop: !1,
            keyTolerance: 28,
            depthScale: r.depthScale,
            invertDepth: this.settings.invertDepth,
            depthMapStrength: this.settings.depthMapStrength
          },
          `${h}::extdepth`,
          u
        );
        a(v, !1);
      });
    }
  }
  morphToText(t, e = {}) {
    this.loadText(t, e, !0);
  }
  async loadImage(t, e = !1) {
    var n;
    this.liveFrameCallback = null, this.liveGridCols = 0, this.liveGridRows = 0, this.currentTextSource = null;
    const o = ++this.loadGeneration;
    this.currentSource = t;
    const i = await Et(t, {
      resolution: this.settings.resolution,
      depthMode: this.settings.depthMode,
      autoKeyBackdrop: this.settings.autoKeyBackdrop,
      keyTolerance: this.settings.keyTolerance,
      depthScale: 1,
      depthMap: this.currentDepthMap,
      depthChannel: this.settings.depthChannel,
      invertDepth: this.settings.invertDepth,
      depthMapStrength: this.settings.depthMapStrength
    });
    o === this.loadGeneration && (e && this.toCloud ? this.startMorphTo(i) : (this.fromCloud = i, this.toCloud = i, this.morphProgress = 1, this.morphActive = !1, this.packClouds(i, i)), (n = this.onStatsChange) == null || n.call(this, {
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
    const o = Math.max(t.count, e.count);
    this.instanceCount = o;
    const i = o * 4;
    this.bufFromPos.length < i && (this.bufFromPos = new Float32Array(i), this.bufFromCol = new Float32Array(i), this.bufFromMeta = new Float32Array(i), this.bufToPos = new Float32Array(i), this.bufToCol = new Float32Array(i), this.bufToMeta = new Float32Array(i));
    for (let n = 0; n < o; n++) {
      const a = Math.min(t.count - 1, Math.floor(n * t.count / o)) * 4, l = Math.min(e.count - 1, Math.floor(n * e.count / o)) * 4, c = n * 4;
      this.bufFromPos[c] = t.positions[a], this.bufFromPos[c + 1] = t.positions[a + 1], this.bufFromPos[c + 2] = t.positions[a + 2], this.bufFromPos[c + 3] = t.positions[a + 3], this.bufFromCol[c] = t.colors[a], this.bufFromCol[c + 1] = t.colors[a + 1], this.bufFromCol[c + 2] = t.colors[a + 2], this.bufFromCol[c + 3] = t.colors[a + 3], this.bufFromMeta[c] = t.metrics[a], this.bufFromMeta[c + 1] = t.metrics[a + 1], this.bufFromMeta[c + 2] = t.metrics[a + 2], this.bufFromMeta[c + 3] = t.metrics[a + 3], this.bufToPos[c] = e.positions[l], this.bufToPos[c + 1] = e.positions[l + 1], this.bufToPos[c + 2] = e.positions[l + 2], this.bufToPos[c + 3] = e.positions[l + 3], this.bufToCol[c] = e.colors[l], this.bufToCol[c + 1] = e.colors[l + 1], this.bufToCol[c + 2] = e.colors[l + 2], this.bufToCol[c + 3] = e.colors[l + 3], this.bufToMeta[c] = e.metrics[l], this.bufToMeta[c + 1] = e.metrics[l + 1], this.bufToMeta[c + 2] = e.metrics[l + 2], this.bufToMeta[c + 3] = e.metrics[l + 3];
    }
    this.glRes && (this.glRes.cloudDirty = !0), this.needsStaticRender = !0;
  }
  stir(t, e, o, i) {
    if (!this.settings.interactive) return;
    this.pointerU = t, this.pointerV = e;
    const n = 0.42 + Math.min(0.24, this.settings.depthElevation * 0.16);
    this.targetTiltY = (t - 0.5) * n * this.settings.tiltStrength, this.targetTiltX = (e - 0.5) * n * this.settings.tiltStrength;
    const a = 11.5 - this.settings.smoothness * 3.5;
    this.fluid.splat(t, e, o * a, -i * a, 0.18, 0.92);
  }
  setVortexHold(t, e = 0.5, o = 0.5) {
    this.vortexHolding = t, this.pointerU = e, this.pointerV = o;
  }
  clearPointer() {
    this.vortexHolding = !1, this.targetTiltX = 0, this.targetTiltY = 0;
  }
  triggerBloom(t = 0.5, e = 0.5) {
    this.bloomU = t, this.bloomV = 1 - e, this.bloomPulse = 1, this.fluid.bloom(t, 1 - e, 1.1 * this.settings.bloomIntensity);
  }
  step(t) {
    if (this.paused) return;
    const e = Math.min(0.05, Math.max(1e-3, t)), o = Math.max(0, Math.min(2.5, this.settings.animationSpeed)), i = e * o;
    if (this.time += i, this.liveFrameCallback && i > 1e-5 && this.liveFrameCallback(i), this.vortexHolding && this.settings.interactive && this.fluid.vortex(this.pointerU, 1 - this.pointerV, 0.3, 1.45 * e * 14), this.fluid.step(i, {
      flowSpeed: this.settings.flowSpeed,
      swirl: this.settings.swirl,
      viscosity: this.settings.viscosity,
      linger: this.settings.linger,
      vortexBias: this.settings.preset === "vortex" ? 0.85 : 0,
      smoothness: this.settings.smoothness
    }), this.morphActive) {
      const l = Math.max(0.25, this.settings.morphDuration);
      this.morphProgress += e * Math.max(0.25, o) / l, this.morphProgress >= 1 && (this.morphProgress = 1, this.morphActive = !1);
    }
    this.bloomPulse > 0 && (this.bloomPulse = Math.max(0, this.bloomPulse - e * Math.max(0.3, o) * 1.05));
    const n = 3 + (1 - this.settings.smoothness) * 7, a = 1 - Math.exp(-e * n);
    if (this.tiltX += (this.targetTiltX - this.tiltX) * a, this.tiltY += (this.targetTiltY - this.tiltY) * a, this.settings.stardust > 0.01 && i > 1e-5) {
      const l = this.toCloud ?? this.fromCloud, c = this.liveFrameCallback ? this.liveAspect : l ? l.aspect : 1, d = c > 1 ? 1 / c : 1, r = Math.max(0.28, d * 1.25), h = 0.2 * (0.4 + this.settings.flowSpeed * 0.7);
      for (let u = 0; u < ot; u++) {
        const v = u * 4, p = u * 2;
        let g = this.moteData[v], f = this.moteData[v + 1];
        (f > r || f < -r) && (f = (f % r + r) % (r * 2) - r);
        const m = Math.max(0, Math.min(1, g * 0.45 + 0.5)), x = Math.max(0, Math.min(1, f * 0.45 + 0.5)), b = this.fluid.sample(m, x);
        this.moteVel[p] = this.moteVel[p] * 0.94 + b.vx * h * 0.06, this.moteVel[p + 1] = this.moteVel[p + 1] * 0.94 + b.vy * h * 0.06, g += (this.moteVel[p] + Math.sin(this.time * 0.4 + u) * 0.032) * i, f += (this.moteVel[p + 1] + Math.cos(this.time * 0.34 + u * 1.7) * 0.032) * i, g > 1.18 ? g = -1.18 : g < -1.18 && (g = 1.18), f > r ? f = -r : f < -r && (f = r), this.moteData[v] = g, this.moteData[v + 1] = f;
      }
    }
  }
  ensureGLResources(t) {
    if (this.glRes && this.glRes.gl === t)
      return this.glRes;
    this.glRes && this.disposeGLResources();
    const e = t.createVertexArray(), o = t.createBuffer(), i = t.createBuffer(), n = t.createBuffer(), a = t.createBuffer(), l = t.createBuffer(), c = t.createBuffer(), d = t.createBuffer(), r = t.createBuffer(), h = t.createTexture();
    t.bindVertexArray(e), t.bindBuffer(t.ARRAY_BUFFER, o), t.enableVertexAttribArray(0), t.vertexAttribPointer(0, 3, t.FLOAT, !1, 28, 0), t.enableVertexAttribArray(1), t.vertexAttribPointer(1, 3, t.FLOAT, !1, 28, 12), t.enableVertexAttribArray(2), t.vertexAttribPointer(2, 1, t.FLOAT, !1, 28, 24), t.bindBuffer(t.ELEMENT_ARRAY_BUFFER, i);
    const u = (m, x) => {
      t.bindBuffer(t.ARRAY_BUFFER, x), t.enableVertexAttribArray(m), t.vertexAttribPointer(m, 4, t.FLOAT, !1, 16, 0), t.vertexAttribDivisor(m, 1);
    };
    u(3, n), u(4, a), u(5, l), u(6, c), u(7, d), u(8, r), t.bindVertexArray(null), t.bindTexture(t.TEXTURE_2D, h), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE), this.fluidBytes.fill(128), this.fluidFloats.fill(0.5);
    let v = !1;
    if (this.settings.quality !== "balanced") {
      for (; t.getError() !== t.NO_ERROR; )
        ;
      t.texImage2D(
        t.TEXTURE_2D,
        0,
        t.RGBA16F,
        this.fluid.size,
        this.fluid.size,
        0,
        t.RGBA,
        t.FLOAT,
        this.fluidFloats
      ), t.getError() === t.NO_ERROR && (v = !0);
    }
    v || t.texImage2D(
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
    const p = t.createVertexArray(), g = t.createBuffer(), f = t.createBuffer();
    return t.bindVertexArray(p), t.bindBuffer(t.ARRAY_BUFFER, g), t.bufferData(t.ARRAY_BUFFER, this.moteData, t.DYNAMIC_DRAW), t.enableVertexAttribArray(0), t.vertexAttribPointer(0, 4, t.FLOAT, !1, 16, 0), t.bindBuffer(t.ARRAY_BUFFER, f), t.bufferData(t.ARRAY_BUFFER, this.moteColors, t.STATIC_DRAW), t.enableVertexAttribArray(1), t.vertexAttribPointer(1, 3, t.FLOAT, !1, 12, 0), t.bindVertexArray(null), this.glRes = {
      gl: t,
      voxelVao: e,
      meshVbo: o,
      meshIbo: i,
      fromPosVbo: n,
      fromColVbo: a,
      fromMetaVbo: l,
      toPosVbo: c,
      toColVbo: d,
      toMetaVbo: r,
      fluidTex: h,
      useFloatFluidTex: v,
      moteVao: p,
      moteVbo: g,
      moteColVbo: f,
      uploadedShape: null,
      uploadedMeshIndices: 0,
      allocatedFloatLen: 0,
      cloudDirty: !0,
      liveOnlyDirty: !1
    }, this.glRes;
  }
  renderToGL(t, e, o, i) {
    if (this.instanceCount === 0) return;
    const n = Me(t), a = this.ensureGLResources(t);
    if (a.uploadedShape !== this.settings.shape) {
      const y = ve(this.settings.shape);
      t.bindBuffer(t.ARRAY_BUFFER, a.meshVbo), t.bufferData(t.ARRAY_BUFFER, y.vertices, t.STATIC_DRAW), t.bindBuffer(t.ELEMENT_ARRAY_BUFFER, a.meshIbo), t.bufferData(t.ELEMENT_ARRAY_BUFFER, y.indices, t.STATIC_DRAW), a.uploadedShape = this.settings.shape, a.uploadedMeshIndices = y.indexCount;
    }
    const l = this.instanceCount * 4;
    if (a.cloudDirty || a.liveOnlyDirty) {
      if (l > a.allocatedFloatLen) {
        a.allocatedFloatLen = Math.max(l, this.bufToPos.length);
        const w = (A, C) => {
          t.bindBuffer(t.ARRAY_BUFFER, A), t.bufferData(t.ARRAY_BUFFER, a.allocatedFloatLen * 4, t.DYNAMIC_DRAW), t.bufferSubData(t.ARRAY_BUFFER, 0, C.subarray(0, l));
        };
        w(a.fromPosVbo, this.bufFromPos), w(a.fromColVbo, this.bufFromCol), w(a.fromMetaVbo, this.bufFromMeta), w(a.toPosVbo, this.bufToPos), w(a.toColVbo, this.bufToCol), w(a.toMetaVbo, this.bufToMeta);
      } else {
        const w = (A, C) => {
          t.bindBuffer(t.ARRAY_BUFFER, A), t.bufferSubData(t.ARRAY_BUFFER, 0, C.subarray(0, l));
        };
        a.cloudDirty && (w(a.fromPosVbo, this.bufFromPos), w(a.fromColVbo, this.bufFromCol), w(a.fromMetaVbo, this.bufFromMeta)), w(a.toPosVbo, this.bufToPos), w(a.toColVbo, this.bufToCol), w(a.toMetaVbo, this.bufToMeta);
      }
      a.cloudDirty = !1, a.liveOnlyDirty = !1;
    }
    t.activeTexture(t.TEXTURE0), t.bindTexture(t.TEXTURE_2D, a.fluidTex), a.useFloatFluidTex ? (this.fluid.packToFloatRGBA(this.fluidFloats), t.texSubImage2D(
      t.TEXTURE_2D,
      0,
      0,
      0,
      this.fluid.size,
      this.fluid.size,
      t.RGBA,
      t.FLOAT,
      this.fluidFloats
    )) : (this.fluid.packToRGBA8(this.fluidBytes), t.texSubImage2D(
      t.TEXTURE_2D,
      0,
      0,
      0,
      this.fluid.size,
      this.fluid.size,
      t.RGBA,
      t.UNSIGNED_BYTE,
      this.fluidBytes
    ));
    const c = e / Math.max(1, o), d = this.toCloud ?? this.fromCloud, r = this.liveFrameCallback ? this.liveAspect : d ? d.aspect : 1, h = r < 1 ? r : 1, u = r > 1 ? 1 / r : 1, p = Math.max(u, h / Math.max(0.2, c)) * 1.18, g = Math.min(Math.PI * 0.44, 2 * Math.atan(p / 5.45));
    xe(g, c, 0.5, 20, this.projMat), be(this.projMat, this.viewMat, this.viewProjMat);
    const f = 1 + Math.min(1, this.settings.depthElevation) * 0.85, m = Math.sin(this.time * 0.55) * 0.032 * this.settings.flowAmplitude * f, x = Math.cos(this.time * 0.42) * 0.045 * this.settings.flowAmplitude * f;
    ye(this.tiltX + m, this.tiltY + x, this.rotMat3), t.useProgram(n.voxelProg), t.bindVertexArray(a.voxelVao);
    const b = n.voxelUniforms;
    if (t.uniform1i(b.uFluidTex, 0), t.uniformMatrix4fv(b.uViewProj, !1, this.viewProjMat), t.uniformMatrix3fv(b.uModelRot, !1, this.rotMat3), t.uniform2f(b.uExtentScale, h, u), t.uniform1f(b.uTime, this.time), t.uniform1f(b.uMorphProgress, this.morphProgress), t.uniform1f(b.uMorphActive, this.morphActive ? 1 : 0), t.uniform1f(b.uFlowAmplitude, this.settings.flowAmplitude), t.uniform1f(b.uDepthScale, this.settings.depthScale), t.uniform1f(b.uGap, this.settings.gap), t.uniform1f(b.uBloomPulse, this.bloomPulse), t.uniform2f(b.uBloomCenter, this.bloomU, this.bloomV), t.uniform1f(b.uSpecular, this.settings.specular), t.uniform1f(b.uDepthElevation, this.settings.depthElevation), t.uniform1f(b.uZMotion, this.settings.zMotion), t.uniform1f(b.uDepthAnimMode, ge(this.settings.depthAnimation)), t.drawElementsInstanced(
      t.TRIANGLES,
      a.uploadedMeshIndices,
      t.UNSIGNED_SHORT,
      0,
      this.instanceCount
    ), this.settings.stardust > 0.01) {
      t.depthMask(!1), t.useProgram(n.moteProg), t.bindVertexArray(a.moteVao), this.moteColorsDirty && (t.bindBuffer(t.ARRAY_BUFFER, a.moteColVbo), t.bufferSubData(t.ARRAY_BUFFER, 0, this.moteColors), this.moteColorsDirty = !1), t.bindBuffer(t.ARRAY_BUFFER, a.moteVbo), t.bufferSubData(t.ARRAY_BUFFER, 0, this.moteData);
      const y = n.moteUniforms;
      t.uniformMatrix4fv(y.uViewProj, !1, this.viewProjMat), t.uniformMatrix3fv(y.uModelRot, !1, this.rotMat3), t.uniform1f(y.uPixelRatio, i), t.uniform1f(y.uMoteAlpha, this.settings.stardust * 0.65), t.uniform1f(y.uTime, this.time), t.drawArrays(t.POINTS, 0, ot), t.depthMask(!0);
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
const It = document.createElement("template");
It.innerHTML = `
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
class Bt extends HTMLElement {
  constructor() {
    super();
    M(this, "engine", new we());
    M(this, "kinetic", new Yt(this.engine));
    M(this, "kineticActive", !1);
    M(this, "canvas");
    M(this, "ctx2d");
    M(this, "stageClient");
    M(this, "resizeObs", null);
    M(this, "intersectObs", null);
    M(this, "logicalWidth", 300);
    M(this, "logicalHeight", 300);
    M(this, "lastPointerU", 0.5);
    M(this, "lastPointerV", 0.5);
    M(this, "pointerDownTime", 0);
    M(this, "pointerDownPos", { x: 0, y: 0 });
    M(this, "isConnectedOnce", !1);
    // Carousel sequence state
    M(this, "sequenceList", []);
    M(this, "sequenceIndex", 0);
    M(this, "carouselAutoplay", !1);
    M(this, "carouselIntervalSec", 4);
    M(this, "pauseOnHover", !0);
    M(this, "isHovered", !1);
    M(this, "carouselElapsed", 0);
    M(this, "carouselTimerId", 0);
    M(this, "lastCarouselTickMs", 0);
    M(this, "prewarmedIndex", -1);
    M(this, "slideMorphing", !1);
    // Voxel text state
    M(this, "textValue", null);
    M(this, "textOptions", {});
    M(this, "onContentVisibility", (e) => {
      const o = !!e.skipped;
      this.stageClient.isVisible = !o, o || j.wake();
    });
    M(this, "onPointerMove", (e) => {
      const { u: o, v: i } = this.normalizedCoords(e), n = o - this.lastPointerU, a = i - this.lastPointerV;
      this.lastPointerU = o, this.lastPointerV = i, this.engine.stir(o, i, n, a), j.wake();
    });
    M(this, "onPointerDown", (e) => {
      const { u: o, v: i } = this.normalizedCoords(e);
      this.lastPointerU = o, this.lastPointerV = i, this.pointerDownTime = performance.now(), this.pointerDownPos = { x: e.clientX, y: e.clientY }, this.engine.setVortexHold(!0, o, i), j.wake();
    });
    M(this, "onPointerUp", (e) => {
      const { u: o, v: i } = this.normalizedCoords(e), n = performance.now() - this.pointerDownTime, a = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      this.engine.setVortexHold(!1, o, i), n < 260 && a < 10 && (this.engine.triggerBloom(o, i), j.wake(), this.kineticActive && this.kinetic.triggerOnce());
    });
    M(this, "onPointerEnter", () => {
      this.isHovered = !0, this.kineticActive && this.kinetic.setHovered(!0);
    });
    M(this, "onPointerLeave", () => {
      this.isHovered = !1, this.kineticActive && this.kinetic.setHovered(!1), this.engine.clearPointer();
    });
    const e = this.attachShadow({ mode: "open" });
    e.appendChild(It.content.cloneNode(!0)), this.canvas = e.querySelector("canvas");
    const o = this.canvas.getContext("2d");
    if (!o) throw new Error("2D canvas context unavailable.");
    this.ctx2d = o, this.stageClient = {
      engine: this.engine,
      canvas2d: this.canvas,
      ctx2d: this.ctx2d,
      getLogicalSize: () => ({ width: this.logicalWidth, height: this.logicalHeight }),
      isVisible: !0
    }, this.engine.onStatsChange = (i) => {
      j.wake(), this.dispatchEvent(new CustomEvent("voxelready", { detail: i, bubbles: !0 }));
    };
  }
  connectedCallback() {
    this.isConnectedOnce || (this.syncAllAttributes(), this.isConnectedOnce = !0), this.measureSize(), this.setupObservers(), this.setupPointerEvents(), j.register(this.stageClient), this.syncCarouselTimer();
  }
  disconnectedCallback() {
    var e, o;
    this.clearCarouselTimer(), j.unregister(this.stageClient), (e = this.resizeObs) == null || e.disconnect(), this.resizeObs = null, (o = this.intersectObs) == null || o.disconnect(), this.intersectObs = null, this.removeEventListener("contentvisibilityautostatechange", this.onContentVisibility), this.teardownPointerEvents();
  }
  attributeChangedCallback(e, o, i) {
    if (o !== i)
      switch (e) {
        case "src":
          i && this.engine.morphTo(i);
          break;
        case "resolution": {
          const n = Number(i);
          Number.isFinite(n) && n >= 16 && this.engine.setSettings({ resolution: n });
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
          const n = Number(i);
          Number.isFinite(n) && this.engine.setSettings({ tiltStrength: n });
          break;
        }
        case "stardust": {
          const n = Number(i);
          Number.isFinite(n) && this.engine.setSettings({ stardust: n });
          break;
        }
        case "paused":
          this.engine.paused = this.hasAttribute("paused"), this.engine.paused || j.wake();
          break;
        case "interactive":
          this.engine.setSettings({ interactive: i !== "false" });
          break;
        case "auto-key":
          this.engine.setSettings({ autoKeyBackdrop: this.hasAttribute("auto-key") });
          break;
        case "sequence":
          if (i) {
            const n = this.parseSequenceAttribute(i);
            n.length > 0 && this.setSequence(n, {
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
          const n = Number(i);
          Number.isFinite(n) && n >= 0.8 && (this.carouselIntervalSec = n);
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
          const n = Number(i);
          Number.isFinite(n) && n >= 1 && (this.textOptions = { ...this.textOptions, pixelScale: n }, this.textValue !== null && this.setText(this.textValue, this.textOptions, !0));
          break;
        }
        case "letter-spacing": {
          const n = Number(i);
          Number.isFinite(n) && n >= 0 && (this.textOptions = { ...this.textOptions, letterSpacing: n }, this.textValue !== null && this.setText(this.textValue, this.textOptions, !0));
          break;
        }
        case "depth-map":
          i ? this.engine.setDepthMap(i) : this.engine.clearDepthMap();
          break;
        case "depth-elevation": {
          const n = Number(i);
          Number.isFinite(n) && this.engine.setSettings({ depthElevation: n });
          break;
        }
        case "depth-animation":
          i && this.engine.setSettings({ depthAnimation: i });
          break;
        case "z-motion": {
          const n = Number(i);
          Number.isFinite(n) && this.engine.setSettings({ zMotion: n });
          break;
        }
        case "invert-depth":
          this.engine.setSettings({ invertDepth: this.hasAttribute("invert-depth") });
          break;
        case "depth-channel":
          i && this.engine.setSettings({ depthChannel: i });
          break;
        case "speed": {
          const n = Number(i);
          Number.isFinite(n) && this.engine.setSettings({ animationSpeed: n });
          break;
        }
        case "smoothness": {
          const n = Number(i);
          Number.isFinite(n) && this.engine.setSettings({ smoothness: n });
          break;
        }
      }
  }
  syncAllAttributes() {
    var k;
    const e = this.getAttribute("preset");
    e && this.engine.setPreset(e);
    const o = {}, i = this.getAttribute("resolution");
    i && Number.isFinite(Number(i)) && (o.resolution = Number(i));
    const n = this.getAttribute("depth-mode");
    n && (o.depthMode = n);
    const a = this.getAttribute("shape");
    a && (o.shape = a);
    const l = this.getAttribute("tilt");
    l && Number.isFinite(Number(l)) && (o.tiltStrength = Number(l));
    const c = this.getAttribute("stardust");
    c && Number.isFinite(Number(c)) && (o.stardust = Number(c)), this.hasAttribute("auto-key") && (o.autoKeyBackdrop = !0), this.getAttribute("interactive") === "false" && (o.interactive = !1);
    const d = this.getAttribute("depth-elevation");
    d && Number.isFinite(Number(d)) && (o.depthElevation = Number(d));
    const r = this.getAttribute("depth-animation");
    r && (o.depthAnimation = r);
    const h = this.getAttribute("z-motion");
    h && Number.isFinite(Number(h)) && (o.zMotion = Number(h)), this.hasAttribute("invert-depth") && (o.invertDepth = !0);
    const u = this.getAttribute("depth-channel");
    u && (o.depthChannel = u);
    const v = this.getAttribute("speed");
    v && Number.isFinite(Number(v)) && (o.animationSpeed = Number(v));
    const p = this.getAttribute("smoothness");
    p && Number.isFinite(Number(p)) && (o.smoothness = Number(p)), this.engine.paused = this.hasAttribute("paused"), this.engine.settings = { ...this.engine.settings, ...o };
    const g = this.getAttribute("depth-map");
    g && (d || (this.engine.settings.depthElevation = 0.78), this.engine.setDepthMap(g, {
      autoEnableDepthMode: !n
    }));
    const f = this.getAttribute("src");
    f && this.engine.loadImage(f, !1);
    const m = this.getAttribute("font");
    m && (this.textOptions.font = m);
    const x = this.getAttribute("palette");
    x && (this.textOptions.palette = x);
    const b = this.getAttribute("pixel-scale");
    b && Number.isFinite(Number(b)) && (this.textOptions.pixelScale = Number(b));
    const y = this.getAttribute("letter-spacing");
    y && Number.isFinite(Number(y)) && (this.textOptions.letterSpacing = Number(y));
    const w = this.getAttribute("text");
    w !== null && (this.textValue = w.replace(/\\n/g, `
`), this.setText(this.textValue, this.textOptions, !1));
    const A = this.getAttribute("interval");
    A && Number.isFinite(Number(A)) && Number(A) >= 0.8 && (this.carouselIntervalSec = Number(A)), this.getAttribute("pause-on-hover") === "false" && (this.pauseOnHover = !1);
    const C = this.getAttribute("sequence"), D = typeof window < "u" && ((k = window.matchMedia) == null ? void 0 : k.call(window, "(prefers-reduced-motion: reduce)").matches), R = this.hasAttribute("autoplay") && !D;
    if (C) {
      const I = this.parseSequenceAttribute(C);
      I.length > 0 && this.setSequence(I, { interval: this.carouselIntervalSec, autoplay: R });
    } else R && (this.carouselAutoplay = !0);
  }
  measureSize() {
    const e = this.getBoundingClientRect();
    e.width > 0 && e.height > 0 && (this.logicalWidth = e.width, this.logicalHeight = e.height);
  }
  setupObservers() {
    this.resizeObs = new ResizeObserver((e) => {
      for (const o of e) {
        const { width: i, height: n } = o.contentRect;
        i > 0 && n > 0 && (this.logicalWidth = i, this.logicalHeight = n, j.wake());
      }
    }), this.resizeObs.observe(this), this.intersectObs = new IntersectionObserver(
      (e) => {
        for (const o of e)
          this.stageClient.isVisible = o.isIntersecting, o.isIntersecting && j.wake();
      },
      { rootMargin: "80px" }
    ), this.intersectObs.observe(this), this.addEventListener("contentvisibilityautostatechange", this.onContentVisibility);
  }
  normalizedCoords(e) {
    const o = this.canvas.getBoundingClientRect(), i = Math.max(0, Math.min(1, (e.clientX - o.left) / Math.max(1, o.width))), n = Math.max(0, Math.min(1, (e.clientY - o.top) / Math.max(1, o.height)));
    return { u: i, v: n };
  }
  setupPointerEvents() {
    this.canvas.addEventListener("pointerenter", this.onPointerEnter), this.canvas.addEventListener("pointermove", this.onPointerMove), this.canvas.addEventListener("pointerdown", this.onPointerDown), window.addEventListener("pointerup", this.onPointerUp), this.canvas.addEventListener("pointerleave", this.onPointerLeave);
  }
  teardownPointerEvents() {
    this.canvas.removeEventListener("pointerenter", this.onPointerEnter), this.canvas.removeEventListener("pointermove", this.onPointerMove), this.canvas.removeEventListener("pointerdown", this.onPointerDown), window.removeEventListener("pointerup", this.onPointerUp), this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
  }
  parseSequenceAttribute(e) {
    const o = e.trim();
    if (!o) return [];
    if (o.startsWith("["))
      try {
        const i = JSON.parse(o);
        if (Array.isArray(i)) return i.map(String).filter(Boolean);
      } catch {
      }
    return o.includes("|") ? o.split("|").map((i) => i.trim()).filter(Boolean) : o.split(",").map((i) => i.trim()).filter(Boolean);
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
      const e = performance.now(), o = Math.min(0.25, Math.max(0, (e - this.lastCarouselTickMs) / 1e3));
      if (this.lastCarouselTickMs = e, !this.carouselAutoplay || this.engine.paused || !this.stageClient.isVisible || this.pauseOnHover && this.isHovered || this.sequenceList.length < 2 || this.engine.isMorphing() || this.slideMorphing)
        return;
      this.carouselElapsed += o;
      const i = (this.sequenceIndex + 1) % this.sequenceList.length;
      if (this.carouselElapsed >= this.carouselIntervalSec * 0.5 && this.prewarmedIndex !== i) {
        this.prewarmedIndex = i;
        const n = this.sequenceList[i], a = this.engine.settings;
        Et(n, {
          resolution: a.resolution,
          depthMode: a.depthMode,
          autoKeyBackdrop: a.autoKeyBackdrop,
          keyTolerance: a.keyTolerance,
          depthMap: this.engine.getDepthMap(),
          depthChannel: a.depthChannel,
          invertDepth: a.invertDepth,
          depthMapStrength: a.depthMapStrength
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
  setSequence(e, o = {}) {
    if (this.textValue = null, this.clearKineticClip(), this.sequenceList = [...e], o.interval !== void 0 && Number.isFinite(o.interval) && o.interval >= 0.8 && (this.carouselIntervalSec = o.interval), this.carouselElapsed = 0, this.prewarmedIndex = -1, this.sequenceList.length > 0) {
      const i = Math.max(0, Math.min(this.sequenceList.length - 1, o.startIndex ?? 0));
      this.goToSlide(i, o.animateFirst ?? !1);
    }
    o.autoplay !== void 0 ? o.autoplay ? this.startCarousel() : this.stopCarousel() : this.syncCarouselTimer();
  }
  startCarousel() {
    this.carouselAutoplay = !0, this.syncCarouselTimer();
  }
  stopCarousel() {
    this.carouselAutoplay = !1, this.carouselElapsed = 0, this.clearCarouselTimer();
  }
  async goToSlide(e, o = !0) {
    if (this.sequenceList.length === 0) return;
    const i = this.sequenceList.length, n = (e % i + i) % i;
    this.sequenceIndex = n, this.carouselElapsed = 0, this.prewarmedIndex = -1;
    const a = this.sequenceList[n];
    this.clearKineticClip(), this.dispatchEvent(
      new CustomEvent("carouselchange", {
        detail: { index: n, total: i, source: a },
        bubbles: !0
      })
    ), this.slideMorphing = !0;
    try {
      o ? await this.engine.morphTo(a) : await this.engine.loadImage(a, !1);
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
  setKineticClip(e, o = {}) {
    this.textValue = null, this.stopCarousel(), this.kineticActive = !0, this.kinetic.loadClip(e, o);
  }
  loadLottieJson(e, o = {}) {
    const i = Wt(e, o.name);
    return this.setKineticClip(i, o), i;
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
  setText(e, o = {}, i = !1) {
    var a;
    this.stopCarousel(), this.clearKineticClip();
    const n = e.replace(/\\n/g, `
`);
    this.textValue = n, this.textOptions = { ...this.textOptions, ...o }, this.engine.loadText(n, this.textOptions, i), this.textOptions.font === "silkscreen" && typeof document < "u" && ((a = document.fonts) != null && a.ready) && document.fonts.ready.then(() => {
      this.textValue === n && this.textOptions.font === "silkscreen" && this.engine.loadText(n, this.textOptions, !1);
    });
  }
  morphToText(e, o = {}) {
    this.setText(e, o, !0);
  }
  // Public 3D Depth Map API
  setDepthMap(e, o) {
    return this.engine.setDepthMap(e, o);
  }
  loadWithDepthMap(e, o, i = !1) {
    return this.textValue = null, this.clearKineticClip(), this.engine.loadImageWithDepth(e, o, i);
  }
  clearDepthMap() {
    return this.engine.clearDepthMap();
  }
  // Public JS API
  morphTo(e, o) {
    return this.textValue = null, this.clearKineticClip(), j.wake(), this.engine.morphTo(e, o);
  }
  loadFile(e) {
    return this.textValue = null, this.clearKineticClip(), this.engine.morphTo(e);
  }
  triggerBloom(e = 0.5, o = 0.5) {
    this.engine.triggerBloom(e, o), j.wake();
  }
  pause() {
    this.setAttribute("paused", "");
  }
  play() {
    this.removeAttribute("paused"), j.wake();
  }
  async updateSettings(e) {
    await this.engine.setSettings(e), this.kineticActive && this.kinetic.renderCurrentFrame(!0);
  }
  exportSnapshot() {
    return this.canvas.toDataURL("image/png");
  }
}
M(Bt, "observedAttributes", [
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
  "letter-spacing",
  "depth-map",
  "depth-elevation",
  "depth-animation",
  "z-motion",
  "invert-depth",
  "depth-channel",
  "speed",
  "smoothness"
]);
function Ae(s = "voxel-art") {
  customElements.get(s) || customElements.define(s, Bt);
}
const ke = [
  { id: "none", label: "Classic 2.5D", tagline: "Attached bas-relief with no detached 3D Z-map" },
  { id: "auto-3d", label: "Auto 3D", tagline: "Smooth volumetric depth inferred from luminance & silhouette" },
  { id: "orb-sphere", label: "Orb Sphere", tagline: "Wraps artwork onto a forward-domed 3D celestial sphere" },
  { id: "z-ripple", label: "Z-Ripple", tagline: "Concentric undulating 3D wave basins & central crest" },
  { id: "portal-stage", label: "Portal Stage", tagline: "Foreground architectural frame receding into a floating core" }
], Ee = [
  { id: "parallax-wave", label: "Parallax Wave", tagline: "Fluid waves travel across 3D Z-depth strata" },
  { id: "floating", label: "Floating 3D", tagline: "Foreground & background layers bob independently in Z" },
  { id: "z-ripple", label: "Z-Ripple Pulse", tagline: "Radial volumetric pulse propagating along Z" },
  { id: "strata-orbit", label: "Strata Orbit", tagline: "Depth strata counter-glide with pronounced 3D separation" },
  { id: "relief", label: "Bas-Relief", tagline: "Subtle sculptural Z breathing keeping tight registration" }
];
function Te(s, t = 96) {
  const e = Math.max(24, Math.min(256, Math.round(t))), o = new Float32Array(e * e), i = 1 / Math.max(1, e - 1);
  for (let n = 0; n < e; n++) {
    const a = (n * i - 0.5) * 2;
    for (let l = 0; l < e; l++) {
      const c = (l * i - 0.5) * 2, d = Math.hypot(c, a), r = Math.max(Math.abs(c), Math.abs(a));
      let h = 0.5;
      switch (s) {
        case "orb-sphere": {
          const u = Math.min(1, d / 0.96), v = Math.sqrt(Math.max(0, 1 - u * u)), p = Math.exp(-Math.pow((d - 0.88) * 11, 2)) * 0.22;
          h = 0.14 + v * 0.82 + p;
          break;
        }
        case "z-ripple": {
          const u = Math.cos(d * 13.5) * 0.34 * Math.exp(-d * 0.85), v = Math.exp(-d * d * 3.4) * 0.42;
          h = 0.46 + u + v;
          break;
        }
        case "portal-stage": {
          const u = Math.max(0, (r - 0.68) / 0.32), v = Math.pow(Math.min(1, u), 0.72) * 0.78, p = Math.exp(-Math.pow(d / 0.44, 2.4)) * 0.64, g = 0.14 + (1 - Math.min(1, d)) * 0.12;
          h = Math.max(g, v, p);
          break;
        }
      }
      o[n * e + l] = Math.max(0, Math.min(1, h));
    }
  }
  return { width: e, height: e, values: o, min: 0, max: 1 };
}
function Nt(s, t, e) {
  const o = Math.max(0, Math.min(1, s)), i = Math.round(o * 238), n = o > 0.65 ? Math.round((o - 0.65) * 48) : 0, a = o < 0.35 ? Math.round((0.35 - o) * 65) : 0;
  t[e] = Math.min(255, i + n + Math.round(a * 0.45)), t[e + 1] = Math.min(255, i + Math.round(n * 0.55)), t[e + 2] = Math.min(255, i + a), t[e + 3] = 255;
}
function Ce(s, t, e = !1) {
  const o = t.getContext("2d");
  if (!o) return;
  const i = t.width, n = t.height, a = o.createImageData(i, n), l = s.min ?? 0, c = s.max ?? 1, d = Math.max(1e-5, c - l), r = s.values instanceof Uint8Array || s.values instanceof Uint8ClampedArray;
  for (let h = 0; h < n; h++) {
    const u = Math.min(s.height - 1, Math.floor(h / Math.max(1, n - 1) * (s.height - 1)));
    for (let v = 0; v < i; v++) {
      const p = Math.min(s.width - 1, Math.floor(v / Math.max(1, i - 1) * (s.width - 1))), g = s.values[u * s.width + p] ?? 0;
      let f = r ? g / 255 : (g - l) / d;
      f = Math.max(0, Math.min(1, f)), e && (f = 1 - f), Nt(f, a.data, (h * i + v) * 4);
    }
  }
  o.putImageData(a, 0, 0);
}
async function Le(s, t, e = !1, o = "luma") {
  var c;
  const i = t.getContext("2d");
  if (!i) return;
  const n = t.width, a = t.height;
  if (!s) {
    const d = i.createRadialGradient(n * 0.5, a * 0.45, 2, n * 0.5, a * 0.5, n * 0.55);
    d.addColorStop(0, e ? "#1e1030" : "#f2dfc4"), d.addColorStop(0.55, "#6a4ca8"), d.addColorStop(1, e ? "#f2dfc4" : "#160b24"), i.fillStyle = d, i.fillRect(0, 0, n, a);
    return;
  }
  if (typeof s == "object" && s !== null && "width" in s && "height" in s && "values" in s) {
    Ce(s, t, e);
    return;
  }
  const l = await at(s);
  try {
    i.clearRect(0, 0, n, a), i.drawImage(l.drawable, 0, 0, n, a);
    const d = i.getImageData(0, 0, n, a), r = d.data;
    for (let h = 0; h < r.length; h += 4) {
      const u = r[h] / 255, v = r[h + 1] / 255, p = r[h + 2] / 255, g = r[h + 3] / 255;
      let f = 0.2126 * u + 0.7152 * v + 0.0722 * p;
      o === "r" ? f = u : o === "g" ? f = v : o === "b" ? f = p : o === "a" && (f = g), e && (f = 1 - f), Nt(f, r, h);
    }
    i.putImageData(d, 0, 0);
  } finally {
    (c = l.cleanup) == null || c.call(l);
  }
}
async function Se(s, t = 192, e = !1) {
  var i;
  const o = await at(s);
  try {
    const n = o.width / Math.max(1, o.height), a = n >= 1 ? t : Math.max(24, Math.round(t * n)), l = n >= 1 ? Math.max(24, Math.round(t / n)) : t, c = document.createElement("canvas");
    c.width = a, c.height = l;
    const d = c.getContext("2d", { willReadFrequently: !0 });
    if (!d)
      throw new Error("Could not acquire 2D context for auto depth export.");
    d.drawImage(o.drawable, 0, 0, a, l);
    const r = d.getImageData(0, 0, a, l).data, h = a * l, u = new Float32Array(h), v = new Float32Array(h), p = new Uint8Array(h), g = 1 / Math.max(1, a - 1), f = 1 / Math.max(1, l - 1);
    for (let m = 0; m < l; m++) {
      const x = (m * f - 0.5) * 2;
      for (let b = 0; b < a; b++) {
        const y = m * a + b, w = y * 4, A = r[w + 3] / 255;
        if (A < 0.08) continue;
        p[y] = 1;
        const C = r[w] / 255, D = r[w + 1] / 255, R = r[w + 2] / 255, k = 0.2126 * C + 0.7152 * D + 0.0722 * R, I = Math.max(C, D, R), z = Math.min(C, D, R), O = I > 1e-3 ? (I - z) / I : 0, G = (b * g - 0.5) * 2, F = Math.max(0, 1 - (G * G + x * x) * 0.55), W = Math.min(
          1,
          Math.min(b, a - 1 - b, m, l - 1 - m) / Math.max(3, Math.min(a, l) * 0.14)
        );
        u[y] = Math.min(1, (0.42 * W + 0.34 * k + 0.1 * O + 0.22 * F) * A);
      }
    }
    for (let m = 0; m < 2; m++) {
      const x = m === 0 ? u : v, b = m === 0 ? v : u;
      for (let y = 0; y < l; y++)
        for (let w = 0; w < a; w++) {
          const A = y * a + w;
          if (!p[A]) continue;
          let C = 0, D = 0;
          for (let R = -2; R <= 2; R++) {
            const k = y + R;
            if (!(k < 0 || k >= l))
              for (let I = -2; I <= 2; I++) {
                const z = w + I;
                if (z < 0 || z >= a) continue;
                const O = k * a + z;
                if (p[O]) {
                  const G = I === 0 && R === 0 ? 2 : 1;
                  C += x[O] * G, D += G;
                }
              }
          }
          b[A] = D > 0 ? C / D : x[A];
        }
    }
    if (e)
      for (let m = 0; m < h; m++)
        p[m] && (u[m] = 1 - u[m]);
    return { width: a, height: l, values: u, min: 0, max: 1 };
  } finally {
    (i = o.cleanup) == null || i.call(o);
  }
}
function ft(s, t = !1) {
  const e = document.createElement("canvas");
  e.width = s.width, e.height = s.height;
  const o = e.getContext("2d"), i = o.createImageData(s.width, s.height), n = s.min ?? 0, a = s.max ?? 1, l = Math.max(1e-5, a - n), c = s.values instanceof Uint8Array || s.values instanceof Uint8ClampedArray, d = s.width * s.height;
  for (let r = 0; r < d; r++) {
    const h = s.values[r] ?? 0;
    let u = c ? h / 255 : (h - n) / l;
    u = Math.max(0, Math.min(1, u)), t && (u = 1 - u);
    const v = Math.round(u * 255), p = r * 4;
    i.data[p] = v, i.data[p + 1] = v, i.data[p + 2] = v, i.data[p + 3] = 255;
  }
  return o.putImageData(i, 0, 0), e.toDataURL("image/png");
}
async function Ve(s, t, e = !1, o = "luma", i = 256) {
  var a;
  if (s && typeof s == "object" && "width" in s && "height" in s && "values" in s)
    return ft(s, e);
  if (!s && t) {
    const l = await Se(t, i, e);
    return ft(l, !1);
  }
  if (!s) {
    const l = Te("orb-sphere", i);
    return ft(l, e);
  }
  const n = await at(s);
  try {
    const l = document.createElement("canvas");
    l.width = n.width, l.height = n.height;
    const c = l.getContext("2d", { willReadFrequently: !0 });
    c.drawImage(n.drawable, 0, 0);
    const d = c.getImageData(0, 0, l.width, l.height), r = d.data;
    for (let h = 0; h < r.length; h += 4) {
      const u = r[h] / 255, v = r[h + 1] / 255, p = r[h + 2] / 255, g = r[h + 3] / 255;
      let f = 0.2126 * u + 0.7152 * v + 0.0722 * p;
      o === "r" ? f = u : o === "g" ? f = v : o === "b" ? f = p : o === "a" && (f = g), e && (f = 1 - f);
      const m = Math.round(Math.max(0, Math.min(1, f)) * 255);
      r[h] = m, r[h + 1] = m, r[h + 2] = m, r[h + 3] = 255;
    }
    return c.putImageData(d, 0, 0), l.toDataURL("image/png");
  } finally {
    (a = n.cleanup) == null || a.call(n);
  }
}
typeof customElements < "u" && Ae("voxel-art");
export {
  wt as DEFAULT_SETTINGS,
  Ee as DEPTH_ANIMATION_LIST,
  ke as DEPTH_MAP_PRESET_LIST,
  gt as FLOW_PRESETS,
  ie as FluidField2D,
  Yt as LottieVoxelPlayer,
  Re as PIXEL_FONT_LIST,
  Pe as PRESET_LIST,
  yt as TEXT_PALETTE_LIST,
  Bt as VoxelArtElement,
  we as VoxelEngine,
  Mt as buildVoxelCloudFromGrid,
  Fe as clearVoxelCache,
  Te as createProceduralDepthGrid,
  Dt as cubicBezierEase,
  xt as evalKeyframeTrack,
  Ve as exportDepthSourceToPngDataUrl,
  Se as generateAutoDepthGridFromSource,
  ve as getVoxelGeometry,
  kt as isDepthMapGrid,
  Wt as parseLottieJson,
  Ae as registerVoxelArtElement,
  Ce as renderDepthGridToCanvas,
  ft as renderDepthGridToPngDataUrl,
  Le as renderDepthSourceToCanvas,
  ce as renderPixelTextToCloud,
  Vt as renderPixelTextToGrid,
  vt as sampleDepthMapToGrid,
  j as sharedVoxelStage,
  Et as voxelizeImage
};
