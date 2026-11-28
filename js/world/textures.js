// =============================================================================
// textures.js — Prozedurale Texturen (keine externen Bilddateien nötig)
//  * Atlas:      ein großer Canvas mit vielen "Kacheln" (Gerätefronten, Lüftergitter ...)
//  * SignAtlas:  Beschilderung, wird bei Sprachwechsel neu gezeichnet
//  * Oberflächen: kachelbare Böden/Wände/Gelände (Weltmaßstab über UV in Metern)
// =============================================================================
import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Deterministischer Zufall
// ---------------------------------------------------------------------------
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export const FONT = '"Segoe UI", "Helvetica Neue", Roboto, Arial, sans-serif';
export const MONO = '"Cascadia Mono", Consolas, "DejaVu Sans Mono", monospace';

// ---------------------------------------------------------------------------
// Atlas
// ---------------------------------------------------------------------------
export class Atlas {
  /** logical: logische Kantenlänge (Zeichenkoordinaten), scale: physischer Faktor */
  constructor(logical = 4096, scale = 1) {
    this.L = logical;
    this.s = scale;
    this.P = Math.round(logical * scale);
    this.canvas = makeCanvas(this.P, this.P);
    this.ctx = this.canvas.getContext('2d');
    this.ctx.fillStyle = '#808080';
    this.ctx.fillRect(0, 0, this.P, this.P);
    this.tiles = new Map();
    this.pad = 6;           // logischer Rand gegen Farbbluten bei Mipmaps
    this.sky = [{ x: 0, y: 0, w: logical }];   // Skyline-Packer (deutlich weniger Verschnitt als Regale)
    this.used = 0;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    this.texture.generateMipmaps = true;
    this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    // Weiße Kachel für Flächen ohne Textur (Vertexfarbe bestimmt die Farbe)
    this.white = this.define('__white', 32, 32, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); });
  }

  _alloc(w, h) {
    // Skyline Bottom-Left: Position mit kleinster Oberkante wählen
    const p = this.pad, W = w + 2 * p, H = h + 2 * p, sky = this.sky, L = this.L;
    let best = null;
    for (let i = 0; i < sky.length; i++) {
      const x = sky[i].x;
      if (x + W > L) break;
      let y = 0, rem = W, j = i;
      while (rem > 0 && j < sky.length) { y = Math.max(y, sky[j].y); rem -= sky[j].w; j++; }
      if (rem > 0 || y + H > L) continue;
      if (!best || y < best.y || (y === best.y && x < best.x)) best = { i, x, y };
    }
    if (!best) return null;
    // Skyline aktualisieren
    const nx = best.x, ny = best.y + H, nend = nx + W;
    const out = [];
    for (const seg of sky) {
      const s0 = seg.x, s1 = seg.x + seg.w;
      if (s1 <= nx || s0 >= nend) { out.push(seg); continue; }
      if (s0 < nx) out.push({ x: s0, y: seg.y, w: nx - s0 });
      if (s1 > nend) out.push({ x: nend, y: seg.y, w: s1 - nend });
    }
    out.push({ x: nx, y: ny, w: W });
    out.sort((a, b) => a.x - b.x);
    // gleiche Höhen zusammenfassen
    this.sky = out.reduce((acc, seg) => { const last = acc[acc.length - 1]; if (last && last.y === seg.y && last.x + last.w === seg.x) last.w += seg.w; else acc.push({ ...seg }); return acc; }, []);
    return { x: best.x + p, y: best.y + p };
  }

  /** Kachel definieren. draw(ctx, w, h) zeichnet in logischen Pixeln (0..w, 0..h). */
  define(name, w, h, draw) {
    if (this.tiles.has(name)) return this.tiles.get(name);
    w = Math.max(4, Math.round(w)); h = Math.max(4, Math.round(h));
    const pos = this._alloc(w, h);
    if (!pos) {
      console.warn(`[Atlas] voll – Kachel "${name}" (${w}x${h}) nicht angelegt, nutze Weiß.`);
      return this.white;
    }
    const { x, y } = pos;
    const c = this.ctx, s = this.s;
    c.save();
    c.translate(x * s, y * s);
    c.scale(s, s);
    c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
    try { draw(c, w, h); } catch (e) { console.error(`[Atlas] Fehler beim Zeichnen von "${name}"`, e); }
    c.restore();
    this._extendEdges(x, y, w, h);
    const P = this.P, L = this.L;
    const inset = 0.5 / s; // halbes Pixel nach innen
    const tile = {
      name, x, y, w, h, atlas: this,
      u0: (x + inset) / L, u1: (x + w - inset) / L,
      v0: 1 - (y + h - inset) / L, v1: 1 - (y + inset) / L,
    };
    this.tiles.set(name, tile);
    this.used += w * h;
    this.texture.needsUpdate = true;
    return tile;
  }

  _extendEdges(x, y, w, h) {
    const s = this.s, c = this.ctx, cv = this.canvas;
    const p = Math.max(1, Math.round(this.pad * s));
    const X = Math.round(x * s), Y = Math.round(y * s), W = Math.round(w * s), H = Math.round(h * s);
    try {
      c.drawImage(cv, X, Y, 1, H, X - p, Y, p, H);             // links
      c.drawImage(cv, X + W - 1, Y, 1, H, X + W, Y, p, H);     // rechts
      c.drawImage(cv, X - p, Y, W + 2 * p, 1, X - p, Y - p, W + 2 * p, p);           // oben
      c.drawImage(cv, X - p, Y + H - 1, W + 2 * p, 1, X - p, Y + H, W + 2 * p, p);   // unten
    } catch (e) { /* ignorieren */ }
  }

  get(name) { return this.tiles.get(name) || null; }
  stats() { return { tiles: this.tiles.size, fill: (this.used / (this.L * this.L) * 100).toFixed(1) + '%', top: Math.max(...this.sky.map(s => s.y)) }; }
}

