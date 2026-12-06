var Vt = Object.defineProperty;
var Nt = (o, t, e) => t in o ? Vt(o, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : o[t] = e;
var M = (o, t, e) => Nt(o, typeof t != "symbol" ? t + "" : t, e);
function yt(o, t, e, s, i) {
  if (i <= 0) return 0;
  if (i >= 1) return 1;
  if (o === t && e === s) return i;
  const n = (l) => {
    const d = 1 - l;
    return 3 * d * d * l * o + 3 * d * l * l * e + l * l * l;
  }, a = (l) => {
    const d = 1 - l;
    return 3 * d * d * o + 6 * d * l * (e - o) + 3 * l * l * (1 - e);
  }, u = (l) => {
    const d = 1 - l;
    return 3 * d * d * l * t + 3 * d * l * l * s + l * l * l;
  };
  let r = i;
  for (let l = 0; l < 6; l++) {
    const d = n(r) - i;
    if (Math.abs(d) < 1e-4) return u(r);
    const v = a(r);
    if (Math.abs(v) < 1e-5) break;
    r -= d / v;
  }
  let c = 0, h = 1;
  r = i;
  for (let l = 0; l < 12; l++) {
    const d = n(r);
    if (Math.abs(d - i) < 1e-4) break;
    d < i ? c = r : h = r, r = 0.5 * (c + h);
  }
  return u(r);
}
function J(o, t) {
  return o === void 0 ? t : Array.isArray(o) ? o[0] ?? t : o;
}
function dt(o, t) {
  var s, i, n, a;
  if (o.length === 0) return 0;
  if (t <= o[0].t || o.length === 1) return o[0].s;
  const e = o[o.length - 1];
  if (t >= e.t)
    return e.e ?? e.s;
  for (let u = 0; u < o.length - 1; u++) {
    const r = o[u], c = o[u + 1];
    if (t >= r.t && t <= c.t) {
      if (r.h === 1) return r.s;
      const h = Math.max(1e-5, c.t - r.t), l = (t - r.t) / h, d = J((s = r.o) == null ? void 0 : s.x, 0.33), v = J((i = r.o) == null ? void 0 : i.y, 0), f = J((n = r.i) == null ? void 0 : n.x, 0.67), g = J((a = r.i) == null ? void 0 : a.y, 1), p = yt(d, v, f, g, l), m = r.s, x = r.e ?? c.s;
      return typeof m == "number" && typeof x == "number" ? m + (x - m) * p : Array.isArray(m) && Array.isArray(x) ? m.map((y, w) => y + ((x[w] ?? y) - y) * p) : r.s;
    }
  }
  return e.s;
}
function z(o, t, e) {
  if (!o) return e;
  if (o.a === 1 && Array.isArray(o.k)) {
    const s = o.k, i = dt(s, t);
    return Array.isArray(i) ? i : [Number(i)];
  }
  if (typeof o.k == "number") return [o.k];
  if (Array.isArray(o.k)) {
    if (o.k.length > 0 && typeof o.k[0] == "object" && o.k[0] !== null) {
      const s = o.k, i = dt(s, t);
      return Array.isArray(i) ? i : [Number(i)];
    }
    return o.k.map(Number);
  }
  return e;
}
function nt(o, t, e) {
  return [o[0] + (t[0] - o[0]) * e, o[1] + (t[1] - o[1]) * e];
}
function zt(o, t) {
  var e, s, i, n;
  if (!o || !o.k) return null;
  if (Array.isArray(o.k) && o.k.length > 0) {
    const a = o.k, u = (c) => c ? Array.isArray(c) ? c[0] ?? null : c : null;
    if (t <= a[0].t || a.length === 1) return u(a[0].s);
    const r = a[a.length - 1];
    if (t >= r.t) return u(r.e ?? r.s);
    for (let c = 0; c < a.length - 1; c++) {
      const h = a[c], l = a[c + 1];
      if (t >= h.t && t <= l.t) {
        const d = u(h.s);
        if (!d || h.h === 1) return d;
        const v = u(h.e ?? l.s);
        if (!v || d.v.length !== v.v.length) return d;
        const f = Math.max(1e-5, l.t - h.t), g = (t - h.t) / f, p = yt(
          J((e = h.o) == null ? void 0 : e.x, 0.33),
          J((s = h.o) == null ? void 0 : s.y, 0),
          J((i = h.i) == null ? void 0 : i.x, 0.67),
          J((n = h.i) == null ? void 0 : n.y, 1),
          g
        ), m = d.v.map((y, w) => nt(y, v.v[w], p)), x = d.i.map((y, w) => {
          var S;
          return nt(y, ((S = v.i) == null ? void 0 : S[w]) ?? y, p);
        }), b = d.o.map((y, w) => {
          var S;
          return nt(y, ((S = v.o) == null ? void 0 : S[w]) ?? y, p);
        });
        return { v: m, i: x, o: b, c: d.c };
      }
    }
    return u(r.s);
  }
  return o.k;
}
function ft(o, t) {
  const e = z(o, t, [0.96, 0.91, 0.86, 1]), s = Math.round(Math.max(0, Math.min(1, e[0] ?? 1)) * 255), i = Math.round(Math.max(0, Math.min(1, e[1] ?? 1)) * 255), n = Math.round(Math.max(0, Math.min(1, e[2] ?? 1)) * 255), a = e.length > 3 ? Math.max(0, Math.min(1, e[3])) : 1;
  return `rgba(${s}, ${i}, ${n}, ${a})`;
}
function wt(o, t, e) {
  if (!t) return 1;
  const s = z(t.p, e, [0, 0]), i = z(t.a, e, [0, 0]), n = z(t.s, e, [100, 100]), a = z(t.r, e, [0])[0] ?? 0, u = z(t.o, e, [100])[0] ?? 100;
  return o.translate(s[0] ?? 0, s[1] ?? 0), a !== 0 && o.rotate(a * Math.PI / 180), o.scale((n[0] ?? 100) / 100, (n[1] ?? 100) / 100), o.translate(-(i[0] ?? 0), -(i[1] ?? 0)), Math.max(0, Math.min(1, u / 100));
}
function Ot(o, t, e) {
  const s = t.ty;
  if (s === "el") {
    const i = z(t.p, e, [0, 0]), n = z(t.s, e, [40, 40]), a = Math.abs(n[0]) * 0.5, u = Math.abs(n[1]) * 0.5;
    return o.ellipse(i[0], i[1], a, u, 0, 0, Math.PI * 2), Math.PI * (3 * (a + u) - Math.sqrt(Math.max(0, (3 * a + u) * (a + 3 * u))));
  } else if (s === "rc") {
    const i = z(t.p, e, [0, 0]), n = z(t.s, e, [40, 40]), a = z(t.r, e, [0])[0] ?? 0;
    return o.roundRect(i[0] - n[0] * 0.5, i[1] - n[1] * 0.5, n[0], n[1], a), 2 * (Math.abs(n[0]) + Math.abs(n[1]));
  } else if (s === "sr") {
    const i = z(t.p, e, [0, 0]), n = Math.max(3, Math.round(z(t.pt, e, [5])[0] ?? 5)), a = z(t.or, e, [40])[0] ?? 40, u = z(t.ir, e, [18])[0] ?? 18, r = (z(t.r, e, [0])[0] ?? 0) * Math.PI / 180, c = t.sy !== 2, h = c ? n * 2 : n;
    let l = 0, d = 0, v = 0, f = 0, g = 0;
    for (let p = 0; p < h; p++) {
      const m = c && p % 2 === 1 ? u : a, x = p / h * Math.PI * 2 - Math.PI / 2 + r, b = i[0] + Math.cos(x) * m, y = i[1] + Math.sin(x) * m;
      p === 0 ? (o.moveTo(b, y), f = b, g = y) : (o.lineTo(b, y), l += Math.hypot(b - d, y - v)), d = b, v = y;
    }
    return o.closePath(), l + Math.hypot(f - d, g - v);
  } else if (s === "sh") {
    const i = zt(t.ks, e);
    if (!i || !i.v || i.v.length === 0) return 0;
    const n = i.v, a = i.i ?? [], u = i.o ?? [];
    let r = 0;
    o.moveTo(n[0][0], n[0][1]);
    for (let c = 0; c < n.length - 1; c++) {
      const h = n[c], l = n[c + 1], d = u[c] ?? [0, 0], v = a[c + 1] ?? [0, 0];
      o.bezierCurveTo(h[0] + d[0], h[1] + d[1], l[0] + v[0], l[1] + v[1], l[0], l[1]), r += Math.hypot(l[0] - h[0], l[1] - h[1]) * 1.12;
    }
    if (i.c && n.length > 1) {
      const c = n.length - 1, h = n[c], l = n[0], d = u[c] ?? [0, 0], v = a[0] ?? [0, 0];
      o.bezierCurveTo(h[0] + d[0], h[1] + d[1], l[0] + v[0], l[1] + v[1], l[0], l[1]), o.closePath(), r += Math.hypot(l[0] - h[0], l[1] - h[1]) * 1.12;
    }
    return r;
  }
  return 0;
}
function At(o, t, e) {
  const s = [];
  let i = null, n = null, a = null, u = null;
  for (const c of t) {
    if (c.hd) continue;
    const h = c.ty;
    if (h === "gr") {
      o.save();
      const l = c.it ?? [];
      At(o, l, e), o.restore();
    } else if (h === "tr")
      u = c;
    else if (h === "fl")
      i = c;
    else if (h === "st")
      n = c;
    else if (h === "tm") {
      const l = z(c.s, e, [0])[0] ?? 0, d = z(c.e, e, [100])[0] ?? 100, v = z(c.o, e, [0])[0] ?? 0;
      a = { start: l / 100, end: d / 100, offset: v / 360 % 1 };
    } else (h === "el" || h === "rc" || h === "sr" || h === "sh") && s.push(c);
  }
  if (s.length === 0) return;
  if (o.save(), u) {
    const c = wt(o, u, e);
    o.globalAlpha *= c;
  }
  o.beginPath();
  let r = 0;
  for (const c of s)
    r += Ot(o, c, e);
  if (i) {
    const c = (z(i.o, e, [100])[0] ?? 100) / 100;
    o.save(), o.globalAlpha *= c, o.fillStyle = ft(i.c, e), o.fill(i.r === 2 ? "evenodd" : "nonzero"), o.restore();
  }
  if (n) {
    const c = (z(n.o, e, [100])[0] ?? 100) / 100, h = z(n.w, e, [4])[0] ?? 4;
    if (o.save(), o.globalAlpha *= c, o.strokeStyle = ft(n.c, e), o.lineWidth = Math.max(1.5, h), o.lineCap = n.lc === 2 ? "round" : n.lc === 3 ? "square" : "butt", o.lineJoin = n.lj === 2 ? "round" : n.lj === 3 ? "bevel" : "miter", a && Math.abs(a.end - a.start) < 0.995) {
      const l = Math.max(12, r), d = Math.max(0.5, a.end - a.start) * l;
      o.setLineDash([d, l * 2]), o.lineDashOffset = -(a.start + a.offset) * l;
    }
    o.stroke(), o.restore();
  }
  o.restore();
}
function Ut(o, t = "Lottie JSON") {
  if (!o || typeof o != "object")
    throw new Error("Invalid Lottie JSON object.");
  const e = o, s = Number(e.fr) || 30, i = Number(e.ip) || 0, n = Number(e.op) || s * 3, a = Number(e.w) || 512, u = Number(e.h) || 512, r = Array.isArray(e.layers) ? e.layers : [], c = Math.max(0.6, (n - i) / Math.max(1, s)), h = typeof e.nm == "string" && e.nm.trim() ? e.nm.trim().slice(0, 20) : t;
  return {
    id: `lottie-${Date.now()}`,
    label: h,
    subtitle: `${Math.round(a)}×${Math.round(u)} · ${Math.round(s)}fps Lottie`,
    duration: c,
    fps: s,
    rawJson: o,
    render(l, d, v) {
      const f = i + v * (n - i), g = d / Math.max(a, u), p = (d - a * g) * 0.5, m = (d - u * g) * 0.5;
      l.save(), l.translate(p, m), l.scale(g, g);
      for (let x = r.length - 1; x >= 0; x--) {
        const b = r[x];
        if (b.hd || b.ty !== 4) continue;
        const y = typeof b.ip == "number" ? b.ip : i, w = typeof b.op == "number" ? b.op : n;
        if (f < y || f > w) continue;
        l.save();
        const S = wt(l, b.ks, f);
        l.globalAlpha *= S;
        const D = Array.isArray(b.shapes) ? b.shapes : [];
        At(l, D, f), l.restore();
      }
      l.restore();
    }
  };
}
class _t {
  constructor(t) {
    M(this, "engine");
    M(this, "canvas");
    M(this, "ctx");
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
const Tt = {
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
}, $ = /* @__PURE__ */ new Map(), Gt = 48;
function St(o) {
  return typeof o == "string" ? o.length > 256 ? `str:${o.length}:${o.slice(0, 64)}:${o.slice(-64)}` : o : o instanceof File ? `file:${o.name}:${o.size}:${o.lastModified}` : o instanceof Blob ? `blob:${o.size}:${o.type}` : o instanceof HTMLImageElement ? `img:${o.src.slice(0, 128)}:${o.naturalWidth}x${o.naturalHeight}` : o instanceof HTMLCanvasElement ? `canvas:${o.width}x${o.height}` : `bitmap:${o.width}x${o.height}`;
}
function Ct(o) {
  return typeof o == "object" && o !== null && "width" in o && "height" in o && "values" in o;
}
function Ht(o) {
  if (!o) return "none";
  if (Ct(o)) {
    const t = o.values, e = t.length;
    let s = 0;
    const i = Math.max(1, Math.floor(e / 9));
    for (let n = 0; n < e; n += i)
      s = s * 31 + Math.round((t[n] ?? 0) * 1e3) | 0;
    return `grid:${o.width}x${o.height}:${s}`;
  }
  return St(o);
}
function qt(o) {
  return [
    o.resolution,
    o.alphaThreshold,
    o.depthMode,
    o.autoKeyBackdrop ? 1 : 0,
    o.keyTolerance,
    o.depthScale.toFixed(2),
    Ht(o.depthMap),
    o.depthChannel,
    o.invertDepth ? 1 : 0,
    o.depthMapStrength.toFixed(2)
  ].join("|");
}
async function ht(o) {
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
function Xt(o, t, e, s) {
  const i = Math.max(16, Math.min(144, Math.round(s))), n = t / Math.max(1, e), a = n >= 1 ? i : Math.max(8, Math.round(i * n)), u = n >= 1 ? Math.max(8, Math.round(i / n)) : i, r = document.createElement("canvas");
  r.width = a, r.height = u;
  const c = r.getContext("2d", { willReadFrequently: !0 });
  if (!c)
    throw new Error("Could not acquire 2D context for PNG voxelization.");
  c.imageSmoothingEnabled = !0, c.imageSmoothingQuality = "high", c.clearRect(0, 0, a, u), c.drawImage(o, 0, 0, a, u);
  const h = c.getImageData(0, 0, a, u);
  return {
    cols: a,
    rows: u,
    aspect: a / Math.max(1, u),
    rgba: h.data
  };
}
function Yt(o, t, e, s) {
  const i = t * e, n = new Uint8Array(i), a = new Uint8Array(i), u = new Int32Array(i);
  let r = 0, c = 0;
  const h = [0, t - 1, (e - 1) * t, e * t - 1];
  let l = 0, d = 0, v = 0, f = 0;
  for (const m of h) {
    const x = m * 4;
    o[x + 3] > 200 && (l += o[x], d += o[x + 1], v += o[x + 2], f++);
  }
  if (f === 0) return;
  l /= f, d /= f, v /= f;
  const g = s * s * 3, p = (m) => {
    if (n[m]) return;
    n[m] = 1;
    const x = m * 4;
    if (o[x + 3] < 20) {
      a[m] = 1, u[c++] = m;
      return;
    }
    const b = o[x] - l, y = o[x + 1] - d, w = o[x + 2] - v;
    b * b + y * y + w * w <= g && (a[m] = 1, u[c++] = m);
  };
  for (let m = 0; m < t; m++)
    p(m), p((e - 1) * t + m);
  for (let m = 1; m < e - 1; m++)
    p(m * t), p(m * t + t - 1);
  for (; r < c; ) {
    const m = u[r++], x = m % t, b = m / t | 0;
    x > 0 && p(m - 1), x < t - 1 && p(m + 1), b > 0 && p(m - t), b < e - 1 && p(m + t);
  }
  for (let m = 0; m < i; m++)
    a[m] && (o[m * 4 + 3] = 0);
  for (let m = 1; m < e - 1; m++)
    for (let x = 1; x < t - 1; x++) {
      const b = m * t + x;
      if (a[b]) continue;
      if (a[b - 1] + a[b + 1] + a[b - t] + a[b + t] > 0) {
        const w = b * 4, S = o[w] - l, D = o[w + 1] - d, F = o[w + 2] - v, k = Math.sqrt((S * S + D * D + F * F) / 3), C = Math.max(0.25, Math.min(1, k / Math.max(12, s * 1.4)));
        o[w + 3] = Math.round(o[w + 3] * C);
      }
    }
}
function Wt(o, t, e, s, i, n, a) {
  let u = 0;
  switch (o) {
    case "sculpt":
      u = 0.42 * s + 0.36 * t + 0.14 * e + 0.16 * i;
      break;
    case "luminance":
      u = 0.78 * t + 0.22 * s;
      break;
    case "chroma":
      u = 0.68 * e + 0.22 * t + 0.16 * s;
      break;
    case "layered": {
      const r = 0.52 * t + 0.48 * s;
      u = Math.round(r * 5) / 5;
      break;
    }
    case "flat-bevel":
      u = 0.32 + 0.18 * s;
      break;
    case "depth-map":
      u = 0.45 * s + 0.42 * t + 0.13 * e;
      break;
  }
  return Math.max(0.06, u * n * a);
}
async function rt(o, t, e, s = "luma", i = !1) {
  var u;
  const n = new Float32Array(t * e);
  if (Ct(o)) {
    const { width: r, height: c, values: h } = o, l = o.min ?? 0, d = o.max ?? 1, v = Math.max(1e-5, d - l), f = h instanceof Uint8Array || h instanceof Uint8ClampedArray, g = (p, m) => {
      const x = Math.max(0, Math.min(r - 1, p)), b = Math.max(0, Math.min(c - 1, m)), y = h[b * r + x] ?? 0, w = f ? y / 255 : (y - l) / v;
      return Math.max(0, Math.min(1, w));
    };
    for (let p = 0; p < e; p++) {
      const m = p / Math.max(1, e - 1) * Math.max(0, c - 1), x = Math.floor(m), b = Math.min(c - 1, x + 1), y = m - x;
      for (let w = 0; w < t; w++) {
        const S = w / Math.max(1, t - 1) * Math.max(0, r - 1), D = Math.floor(S), F = Math.min(r - 1, D + 1), k = S - D, C = g(D, x), q = g(F, x), B = g(D, b), E = g(F, b), L = C + (q - C) * k, N = B + (E - B) * k, _ = L + (N - L) * y;
        n[p * t + w] = i ? 1 - _ : _;
      }
    }
    return n;
  }
  const a = await ht(o);
  try {
    const r = document.createElement("canvas");
    r.width = t, r.height = e;
    const c = r.getContext("2d", { willReadFrequently: !0 });
    if (!c)
      throw new Error("Could not acquire 2D context for depth map sampling.");
    c.imageSmoothingEnabled = !0, c.imageSmoothingQuality = "high", c.clearRect(0, 0, t, e), c.drawImage(a.drawable, 0, 0, t, e);
    const h = c.getImageData(0, 0, t, e).data;
    for (let l = 0; l < n.length; l++) {
      const d = l * 4, v = h[d] / 255, f = h[d + 1] / 255, g = h[d + 2] / 255, p = h[d + 3] / 255;
      let m = 0.2126 * v + 0.7152 * f + 0.0722 * g;
      s === "r" ? m = v : s === "g" ? m = f : s === "b" ? m = g : s === "a" && (m = p), m = Math.max(0, Math.min(1, m)), n[l] = i ? 1 - m : m;
    }
    return n;
  } finally {
    (u = a.cleanup) == null || u.call(a);
  }
}
function Zt(o, t, e, s, i, n, a) {
  const u = i * n, r = new Float32Array(u), c = new Float32Array(u), h = 1 / Math.max(1, i - 1), l = 1 / Math.max(1, n - 1);
  for (let d = 0; d < n; d++) {
    const v = (d * l - 0.5) * 2;
    for (let f = 0; f < i; f++) {
      const g = d * i + f;
      if (!s[g]) continue;
      const p = (f * h - 0.5) * 2, m = Math.max(0, 1 - (p * p + v * v) * 0.55), x = Math.pow(Math.min(1, e[g] / a), 0.72);
      r[g] = Math.min(1, 0.44 * x + 0.32 * o[g] + 0.1 * t[g] + 0.2 * m);
    }
  }
  for (let d = 0; d < 2; d++) {
    const v = d === 0 ? r : c, f = d === 0 ? c : r;
    for (let g = 0; g < n; g++)
      for (let p = 0; p < i; p++) {
        const m = g * i + p;
        if (!s[m]) continue;
        let x = 0, b = 0;
        for (let y = -1; y <= 1; y++) {
          const w = g + y;
          if (!(w < 0 || w >= n))
            for (let S = -1; S <= 1; S++) {
              const D = p + S;
              if (D < 0 || D >= i) continue;
              const F = w * i + D;
              if (s[F]) {
                const k = S === 0 && y === 0 ? 2 : 1;
                x += v[F] * k, b += k;
              }
            }
        }
        f[m] = b > 0 ? x / b : v[m];
      }
  }
  return r;
}
function jt(o, t) {
  const e = Math.sin(o * 127.1 + t * 311.7) * 43758.5453123;
  return e - Math.floor(e);
}
function ct(o, t, e, s) {
  const i = { ...Tt, ...t }, { cols: n, rows: a, aspect: u, rgba: r } = o, c = n * a;
  i.autoKeyBackdrop && Yt(r, n, a, i.keyTolerance);
  const h = new Uint8Array(c), l = new Float32Array(c), d = new Float32Array(c), v = new Float32Array(c);
  let f = 0;
  for (let T = 0; T < c; T++) {
    const I = T * 4, A = r[I + 3];
    if (A < i.alphaThreshold) continue;
    h[T] = 1, f++;
    const R = r[I] / 255, P = r[I + 1] / 255, X = r[I + 2] / 255;
    v[T] = A / 255, l[T] = 0.2126 * R + 0.7152 * P + 0.0722 * X;
    const G = Math.max(R, P, X), O = Math.min(R, P, X);
    d[T] = G > 1e-3 ? (G - O) / G : 0;
  }
  if (f === 0)
    return {
      positions: new Float32Array([0, 0, 0.1, 0.04]),
      colors: new Float32Array([0.96, 0.91, 0.86, 0]),
      metrics: new Float32Array([1, 1, 0.5, 1]),
      count: 1,
      aspect: u,
      cols: n,
      rows: a,
      sourceKey: e
    };
  const g = new Float32Array(c), p = 1e6;
  for (let T = 0; T < a; T++)
    for (let I = 0; I < n; I++) {
      const A = T * n + I;
      h[A] ? I === 0 || T === 0 || I === n - 1 || T === a - 1 ? g[A] = 1 : g[A] = p : g[A] = 0;
    }
  for (let T = 1; T < a - 1; T++) {
    const I = T * n;
    for (let A = 1; A < n - 1; A++) {
      const R = I + A;
      if (!h[R]) continue;
      let P = g[R];
      P = Math.min(P, g[R - 1] + 1), P = Math.min(P, g[R - n] + 1), P = Math.min(P, g[R - n - 1] + 1.414), P = Math.min(P, g[R - n + 1] + 1.414), g[R] = P;
    }
  }
  let m = 1;
  for (let T = a - 2; T >= 1; T--) {
    const I = T * n;
    for (let A = n - 2; A >= 1; A--) {
      const R = I + A;
      if (!h[R]) continue;
      let P = g[R];
      P = Math.min(P, g[R + 1] + 1), P = Math.min(P, g[R + n] + 1), P = Math.min(P, g[R + n - 1] + 1.414), P = Math.min(P, g[R + n + 1] + 1.414), g[R] = P, P < p && P > m && (m = P);
    }
  }
  const x = new Float32Array(c), b = new Float32Array(c), y = new Float32Array(c), w = Math.max(4, Math.min(m, Math.max(n, a) * 0.24)), S = !s && i.depthMode === "depth-map" ? Zt(l, d, g, h, n, a, w) : null, D = Math.max(0, Math.min(1, i.depthMapStrength ?? 1));
  for (let T = 0; T < a; T++)
    for (let I = 0; I < n; I++) {
      const A = T * n + I;
      if (!h[A]) continue;
      let R = 0;
      if (I > 0 && I < n - 1 && T > 0 && T < a - 1) {
        const O = l[A - n - 1], U = l[A - n], j = l[A - n + 1], it = l[A - 1], H = l[A + 1], Q = l[A + n - 1], Lt = l[A + n], ut = l[A + n + 1], It = -O - 2 * it - Q + j + 2 * H + ut, Bt = -O - 2 * U - j + Q + 2 * Lt + ut;
        R = Math.min(1, Math.hypot(It, Bt) * 0.75);
      }
      const P = Math.pow(Math.min(1, g[A] / w), 0.65);
      y[A] = P;
      const X = i.depthMode === "depth-map" ? "sculpt" : i.depthMode, G = Wt(
        X,
        l[A],
        d[A],
        P,
        R,
        v[A],
        i.depthScale
      );
      if (s) {
        const O = Math.max(0.02, s[A]), U = Math.max(0.04, O * v[A] * i.depthScale);
        x[A] = G * (1 - D) + U * D, b[A] = O;
      } else if (S) {
        const O = i.invertDepth ? 1 - S[A] : S[A];
        x[A] = Math.max(0.04, (0.04 + O * 0.96) * v[A] * i.depthScale), b[A] = O;
      } else
        x[A] = G, b[A] = Math.max(0, Math.min(1, G / Math.max(0.15, i.depthScale)));
    }
  const F = new Int32Array(f), k = new Float32Array(f);
  let C = 0;
  const q = 1 / Math.max(1, n - 1), B = 1 / Math.max(1, a - 1), E = !!s || i.depthMode === "depth-map";
  for (let T = 0; T < a; T++) {
    const I = (T * B - 0.5) * 2;
    for (let A = 0; A < n; A++) {
      const R = T * n + A;
      if (!h[R]) continue;
      const P = (A * q - 0.5) * 2, X = Math.hypot(P, I), G = (Math.atan2(I, P) + Math.PI) / (2 * Math.PI), O = Math.floor(X * 7.5), U = E ? b[R] * 0.14 : 0, j = O + G * 0.92 + l[R] * 0.06 + U;
      F[C] = R, k[C] = j, C++;
    }
  }
  const L = new Int32Array(f);
  for (let T = 0; T < f; T++) L[T] = T;
  L.sort((T, I) => k[T] - k[I]);
  const N = new Float32Array(f * 4), _ = new Float32Array(f * 4), V = new Float32Array(f * 4), W = 2 / Math.max(n, a), Z = (n - 1) * 0.5, et = (a - 1) * 0.5;
  for (let T = 0; T < f; T++) {
    const I = L[T], A = F[I], R = A % n, P = A / n | 0, X = (R - Z) * W, G = (et - P) * W, O = x[A];
    let U = 0;
    const j = O;
    R > 0 && h[A - 1] && (U += Math.max(0, x[A - 1] - j)), R < n - 1 && h[A + 1] && (U += Math.max(0, x[A + 1] - j)), P > 0 && h[A - n] && (U += Math.max(0, x[A - n] - j)), P < a - 1 && h[A + n] && (U += Math.max(0, x[A + n] - j));
    const it = Math.max(0.52, 1 - U * 0.72), H = T * 4;
    N[H] = X, N[H + 1] = G, N[H + 2] = O, N[H + 3] = W;
    const Q = A * 4;
    _[H] = r[Q] / 255, _[H + 1] = r[Q + 1] / 255, _[H + 2] = r[Q + 2] / 255, _[H + 3] = v[A], V[H] = it, V[H + 1] = y[A], V[H + 2] = jt(R, P), V[H + 3] = b[A];
  }
  return {
    positions: N,
    colors: _,
    metrics: V,
    count: f,
    aspect: u,
    cols: n,
    rows: a,
    sourceKey: e
  };
}
async function Pt(o, t = {}) {
  var u;
  const e = { ...Tt, ...t }, s = St(o), i = `${s}::${qt(e)}`, n = $.get(i);
  if (n)
    return $.delete(i), $.set(i, n), n;
  const a = await ht(o);
  try {
    const r = Xt(a.drawable, a.width, a.height, e.resolution), c = e.depthMap ? await rt(
      e.depthMap,
      r.cols,
      r.rows,
      e.depthChannel,
      e.invertDepth
    ) : null, h = ct(r, e, s, c);
    if ($.size >= Gt) {
      const l = $.keys().next().value;
      l !== void 0 && $.delete(l);
    }
    return $.set(i, h), h;
  } finally {
    (u = a.cleanup) == null || u.call(a);
  }
}
function ye() {
  $.clear();
}
class Kt {
  constructor() {
    M(this, "glCanvas", null);
    M(this, "gl", null);
    M(this, "clients", /* @__PURE__ */ new Set());
    M(this, "rafId", 0);
    M(this, "lastTime", 0);
    M(this, "tick", (t) => {
      this.rafId = requestAnimationFrame(this.tick);
      const e = Math.min(0.05, Math.max(1e-3, (t - this.lastTime) / 1e3));
      if (this.lastTime = t, this.clients.size === 0) return;
      let s;
      try {
        s = this.ensureContext();
      } catch {
        return;
      }
      const i = this.glCanvas, n = Math.min(2, window.devicePixelRatio || 1);
      let a = 64, u = 64;
      const r = [];
      for (const h of this.clients) {
        if (!h.isVisible || h.engine.getVoxelCount() === 0) continue;
        const { width: l, height: d } = h.getLogicalSize();
        if (l < 2 || d < 2) continue;
        const v = Math.min(2048, Math.max(2, Math.round(l * n))), f = Math.min(2048, Math.max(2, Math.round(d * n)));
        v > a && (a = v), f > u && (u = f), r.push({ client: h, pw: v, ph: f });
      }
      if (r.length === 0) return;
      (i.width < a || i.height < u) && (i.width = Math.min(2048, Math.max(i.width, a)), i.height = Math.min(2048, Math.max(i.height, u)));
      const c = i.height;
      for (const { client: h, pw: l, ph: d } of r) {
        h.engine.step(e), (h.canvas2d.width !== l || h.canvas2d.height !== d) && (h.canvas2d.width = l, h.canvas2d.height = d);
        const v = c - d;
        s.viewport(0, v, l, d), s.scissor(0, v, l, d), s.clearColor(0, 0, 0, 0), s.clear(s.COLOR_BUFFER_BIT | s.DEPTH_BUFFER_BIT), h.engine.renderToGL(s, l, d, n), h.ctx2d.clearRect(0, 0, l, d), h.ctx2d.drawImage(i, 0, 0, l, d, 0, 0, l, d);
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
const pt = new Kt();
class $t {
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
    M(this, "time", 0);
    this.size = t, this.count = t * t, this.vx = new Float32Array(this.count), this.vy = new Float32Array(this.count), this.vx0 = new Float32Array(this.count), this.vy0 = new Float32Array(this.count), this.div = new Float32Array(this.count), this.p = new Float32Array(this.count), this.curl = new Float32Array(this.count), this.wave = new Float32Array(this.count), this.waveVel = new Float32Array(this.count);
  }
  reset() {
    this.vx.fill(0), this.vy.fill(0), this.vx0.fill(0), this.vy0.fill(0), this.div.fill(0), this.p.fill(0), this.curl.fill(0), this.wave.fill(0), this.waveVel.fill(0);
  }
  /** Inject directional pointer stir impulse + subtle surface wave at normalized [0..1] coords. */
  splat(t, e, s, i, n = 0.14, a = 1) {
    const u = this.size, r = t * (u - 1), c = e * (u - 1), h = Math.max(2, n * u), l = h * h, d = Math.max(1, Math.floor(r - h)), v = Math.min(u - 2, Math.ceil(r + h)), f = Math.max(1, Math.floor(c - h)), g = Math.min(u - 2, Math.ceil(c + h)), p = Math.hypot(s, i), m = Math.max(-2.6, Math.min(2.6, s * a)), x = Math.max(-2.6, Math.min(2.6, i * a));
    for (let b = f; b <= g; b++) {
      const y = b - c, w = b * u;
      for (let S = d; S <= v; S++) {
        const D = S - r, F = D * D + y * y;
        if (F >= l) continue;
        const k = Math.exp(-F * 2.8 / l), C = w + S;
        this.vx[C] += m * k, this.vy[C] += x * k, this.waveVel[C] += Math.min(1.4, p * 0.42 + 0.15) * a * k;
      }
    }
  }
  /** Apply swirling tangential vortex around (u, v) — used for hold-to-vortex interaction. */
  vortex(t, e, s = 0.28, i = 1, n = !1) {
    const a = this.size, u = t * (a - 1), r = e * (a - 1), c = Math.max(3, s * a), h = c * c, l = n ? -1 : 1, d = Math.max(1, Math.floor(u - c)), v = Math.min(a - 2, Math.ceil(u + c)), f = Math.max(1, Math.floor(r - c)), g = Math.min(a - 2, Math.ceil(r + c));
    for (let p = f; p <= g; p++) {
      const m = p - r, x = p * a;
      for (let b = d; b <= v; b++) {
        const y = b - u, w = y * y + m * m;
        if (w >= h || w < 1e-4) continue;
        const S = Math.sqrt(w), D = Math.exp(-w * 2.2 / h), F = -m / S * l, k = y / S * l, C = -0.18, q = y / S * C, B = m / S * C, E = x + b;
        this.vx[E] += (F + q) * i * D, this.vy[E] += (k + B) * i * D, this.waveVel[E] += 0.25 * i * D;
      }
    }
  }
  /** Radial liquid bloom ripple + crest impulse at (u, v). */
  bloom(t, e, s = 1) {
    const i = this.size, n = t * (i - 1), a = e * (i - 1), u = 0.34 * i, r = u * u, c = Math.max(1, Math.floor(n - u)), h = Math.min(i - 2, Math.ceil(n + u)), l = Math.max(1, Math.floor(a - u)), d = Math.min(i - 2, Math.ceil(a + u));
    for (let v = l; v <= d; v++) {
      const f = v - a, g = v * i;
      for (let p = c; p <= h; p++) {
        const m = p - n, x = m * m + f * f;
        if (x >= r) continue;
        const b = Math.sqrt(x) + 1e-3, y = Math.exp(-x * 2.4 / r), w = g + p;
        this.vx[w] += m / b * 1.45 * s * y, this.vy[w] += f / b * 1.45 * s * y, this.waveVel[w] += 1.6 * s * y;
      }
    }
  }
  step(t, e) {
    const s = Math.min(0.033, Math.max(2e-3, t)), i = s * (0.45 + e.flowSpeed * 0.75);
    this.time += i, this.injectIdleFlow(i, e.flowSpeed, e.vortexBias ?? 0), this.applyVorticity(i, e.swirl);
    const n = Math.pow(0.28 + 0.69 * e.linger, s * 2.2) * (1 - e.viscosity * 0.035);
    this.advectVelocity(i, n), this.project(6), this.stepWaveField(s, e.flowSpeed, e.linger);
  }
  injectIdleFlow(t, e, s) {
    if (e <= 1e-3 && s <= 1e-3) return;
    const i = this.size, n = this.time * 0.65, a = e * 0.48 * t;
    for (let u = 1; u < i - 1; u++) {
      const r = u / (i - 1), c = r - 0.5, h = u * i;
      for (let l = 1; l < i - 1; l++) {
        const d = l / (i - 1), v = d - 0.5, f = d * 4.4 + n * 0.9, g = r * 4.4 - n * 0.7, p = Math.sin(g) * 0.65 + Math.cos(d * 2.7 + r * 3.1 + n * 1.15) * 0.35, m = Math.cos(f) * 0.65 + Math.sin(d * 3.3 - r * 2.5 - n * 0.95) * 0.35, x = h + l;
        if (this.vx[x] += p * a, this.vy[x] += m * a, s > 0.01) {
          const b = v * v + c * c + 0.04, y = s * t * 0.55 / Math.sqrt(b);
          this.vx[x] += -c * y, this.vy[x] += v * y;
        }
      }
    }
  }
  applyVorticity(t, e) {
    const s = this.size, i = this.curl, n = this.vx, a = this.vy;
    for (let r = 1; r < s - 1; r++) {
      const c = r * s;
      for (let h = 1; h < s - 1; h++) {
        const l = c + h, d = (a[l + 1] - a[l - 1]) * 0.5, v = (n[l + s] - n[l - s]) * 0.5;
        i[l] = d - v;
      }
    }
    const u = e * 1.85 * t;
    if (!(u <= 1e-4))
      for (let r = 2; r < s - 2; r++) {
        const c = r * s;
        for (let h = 2; h < s - 2; h++) {
          const l = c + h, d = (Math.abs(i[l + 1]) - Math.abs(i[l - 1])) * 0.5, v = (Math.abs(i[l + s]) - Math.abs(i[l - s])) * 0.5, f = Math.hypot(d, v) + 1e-5, g = d / f, p = v / f, m = i[l];
          n[l] += p * m * u, a[l] -= g * m * u;
        }
      }
  }
  advectVelocity(t, e) {
    const s = this.size, i = t * (s - 2) * 0.45, n = s - 1.001;
    this.vx0.set(this.vx), this.vy0.set(this.vy);
    for (let a = 1; a < s - 1; a++) {
      const u = a * s;
      for (let r = 1; r < s - 1; r++) {
        const c = u + r;
        let h = r - i * this.vx0[c], l = a - i * this.vy0[c];
        h < 0.5 ? h = 0.5 : h > n && (h = n), l < 0.5 ? l = 0.5 : l > n && (l = n);
        const d = h | 0, v = l | 0, f = d + 1, g = v + 1, p = h - d, m = 1 - p, x = l - v, b = 1 - x, y = v * s, w = g * s, S = m * (b * this.vx0[y + d] + x * this.vx0[w + d]) + p * (b * this.vx0[y + f] + x * this.vx0[w + f]), D = m * (b * this.vy0[y + d] + x * this.vy0[w + d]) + p * (b * this.vy0[y + f] + x * this.vy0[w + f]);
        this.vx[c] = Math.max(-3, Math.min(3, S * e)), this.vy[c] = Math.max(-3, Math.min(3, D * e));
      }
    }
    this.setBoundaryZero(this.vx), this.setBoundaryZero(this.vy);
  }
  project(t) {
    const e = this.size, s = this.vx, i = this.vy, n = this.div, a = this.p;
    for (let u = 1; u < e - 1; u++) {
      const r = u * e;
      for (let c = 1; c < e - 1; c++) {
        const h = r + c;
        n[h] = -0.5 * (s[h + 1] - s[h - 1] + i[h + e] - i[h - e]), a[h] = 0;
      }
    }
    this.setBoundaryZero(n), this.setBoundaryZero(a);
    for (let u = 0; u < t; u++) {
      for (let r = 1; r < e - 1; r++) {
        const c = r * e;
        for (let h = 1; h < e - 1; h++) {
          const l = c + h;
          a[l] = (n[l] + a[l - 1] + a[l + 1] + a[l - e] + a[l + e]) * 0.25;
        }
      }
      this.setBoundaryZero(a);
    }
    for (let u = 1; u < e - 1; u++) {
      const r = u * e;
      for (let c = 1; c < e - 1; c++) {
        const h = r + c;
        s[h] -= 0.5 * (a[h + 1] - a[h - 1]), i[h] -= 0.5 * (a[h + e] - a[h - e]);
      }
    }
    this.setBoundaryZero(s), this.setBoundaryZero(i);
  }
  stepWaveField(t, e, s) {
    const i = this.size, n = this.wave, a = this.waveVel, u = 11.5, r = Math.pow(0.24 + 0.72 * s, t * 3), c = this.time;
    for (let h = 1; h < i - 1; h++) {
      const l = h * i, d = h / (i - 1);
      for (let v = 1; v < i - 1; v++) {
        const f = l + v, g = n[f - 1] + n[f + 1] + n[f - i] + n[f + i] - 4 * n[f], p = v / (i - 1), m = Math.sin(p * 5.2 + d * 3.8 + c * 1.4) * Math.cos(d * 4.5 - c * 1.1) * e * 0.18, x = g * u + (m - n[f]) * 1.85;
        a[f] = (a[f] + x * t) * r;
      }
    }
    for (let h = 1; h < i - 1; h++) {
      const l = h * i;
      for (let d = 1; d < i - 1; d++) {
        const v = l + d;
        n[v] = Math.max(-1.6, Math.min(1.6, n[v] + a[v] * t));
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
    const e = this.count, s = this.vx, i = this.vy, n = this.wave, a = this.curl;
    for (let u = 0; u < e; u++) {
      const r = u * 4, c = 128 + s[u] * 78, h = 128 + i[u] * 78, l = 128 + n[u] * 72, d = 128 + a[u] * 92;
      t[r] = c < 0 ? 0 : c > 255 ? 255 : c | 0, t[r + 1] = h < 0 ? 0 : h > 255 ? 255 : h | 0, t[r + 2] = l < 0 ? 0 : l > 255 ? 255 : l | 0, t[r + 3] = d < 0 ? 0 : d > 255 ? 255 : d | 0;
    }
  }
  /** Bilinear CPU sampler at normalized [0..1] coords for stardust motes. */
  sample(t, e) {
    const s = this.size, i = Math.max(0, Math.min(s - 1.001, t * (s - 1))), n = Math.max(0, Math.min(s - 1.001, e * (s - 1))), a = i | 0, u = n | 0, r = a + 1, c = u + 1, h = i - a, l = n - u, d = u * s, v = c * s, f = d + a, g = d + r, p = v + a, m = v + r, x = (1 - h) * (1 - l), b = h * (1 - l), y = (1 - h) * l, w = h * l;
    return {
      vx: this.vx[f] * x + this.vx[g] * b + this.vx[p] * y + this.vx[m] * w,
      vy: this.vy[f] * x + this.vy[g] * b + this.vy[p] * y + this.vy[m] * w,
      wave: this.wave[f] * x + this.wave[g] * b + this.wave[p] * y + this.wave[m] * w
    };
  }
}
const we = [
  { id: "oracle-serif", label: "Oracle Serif", cellSpec: "7×9 pixel serif" },
  { id: "pixel-grotesk", label: "Pixel Grotesk", cellSpec: "5×7 neo-grotesk" },
  { id: "arcade-bold", label: "Arcade Bold", cellSpec: "7×7 chunky display" },
  { id: "silkscreen", label: "Silkscreen", cellSpec: "Pixel-snapped font" }
], mt = [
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
], Jt = {
  font: "oracle-serif",
  palette: "oracle-gold",
  pixelScale: 2,
  letterSpacing: 1,
  lineSpacing: 3,
  padding: 2,
  depthMode: "sculpt",
  depthScale: 1
}, Qt = {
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
}, te = {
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
}, ee = {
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
}, ie = {
  "oracle-serif": Qt,
  "pixel-grotesk": te,
  "arcade-bold": ee
};
function Dt(o, t, e) {
  const i = (mt.find((l) => l.id === o) ?? mt[0]).stops, a = Math.max(0, Math.min(1, e * 0.72 + t * 0.28)) * (i.length - 1), u = Math.min(i.length - 2, Math.floor(a)), r = a - u, c = i[u], h = i[u + 1];
  return [
    Math.round(c[0] + (h[0] - c[0]) * r),
    Math.round(c[1] + (h[1] - c[1]) * r),
    Math.round(c[2] + (h[2] - c[2]) * r)
  ];
}
function se(o, t) {
  if (o.glyphs[t]) return o.glyphs[t];
  const e = t.toUpperCase();
  return o.glyphs[e] ? o.glyphs[e] : o.glyphs[" "] ?? Array.from({ length: o.height }, () => ".".repeat(o.width));
}
function ot(o, t, e) {
  const s = ie[e], n = o.replace(/\\n/g, `
`).split(`
`).slice(0, 6).map((p) => p.length > 0 ? p : " "), a = Math.max(1, Math.min(3, Math.round(t.pixelScale))), u = Math.max(0, Math.min(4, Math.round(t.letterSpacing))), r = Math.max(1, Math.min(8, Math.round(t.lineSpacing))), c = Math.max(1, Math.min(6, Math.round(t.padding))), h = n.map(
    (p) => Math.max(1, p.length * s.width + Math.max(0, p.length - 1) * u)
  ), l = Math.max(...h), d = n.length * s.height + Math.max(0, n.length - 1) * r, v = l * a + c * 2, f = d * a + c * 2, g = new Uint8ClampedArray(v * f * 4);
  for (let p = 0; p < n.length; p++) {
    const m = n[p], x = h[p], b = Math.floor((l - x) * 0.5), y = p * (s.height + r);
    for (let w = 0; w < m.length; w++) {
      const S = se(s, m[w]), D = b + w * (s.width + u);
      for (let F = 0; F < s.height; F++) {
        const k = S[F] ?? "";
        for (let C = 0; C < s.width; C++)
          if (k[C] === "#")
            for (let q = 0; q < a; q++) {
              const B = c + (y + F) * a + q;
              if (B < 0 || B >= f) continue;
              const E = B / Math.max(1, f - 1);
              for (let L = 0; L < a; L++) {
                const N = c + (D + C) * a + L;
                if (N < 0 || N >= v) continue;
                const _ = N / Math.max(1, v - 1), [V, Y, W] = Dt(t.palette, _, E), Z = (B * v + N) * 4;
                g[Z] = V, g[Z + 1] = Y, g[Z + 2] = W, g[Z + 3] = 255;
              }
            }
      }
    }
  }
  return {
    cols: v,
    rows: f,
    aspect: v / Math.max(1, f),
    rgba: g
  };
}
function oe(o, t) {
  if (!(typeof document < "u" && typeof document.fonts < "u" && Array.from(document.fonts).some((p) => p.family.toLowerCase().includes("silkscreen") && p.status === "loaded")) || typeof document > "u")
    return ot(o, t, "pixel-grotesk");
  const i = o.replace(/\\n/g, `
`).split(`
`).slice(0, 6).map((p) => p.length > 0 ? p : " "), a = 10 * Math.max(1, Math.min(3, Math.round(t.pixelScale))), u = Math.round(a * 1.25), r = Math.max(2, t.padding), c = document.createElement("canvas"), h = c.getContext("2d", { willReadFrequently: !0 });
  if (!h) return ot(o, t, "pixel-grotesk");
  h.font = `400 ${a}px "Silkscreen", monospace`;
  const l = Math.max(16, ...i.map((p) => Math.ceil(h.measureText(p).width))), d = Math.min(144, l + r * 2), v = Math.min(120, i.length * u + r * 2);
  c.width = d, c.height = v, h.imageSmoothingEnabled = !1, h.font = `400 ${a}px "Silkscreen", monospace`, h.textBaseline = "top", h.textAlign = "center", h.fillStyle = "#ffffff", h.clearRect(0, 0, d, v);
  for (let p = 0; p < i.length; p++)
    h.fillText(i[p], Math.round(d * 0.5), r + p * u);
  const f = h.getImageData(0, 0, d, v).data;
  let g = 0;
  for (let p = 0; p < v; p++) {
    const m = p / Math.max(1, v - 1);
    for (let x = 0; x < d; x++) {
      const b = (p * d + x) * 4;
      if (f[b + 3] >= 115) {
        g++;
        const y = x / Math.max(1, d - 1), [w, S, D] = Dt(t.palette, y, m);
        f[b] = w, f[b + 1] = S, f[b + 2] = D, f[b + 3] = 255;
      } else
        f[b + 3] = 0;
    }
  }
  return g === 0 ? ot(o, t, "pixel-grotesk") : {
    cols: d,
    rows: v,
    aspect: d / Math.max(1, v),
    rgba: f
  };
}
function Ft(o, t = {}) {
  const e = { ...Jt, ...t }, s = (o && o.trim().length > 0 ? o : `KNOW
THYSELF`).slice(0, 120), i = e.font === "silkscreen" ? oe(s, e) : ot(s, e, e.font), n = `text:${e.font}:${e.palette}:${e.pixelScale}:${e.letterSpacing}:${s}`;
  return { grid: i, opts: e, sourceKey: n };
}
function ne(o, t = {}, e, s = !1) {
  const { grid: i, opts: n, sourceKey: a } = Ft(o, t);
  return ct(
    i,
    {
      resolution: Math.max(i.cols, i.rows),
      alphaThreshold: 24,
      depthMode: n.depthMode,
      autoKeyBackdrop: !1,
      keyTolerance: 28,
      depthScale: n.depthScale,
      invertDepth: s
    },
    a,
    e
  );
}
const vt = {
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
  zMotion: 0.85
}, lt = {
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
}, Ae = Object.values(lt), ae = `#version 300 es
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

  // 3rd-dimension animation modes utilizing per-voxel Z depth strata
  float zMotion = clamp(uZMotion, 0.0, 2.2);
  float elev = clamp(uDepthElevation, 0.0, 1.5);
  float elevMix = clamp(elev, 0.0, 1.0);
  float breath = sin(uTime * 1.35 + baseXY.x * 2.6 + baseXY.y * 2.1 + meta.z * 2.2) * (0.016 * amp);

  float zAnim = fWave * 0.14 * amp + breath;
  vec2 xyDepthOffset = vec2(0.0);
  float bloomZBoost = bloomRing * 0.16;

  if (uDepthAnimMode >= 0.5 && uDepthAnimMode < 1.5) {
    // Floating 3D: out-of-phase buoyant suspension across Z depth strata
    float phase = uTime * 1.3 + depthNorm * 4.6 + meta.z * 2.1;
    zAnim = sin(phase) * (0.11 * zMotion) + fWave * (0.16 * amp * (0.4 + 0.6 * zMotion));
    xyDepthOffset = vec2(cos(phase * 0.7), sin(phase * 0.85)) * (0.014 * (0.3 + depthNorm) * zMotion);
    bloomZBoost = bloomRing * (0.20 + 0.16 * depthNorm);
  } else if (uDepthAnimMode >= 1.5 && uDepthAnimMode < 2.5) {
    // Parallax Wave: 3D Navier-Stokes fluid wave traveling through Z depth strata
    float strataWave = sin(uTime * 1.45 + baseXY.x * 2.5 - depthNorm * 3.6) * (0.065 * zMotion);
    zAnim = fWave * (0.20 * amp * (0.45 + 0.55 * zMotion)) + fCurl * (0.12 * (depthNorm - 0.3) * zMotion) + strataWave + breath;
    xyDepthOffset = fVel * (0.025 * amp * (depthNorm - 0.25) * zMotion);
    bloomZBoost = bloomRing * (0.20 + 0.22 * depthNorm);
  } else if (uDepthAnimMode >= 2.5 && uDepthAnimMode < 3.5) {
    // Z-Ripple Pulse: radial 3D pressure waves in Z + volumetric bloom lift
    float rDist = length(baseXY);
    float pulse = sin(rDist * 5.2 - uTime * 2.4 + depthNorm * 3.1) * (0.14 * zMotion);
    zAnim = pulse + fWave * (0.16 * amp);
    bloomZBoost = bloomRing * (0.28 + 0.26 * depthNorm);
  } else if (uDepthAnimMode >= 3.5) {
    // Strata Orbit: foreground/midground/background layers orbital counter-glide in 3D space
    float orbitAng = uTime * 1.05 + depthNorm * 3.14159;
    float stratum = (depthNorm - 0.45) * zMotion;
    xyDepthOffset = vec2(cos(orbitAng), sin(orbitAng * 1.1)) * (0.055 * stratum);
    zAnim = sin(orbitAng + baseXY.y * 1.8) * (0.12 * zMotion) + fWave * (0.15 * amp);
    bloomZBoost = bloomRing * (0.22 + 0.20 * depthNorm);
  }

  vec2 liquidXY = baseXY + fVel * (0.045 * amp) + xyDepthOffset;

  float cell = posZ.w;
  float xyScale = cell * max(0.35, 1.0 - uGap) * (1.0 + arc * 0.22 + bloomRing * 0.14);
  float zBase = (posZ.z - 0.35) * uDepthScale * elev * 0.78 + (zAnim + bloomZBoost + arcLift) * elevMix;
  float columnH = max(0.035, (posZ.z * uDepthScale + 0.03) * 0.34 + (zAnim + bloomZBoost + arcLift) * (1.0 - elevMix));
  float blockH = max(0.045, cell * 1.55 + posZ.z * 0.14 * uDepthScale + bloomRing * 0.08);
  float heightScale = mix(columnH, blockH, elevMix);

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
`, re = `#version 300 es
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
`, le = `#version 300 es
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
`, he = `#version 300 es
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
function ce(o, t, e, s, i, n, a, u, r) {
  const c = s - o, h = i - t, l = n - e, d = a - o, v = u - t, f = r - e;
  let g = h * f - l * v, p = l * d - c * f, m = c * v - h * d;
  const x = Math.hypot(g, p, m) || 1;
  return [g / x, p / x, m / x];
}
function st(o, t, e = 0) {
  const s = [], i = [], n = (f, g, p, m, x, b, y) => {
    const w = s.length / 7;
    return s.push(f, g, p, m, x, b, y), w;
  }, a = (f, g, p, m, x) => {
    const [b, y, w] = ce(f[0], f[1], f[2], g[0], g[1], g[2], p[0], p[1], p[2]), S = n(f[0], f[1], f[2], b, y, w, x), D = n(g[0], g[1], g[2], b, y, w, x), F = n(p[0], p[1], p[2], b, y, w, x), k = n(m[0], m[1], m[2], b, y, w, x);
    i.push(S, D, F, S, F, k);
  }, u = o.length;
  for (let f = 0; f < u - 1; f++) {
    const g = o[f], p = o[f + 1], m = g.pts.length, b = f === u - 2 && u >= 3 ? 0.55 : 0;
    for (let y = 0; y < m; y++) {
      const w = (y + 1) % m, S = [g.pts[y][0], g.pts[y][1], g.z], D = [g.pts[w][0], g.pts[w][1], g.z], F = [p.pts[w][0], p.pts[w][1], p.z], k = [p.pts[y][0], p.pts[y][1], p.z];
      a(S, D, F, k, b);
    }
  }
  const r = o[u - 1], c = r.pts.length, h = n(0, 0, t + e, 0, 0, 1, 1);
  for (let f = 0; f < c; f++) {
    const g = r.pts[f];
    let p = 0, m = 0, x = 1;
    if (e > 1e-3) {
      const b = Math.hypot(g[0], g[1], 1.3) || 1;
      p = g[0] * 0.45 / b, m = g[1] * 0.45 / b, x = 1.3 / b;
    }
    n(g[0], g[1], r.z, p, m, x, 1);
  }
  for (let f = 0; f < c; f++) {
    const g = h + 1 + f, p = h + 1 + (f + 1) % c;
    i.push(h, g, p);
  }
  const l = o[0], d = l.pts.length, v = n(0, 0, l.z, 0, 0, -1, 0);
  for (let f = 0; f < d; f++) {
    const g = l.pts[f];
    n(g[0], g[1], l.z, 0, 0, -1, 0);
  }
  for (let f = 0; f < d; f++) {
    const g = v + 1 + f, p = v + 1 + (f + 1) % d;
    i.push(v, p, g);
  }
  return {
    vertices: new Float32Array(s),
    indices: new Uint16Array(i),
    indexCount: i.length
  };
}
function K(o, t) {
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
function at(o) {
  const t = [];
  for (let e = 0; e < 8; e++) {
    const s = e / 8 * Math.PI * 2 + Math.PI / 8;
    t.push([Math.cos(s) * o, Math.sin(s) * o]);
  }
  return t;
}
const gt = /* @__PURE__ */ new Map();
function ue(o) {
  const t = gt.get(o);
  if (t) return t;
  let e;
  switch (o) {
    case "bevel":
      e = st(
        [
          { pts: K(0.49, 0.08), z: 0 },
          { pts: K(0.5, 0.09), z: 0.82 },
          { pts: K(0.36, 0.08), z: 1 }
        ],
        1,
        0.02
      );
      break;
    case "pill":
      e = st(
        [
          { pts: at(0.46), z: 0 },
          { pts: at(0.48), z: 0.78 },
          { pts: at(0.32), z: 0.96 }
        ],
        1,
        0.09
      );
      break;
    case "tile":
      e = st(
        [
          { pts: K(0.51, 0.05), z: 0 },
          { pts: K(0.52, 0.06), z: 0.72 },
          { pts: K(0.42, 0.06), z: 0.86 }
        ],
        0.86,
        0
      );
      break;
    case "cube":
      e = st(
        [
          { pts: K(0.48, 0.025), z: 0 },
          { pts: K(0.48, 0.025), z: 0.94 },
          { pts: K(0.44, 0.025), z: 1 }
        ],
        1,
        0
      );
      break;
  }
  return gt.set(o, e), e;
}
function de(o) {
  switch (o) {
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
const Mt = /* @__PURE__ */ new WeakMap();
function xt(o, t, e) {
  const s = o.createShader(t);
  if (!s) throw new Error("WebGL2 failed to create shader.");
  if (o.shaderSource(s, e), o.compileShader(s), !o.getShaderParameter(s, o.COMPILE_STATUS)) {
    const i = o.getShaderInfoLog(s) ?? "unknown error";
    throw o.deleteShader(s), new Error(`Shader compile error: ${i}`);
  }
  return s;
}
function bt(o, t, e) {
  const s = xt(o, o.VERTEX_SHADER, t), i = xt(o, o.FRAGMENT_SHADER, e), n = o.createProgram();
  if (!n) throw new Error("WebGL2 failed to create program.");
  if (o.attachShader(n, s), o.attachShader(n, i), o.linkProgram(n), o.deleteShader(s), o.deleteShader(i), !o.getProgramParameter(n, o.LINK_STATUS)) {
    const a = o.getProgramInfoLog(n) ?? "unknown link error";
    throw o.deleteProgram(n), new Error(`Program link error: ${a}`);
  }
  return n;
}
function fe(o) {
  let t = Mt.get(o);
  if (t) return t;
  const e = bt(o, ae, re), s = bt(o, le, he);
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
      uSpecular: o.getUniformLocation(e, "uSpecular"),
      uDepthElevation: o.getUniformLocation(e, "uDepthElevation"),
      uZMotion: o.getUniformLocation(e, "uZMotion"),
      uDepthAnimMode: o.getUniformLocation(e, "uDepthAnimMode")
    },
    moteProg: s,
    moteUniforms: {
      uViewProj: o.getUniformLocation(s, "uViewProj"),
      uModelRot: o.getUniformLocation(s, "uModelRot"),
      uPixelRatio: o.getUniformLocation(s, "uPixelRatio"),
      uMoteAlpha: o.getUniformLocation(s, "uMoteAlpha"),
      uTime: o.getUniformLocation(s, "uTime")
    }
  }, Mt.set(o, t), t;
}
function pe(o, t, e, s, i) {
  const n = 1 / Math.tan(o * 0.5), a = 1 / (e - s);
  i.fill(0), i[0] = n / Math.max(0.01, t), i[5] = n, i[10] = (s + e) * a, i[11] = -1, i[14] = 2 * s * e * a;
}
function me(o, t, e) {
  for (let s = 0; s < 4; s++) {
    const i = s * 4, n = t[i], a = t[i + 1], u = t[i + 2], r = t[i + 3];
    e[i] = o[0] * n + o[4] * a + o[8] * u + o[12] * r, e[i + 1] = o[1] * n + o[5] * a + o[9] * u + o[13] * r, e[i + 2] = o[2] * n + o[6] * a + o[10] * u + o[14] * r, e[i + 3] = o[3] * n + o[7] * a + o[11] * u + o[15] * r;
  }
}
function ve(o, t, e) {
  const s = Math.cos(o), i = Math.sin(o), n = Math.cos(t), a = Math.sin(t);
  e[0] = n, e[1] = i * a, e[2] = -s * a, e[3] = 0, e[4] = s, e[5] = i, e[6] = a, e[7] = -i * n, e[8] = s * n;
}
const tt = 52;
class ge {
  constructor(t = {}) {
    M(this, "fluid", new $t(48));
    M(this, "fluidBytes", new Uint8Array(2304 * 4));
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
    M(this, "moteData", new Float32Array(tt * 4));
    M(this, "moteColors", new Float32Array(tt * 3));
    M(this, "moteVel", new Float32Array(tt * 2));
    // Math scratch matrices
    M(this, "projMat", new Float32Array(16));
    M(this, "viewMat", new Float32Array(16));
    M(this, "viewProjMat", new Float32Array(16));
    M(this, "rotMat3", new Float32Array(9));
    M(this, "glRes", null);
    M(this, "loadGeneration", 0);
    M(this, "liveFrameCallback", null);
    M(this, "livePrevLum", new Float32Array(0));
    M(this, "liveLumBuf", new Float32Array(0));
    M(this, "liveMaskBuf", new Uint8Array(0));
    M(this, "liveHeightBuf", new Float32Array(0));
    M(this, "liveGridCols", 0);
    M(this, "liveGridRows", 0);
    M(this, "liveAspect", 1);
    M(this, "onStatsChange");
    var i;
    const s = typeof window < "u" && ((i = window.matchMedia) == null ? void 0 : i.call(window, "(prefers-reduced-motion: reduce)").matches) ? { ...vt, ...lt.calm.settings } : { ...vt };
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
    for (let e = 0; e < tt; e++) {
      const s = e * 4;
      this.moteData[s] = (Math.random() - 0.5) * 2.1, this.moteData[s + 1] = (Math.random() - 0.5) * 2.1, this.moteData[s + 2] = 2 + Math.random() * 4.2, this.moteData[s + 3] = Math.random();
      const i = t[e % t.length], n = e * 3;
      this.moteColors[n] = i[0], this.moteColors[n + 1] = i[1], this.moteColors[n + 2] = i[2];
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
    var k;
    const s = t.width, i = t.height;
    if (s < 2 || i < 2) return;
    const n = t.getContext("2d", { willReadFrequently: !0 });
    if (!n) return;
    const a = s * i, u = n.getImageData(0, 0, s, i).data, r = this.liveGridCols !== s || this.liveGridRows !== i;
    (r || this.liveLumBuf.length !== a) && (this.liveLumBuf = new Float32Array(a), this.liveMaskBuf = new Uint8Array(a), this.liveHeightBuf = new Float32Array(a), this.livePrevLum = new Float32Array(a), this.liveGridCols = s, this.liveGridRows = i, this.liveAspect = s / Math.max(1, i)), this.currentDepthMap && (this.liveDepthCols !== s || this.liveDepthRows !== i || !this.liveDepthGrid) && this.ensureLiveDepthGrid(s, i);
    const c = this.currentDepthMap && this.liveDepthGrid && this.liveDepthCols === s && this.liveDepthRows === i ? this.liveDepthGrid : null, h = Math.max(0, Math.min(1, this.settings.depthMapStrength)), l = this.liveLumBuf, d = this.liveMaskBuf, v = this.liveHeightBuf, f = this.livePrevLum;
    let g = 0;
    const p = 22, m = e * 0.9, x = Math.max(2, Math.round(s / 18));
    for (let C = 0; C < i; C++) {
      const q = C * s, B = 1 - C / Math.max(1, i - 1);
      for (let E = 0; E < s; E++) {
        const L = q + E, N = L * 4, _ = u[N + 3];
        if (_ < p) {
          if (d[L] = 0, l[L] = 0, !r && m > 0.01 && f[L] > 0.2 && E % x === 0 && C % x === 0) {
            const U = E / Math.max(1, s - 1);
            this.fluid.splat(U, B, (U - 0.5) * 0.35, (B - 0.5) * 0.35, 0.14, m * 0.32);
          }
          f[L] = 0;
          continue;
        }
        d[L] = 1, g++;
        const V = u[N] / 255, Y = u[N + 1] / 255, W = u[N + 2] / 255, Z = _ / 255, et = 0.2126 * V + 0.7152 * Y + 0.0722 * W;
        l[L] = et;
        const T = Math.max(V, Y, W), I = Math.min(V, Y, W), A = T > 1e-3 ? (T - I) / T : 0, R = Math.min(E, s - 1 - E, C, i - 1 - C), P = Math.min(1, R / 3), X = Math.max(0.08, (0.32 * P + 0.48 * et + 0.24 * A) * Z);
        v[L] = c ? Math.max(0.04, (X * (1 - h) + c[L] * h) * Z) : X;
        const G = et * Z + 0.15 * Z, O = G - f[L];
        if (!r && m > 0.01 && Math.abs(O) > 0.14 && E % x === 0 && C % x === 0) {
          const U = E / Math.max(1, s - 1), j = (U - 0.5) * 0.45 + (O > 0 ? 0.25 : -0.25), it = (B - 0.5) * 0.45 + O * 0.5;
          this.fluid.splat(U, B, j, it, 0.15, Math.min(1.1, Math.abs(O) * m * 0.75));
        }
        f[L] = G;
      }
    }
    g === 0 && (g = 1);
    const b = g * 4;
    if (this.bufToPos.length < b) {
      const C = Math.max(b, Math.ceil(b * 1.35));
      this.bufToPos = new Float32Array(C), this.bufToCol = new Float32Array(C), this.bufToMeta = new Float32Array(C), this.bufFromPos.length < C && (this.bufFromPos = new Float32Array(C), this.bufFromCol = new Float32Array(C), this.bufFromMeta = new Float32Array(C));
    }
    const w = 2 / Math.max(s, i), S = (s - 1) * 0.5, D = (i - 1) * 0.5;
    let F = 0;
    for (let C = 0; C < i; C++) {
      const q = C * s;
      for (let B = 0; B < s; B++) {
        const E = q + B;
        if (!d[E]) continue;
        const L = v[E];
        let N = 0;
        B > 0 && d[E - 1] && (N += Math.max(0, v[E - 1] - L)), B < s - 1 && d[E + 1] && (N += Math.max(0, v[E + 1] - L)), C > 0 && d[E - s] && (N += Math.max(0, v[E - s] - L)), C < i - 1 && d[E + s] && (N += Math.max(0, v[E + s] - L));
        const _ = Math.max(0.54, 1 - N * 0.72), V = F * 4, Y = E * 4;
        this.bufToPos[V] = (B - S) * w, this.bufToPos[V + 1] = (D - C) * w, this.bufToPos[V + 2] = L, this.bufToPos[V + 3] = w, this.bufToCol[V] = u[Y] / 255, this.bufToCol[V + 1] = u[Y + 1] / 255, this.bufToCol[V + 2] = u[Y + 2] / 255, this.bufToCol[V + 3] = u[Y + 3] / 255;
        const W = (B * 73 + C * 137 & 255) / 255;
        this.bufToMeta[V] = _, this.bufToMeta[V + 1] = 1, this.bufToMeta[V + 2] = W, this.bufToMeta[V + 3] = c ? c[E] : Math.max(0, Math.min(1, L)), F++;
      }
    }
    F === 0 && (this.bufToPos[0] = 0, this.bufToPos[1] = 0, this.bufToPos[2] = 0.1, this.bufToPos[3] = 0.04, this.bufToCol[0] = 0.96, this.bufToCol[1] = 0.91, this.bufToCol[2] = 0.86, this.bufToCol[3] = 0, this.bufToMeta[0] = 1, this.bufToMeta[1] = 1, this.bufToMeta[2] = 0.5, this.bufToMeta[3] = 1, F = 1), this.instanceCount = F, this.morphActive = !1, this.morphProgress = 1, this.glRes && (this.glRes.liveOnlyDirty = !0), r && ((k = this.onStatsChange) == null || k.call(this, { voxelCount: F, cols: s, rows: i }));
  }
  ensureLiveDepthGrid(t, e) {
    const s = this.currentDepthMap;
    if (!s) return;
    this.liveDepthCols = t, this.liveDepthRows = e;
    const i = ++this.liveDepthGen;
    rt(
      s,
      t,
      e,
      this.settings.depthChannel,
      this.settings.invertDepth
    ).then((n) => {
      i === this.liveDepthGen && this.currentDepthMap === s && (this.liveDepthGrid = n);
    });
  }
  getDepthMap() {
    return this.currentDepthMap;
  }
  async setDepthMap(t, e = {}) {
    this.currentDepthMap = t, this.liveDepthGrid = null, this.liveDepthCols = 0, this.liveDepthRows = 0, this.liveDepthGen++, e.invert !== void 0 && (this.settings.invertDepth = e.invert), e.channel !== void 0 && (this.settings.depthChannel = e.channel), e.strength !== void 0 && (this.settings.depthMapStrength = e.strength), e.elevation !== void 0 ? this.settings.depthElevation = e.elevation : t && this.settings.depthElevation < 0.08 && (this.settings.depthElevation = 0.78), e.autoEnableDepthMode !== !1 && t && (this.settings.depthMode = "depth-map"), this.currentSource ? await this.loadImage(this.currentSource, !1) : this.currentTextSource && this.loadText(this.currentTextSource.text, this.currentTextSource.opts, !1);
  }
  async loadImageWithDepth(t, e, s = !1) {
    this.currentDepthMap = e, this.liveDepthGrid = null, this.settings.depthElevation < 0.08 && (this.settings.depthElevation = 0.78), this.settings.depthMode = "depth-map", await this.loadImage(t, s);
  }
  async clearDepthMap() {
    this.currentDepthMap = null, this.liveDepthGrid = null, this.liveDepthCols = 0, this.liveDepthRows = 0, this.liveDepthGen++, this.settings.depthMode === "depth-map" && (this.settings.depthMode = "sculpt"), this.currentSource ? await this.loadImage(this.currentSource, !1) : this.currentTextSource && this.loadText(this.currentTextSource.text, this.currentTextSource.opts, !1);
  }
  setPreset(t) {
    const e = lt[t];
    e && (this.settings = { ...this.settings, ...e.settings, preset: t });
  }
  async setSettings(t) {
    const e = t.resolution !== void 0 && t.resolution !== this.settings.resolution || t.depthMode !== void 0 && t.depthMode !== this.settings.depthMode || t.autoKeyBackdrop !== void 0 && t.autoKeyBackdrop !== this.settings.autoKeyBackdrop || t.keyTolerance !== void 0 && t.keyTolerance !== this.settings.keyTolerance || t.invertDepth !== void 0 && t.invertDepth !== this.settings.invertDepth || t.depthChannel !== void 0 && t.depthChannel !== this.settings.depthChannel || t.depthMapStrength !== void 0 && t.depthMapStrength !== this.settings.depthMapStrength;
    this.settings = { ...this.settings, ...t }, this.liveFrameCallback && (t.invertDepth !== void 0 || t.depthChannel !== void 0) && (this.liveDepthGrid = null), e && this.currentSource ? await this.loadImage(this.currentSource, !1) : e && this.currentTextSource && this.loadText(this.currentTextSource.text, this.currentTextSource.opts, !1);
  }
  loadText(t, e = {}, s = !1) {
    this.liveFrameCallback = null, this.liveGridCols = 0, this.liveGridRows = 0, this.currentSource = null, this.currentTextSource = { text: t, opts: e };
    const i = ++this.loadGeneration, n = {
      depthMode: this.settings.depthMode,
      depthScale: 1,
      ...e
    }, a = (r, c) => {
      var h;
      c && this.toCloud ? this.startMorphTo(r) : (this.fromCloud = r, this.toCloud = r, this.morphProgress = 1, this.morphActive = !1, this.packClouds(r, r)), (h = this.onStatsChange) == null || h.call(this, {
        voxelCount: r.count,
        cols: r.cols,
        rows: r.rows
      });
    }, u = ne(t, n, null, this.settings.invertDepth);
    if (a(u, s), this.currentDepthMap) {
      const r = this.currentDepthMap, { grid: c, opts: h, sourceKey: l } = Ft(t, n);
      rt(
        r,
        c.cols,
        c.rows,
        this.settings.depthChannel,
        this.settings.invertDepth
      ).then((d) => {
        if (i !== this.loadGeneration || this.currentDepthMap !== r) return;
        const v = ct(
          c,
          {
            resolution: Math.max(c.cols, c.rows),
            alphaThreshold: 24,
            depthMode: h.depthMode,
            autoKeyBackdrop: !1,
            keyTolerance: 28,
            depthScale: h.depthScale,
            invertDepth: this.settings.invertDepth,
            depthMapStrength: this.settings.depthMapStrength
          },
          `${l}::extdepth`,
          d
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
    const s = ++this.loadGeneration;
    this.currentSource = t;
    const i = await Pt(t, {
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
    s === this.loadGeneration && (e && this.toCloud ? this.startMorphTo(i) : (this.fromCloud = i, this.toCloud = i, this.morphProgress = 1, this.morphActive = !1, this.packClouds(i, i)), (n = this.onStatsChange) == null || n.call(this, {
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
    for (let n = 0; n < s; n++) {
      const a = Math.min(t.count - 1, Math.floor(n * t.count / s)) * 4, u = Math.min(e.count - 1, Math.floor(n * e.count / s)) * 4, r = n * 4;
      this.bufFromPos[r] = t.positions[a], this.bufFromPos[r + 1] = t.positions[a + 1], this.bufFromPos[r + 2] = t.positions[a + 2], this.bufFromPos[r + 3] = t.positions[a + 3], this.bufFromCol[r] = t.colors[a], this.bufFromCol[r + 1] = t.colors[a + 1], this.bufFromCol[r + 2] = t.colors[a + 2], this.bufFromCol[r + 3] = t.colors[a + 3], this.bufFromMeta[r] = t.metrics[a], this.bufFromMeta[r + 1] = t.metrics[a + 1], this.bufFromMeta[r + 2] = t.metrics[a + 2], this.bufFromMeta[r + 3] = t.metrics[a + 3], this.bufToPos[r] = e.positions[u], this.bufToPos[r + 1] = e.positions[u + 1], this.bufToPos[r + 2] = e.positions[u + 2], this.bufToPos[r + 3] = e.positions[u + 3], this.bufToCol[r] = e.colors[u], this.bufToCol[r + 1] = e.colors[u + 1], this.bufToCol[r + 2] = e.colors[u + 2], this.bufToCol[r + 3] = e.colors[u + 3], this.bufToMeta[r] = e.metrics[u], this.bufToMeta[r + 1] = e.metrics[u + 1], this.bufToMeta[r + 2] = e.metrics[u + 2], this.bufToMeta[r + 3] = e.metrics[u + 3];
    }
    this.glRes && (this.glRes.cloudDirty = !0);
  }
  stir(t, e, s, i) {
    if (!this.settings.interactive) return;
    this.pointerU = t, this.pointerV = e;
    const n = 0.42 + Math.min(0.24, this.settings.depthElevation * 0.16);
    this.targetTiltY = (t - 0.5) * n * this.settings.tiltStrength, this.targetTiltX = (e - 0.5) * n * this.settings.tiltStrength, this.fluid.splat(t, e, s * 16, -i * 16, 0.16, 1.1);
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
      for (let n = 0; n < tt; n++) {
        const a = n * 4, u = n * 2;
        let r = this.moteData[a], c = this.moteData[a + 1];
        const h = Math.max(0, Math.min(1, r * 0.45 + 0.5)), l = Math.max(0, Math.min(1, c * 0.45 + 0.5)), d = this.fluid.sample(h, l);
        this.moteVel[u] = this.moteVel[u] * 0.92 + d.vx * i * 0.08, this.moteVel[u + 1] = this.moteVel[u + 1] * 0.92 + d.vy * i * 0.08, r += (this.moteVel[u] + Math.sin(this.time * 0.45 + n) * 0.04) * e, c += (this.moteVel[u + 1] + Math.cos(this.time * 0.38 + n * 1.7) * 0.04) * e, r > 1.18 ? r = -1.18 : r < -1.18 && (r = 1.18), c > 1.18 ? c = -1.18 : c < -1.18 && (c = 1.18), this.moteData[a] = r, this.moteData[a + 1] = c;
      }
    }
  }
  ensureGLResources(t) {
    if (this.glRes && this.glRes.gl === t)
      return this.glRes;
    this.glRes && this.disposeGLResources();
    const e = t.createVertexArray(), s = t.createBuffer(), i = t.createBuffer(), n = t.createBuffer(), a = t.createBuffer(), u = t.createBuffer(), r = t.createBuffer(), c = t.createBuffer(), h = t.createBuffer(), l = t.createTexture();
    t.bindVertexArray(e), t.bindBuffer(t.ARRAY_BUFFER, s), t.enableVertexAttribArray(0), t.vertexAttribPointer(0, 3, t.FLOAT, !1, 28, 0), t.enableVertexAttribArray(1), t.vertexAttribPointer(1, 3, t.FLOAT, !1, 28, 12), t.enableVertexAttribArray(2), t.vertexAttribPointer(2, 1, t.FLOAT, !1, 28, 24), t.bindBuffer(t.ELEMENT_ARRAY_BUFFER, i);
    const d = (p, m) => {
      t.bindBuffer(t.ARRAY_BUFFER, m), t.enableVertexAttribArray(p), t.vertexAttribPointer(p, 4, t.FLOAT, !1, 16, 0), t.vertexAttribDivisor(p, 1);
    };
    d(3, n), d(4, a), d(5, u), d(6, r), d(7, c), d(8, h), t.bindVertexArray(null), t.bindTexture(t.TEXTURE_2D, l), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MIN_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_MAG_FILTER, t.LINEAR), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_S, t.CLAMP_TO_EDGE), t.texParameteri(t.TEXTURE_2D, t.TEXTURE_WRAP_T, t.CLAMP_TO_EDGE), this.fluidBytes.fill(128), t.texImage2D(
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
    const v = t.createVertexArray(), f = t.createBuffer(), g = t.createBuffer();
    return t.bindVertexArray(v), t.bindBuffer(t.ARRAY_BUFFER, f), t.bufferData(t.ARRAY_BUFFER, this.moteData, t.DYNAMIC_DRAW), t.enableVertexAttribArray(0), t.vertexAttribPointer(0, 4, t.FLOAT, !1, 16, 0), t.bindBuffer(t.ARRAY_BUFFER, g), t.bufferData(t.ARRAY_BUFFER, this.moteColors, t.STATIC_DRAW), t.enableVertexAttribArray(1), t.vertexAttribPointer(1, 3, t.FLOAT, !1, 12, 0), t.bindVertexArray(null), this.glRes = {
      gl: t,
      voxelVao: e,
      meshVbo: s,
      meshIbo: i,
      fromPosVbo: n,
      fromColVbo: a,
      fromMetaVbo: u,
      toPosVbo: r,
      toColVbo: c,
      toMetaVbo: h,
      fluidTex: l,
      moteVao: v,
      moteVbo: f,
      moteColVbo: g,
      uploadedShape: null,
      uploadedMeshIndices: 0,
      allocatedFloatLen: 0,
      cloudDirty: !0,
      liveOnlyDirty: !1
    }, this.glRes;
  }
  renderToGL(t, e, s, i) {
    if (this.instanceCount === 0) return;
    const n = fe(t), a = this.ensureGLResources(t);
    if (a.uploadedShape !== this.settings.shape) {
      const x = ue(this.settings.shape);
      t.bindBuffer(t.ARRAY_BUFFER, a.meshVbo), t.bufferData(t.ARRAY_BUFFER, x.vertices, t.STATIC_DRAW), t.bindBuffer(t.ELEMENT_ARRAY_BUFFER, a.meshIbo), t.bufferData(t.ELEMENT_ARRAY_BUFFER, x.indices, t.STATIC_DRAW), a.uploadedShape = this.settings.shape, a.uploadedMeshIndices = x.indexCount;
    }
    const u = this.instanceCount * 4;
    if (a.cloudDirty || a.liveOnlyDirty) {
      if (u > a.allocatedFloatLen) {
        a.allocatedFloatLen = Math.max(u, this.bufToPos.length);
        const b = (y, w) => {
          t.bindBuffer(t.ARRAY_BUFFER, y), t.bufferData(t.ARRAY_BUFFER, a.allocatedFloatLen * 4, t.DYNAMIC_DRAW), t.bufferSubData(t.ARRAY_BUFFER, 0, w.subarray(0, u));
        };
        b(a.fromPosVbo, this.bufFromPos), b(a.fromColVbo, this.bufFromCol), b(a.fromMetaVbo, this.bufFromMeta), b(a.toPosVbo, this.bufToPos), b(a.toColVbo, this.bufToCol), b(a.toMetaVbo, this.bufToMeta);
      } else {
        const b = (y, w) => {
          t.bindBuffer(t.ARRAY_BUFFER, y), t.bufferSubData(t.ARRAY_BUFFER, 0, w.subarray(0, u));
        };
        a.cloudDirty && (b(a.fromPosVbo, this.bufFromPos), b(a.fromColVbo, this.bufFromCol), b(a.fromMetaVbo, this.bufFromMeta)), b(a.toPosVbo, this.bufToPos), b(a.toColVbo, this.bufToCol), b(a.toMetaVbo, this.bufToMeta);
      }
      a.cloudDirty = !1, a.liveOnlyDirty = !1;
    }
    this.fluid.packToRGBA8(this.fluidBytes), t.activeTexture(t.TEXTURE0), t.bindTexture(t.TEXTURE_2D, a.fluidTex), t.texSubImage2D(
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
    const r = e / Math.max(1, s), c = r < 1 ? 24 * Math.PI / (180 * Math.max(0.55, r)) : 24 * Math.PI / 180;
    pe(Math.min(Math.PI * 0.42, c), r, 0.5, 20, this.projMat), me(this.projMat, this.viewMat, this.viewProjMat);
    const h = 1 + Math.min(1, this.settings.depthElevation) * 0.85, l = Math.sin(this.time * 0.55) * 0.032 * this.settings.flowAmplitude * h, d = Math.cos(this.time * 0.42) * 0.045 * this.settings.flowAmplitude * h;
    ve(this.tiltX + l, this.tiltY + d, this.rotMat3);
    const v = this.toCloud ?? this.fromCloud, f = this.liveFrameCallback ? this.liveAspect : v ? v.aspect : 1, g = f < 1 ? f : 1, p = f > 1 ? 1 / f : 1;
    t.useProgram(n.voxelProg), t.bindVertexArray(a.voxelVao);
    const m = n.voxelUniforms;
    if (t.uniform1i(m.uFluidTex, 0), t.uniformMatrix4fv(m.uViewProj, !1, this.viewProjMat), t.uniformMatrix3fv(m.uModelRot, !1, this.rotMat3), t.uniform2f(m.uExtentScale, g, p), t.uniform1f(m.uTime, this.time), t.uniform1f(m.uMorphProgress, this.morphProgress), t.uniform1f(m.uMorphActive, this.morphActive ? 1 : 0), t.uniform1f(m.uFlowAmplitude, this.settings.flowAmplitude), t.uniform1f(m.uDepthScale, this.settings.depthScale), t.uniform1f(m.uGap, this.settings.gap), t.uniform1f(m.uBloomPulse, this.bloomPulse), t.uniform2f(m.uBloomCenter, this.bloomU, this.bloomV), t.uniform1f(m.uSpecular, this.settings.specular), t.uniform1f(m.uDepthElevation, this.settings.depthElevation), t.uniform1f(m.uZMotion, this.settings.zMotion), t.uniform1f(m.uDepthAnimMode, de(this.settings.depthAnimation)), t.drawElementsInstanced(
      t.TRIANGLES,
      a.uploadedMeshIndices,
      t.UNSIGNED_SHORT,
      0,
      this.instanceCount
    ), this.settings.stardust > 0.01) {
      t.depthMask(!1), t.useProgram(n.moteProg), t.bindVertexArray(a.moteVao), t.bindBuffer(t.ARRAY_BUFFER, a.moteVbo), t.bufferSubData(t.ARRAY_BUFFER, 0, this.moteData);
      const x = n.moteUniforms;
      t.uniformMatrix4fv(x.uViewProj, !1, this.viewProjMat), t.uniformMatrix3fv(x.uModelRot, !1, this.rotMat3), t.uniform1f(x.uPixelRatio, i), t.uniform1f(x.uMoteAlpha, this.settings.stardust * 0.65), t.uniform1f(x.uTime, this.time), t.drawArrays(t.POINTS, 0, tt), t.depthMask(!0);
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
const Rt = document.createElement("template");
Rt.innerHTML = `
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
class Et extends HTMLElement {
  constructor() {
    super();
    M(this, "engine", new ge());
    M(this, "kinetic", new _t(this.engine));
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
    M(this, "onPointerMove", (e) => {
      const { u: s, v: i } = this.normalizedCoords(e), n = s - this.lastPointerU, a = i - this.lastPointerV;
      this.lastPointerU = s, this.lastPointerV = i, this.engine.stir(s, i, n, a);
    });
    M(this, "onPointerDown", (e) => {
      const { u: s, v: i } = this.normalizedCoords(e);
      this.lastPointerU = s, this.lastPointerV = i, this.pointerDownTime = performance.now(), this.pointerDownPos = { x: e.clientX, y: e.clientY }, this.engine.setVortexHold(!0, s, i);
    });
    M(this, "onPointerUp", (e) => {
      const { u: s, v: i } = this.normalizedCoords(e), n = performance.now() - this.pointerDownTime, a = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      this.engine.setVortexHold(!1, s, i), n < 260 && a < 10 && (this.engine.triggerBloom(s, i), this.kineticActive && this.kinetic.triggerOnce());
    });
    M(this, "onPointerEnter", () => {
      this.isHovered = !0, this.kineticActive && this.kinetic.setHovered(!0);
    });
    M(this, "onPointerLeave", () => {
      this.isHovered = !1, this.kineticActive && this.kinetic.setHovered(!1), this.engine.clearPointer();
    });
    const e = this.attachShadow({ mode: "open" });
    e.appendChild(Rt.content.cloneNode(!0)), this.canvas = e.querySelector("canvas");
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
    this.isConnectedOnce || (this.syncAllAttributes(), this.isConnectedOnce = !0), this.measureSize(), this.setupObservers(), this.setupPointerEvents(), pt.register(this.stageClient), this.syncCarouselTimer();
  }
  disconnectedCallback() {
    var e, s;
    this.clearCarouselTimer(), pt.unregister(this.stageClient), (e = this.resizeObs) == null || e.disconnect(), this.resizeObs = null, (s = this.intersectObs) == null || s.disconnect(), this.intersectObs = null, this.teardownPointerEvents();
  }
  attributeChangedCallback(e, s, i) {
    if (s !== i)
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
      }
  }
  syncAllAttributes() {
    var F;
    const e = this.getAttribute("preset");
    e && this.engine.setPreset(e);
    const s = {}, i = this.getAttribute("resolution");
    i && Number.isFinite(Number(i)) && (s.resolution = Number(i));
    const n = this.getAttribute("depth-mode");
    n && (s.depthMode = n);
    const a = this.getAttribute("shape");
    a && (s.shape = a);
    const u = this.getAttribute("tilt");
    u && Number.isFinite(Number(u)) && (s.tiltStrength = Number(u));
    const r = this.getAttribute("stardust");
    r && Number.isFinite(Number(r)) && (s.stardust = Number(r)), this.hasAttribute("auto-key") && (s.autoKeyBackdrop = !0), this.getAttribute("interactive") === "false" && (s.interactive = !1);
    const c = this.getAttribute("depth-elevation");
    c && Number.isFinite(Number(c)) && (s.depthElevation = Number(c));
    const h = this.getAttribute("depth-animation");
    h && (s.depthAnimation = h);
    const l = this.getAttribute("z-motion");
    l && Number.isFinite(Number(l)) && (s.zMotion = Number(l)), this.hasAttribute("invert-depth") && (s.invertDepth = !0);
    const d = this.getAttribute("depth-channel");
    d && (s.depthChannel = d), this.engine.paused = this.hasAttribute("paused"), this.engine.settings = { ...this.engine.settings, ...s };
    const v = this.getAttribute("depth-map");
    v && (c || (this.engine.settings.depthElevation = 0.78), this.engine.setDepthMap(v, {
      autoEnableDepthMode: !n
    }));
    const f = this.getAttribute("src");
    f && this.engine.loadImage(f, !1);
    const g = this.getAttribute("font");
    g && (this.textOptions.font = g);
    const p = this.getAttribute("palette");
    p && (this.textOptions.palette = p);
    const m = this.getAttribute("pixel-scale");
    m && Number.isFinite(Number(m)) && (this.textOptions.pixelScale = Number(m));
    const x = this.getAttribute("letter-spacing");
    x && Number.isFinite(Number(x)) && (this.textOptions.letterSpacing = Number(x));
    const b = this.getAttribute("text");
    b !== null && (this.textValue = b.replace(/\\n/g, `
`), this.setText(this.textValue, this.textOptions, !1));
    const y = this.getAttribute("interval");
    y && Number.isFinite(Number(y)) && Number(y) >= 0.8 && (this.carouselIntervalSec = Number(y)), this.getAttribute("pause-on-hover") === "false" && (this.pauseOnHover = !1);
    const w = this.getAttribute("sequence"), S = typeof window < "u" && ((F = window.matchMedia) == null ? void 0 : F.call(window, "(prefers-reduced-motion: reduce)").matches), D = this.hasAttribute("autoplay") && !S;
    if (w) {
      const k = this.parseSequenceAttribute(w);
      k.length > 0 && this.setSequence(k, { interval: this.carouselIntervalSec, autoplay: D });
    } else D && (this.carouselAutoplay = !0);
  }
  measureSize() {
    const e = this.getBoundingClientRect();
    e.width > 0 && e.height > 0 && (this.logicalWidth = e.width, this.logicalHeight = e.height);
  }
  setupObservers() {
    this.resizeObs = new ResizeObserver((e) => {
      for (const s of e) {
        const { width: i, height: n } = s.contentRect;
        i > 0 && n > 0 && (this.logicalWidth = i, this.logicalHeight = n);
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
    const s = this.canvas.getBoundingClientRect(), i = Math.max(0, Math.min(1, (e.clientX - s.left) / Math.max(1, s.width))), n = Math.max(0, Math.min(1, (e.clientY - s.top) / Math.max(1, s.height)));
    return { u: i, v: n };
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
        const n = this.sequenceList[i], a = this.engine.settings;
        Pt(n, {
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
      s ? await this.engine.morphTo(a) : await this.engine.loadImage(a, !1);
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
    const i = Ut(e, s.name);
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
    var a;
    this.stopCarousel(), this.clearKineticClip();
    const n = e.replace(/\\n/g, `
`);
    this.textValue = n, this.textOptions = { ...this.textOptions, ...s }, this.engine.loadText(n, this.textOptions, i), this.textOptions.font === "silkscreen" && typeof document < "u" && ((a = document.fonts) != null && a.ready) && document.fonts.ready.then(() => {
      this.textValue === n && this.textOptions.font === "silkscreen" && this.engine.loadText(n, this.textOptions, !1);
    });
  }
  morphToText(e, s = {}) {
    this.setText(e, s, !0);
  }
  // Public 3D Depth Map API
  setDepthMap(e, s) {
    return this.engine.setDepthMap(e, s);
  }
  loadWithDepthMap(e, s, i = !1) {
    return this.textValue = null, this.clearKineticClip(), this.engine.loadImageWithDepth(e, s, i);
  }
  clearDepthMap() {
    return this.engine.clearDepthMap();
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
M(Et, "observedAttributes", [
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
  "depth-channel"
]);
function Me(o = "voxel-art") {
  customElements.get(o) || customElements.define(o, Et);
}
const Te = [
  { id: "none", label: "Classic 2.5D", tagline: "Attached bas-relief with no detached 3D Z-map" },
  { id: "auto-3d", label: "Auto 3D", tagline: "Smooth volumetric depth inferred from luminance & silhouette" },
  { id: "orb-sphere", label: "Orb Sphere", tagline: "Wraps artwork onto a forward-domed 3D celestial sphere" },
  { id: "z-ripple", label: "Z-Ripple", tagline: "Concentric undulating 3D wave basins & central crest" },
  { id: "portal-stage", label: "Portal Stage", tagline: "Foreground architectural frame receding into a floating core" }
], Se = [
  { id: "parallax-wave", label: "Parallax Wave", tagline: "Fluid waves travel across 3D Z-depth strata" },
  { id: "floating", label: "Floating 3D", tagline: "Foreground & background layers bob independently in Z" },
  { id: "z-ripple", label: "Z-Ripple Pulse", tagline: "Radial volumetric pulse propagating along Z" },
  { id: "strata-orbit", label: "Strata Orbit", tagline: "Depth strata counter-glide with pronounced 3D separation" },
  { id: "relief", label: "Bas-Relief", tagline: "Subtle sculptural Z breathing keeping tight registration" }
];
function Ce(o, t = 96) {
  const e = Math.max(24, Math.min(256, Math.round(t))), s = new Float32Array(e * e), i = 1 / Math.max(1, e - 1);
  for (let n = 0; n < e; n++) {
    const a = (n * i - 0.5) * 2;
    for (let u = 0; u < e; u++) {
      const r = (u * i - 0.5) * 2, c = Math.hypot(r, a), h = Math.max(Math.abs(r), Math.abs(a));
      let l = 0.5;
      switch (o) {
        case "orb-sphere": {
          const d = Math.min(1, c / 0.96), v = Math.sqrt(Math.max(0, 1 - d * d)), f = Math.exp(-Math.pow((c - 0.88) * 11, 2)) * 0.22;
          l = 0.14 + v * 0.82 + f;
          break;
        }
        case "z-ripple": {
          const d = Math.cos(c * 13.5) * 0.34 * Math.exp(-c * 0.85), v = Math.exp(-c * c * 3.4) * 0.42;
          l = 0.46 + d + v;
          break;
        }
        case "portal-stage": {
          const d = Math.max(0, (h - 0.68) / 0.32), v = Math.pow(Math.min(1, d), 0.72) * 0.78, f = Math.exp(-Math.pow(c / 0.44, 2.4)) * 0.64, g = 0.14 + (1 - Math.min(1, c)) * 0.12;
          l = Math.max(g, v, f);
          break;
        }
      }
      s[n * e + u] = Math.max(0, Math.min(1, l));
    }
  }
  return { width: e, height: e, values: s, min: 0, max: 1 };
}
function kt(o, t, e) {
  const s = Math.max(0, Math.min(1, o)), i = Math.round(s * 238), n = s > 0.65 ? Math.round((s - 0.65) * 48) : 0, a = s < 0.35 ? Math.round((0.35 - s) * 65) : 0;
  t[e] = Math.min(255, i + n + Math.round(a * 0.45)), t[e + 1] = Math.min(255, i + Math.round(n * 0.55)), t[e + 2] = Math.min(255, i + a), t[e + 3] = 255;
}
function xe(o, t, e = !1) {
  const s = t.getContext("2d");
  if (!s) return;
  const i = t.width, n = t.height, a = s.createImageData(i, n), u = o.min ?? 0, r = o.max ?? 1, c = Math.max(1e-5, r - u), h = o.values instanceof Uint8Array || o.values instanceof Uint8ClampedArray;
  for (let l = 0; l < n; l++) {
    const d = Math.min(o.height - 1, Math.floor(l / Math.max(1, n - 1) * (o.height - 1)));
    for (let v = 0; v < i; v++) {
      const f = Math.min(o.width - 1, Math.floor(v / Math.max(1, i - 1) * (o.width - 1))), g = o.values[d * o.width + f] ?? 0;
      let p = h ? g / 255 : (g - u) / c;
      p = Math.max(0, Math.min(1, p)), e && (p = 1 - p), kt(p, a.data, (l * i + v) * 4);
    }
  }
  s.putImageData(a, 0, 0);
}
async function Pe(o, t, e = !1, s = "luma") {
  var r;
  const i = t.getContext("2d");
  if (!i) return;
  const n = t.width, a = t.height;
  if (!o) {
    const c = i.createRadialGradient(n * 0.5, a * 0.45, 2, n * 0.5, a * 0.5, n * 0.55);
    c.addColorStop(0, e ? "#1e1030" : "#f2dfc4"), c.addColorStop(0.55, "#6a4ca8"), c.addColorStop(1, e ? "#f2dfc4" : "#160b24"), i.fillStyle = c, i.fillRect(0, 0, n, a);
    return;
  }
  if (typeof o == "object" && o !== null && "width" in o && "height" in o && "values" in o) {
    xe(o, t, e);
    return;
  }
  const u = await ht(o);
  try {
    i.clearRect(0, 0, n, a), i.drawImage(u.drawable, 0, 0, n, a);
    const c = i.getImageData(0, 0, n, a), h = c.data;
    for (let l = 0; l < h.length; l += 4) {
      const d = h[l] / 255, v = h[l + 1] / 255, f = h[l + 2] / 255, g = h[l + 3] / 255;
      let p = 0.2126 * d + 0.7152 * v + 0.0722 * f;
      s === "r" ? p = d : s === "g" ? p = v : s === "b" ? p = f : s === "a" && (p = g), e && (p = 1 - p), kt(p, h, l);
    }
    i.putImageData(c, 0, 0);
  } finally {
    (r = u.cleanup) == null || r.call(u);
  }
}
typeof customElements < "u" && Me("voxel-art");
export {
  vt as DEFAULT_SETTINGS,
  Se as DEPTH_ANIMATION_LIST,
  Te as DEPTH_MAP_PRESET_LIST,
  lt as FLOW_PRESETS,
  $t as FluidField2D,
  _t as LottieVoxelPlayer,
  we as PIXEL_FONT_LIST,
  Ae as PRESET_LIST,
  mt as TEXT_PALETTE_LIST,
  Et as VoxelArtElement,
  ge as VoxelEngine,
  ct as buildVoxelCloudFromGrid,
  ye as clearVoxelCache,
  Ce as createProceduralDepthGrid,
  yt as cubicBezierEase,
  dt as evalKeyframeTrack,
  ue as getVoxelGeometry,
  Ct as isDepthMapGrid,
  Ut as parseLottieJson,
  Me as registerVoxelArtElement,
  xe as renderDepthGridToCanvas,
  Pe as renderDepthSourceToCanvas,
  ne as renderPixelTextToCloud,
  Ft as renderPixelTextToGrid,
  rt as sampleDepthMapToGrid,
  pt as sharedVoxelStage,
  Pt as voxelizeImage
};