// ---------------------------------------------------------------------------
// Beschilderung (mehrsprachig, wird bei Sprachwechsel neu gezeichnet)
// ---------------------------------------------------------------------------
export const SIGN_STYLES = {
  room:      { bg: '#1d2b3a', fg: '#ffffff', accent: '#39a0ff', bold: true },
  info:      { bg: '#f4f5f6', fg: '#1b1f24', accent: null, bold: true },
  label:     { bg: '#e4e6e8', fg: '#111111', accent: null, bold: true, border: '#9aa0a6' },
  warn:      { bg: '#f5c400', fg: '#111111', accent: null, bold: true, icon: 'warn', border: '#111111' },
  danger:    { bg: '#c62828', fg: '#ffffff', accent: null, bold: true },
  exit:      { bg: '#1f9d55', fg: '#ffffff', accent: null, bold: true, icon: 'exit' },
  mandatory: { bg: '#1565c0', fg: '#ffffff', accent: null, bold: true, icon: 'mandatory' },
  rack:      { bg: '#101214', fg: '#e8e8e8', accent: null, bold: false, mono: true },
  screen:    { bg: '#06131c', fg: '#5ee0ff', accent: null, bold: false, mono: true },
  floor:     { bg: null, fg: '#f2c200', accent: null, bold: true },
  dark:      { bg: '#2a2f35', fg: '#ffffff', accent: null, bold: true },
  power:     { bg: '#f08c1a', fg: '#111111', accent: null, bold: true },
  powerB:    { bg: '#7b5cd6', fg: '#ffffff', accent: null, bold: true },
  cold:      { bg: '#2d7dd2', fg: '#ffffff', accent: null, bold: true },
  hot:       { bg: '#d2452d', fg: '#ffffff', accent: null, bold: true },
};

export class SignAtlas {
  constructor(size = 2048, pxPerM = 180) {
    this.size = size;
    this.pxPerM = pxPerM;
    this.pages = [];
    this.signs = [];
    this.lang = 'de';
    this._newPage();
  }
  _newPage() {
    const canvas = makeCanvas(this.size, this.size);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const page = { canvas, ctx: canvas.getContext('2d'), tex, shelfX: 0, shelfY: 0, shelfH: 0, index: this.pages.length };
    this.pages.push(page);
    return page;
  }
  _alloc(w, h) {
    const pad = 4;
    let page = this.pages[this.pages.length - 1];
    const W = w + 2 * pad, H = h + 2 * pad;
    if (page.shelfX + W > this.size) { page.shelfY += page.shelfH; page.shelfX = 0; page.shelfH = 0; }
    if (page.shelfY + H > this.size) {
      page = this._newPage();
    }
    const x = page.shelfX + pad, y = page.shelfY + pad;
    page.shelfX += W; page.shelfH = Math.max(page.shelfH, H);
    return { page, x, y };
  }
  /** text: string | {de,en}; wM/hM: Größe in Metern */
  add(text, wM, hM, styleName = 'room', opts = {}) {
    const ppm = opts.pxPerM || this.pxPerM;
    let w = Math.round(wM * ppm), h = Math.round(hM * ppm);
    const minH = 40;
    if (h < minH) { const f = minH / h; h = minH; w = Math.round(w * f); }
    const maxW = this.size - 16;
    if (w > maxW) { const f = maxW / w; w = maxW; h = Math.max(8, Math.round(h * f)); }
    const { page, x, y } = this._alloc(w, h);
    const S = this.size;
    const sign = {
      text, style: SIGN_STYLES[styleName] || SIGN_STYLES.room, page, x, y, w, h, opts,
      u0: (x + 0.5) / S, u1: (x + w - 0.5) / S, v0: 1 - (y + h - 0.5) / S, v1: 1 - (y + 0.5) / S,
    };
    this.signs.push(sign);
    this._draw(sign);
    page.tex.needsUpdate = true;
    return sign;
  }
  setLanguage(lang) {
    this.lang = lang;
    for (const s of this.signs) this._draw(s);
    for (const p of this.pages) p.tex.needsUpdate = true;
  }
  _str(text) {
    if (text == null) return '';
    if (typeof text === 'string') return text;
    return text[this.lang] ?? text.de ?? text.en ?? '';
  }
  _draw(sg) {
    const c = sg.page.ctx, st = sg.style;
    const { x, y, w, h } = sg;
    c.save();
    c.translate(x, y);
    c.beginPath(); c.rect(-2, -2, w + 4, h + 4); c.clip();
    c.clearRect(-2, -2, w + 4, h + 4);
    if (st.bg) {
      c.fillStyle = st.bg; c.fillRect(-2, -2, w + 4, h + 4);
    }
    let left = Math.round(h * 0.12);
    if (st.border) {
      c.strokeStyle = st.border; c.lineWidth = Math.max(2, h * 0.05);
      c.strokeRect(c.lineWidth / 2, c.lineWidth / 2, w - c.lineWidth, h - c.lineWidth);
    }
    if (st.accent) {
      c.fillStyle = sg.opts.accent || st.accent;
      c.fillRect(0, 0, Math.max(4, h * 0.08), h);
      left += Math.max(4, h * 0.08);
    }
    if (st.icon) {
      const s = h * 0.72, ix = left, iy = (h - s) / 2;
      drawSignIcon(c, st.icon, ix, iy, s, st);
      left += s + h * 0.15;
    }
    const str = this._str(sg.text);
    const lines = str.split('\n');
    const avail = w - left - h * 0.12;
    const fam = st.mono ? MONO : FONT;
    const weight = st.bold ? '700' : '500';
    let fs = Math.floor((h * 0.78) / (lines.length * 1.18));
    c.textBaseline = 'middle';
    const align = sg.opts.align || (st.icon || st.accent ? 'left' : 'center');
    for (let i = 0; i < 40; i++) {
      c.font = `${weight} ${fs}px ${fam}`;
      const maxW = Math.max(...lines.map(l => c.measureText(l).width));
      if (maxW <= avail || fs <= 8) break;
      fs = Math.floor(fs * 0.92);
    }
    c.fillStyle = sg.opts.fg || st.fg;
    const lh = fs * 1.18;
    const total = lh * lines.length;
    let ty = (h - total) / 2 + lh / 2;
    for (const l of lines) {
      if (align === 'left') { c.textAlign = 'left'; c.fillText(l, left, ty); }
      else { c.textAlign = 'center'; c.fillText(l, left + avail / 2 + (st.icon || st.accent ? 0 : 0), ty); }
      ty += lh;
    }
    c.restore();
  }
}

function drawSignIcon(c, kind, x, y, s, st) {
  c.save();
  c.translate(x, y);
  if (kind === 'warn') {
    c.fillStyle = '#111';
    c.beginPath(); c.moveTo(s / 2, s * 0.06); c.lineTo(s * 0.97, s * 0.92); c.lineTo(s * 0.03, s * 0.92); c.closePath(); c.fill();
    c.fillStyle = '#f5c400';
    c.beginPath(); c.moveTo(s / 2, s * 0.22); c.lineTo(s * 0.84, s * 0.84); c.lineTo(s * 0.16, s * 0.84); c.closePath(); c.fill();
    c.fillStyle = '#111';
    c.fillRect(s * 0.46, s * 0.38, s * 0.08, s * 0.26);
    c.fillRect(s * 0.46, s * 0.7, s * 0.08, s * 0.08);
  } else if (kind === 'exit') {
    // stilisiertes laufendes Männchen + Tür
    c.fillStyle = '#ffffff';
    c.fillRect(s * 0.62, s * 0.08, s * 0.3, s * 0.84);
    c.fillStyle = st.bg;
    c.fillRect(s * 0.66, s * 0.12, s * 0.22, s * 0.76);
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(s * 0.36, s * 0.18, s * 0.09, 0, Math.PI * 2); c.fill();
    c.lineWidth = s * 0.09; c.strokeStyle = '#ffffff'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(s * 0.34, s * 0.3); c.lineTo(s * 0.28, s * 0.58); c.stroke();
    c.beginPath(); c.moveTo(s * 0.28, s * 0.58); c.lineTo(s * 0.44, s * 0.74); c.lineTo(s * 0.42, s * 0.92); c.stroke();
    c.beginPath(); c.moveTo(s * 0.28, s * 0.58); c.lineTo(s * 0.16, s * 0.76); c.lineTo(s * 0.06, s * 0.8); c.stroke();
    c.beginPath(); c.moveTo(s * 0.33, s * 0.36); c.lineTo(s * 0.5, s * 0.46); c.stroke();
    c.beginPath(); c.moveTo(s * 0.33, s * 0.36); c.lineTo(s * 0.18, s * 0.42); c.stroke();
  } else if (kind === 'mandatory') {
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(s / 2, s / 2, s * 0.46, 0, Math.PI * 2); c.fill();
    c.fillStyle = st.bg;
    c.beginPath(); c.arc(s / 2, s / 2, s * 0.38, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff';
    c.fillRect(s * 0.46, s * 0.4, s * 0.08, s * 0.34);
    c.beginPath(); c.arc(s / 2, s * 0.3, s * 0.05, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

// ---------------------------------------------------------------------------
// Kachelbare Oberflächen (UV in Metern; repeat = 1/Weltgröße)
// ---------------------------------------------------------------------------
function noiseFill(ctx, w, h, rnd, base, amp, grain = 1, alpha = 1) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * amp;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
  }
  ctx.putImageData(img, 0, 0);
}

function blotches(ctx, w, h, rnd, count, color, rMin, rMax, alpha) {
  for (let i = 0; i < count; i++) {
    const x = rnd() * w, y = rnd() * h, r = rMin + rnd() * (rMax - rMin);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color.replace('A', String(alpha)));
    g.addColorStop(1, color.replace('A', '0'));
    ctx.fillStyle = g;
    // nahtlos: auch an den Rändern zeichnen
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      ctx.save(); ctx.translate(ox, oy); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
    }
  }
}

function surfaceTex(size, worldSize, draw, opts = {}) {
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  draw(ctx, size, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = opts.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.repeat.set(1 / worldSize, 1 / worldSize);
  t.anisotropy = 8;
  t.userData.worldSize = worldSize;
  return t;
}

export function createSurfaceTextures() {
  const T = {};
  const R = mulberry32(1234);

  T.concrete = surfaceTex(512, 4, (c, w, h) => {
    c.fillStyle = '#93969a'; c.fillRect(0, 0, w, h);
    blotches(c, w, h, R, 40, 'rgba(70,72,76,A)', 20, 90, 0.10);
    blotches(c, w, h, R, 30, 'rgba(190,192,196,A)', 15, 70, 0.10);
    noiseFill(c, w, h, R, 0, 22);
    // Fugenschnitt
    c.strokeStyle = 'rgba(60,60,60,0.35)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, 1); c.lineTo(w, 1); c.moveTo(1, 0); c.lineTo(1, h); c.stroke();
  });

  T.epoxy = surfaceTex(512, 2.4, (c, w, h) => {
    c.fillStyle = '#c4c8cc'; c.fillRect(0, 0, w, h);
    blotches(c, w, h, R, 25, 'rgba(150,155,160,A)', 20, 80, 0.12);
    noiseFill(c, w, h, R, 0, 10);
    // feines 60-cm-Raster
    c.strokeStyle = 'rgba(110,115,120,0.28)'; c.lineWidth = 1.5;
    for (let i = 0; i <= 4; i++) {
      const p = Math.round(i * w / 4);
      c.beginPath(); c.moveTo(p, 0); c.lineTo(p, h); c.stroke();
      c.beginPath(); c.moveTo(0, p); c.lineTo(w, p); c.stroke();
    }
  });

  T.terrazzo = surfaceTex(512, 2, (c, w, h) => {
    c.fillStyle = '#dcd6cc'; c.fillRect(0, 0, w, h);
    const cols = ['#8d8478', '#b7ab9a', '#5e5a55', '#efe9df', '#9aa3a8', '#c2b29a'];
    for (let i = 0; i < 1600; i++) {
      c.fillStyle = cols[(R() * cols.length) | 0];
      const x = R() * w, y = R() * h, r = 0.6 + R() * 2.6;
      c.beginPath(); c.ellipse(x, y, r, r * (0.6 + R() * 0.5), R() * 3, 0, Math.PI * 2); c.fill();
    }
    noiseFill(c, w, h, R, 0, 6);
  });

  T.raised = surfaceTex(512, 1.2, (c, w, h) => {
    c.fillStyle = '#c9cccd'; c.fillRect(0, 0, w, h);
    noiseFill(c, w, h, R, 0, 8);
    c.strokeStyle = '#7d8286'; c.lineWidth = 5;
    c.strokeRect(2, 2, w / 2 - 4, h / 2 - 4); c.strokeRect(w / 2 + 2, 2, w / 2 - 4, h / 2 - 4);
    c.strokeRect(2, h / 2 + 2, w / 2 - 4, h / 2 - 4); c.strokeRect(w / 2 + 2, h / 2 + 2, w / 2 - 4, h / 2 - 4);
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 2;
    c.strokeRect(7, 7, w / 2 - 14, h / 2 - 14); c.strokeRect(w / 2 + 7, h / 2 + 7, w / 2 - 14, h / 2 - 14);
  });

  T.asphalt = surfaceTex(512, 6, (c, w, h) => {
    c.fillStyle = '#4a4d50'; c.fillRect(0, 0, w, h);
    blotches(c, w, h, R, 30, 'rgba(30,30,32,A)', 30, 100, 0.12);
    noiseFill(c, w, h, R, 0, 30);
  });

  T.grass = surfaceTex(512, 8, (c, w, h) => {
    c.fillStyle = '#5f8a3e'; c.fillRect(0, 0, w, h);
    blotches(c, w, h, R, 50, 'rgba(70,110,40,A)', 30, 110, 0.35);
    blotches(c, w, h, R, 40, 'rgba(120,150,70,A)', 20, 80, 0.25);
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = R() < 0.5 ? 'rgba(40,70,25,0.35)' : 'rgba(140,175,90,0.30)';
      c.fillRect(R() * w, R() * h, 1, 2 + R() * 3);
    }
  });

  T.gravel = surfaceTex(512, 3, (c, w, h) => {
    c.fillStyle = '#9b968c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) {
      const g = 110 + R() * 110;
      c.fillStyle = `rgb(${g},${g - 6},${g - 14})`;
      c.beginPath(); c.arc(R() * w, R() * h, 1 + R() * 3, 0, Math.PI * 2); c.fill();
    }
  });

  T.wall = surfaceTex(256, 4, (c, w, h) => {
    c.fillStyle = '#e6e4df'; c.fillRect(0, 0, w, h);
    noiseFill(c, w, h, R, 0, 5);
  });

  T.cladding = surfaceTex(512, 2, (c, w, h) => {
    c.fillStyle = '#b9bec3'; c.fillRect(0, 0, w, h);
    const ribs = 8;
    for (let i = 0; i < ribs; i++) {
      const x = (i / ribs) * w;
      const g = c.createLinearGradient(x, 0, x + w / ribs, 0);
      g.addColorStop(0, 'rgba(255,255,255,0.35)');
      g.addColorStop(0.18, 'rgba(255,255,255,0.0)');
      g.addColorStop(0.5, 'rgba(0,0,0,0.0)');
      g.addColorStop(0.82, 'rgba(0,0,0,0.18)');
      g.addColorStop(1, 'rgba(0,0,0,0.25)');
      c.fillStyle = g; c.fillRect(x, 0, w / ribs, h);
    }
    noiseFill(c, w, h, R, 0, 6);
  });

  T.roof = surfaceTex(512, 6, (c, w, h) => {
    c.fillStyle = '#7b7f83'; c.fillRect(0, 0, w, h);
    noiseFill(c, w, h, R, 0, 16);
    c.strokeStyle = 'rgba(50,50,55,0.5)'; c.lineWidth = 3;
    for (let i = 0; i < 4; i++) { const y = i * h / 4; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  });

  T.pavers = surfaceTex(512, 2.4, (c, w, h) => {
    c.fillStyle = '#a7a39b'; c.fillRect(0, 0, w, h);
    noiseFill(c, w, h, R, 0, 14);
    c.strokeStyle = 'rgba(70,68,64,0.6)'; c.lineWidth = 2;
    const n = 8;
    for (let i = 0; i <= n; i++) {
      const p = i * w / n;
      c.beginPath(); c.moveTo(p, 0); c.lineTo(p, h); c.stroke();
      c.beginPath(); c.moveTo(0, p); c.lineTo(w, p); c.stroke();
    }
  });

  T.ceiling = surfaceTex(256, 1.2, (c, w, h) => {
    c.fillStyle = '#ecedee'; c.fillRect(0, 0, w, h);
    noiseFill(c, w, h, R, 0, 6);
    c.strokeStyle = '#b9bcbf'; c.lineWidth = 3;
    c.strokeRect(1, 1, w / 2 - 2, h / 2 - 2); c.strokeRect(w / 2 + 1, 1, w / 2 - 2, h / 2 - 2);
    c.strokeRect(1, h / 2 + 1, w / 2 - 2, h / 2 - 2); c.strokeRect(w / 2 + 1, h / 2 + 1, w / 2 - 2, h / 2 - 2);
  });

  // Einhausung (Polycarbonat-Paneele mit Alu-Rahmen, 1,2 m Raster)
  T.contain = surfaceTex(256, 1.2, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#d9dde1'); g.addColorStop(1, '#c9ced3');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    noiseFill(c, w, h, R, 0, 4);
    c.fillStyle = '#9aa1a8'; c.fillRect(0, 0, 6, h); c.fillRect(w - 3, 0, 3, h);
    c.fillStyle = '#b3b9bf'; c.fillRect(0, h / 2 - 2, w, 4);
  });

  return T;
}

// ---------------------------------------------------------------------------
// Spezialtexturen
// ---------------------------------------------------------------------------
/** Pfeile für Rohrleitungen (als emissiveMap; v = Länge in m) */
export function createFlowTexture() {
  const c = makeCanvas(64, 256);
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 64, 256);
  x.fillStyle = '#fff';
  // Chevron entlang der Rohrachse; Leinwand-y (oben) = +v
  for (let k = 0; k < 2; k++) {
    const y0 = 40 + k * 128;
    x.beginPath();
    // Spitze zeigt zur Leinwand-Unterseite (= kleineres v = Fließrichtung)
    x.moveTo(0, y0); x.lineTo(32, y0 + 40); x.lineTo(64, y0);
    x.lineTo(64, y0 + 24); x.lineTo(32, y0 + 64); x.lineTo(0, y0 + 24);
    x.closePath(); x.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(1, 1 / 1.2); // ein Pfeilpaar je 1,2 m
  return t;
}

/** Lüfterflügel mit Alpha (für rotierende Lüfter) */
export function createFanTexture() {
  const S = 256, c = makeCanvas(S, S), x = c.getContext('2d');
  x.clearRect(0, 0, S, S);
  x.translate(S / 2, S / 2);
  const blades = 7;
  for (let i = 0; i < blades; i++) {
    x.save();
    x.rotate(i * Math.PI * 2 / blades);
    const g = x.createLinearGradient(0, -20, 0, -S * 0.47);
    g.addColorStop(0, '#2a2d31'); g.addColorStop(1, '#4b5056');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(-10, -22);
    x.quadraticCurveTo(-48, -70, -30, -S * 0.46);
    x.quadraticCurveTo(10, -S * 0.49, 30, -S * 0.42);
    x.quadraticCurveTo(14, -60, 12, -22);
    x.closePath(); x.fill();
    x.restore();
  }
  x.fillStyle = '#1b1d20';
  x.beginPath(); x.arc(0, 0, 30, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#3d4248';
  x.beginPath(); x.arc(0, 0, 14, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Weicher Schatten (Blob) */
export function createBlobTexture() {
  const S = 128, c = makeCanvas(S, S), x = c.getContext('2d');
  const g = x.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.6)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  return t;
}

/** Icons für Hotspot-Marker: [info | action | tour] nebeneinander */
export function createMarkerTexture() {
  const S = 128, c = makeCanvas(S * 4, S), x = c.getContext('2d');
  const draw = (i, fill, ring, glyph) => {
    const cx = i * S + S / 2, cy = S / 2;
    x.fillStyle = 'rgba(0,0,0,0.35)';
    x.beginPath(); x.arc(cx, cy + 3, S * 0.44, 0, Math.PI * 2); x.fill();
    x.fillStyle = ring;
    x.beginPath(); x.arc(cx, cy, S * 0.44, 0, Math.PI * 2); x.fill();
    x.fillStyle = fill;
    x.beginPath(); x.arc(cx, cy, S * 0.36, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ffffff';
    x.strokeStyle = '#ffffff';
    glyph(cx, cy);
  };
  // info
  draw(0, '#1f6fd1', '#ffffff', (cx, cy) => {
    x.font = `700 ${S * 0.52}px Georgia, "Times New Roman", serif`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('i', cx, cy + 3);
  });
  // action (Zahnrad/Hand -> Play-Dreieck)
  draw(1, '#e07a10', '#ffffff', (cx, cy) => {
    x.beginPath(); x.moveTo(cx - S * 0.1, cy - S * 0.16); x.lineTo(cx + S * 0.17, cy); x.lineTo(cx - S * 0.1, cy + S * 0.16); x.closePath(); x.fill();
  });
  // tour (Fähnchen)
  draw(2, '#1f9d55', '#ffffff', (cx, cy) => {
    x.fillRect(cx - S * 0.12, cy - S * 0.2, S * 0.05, S * 0.4);
    x.beginPath(); x.moveTo(cx - S * 0.07, cy - S * 0.2); x.lineTo(cx + S * 0.18, cy - S * 0.11); x.lineTo(cx - S * 0.07, cy - S * 0.02); x.closePath(); x.fill();
  });
  // Teleportziel (Ring)
  {
    const cx = 3 * S + S / 2, cy = S / 2;
    x.lineWidth = S * 0.08; x.strokeStyle = '#7fe0ff';
    x.beginPath(); x.arc(cx, cy, S * 0.4, 0, Math.PI * 2); x.stroke();
    x.lineWidth = S * 0.04;
    x.beginPath(); x.arc(cx, cy, S * 0.22, 0, Math.PI * 2); x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Weicher Leuchtpunkt (LEDs) */
export function createGlowTexture() {
  const S = 64, c = makeCanvas(S, S), x = c.getContext('2d');
  const g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.25)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  return t;
}

/** Himmel als Verlauf (für scene.background) */
export function createSkyTexture() {
  const c = makeCanvas(16, 512), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#5d8fc9');
  g.addColorStop(0.42, '#9fc1e3');
  g.addColorStop(0.5, '#dfe8ee');
  g.addColorStop(0.52, '#c9d2d6');
  g.addColorStop(1, '#8e9a8a');
  x.fillStyle = g; x.fillRect(0, 0, 16, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
}
