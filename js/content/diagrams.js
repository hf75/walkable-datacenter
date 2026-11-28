// =============================================================================
// diagrams.js — Schaubilder (Canvas 2D) für die Info-Panels, zweisprachig DE/EN.
// Jedes Diagramm: { title:{de,en}, aspect (Breite/Höhe), animated, draw(ctx, w, h, lang, t) }.
// Gezeichnet wird in einem virtuellen Koordinatensystem (Breite 1000), das gleichmäßig
// auf die Canvas-Größe skaliert wird → lesbar bei 420 px, scharf bei 900 px.
// Mindestschrift 10 px. Animierte Diagramme sind periodisch in t (Sekunden) und legen
// pro Frame keine großen Arrays an (statische Geometrie liegt in Modul-Konstanten).
// Kein ctx.setTransform: eine vom Aufrufer gesetzte Skalierung (devicePixelRatio) bleibt erhalten.
// =============================================================================

const TAU = Math.PI * 2;
const FONT = '"Segoe UI", "Helvetica Neue", Roboto, Arial, sans-serif';
const NODASH = [];

// Farben (entsprechen layout.COLORS)
const C = {
  bg: '#0d1620', panel: '#111d29', box: '#15212e', box2: '#1b2a3a', edge: '#2b3d50',
  text: '#e8eef5', dim: '#a2b2c3', faint: '#6c7f93', line: '#5b6b7c', grid: 'rgba(130,165,200,0.05)',
  fiber: '#f2c500', mm: '#3cc8c8', pA: '#f08c1a', pB: '#7b5cd6', pBt: '#a891f2',
  cold: '#2d7dd2', coldT: '#63a9f2', hot: '#d2452d', hotT: '#f27a60', glycol: '#3aa655', glycolT: '#62cf80',
  heat: '#e8892b', data: '#5ee0ff', ok: '#3ccf7a', alarm: '#ff4d4d', warn: '#ffb020',
  tcsS: '#2ec4d6', tcsR: '#c0479a', tcsRt: '#e070bd', oob: '#2f6fdb', oobT: '#6b9cf0',
};

// ---------------------------------------------------------------------------
// Kleine Helfer
// ---------------------------------------------------------------------------
const tr = (lang, de, en) => (lang === 'en' ? en : de);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, f) => a + (b - a) * f;
const smooth = (e0, e1, x) => { const f = clamp((x - e0) / (e1 - e0), 0, 1); return f * f * (3 - 2 * f); };
const fmod = (a, n) => ((a % n) + n) % n;
const nl = (s) => { let n = 1; for (let i = 0; i < s.length; i++) if (s.charCodeAt(i) === 10) n++; return n; };

const _rgb = new Map();
function rgb(hex) {
  let v = _rgb.get(hex);
  if (!v) { const n = parseInt(hex.slice(1), 16); v = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; _rgb.set(hex, v); }
  return v;
}
const _ca = new Map();
/** Farbe mit Deckkraft (gecacht, Alpha in 0,02-Schritten) */
function ca(hex, a) {
  const q = Math.round(clamp(a, 0, 1) * 50);
  const key = hex + q;
  let s = _ca.get(key);
  if (s === undefined) { const c = rgb(hex); s = `rgba(${c[0]},${c[1]},${c[2]},${q / 50})`; _ca.set(key, s); }
  return s;
}
const _mix = new Map();
/** Mischfarbe zweier Hex-Farben (gecacht, 33 Stufen) */
function mix(h1, h2, f) {
  const q = Math.round(clamp(f, 0, 1) * 32);
  const key = h1 + h2 + q;
  let s = _mix.get(key);
  if (s === undefined) {
    const a = rgb(h1), b = rgb(h2), g = q / 32;
    s = `rgb(${Math.round(a[0] + (b[0] - a[0]) * g)},${Math.round(a[1] + (b[1] - a[1]) * g)},${Math.round(a[2] + (b[2] - a[2]) * g)})`;
    _mix.set(key, s);
  }
  return s;
}

// ---------------------------------------------------------------------------
// Rahmen: Hintergrund, Skalierung, dezentes Raster
// ---------------------------------------------------------------------------
let K = 1;        // Pixel je virtueller Einheit
let MINF = 10;    // Mindestschriftgröße in virtuellen Einheiten (= 10 px)

function begin(ctx, w, h, VW, VH) {
  ctx.save();
  ctx.globalAlpha = 1;
  ctx.setLineDash(NODASH);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, w, h);
  let k = Math.min(w / VW, h / VH);
  if (!(k > 0) || !isFinite(k)) k = 1;
  K = k; MINF = 10 / k;
  ctx.translate((w - VW * k) / 2, (h - VH * k) / 2);
  ctx.scale(k, k);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.textBaseline = 'middle';
  ctx.beginPath();
  for (let x = 50; x < VW; x += 50) { ctx.moveTo(x, 0); ctx.lineTo(x, VH); }
  for (let y = 50; y < VH; y += 50) { ctx.moveTo(0, y); ctx.lineTo(VW, y); }
  ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.stroke();
}

/** Baut eine draw()-Funktion: virtuelle Größe VW×VH, body(ctx, lang, t) */
function diagram(VW, VH, body) {
  return function draw(ctx, w, h, lang, t) {
    begin(ctx, w, h, VW, VH);
    try { body(ctx, lang === 'en' ? 'en' : 'de', typeof t === 'number' && isFinite(t) ? t : 0); }
    finally { ctx.restore(); }
  };
}

// ---------------------------------------------------------------------------
// Text
// ---------------------------------------------------------------------------
function fnt(ctx, size, weight) { ctx.font = (weight || 400) + ' ' + size + 'px ' + FONT; }

/** Einzeiliger Text; schrumpft bei Bedarf auf maxW (nicht unter ~9 px). Gibt die Breite zurück. */
function txt(ctx, s, x, y, size, color, align, weight, maxW) {
  let fs = Math.round(Math.max(size || 26, MINF) * 4) / 4;
  fnt(ctx, fs, weight);
  let w = ctx.measureText(s).width;
  if (maxW > 0 && w > maxW) {
    const f2 = Math.max(fs * maxW / w, MINF * 0.9);
    if (f2 < fs) { fs = Math.round(f2 * 4) / 4; fnt(ctx, fs, weight); w = ctx.measureText(s).width; }
  }
  ctx.fillStyle = color || C.text;
  ctx.textAlign = align || 'center';
  ctx.fillText(s, x, y);
  return w;
}

/** Mehrzeiliger Text ('\n'), vertikal um y zentriert */
function txtM(ctx, s, x, y, size, color, align, weight, maxW, lh) {
  const step = Math.max(size || 26, MINF) * (lh || 1.17);
  let yy = y - (nl(s) - 1) * step / 2;
  let p = 0;
  for (;;) {
    const q = s.indexOf('\n', p);
    txt(ctx, q < 0 ? s.slice(p) : s.slice(p, q), x, yy, size, color, align, weight, maxW);
    if (q < 0) break;
    p = q + 1; yy += step;
  }
}

/** Pillen-Label mit Hintergrund. Gibt die Breite zurück. */
function tag(ctx, s, x, y, size, fg, bg, align, weight, border) {
  const fs = Math.round(Math.max(size || 22, MINF) * 4) / 4;
  fnt(ctx, fs, weight || 600);
  const w = ctx.measureText(s).width;
  const pw = w + fs * 0.9, ph = fs * 1.45;
  const x0 = align === 'left' ? x : align === 'right' ? x - pw : x - pw / 2;
  rr(ctx, x0, y - ph / 2, pw, ph, ph / 2);
  ctx.fillStyle = bg; ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1.6; ctx.stroke(); }
  ctx.fillStyle = fg; ctx.textAlign = 'center';
  ctx.fillText(s, x0 + pw / 2, y);
  return pw;
}

// ---------------------------------------------------------------------------
// Formen, Linien, Pfeile
// ---------------------------------------------------------------------------
function rr(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function panel(ctx, x, y, w, h, fill, border, r) {
  rr(ctx, x, y, w, h, r === undefined ? 12 : r);
  ctx.fillStyle = fill; ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = 1.6; ctx.stroke(); }
}
function strk(ctx, color, lw, dash, off) {
  ctx.strokeStyle = color; ctx.lineWidth = lw || 2;
  if (dash) { ctx.setLineDash(dash); ctx.lineDashOffset = off || 0; }
  ctx.stroke();
  if (dash) { ctx.setLineDash(NODASH); ctx.lineDashOffset = 0; }
}
function line(ctx, x1, y1, x2, y2, color, lw, dash, off) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  strk(ctx, color, lw, dash, off);
}
function dot(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = color; ctx.fill(); }
function ring(ctx, x, y, r, color, lw) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); strk(ctx, color, lw || 2); }

/** Pfeilspitze an (x,y) in Richtung ang */
function head(ctx, x, y, ang, s, color) {
  const c = Math.cos(ang), n = Math.sin(ang);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x - c * s + n * s * 0.55, y - n * s - c * s * 0.55);
  ctx.lineTo(x - c * s * 0.7, y - n * s * 0.7);
  ctx.lineTo(x - c * s - n * s * 0.55, y - n * s + c * s * 0.55);
  ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
}
function arrow(ctx, x1, y1, x2, y2, color, lw, hs, dash, off) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  hs = hs || (lw || 2) * 3 + 6;
  line(ctx, x1, y1, x2 - Math.cos(a) * hs * 0.6, y2 - Math.sin(a) * hs * 0.6, color, lw, dash, off);
  head(ctx, x2, y2, a, hs, color);
}
/** Polylinie aus flachem Array [x0,y0,x1,y1,…], optional mit runden Ecken r */
function pline(ctx, P, r) {
  const n = P.length;
  ctx.beginPath(); ctx.moveTo(P[0], P[1]);
  for (let i = 2; i < n; i += 2) {
    if (r > 0 && i < n - 2) ctx.arcTo(P[i], P[i + 1], P[i + 2], P[i + 3], r);
    else ctx.lineTo(P[i], P[i + 1]);
  }
}
/** Polylinie mit Pfeilspitze am Ende */
function parrow(ctx, P, color, lw, r, hs, dash, off) {
  const n = P.length;
  const ax = P[n - 2], ay = P[n - 1];
  const a = Math.atan2(ay - P[n - 3], ax - P[n - 4]);
  hs = hs || (lw || 2) * 3 + 6;
  ctx.beginPath(); ctx.moveTo(P[0], P[1]);
  for (let i = 2; i < n - 2; i += 2) {
    if (r > 0) ctx.arcTo(P[i], P[i + 1], P[i + 2], P[i + 3], r); else ctx.lineTo(P[i], P[i + 1]);
  }
  ctx.lineTo(ax - Math.cos(a) * hs * 0.6, ay - Math.sin(a) * hs * 0.6);
  strk(ctx, color, lw, dash, off);
  head(ctx, ax, ay, a, hs, color);
}
function plen(P) { let L = 0; for (let i = 2; i < P.length; i += 2) L += Math.hypot(P[i] - P[i - 2], P[i + 1] - P[i - 1]); return L; }
const PT = { x: 0, y: 0, a: 0, seg: 0, f: 0 };
/** Punkt auf Polylinie bei Bogenlänge d (schreibt in das gemeinsame Objekt PT) */
function pat(P, d) {
  const n = P.length;
  for (let i = 2; i < n; i += 2) {
    const dx = P[i] - P[i - 2], dy = P[i + 1] - P[i - 1];
    const sl = Math.hypot(dx, dy);
    if (d <= sl || i === n - 2) {
      const f = sl > 0 ? clamp(d / sl, 0, 1) : 0;
      PT.x = P[i - 2] + dx * f; PT.y = P[i - 1] + dy * f; PT.a = Math.atan2(dy, dx); PT.seg = (i >> 1) - 1; PT.f = f;
      return PT;
    }
    d -= sl;
  }
  PT.x = P[0]; PT.y = P[1]; PT.a = 0; PT.seg = 0; PT.f = 0;
  return PT;
}
/** Leuchtpunkt (Paket, Lichtimpuls) */
function glow(ctx, x, y, r, color, a) {
  const g = a === undefined ? 1 : a;
  if (g <= 0) return;
  ctx.globalAlpha = 0.2 * g; dot(ctx, x, y, r * 2.4, color);
  ctx.globalAlpha = 0.4 * g; dot(ctx, x, y, r * 1.5, color);
  ctx.globalAlpha = g; dot(ctx, x, y, r, color);
  ctx.globalAlpha = 0.85 * g; dot(ctx, x - r * 0.25, y - r * 0.25, r * 0.4, '#ffffff');
  ctx.globalAlpha = 1;
}
function okMark(ctx, x, y, s, color) {
  ctx.beginPath(); ctx.moveTo(x - s * 0.42, y + s * 0.02); ctx.lineTo(x - s * 0.12, y + s * 0.32); ctx.lineTo(x + s * 0.44, y - s * 0.32);
  strk(ctx, color, s * 0.2);
}
function xMark(ctx, x, y, s, color) {
  ctx.beginPath(); ctx.moveTo(x - s * 0.32, y - s * 0.32); ctx.lineTo(x + s * 0.32, y + s * 0.32);
  ctx.moveTo(x + s * 0.32, y - s * 0.32); ctx.lineTo(x - s * 0.32, y + s * 0.32);
  strk(ctx, color, s * 0.2);
}
/** Runde Plakette mit Haken (ok) oder Kreuz */
function badge(ctx, x, y, r, ok, col) {
  dot(ctx, x, y, r, col || (ok ? C.ok : C.alarm));
  if (ok) okMark(ctx, x, y + r * 0.04, r * 1.1, C.bg); else xMark(ctx, x, y, r * 1.1, C.bg);
}

// ---------------------------------------------------------------------------
// Icons (Linienpiktogramme, Mittelpunkt x,y, Kantenlänge s)
// ---------------------------------------------------------------------------
function ia(ctx, x1, y1, x2, y2, hs) {      // kleiner Pfeil innerhalb eines Icons
  const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), n = Math.sin(a);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - c * hs * 0.5, y2 - n * hs * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - c * hs + n * hs * 0.6, y2 - n * hs - c * hs * 0.6);
  ctx.lineTo(x2 - c * hs - n * hs * 0.6, y2 - n * hs + c * hs * 0.6);
  ctx.closePath(); ctx.fill();
}
function icon(ctx, k, x, y, s, col, p) {
  ctx.save();
  ctx.translate(x, y);
  const sc = s / 100;
  ctx.scale(sc, sc);
  ctx.strokeStyle = col; ctx.fillStyle = col;
  ctx.lineWidth = Math.max(6.5, 1.5 / (K * sc));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  switch (k) {
    case 'server':
      for (let i = 0; i < 3; i++) {
        const yy = -41 + i * 29;
        rr(ctx, -44, yy, 88, 22, 5); ctx.stroke();
        ctx.beginPath(); ctx.arc(30, yy + 11, 4.5, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-32, yy + 11); ctx.lineTo(-8, yy + 11); ctx.stroke();
      }
      break;
    case 'switch':
      rr(ctx, -46, -22, 92, 44, 7); ctx.stroke();
      for (let j = 0; j < 5; j++) ctx.fillRect(-36 + j * 13, -11, 8, 8);
      for (let j = 0; j < 5; j++) ctx.fillRect(-36 + j * 13, 3, 8, 8);
      ctx.beginPath(); ctx.arc(34, 0, 5, 0, TAU); ctx.fill();
      break;
    case 'router':
      ctx.beginPath(); ctx.arc(0, 0, 42, 0, TAU); ctx.stroke();
      ia(ctx, 0, -6, 0, -30, 16); ia(ctx, 0, 6, 0, 30, 16); ia(ctx, -32, 0, -9, 0, 16); ia(ctx, 32, 0, 9, 0, 16);
      break;
    case 'shield':
      ctx.beginPath(); ctx.moveTo(0, -44);
      ctx.bezierCurveTo(16, -34, 30, -33, 40, -32); ctx.lineTo(40, -4);
      ctx.bezierCurveTo(40, 22, 22, 37, 0, 46); ctx.bezierCurveTo(-22, 37, -40, 22, -40, -4);
      ctx.lineTo(-40, -32); ctx.bezierCurveTo(-30, -33, -16, -34, 0, -44); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, 1); ctx.lineTo(-4, 13); ctx.lineTo(17, -12); ctx.stroke();
      break;
    case 'lb':
      ctx.beginPath(); ctx.arc(-30, 0, 13, 0, TAU); ctx.fill();
      for (let j = 0; j < 3; j++) {
        const yy = (j - 1) * 30;
        ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(19, yy); ctx.stroke();
        ctx.beginPath(); ctx.arc(30, yy, 10, 0, TAU); ctx.stroke();
      }
      break;
    case 'lock':
      ctx.beginPath(); ctx.moveTo(-20, -4); ctx.lineTo(-20, -18); ctx.arc(0, -18, 20, Math.PI, 0); ctx.lineTo(20, -4); ctx.stroke();
      rr(ctx, -32, -6, 64, 50, 8); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 13, 6.5, 0, TAU); ctx.fill(); ctx.fillRect(-3, 14, 6, 15);
      break;
    case 'globe':
      ctx.beginPath(); ctx.arc(0, 0, 42, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 17, 42, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(42, 0); ctx.moveTo(-35, -22); ctx.lineTo(35, -22); ctx.moveTo(-35, 22); ctx.lineTo(35, 22); ctx.stroke();
      break;
    case 'laptop':
      rr(ctx, -34, -36, 68, 48, 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-47, 23); ctx.lineTo(47, 23); ctx.lineTo(40, 33); ctx.lineTo(-40, 33); ctx.closePath(); ctx.fill();
      break;
    case 'dns':
      ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, 46); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-30, -34); ctx.lineTo(24, -34); ctx.lineTo(36, -24); ctx.lineTo(24, -14); ctx.lineTo(-30, -14); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(30, -2); ctx.lineTo(-24, -2); ctx.lineTo(-36, 8); ctx.lineTo(-24, 18); ctx.lineTo(30, 18); ctx.closePath(); ctx.stroke();
      break;
    case 'app':
      rr(ctx, -44, -36, 88, 72, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-44, -18); ctx.lineTo(44, -18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(-25, 9); ctx.lineTo(-12, 22); ctx.moveTo(12, -4); ctx.lineTo(25, 9); ctx.lineTo(12, 22); ctx.stroke();
      break;
    case 'db':
      ctx.beginPath(); ctx.ellipse(0, -28, 36, 12, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-36, -28); ctx.lineTo(-36, 28); ctx.ellipse(0, 28, 36, 12, 0, Math.PI, 0, true); ctx.lineTo(36, -28); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 0, 36, 12, 0, Math.PI, 0, true); ctx.stroke();
      break;
    case 'chip':
      rr(ctx, -30, -30, 60, 60, 7); ctx.stroke();
      rr(ctx, -14, -14, 28, 28, 4); ctx.fill();
      ctx.beginPath();
      for (let i = -1; i <= 1; i++) {
        const q = i * 15;
        ctx.moveTo(q, -30); ctx.lineTo(q, -44); ctx.moveTo(q, 30); ctx.lineTo(q, 44);
        ctx.moveTo(-30, q); ctx.lineTo(-44, q); ctx.moveTo(30, q); ctx.lineTo(44, q);
      }
      ctx.stroke();
      break;
    case 'battery': {
      rr(ctx, -44, -24, 80, 48, 7); ctx.stroke();
      ctx.fillRect(38, -10, 9, 20);
      const lv = p === undefined ? 0.75 : clamp(p, 0, 1);
      if (lv > 0.01) { rr(ctx, -36, -16, 64 * lv, 32, 3); ctx.fill(); }
      break;
    }
    case 'gen':
      ctx.beginPath(); ctx.arc(0, 0, 42, 0, TAU); ctx.stroke();
      ctx.font = '700 40px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('G', 0, -8);
      ctx.beginPath(); ctx.moveTo(-18, 22); ctx.bezierCurveTo(-9, 8, -9, 8, 0, 22); ctx.bezierCurveTo(9, 36, 9, 36, 18, 22); ctx.stroke();
      break;
    case 'trafo':
      ctx.beginPath(); ctx.arc(0, -16, 25, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 16, 25, 0, TAU); ctx.stroke();
      break;
    case 'pylon':
      ctx.beginPath();
      ctx.moveTo(-28, 46); ctx.lineTo(-7, -44); ctx.lineTo(7, -44); ctx.lineTo(28, 46);
      ctx.moveTo(-42, -26); ctx.lineTo(42, -26); ctx.moveTo(-32, -6); ctx.lineTo(32, -6);
      ctx.moveTo(-20, 16); ctx.lineTo(16, -5); ctx.moveTo(20, 16); ctx.lineTo(-16, -5);
      ctx.moveTo(-25, 34); ctx.lineTo(20, 16); ctx.moveTo(25, 34); ctx.lineTo(-20, 16);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(-40, -19, 4, 0, TAU); ctx.arc(40, -19, 4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(-30, 1, 4, 0, TAU); ctx.arc(30, 1, 4, 0, TAU); ctx.fill();
      break;
    case 'ups':
      rr(ctx, -40, -36, 80, 72, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-40, 36); ctx.lineTo(40, -36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-30, -14); ctx.bezierCurveTo(-24, -28, -18, -28, -14, -14); ctx.bezierCurveTo(-10, 0, -4, 0, 2, -14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, 12); ctx.lineTo(28, 12); ctx.moveTo(4, 23); ctx.lineTo(28, 23); ctx.stroke();
      break;
    case 'pdu':
      rr(ctx, -15, -46, 30, 92, 6); ctx.stroke();
      for (let i = 0; i < 5; i++) { rr(ctx, -7, -36 + i * 16, 14, 10, 2); ctx.fill(); }
      break;
    case 'rack':
      rr(ctx, -30, -46, 60, 92, 5); ctx.stroke();
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const yy = -32 + i * 13; ctx.moveTo(-19, yy); ctx.lineTo(10, yy); }
      ctx.stroke();
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(19, -32 + i * 13, 3.5, 0, TAU); ctx.fill(); }
      break;
    case 'fan':
      ctx.beginPath(); ctx.arc(0, 0, 44, 0, TAU); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.save(); ctx.rotate((p || 0) + i * TAU / 3);
        ctx.beginPath(); ctx.moveTo(4, -4); ctx.quadraticCurveTo(24, -28, 38, -6); ctx.quadraticCurveTo(22, 3, 4, 4); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
      break;
    case 'snow':
      ctx.beginPath();
      for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, dx = Math.cos(a) * 44, dy = Math.sin(a) * 44; ctx.moveTo(-dx, -dy); ctx.lineTo(dx, dy); }
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3, bx = Math.cos(a) * 27, by = Math.sin(a) * 27;
        ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a + 0.75) * 14, by + Math.sin(a + 0.75) * 14);
        ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a - 0.75) * 14, by + Math.sin(a - 0.75) * 14);
      }
      ctx.stroke();
      break;
    case 'hex':
      rr(ctx, -40, -42, 80, 84, 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-28, -30); ctx.lineTo(-14, 30); ctx.lineTo(0, -30); ctx.lineTo(14, 30); ctx.lineTo(28, -30); ctx.stroke();
      break;
    case 'coil':
      rr(ctx, -40, -42, 80, 84, 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-26, -28); ctx.lineTo(26, -28); ctx.lineTo(26, -9); ctx.lineTo(-26, -9); ctx.lineTo(-26, 10); ctx.lineTo(26, 10); ctx.lineTo(26, 29); ctx.lineTo(-26, 29); ctx.stroke();
      break;
    case 'heatpump':
      rr(ctx, -42, -40, 84, 80, 8); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 22, -Math.PI * 0.3, Math.PI * 1.3); ctx.stroke();
      {
        const a = -Math.PI * 0.3, ex = Math.cos(a) * 22, ey = Math.sin(a) * 22;
        ctx.beginPath(); ctx.moveTo(ex + 12, ey + 2); ctx.lineTo(ex - 4, ey - 12); ctx.lineTo(ex - 8, ey + 10); ctx.closePath(); ctx.fill();
      }
      break;
    case 'house':
      ctx.beginPath(); ctx.moveTo(-44, -2); ctx.lineTo(0, -42); ctx.lineTo(44, -2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-32, -12); ctx.lineTo(-32, 42); ctx.lineTo(32, 42); ctx.lineTo(32, -12); ctx.stroke();
      for (let i = -1; i <= 1; i++) { const xx = i * 14; ctx.beginPath(); ctx.moveTo(xx, 32); ctx.bezierCurveTo(xx - 8, 22, xx + 8, 16, xx, 4); ctx.stroke(); }
      break;
    case 'wrench':
      ctx.save(); ctx.lineWidth *= 1.9;
      ctx.beginPath(); ctx.moveTo(-34, 34); ctx.lineTo(4, -4); ctx.stroke();
      ctx.restore();
      ctx.beginPath(); ctx.arc(18, -18, 19, Math.PI * 0.05, Math.PI * 1.45); ctx.stroke();
      break;
    case 'pump':
      ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-14, -22); ctx.lineTo(24, 0); ctx.lineTo(-14, 22); ctx.closePath(); ctx.fill();
      break;
    case 'fiber':
      rr(ctx, -44, -18, 62, 36, 5); ctx.stroke();
      ctx.fillRect(-36, -9, 12, 7); ctx.fillRect(-36, 3, 12, 7);
      ctx.beginPath(); ctx.moveTo(18, -6); ctx.bezierCurveTo(32, -6, 32, -26, 46, -26); ctx.moveTo(18, 6); ctx.bezierCurveTo(32, 6, 32, 26, 46, 26); ctx.stroke();
      break;
    case 'terminal':
      rr(ctx, -44, -34, 88, 68, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-26, -12); ctx.lineTo(-12, 0); ctx.lineTo(-26, 12); ctx.moveTo(-4, 14); ctx.lineTo(18, 14); ctx.stroke();
      break;
    case 'building':
      ctx.beginPath(); ctx.moveTo(-34, 44); ctx.lineTo(-34, -30); ctx.lineTo(0, -44); ctx.lineTo(34, -30); ctx.lineTo(34, 44); ctx.closePath(); ctx.stroke();
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) ctx.fillRect(-22 + c * 16, -20 + r * 17, 10, 9);
      ctx.fillRect(-6, 32, 12, 12);
      break;
    default:
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

/**
 * Kasten mit optionalem Icon und Titel/Untertitel.
 * o: { c Akzentfarbe, fill, r, lw, t Titel, s Untertitel ('\n' erlaubt), icon, ic Iconfarbe, is Icongröße,
 *      lay 'left'|'top', ts/ss Schriftgrößen, tc/sc Textfarben, hi Hervorhebung 0..1, dim 0..1, dash }
 */
function box(ctx, x, y, w, h, o) {
  const c = o.c || C.line;
  const r = o.r === undefined ? Math.min(12, h * 0.2) : o.r;
  const da = o.dim ? 1 - o.dim * 0.62 : 1;
  const hi = o.hi || 0;
  if (hi > 0) {
    ctx.globalAlpha = 0.14 * hi; rr(ctx, x - 10, y - 10, w + 20, h + 20, r + 10); ctx.fillStyle = c; ctx.fill();
    ctx.globalAlpha = 0.25 * hi; rr(ctx, x - 5, y - 5, w + 10, h + 10, r + 5); ctx.fill();
  }
  ctx.globalAlpha = da;
  rr(ctx, x, y, w, h, r);
  ctx.fillStyle = o.fill || C.box; ctx.fill();
  if (hi > 0) { ctx.globalAlpha = 0.16 * hi * da; ctx.fillStyle = c; ctx.fill(); ctx.globalAlpha = da; }
  strk(ctx, c, o.lw || 2.4, o.dash);
  const ts = o.ts || 25, ss = o.ss || 21;
  let tx = x + w / 2, ty = y + h / 2, tw = w - 14;
  if (o.icon) {
    if (o.lay === 'top') {
      const is = o.is || Math.min(h * 0.36, 40);
      icon(ctx, o.icon, x + w / 2, y + 9 + is / 2, is, o.ic || c, o.ip);
      ty = y + 13 + is + (h - 17 - is) / 2;
    } else {
      const is = o.is || Math.min(h * 0.52, 44);
      icon(ctx, o.icon, x + 11 + is / 2, y + h / 2, is, o.ic || c, o.ip);
      tx = x + 17 + is + (w - 24 - is) / 2; tw = w - 26 - is;
    }
  }
  if (o.t) {
    const f1 = Math.max(ts, MINF), f2 = Math.max(ss, MINF);
    const h1 = nl(o.t) * f1 * 1.15, h2 = o.s ? nl(o.s) * f2 * 1.15 : 0;
    const top = ty - (h1 + h2) / 2;
    txtM(ctx, o.t, tx, top + h1 / 2, ts, o.tc || C.text, 'center', 600, tw, 1.15);
    if (o.s) txtM(ctx, o.s, tx, top + h1 + h2 / 2, ss, o.sc || C.dim, 'center', 400, tw, 1.15);
  }
  ctx.globalAlpha = 1;
}

// =============================================================================
// Diagramme
// =============================================================================
const D = {};

// ---------------------------------------------------------------------------
// 1) fiberPath — Carrier-POP → Erdreich → Schacht → Einführung → MMR → Kernnetz → Spine
// ---------------------------------------------------------------------------
const FP_SOIL = (() => {
  const a = []; let s = 12345;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 64; i++) a.push(132 + r() * 148, 62 + r() * 482, 0.8 + r() * 2.2);
  return a;
})();
const FP_ROUTE = [
  [112, 205, 850, 205, 850, 303, 864, 303],
  [112, 450, 850, 450, 850, 351, 864, 351],
];
const FP_RL = FP_ROUTE.map(plen);

D.fiberPath = {
  title: { de: 'Glasfaserweg: vom Carrier bis zum Spine', en: 'Fiber path: from carrier to spine' },
  aspect: 1.6,
  animated: true,
  draw: diagram(1000, 625, (ctx, lang, t) => {
    const LANES = [205, 450];
    // Zonen
    panel(ctx, 8, 52, 114, 500, 'rgba(255,255,255,0.03)');
    panel(ctx, 126, 52, 158, 500, 'rgba(138,106,69,0.17)');
    for (let i = 0; i < FP_SOIL.length; i += 3) dot(ctx, FP_SOIL[i], FP_SOIL[i + 1], FP_SOIL[i + 2], 'rgba(176,140,98,0.38)');
    panel(ctx, 309, 52, 377, 500, ca(C.fiber, 0.045));
    panel(ctx, 690, 52, 154, 500, ca(C.data, 0.045));
    panel(ctx, 848, 52, 144, 500, ca(C.data, 0.075));
    // Gebäudewand (Beton)
    ctx.fillStyle = '#4a5662'; ctx.fillRect(287, 52, 18, 500);
    ctx.beginPath();
    for (let y = 70; y < 552; y += 16) { ctx.moveTo(288, y); ctx.lineTo(304, y - 14); }
    strk(ctx, 'rgba(255,255,255,0.12)', 1.5);
    // Überschriften
    const hc = C.dim;
    txt(ctx, 'Carrier', 65, 30, 22, hc, 'center', 600, 112);
    txt(ctx, tr(lang, 'Erdreich', 'Underground'), 205, 30, 22, hc, 'center', 600, 156);
    txt(ctx, tr(lang, 'Meet-Me-Rooms', 'Meet-me rooms'), 497, 30, 22, hc, 'center', 600, 370);
    txt(ctx, tr(lang, 'Kernnetz', 'Core network'), 767, 30, 22, hc, 'center', 600, 150);
    txt(ctx, tr(lang, 'Halle 1', 'Hall 1'), 920, 30, 22, hc, 'center', 600, 140);
    txt(ctx, tr(lang, '≈ 1 m tief', '≈ 1 m deep'), 205, 538, 20, 'rgba(214,184,140,0.95)', 'center', 400, 150);

    // Querverbindung der Edge-Router + Hinweis Einführung (hinter den Kästen)
    line(ctx, 768, 253, 768, 402, ca(C.data, 0.55), 2.5, [6, 7]);
    line(ctx, 296, 300, 296, 224, C.dim, 1.6, [3, 4]);
    line(ctx, 296, 356, 296, 431, C.dim, 1.6, [3, 4]);

    for (let i = 0; i < 2; i++) {
      const Y = LANES[i], R = FP_ROUTE[i];
      // Leerrohr (HDPE) mit Faser
      line(ctx, 112, Y, 287, Y, '#3a4654', 20);
      line(ctx, 112, Y, 287, Y, '#1a232d', 13);
      pline(ctx, R, 8); strk(ctx, C.fiber, 3);
      // Lichtimpulse
      const L = FP_RL[i], off = fmod(t * 70 + i * 40, 80);
      for (let d = off; d < L; d += 80) { const p = pat(R, d); glow(ctx, p.x, p.y, 3.6, '#ffe873', 0.95); }
      // Schacht mit Kabelreserve
      const mx = 203;
      rr(ctx, mx - 37, Y - 44, 74, 76, 3); ctx.fillStyle = '#141d26'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(mx - 37, Y - 44); ctx.lineTo(mx - 37, Y + 32); ctx.lineTo(mx + 37, Y + 32); ctx.lineTo(mx + 37, Y - 44);
      strk(ctx, '#8b99a7', 5);
      line(ctx, mx - 46, Y - 48, mx + 46, Y - 48, '#b4bec8', 7);
      line(ctx, mx - 9, Y - 55, mx + 9, Y - 55, '#b4bec8', 3.5);
      line(ctx, mx - 37, Y, mx + 37, Y, C.fiber, 3);
      ctx.beginPath(); ctx.ellipse(mx, Y - 13, 22, 14, 0, 0, TAU); strk(ctx, C.fiber, 3);
      txt(ctx, i ? tr(lang, 'Schacht S', 'Manhole S') : tr(lang, 'Schacht W', 'Manhole W'), mx, Y + 55, 21, C.dim, 'center', 400, 150);
      // abgedichtete Wanddurchführung
      rr(ctx, 283, Y - 17, 26, 34, 4); ctx.fillStyle = '#27313c'; ctx.fill(); strk(ctx, '#c3ccd5', 2);
      dot(ctx, 288, Y - 11, 2.2, '#c3ccd5'); dot(ctx, 304, Y - 11, 2.2, '#c3ccd5');
      dot(ctx, 288, Y + 11, 2.2, '#c3ccd5'); dot(ctx, 304, Y + 11, 2.2, '#c3ccd5');
      // POP
      tag(ctx, tr(lang, 'Trasse ', 'Route ') + (i ? 'B' : 'A'), 14, Y - 84, 21, C.bg, C.fiber, 'left', 700);
      box(ctx, 16, Y - 52, 98, 104, { c: C.dim, icon: 'building', lay: 'top', is: 36, t: 'POP', s: 'Carrier ' + (i + 1), ts: 24 });
      // Meet-Me-Room
      txt(ctx, 'MMR ' + (i ? 'B' : 'A'), 318, Y - 62, 21, ca(C.fiber, 0.95), 'left', 700);
      const bc = ca(C.fiber, 0.85);
      box(ctx, 322, Y - 38, 98, 76, { c: bc, t: tr(lang, 'Spleiß', 'Splice'), s: tr(lang, 'Muffe', 'closure'), ts: 24 });
      box(ctx, 444, Y - 38, 98, 76, { c: bc, t: 'ODF', s: tr(lang, 'Verteiler', 'frame'), ts: 24 });
      box(ctx, 566, Y - 38, 108, 76, { c: bc, t: 'Cross-\nConnect', ts: 22 });
      // Kernnetz
      box(ctx, 700, Y - 48, 136, 96, { c: C.data, icon: 'router', lay: 'top', is: 34, t: 'Edge ' + (i + 1), s: tr(lang, 'Router (BGP)', 'router (BGP)'), ts: 24 });
    }
    // Spine in der Halle
    box(ctx, 864, 275, 120, 104, { c: C.data, icon: 'switch', lay: 'top', is: 34, t: 'Spine', s: 'Fabric', ts: 24 });
    // Hinweis Einführung
    panel(ctx, 214, 301, 164, 54, C.bg, C.dim, 10);
    txtM(ctx, tr(lang, 'Einführung\ngas-/wasserdicht', 'Wall entry\ngas-/watertight'), 296, 328, 20, C.text, 'center', 400, 150);
    // Fazit
    txt(ctx, tr(lang, '2 getrennte Trassen + 2 Carrier → kein gemeinsamer Ausfallpunkt',
      '2 separate routes + 2 carriers → no shared point of failure'), 500, 592, 23, C.text, 'center', 400, 970);
  }),
};

// ---------------------------------------------------------------------------
// 2) dwdm — mehrere Wellenlängen auf einem Faserpaar zwischen zwei Rechenzentren
// ---------------------------------------------------------------------------
const DW_COL = ['#ff6b6b', '#ffb347', '#7ee081', '#5ee0ff'];
const DW_Y = [138, 203, 268, 333];
const DW_TX = 234, DW_RXY = 264;
const DW_P = DW_Y.map((y) => [128, y, 168, y, 222, DW_TX, 778, DW_TX, 832, y, 872, y]);
const DW_PL = DW_P.map(plen);
const DW_RX = [778, DW_RXY, 222, DW_RXY];
const DW_RXL = plen(DW_RX);
const DW_D0 = DW_Y.map((y) => 40 + Math.hypot(54, y - DW_TX));   // Weg bis zum Faseranfang

function dwTrap(ctx, xw, xn) {     // Mux/Demux: breite Seite bei xw, schmale Seite bei xn
  ctx.beginPath(); ctx.moveTo(xw, 112); ctx.lineTo(xn, 218); ctx.lineTo(xn, 280); ctx.lineTo(xw, 360); ctx.closePath();
  ctx.fillStyle = C.box2; ctx.fill(); strk(ctx, C.dim, 2.4);
}
function dwAmp(ctx, x, y, dir) {
  ctx.beginPath(); ctx.moveTo(x + dir * 17, y); ctx.lineTo(x - dir * 13, y - 13); ctx.lineTo(x - dir * 13, y + 13); ctx.closePath();
  ctx.fillStyle = C.box2; ctx.fill(); strk(ctx, C.text, 2.2);
}

D.dwdm = {
  title: { de: 'DWDM: viele Wellenlängen auf einer Faser', en: 'DWDM: many wavelengths on one fiber' },
  aspect: 1.7,
  animated: true,
  draw: diagram(1000, 588, (ctx, lang, t) => {
    panel(ctx, 12, 50, 252, 378, ca(C.data, 0.04), ca(C.data, 0.22));
    panel(ctx, 736, 50, 252, 378, ca(C.data, 0.04), ca(C.data, 0.22));
    txt(ctx, tr(lang, 'Rechenzentrum A', 'Data center A'), 138, 77, 23, C.text, 'center', 700, 232);
    txt(ctx, tr(lang, 'Rechenzentrum B', 'Data center B'), 862, 77, 23, C.text, 'center', 700, 232);
    // Faserpaar (Mantel + Kern)
    line(ctx, 222, DW_TX, 778, DW_TX, '#26323f', 12); line(ctx, 222, DW_TX, 778, DW_TX, ca(C.fiber, 0.45), 2.5);
    line(ctx, 222, DW_RXY, 778, DW_RXY, '#26323f', 12); line(ctx, 222, DW_RXY, 778, DW_RXY, ca(C.fiber, 0.45), 2.5);
    // farbige Einzelfasern
    for (let i = 0; i < 4; i++) {
      line(ctx, 128, DW_Y[i], 168, DW_Y[i], DW_COL[i], 3);
      line(ctx, 832, DW_Y[i], 872, DW_Y[i], DW_COL[i], 3);
    }
    dwTrap(ctx, 168, 222); dwTrap(ctx, 832, 778);
    for (let i = 0; i < 4; i++) {
      line(ctx, 168, DW_Y[i], 222, DW_TX, ca(DW_COL[i], 0.85), 2.5);
      line(ctx, 832, DW_Y[i], 778, DW_TX, ca(DW_COL[i], 0.85), 2.5);
    }
    // Impulse Hinrichtung (je Farbe eigener Weg, auf der Faser verschachtelt)
    const sp = 150, v = 105;
    for (let i = 0; i < 4; i++) {
      const P = DW_P[i], L = DW_PL[i], c = DW_COL[i];
      for (let d = fmod(t * v + i * sp / 4 + DW_D0[i], sp); d < L; d += sp) {
        const p = pat(P, d);
        const a = smooth(0, 14, d) * (1 - smooth(L - 14, L, d));
        const dx = Math.cos(p.a) * 8, dy = Math.sin(p.a) * 8;
        ctx.globalAlpha = 0.3 * a; line(ctx, p.x - dx, p.y - dy, p.x + dx, p.y + dy, c, 10);
        ctx.globalAlpha = a; line(ctx, p.x - dx, p.y - dy, p.x + dx, p.y + dy, c, 4.5);
        ctx.globalAlpha = 1;
      }
    }
    // Rückrichtung (zweite Faser)
    const s2 = sp / 4, base = t * v;
    for (let d = fmod(base, s2), j = 0; d < DW_RXL; d += s2, j++) {
      const p = pat(DW_RX, d);
      const c = DW_COL[fmod(j - Math.floor(base / s2), 4)];
      const a = 0.7 * smooth(0, 14, d) * (1 - smooth(DW_RXL - 14, DW_RXL, d));
      ctx.globalAlpha = a; line(ctx, p.x - 7, p.y, p.x + 7, p.y, c, 4); ctx.globalAlpha = 1;
    }
    dwAmp(ctx, 500, DW_TX, 1); dwAmp(ctx, 500, DW_RXY, -1);
    // Transponder
    for (let i = 0; i < 4; i++) {
      const lab = 'λ' + (i + 1) + ' · 400G';
      box(ctx, 24, DW_Y[i] - 24, 104, 48, { c: DW_COL[i], t: lab, ts: 21, r: 8 });
      box(ctx, 872, DW_Y[i] - 24, 104, 48, { c: DW_COL[i], t: lab, ts: 21, r: 8 });
    }
    // Beschriftung
    txt(ctx, 'Transponder', 76, 393, 21, C.dim, 'center', 600, 120);
    txt(ctx, 'Mux', 196, 393, 21, C.dim, 'center', 600, 70);
    txt(ctx, 'Demux', 805, 393, 21, C.dim, 'center', 600, 80);
    txt(ctx, 'Transponder', 924, 393, 21, C.dim, 'center', 600, 120);
    txt(ctx, tr(lang, 'Verstärker (EDFA)', 'Amplifier (EDFA)'), 500, 197, 22, C.dim, 'center', 600, 300);
    txt(ctx, 'TX', 262, 216, 20, C.faint, 'center', 700);
    txt(ctx, 'RX', 262, 283, 20, C.faint, 'center', 700);
    txt(ctx, tr(lang, '1 Faserpaar · z. B. 80 km', '1 fiber pair · e.g. 80 km'), 500, 314, 23, C.text, 'center', 600, 440);
    txt(ctx, tr(lang, 'z. B. 64 λ × 400G ≈ 25,6 Tbit/s', 'e.g. 64 λ × 400G ≈ 25.6 Tbit/s'), 500, 344, 22, C.dim, 'center', 400, 440);
    // Spektrum
    panel(ctx, 290, 380, 420, 196, C.panel, C.edge);
    const yb = 528, yt = 440;
    for (let i = 0; i < 4; i++) {
      const cx = 410 + i * 60, c = DW_COL[i];
      ctx.beginPath(); ctx.moveTo(cx - 30, yb);
      ctx.bezierCurveTo(cx - 12, yb, cx - 9, yt, cx, yt); ctx.bezierCurveTo(cx + 9, yt, cx + 12, yb, cx + 30, yb);
      ctx.closePath(); ctx.fillStyle = ca(c, 0.28); ctx.fill(); strk(ctx, c, 2.5);
      txt(ctx, 'λ' + (i + 1), cx, yt - 18, 20, c, 'center', 700);
    }
    arrow(ctx, 316, yb, 692, yb, C.line, 2, 12);
    txt(ctx, tr(lang, 'Spektrum: Wellenlänge λ (C-Band ≈ 1550 nm)', 'Spectrum: wavelength λ (C-band ≈ 1550 nm)'), 500, 553, 20, C.dim, 'center', 400, 400);
  }),
};

// ---------------------------------------------------------------------------
// 3) leafSpine — Clos-Fabric mit ECMP und Überbuchung
// ---------------------------------------------------------------------------
const LS_L = [205, 275, 345, 415, 505, 575, 645, 715];
const LS_S = [240, 380, 540, 680];
const LS_E = [345, 575];
const LS_PATH = [[0, 0, 2], [1, 1, 3], [0, 2, 3], [1, 3, 2]].map((q) =>
  [205, 474, 205, 405, LS_S[q[0]], 285, LS_S[q[1]], 165, LS_S[q[2]], 285, 645, 405, 645, 474]);
const LS_PL = LS_PATH.map(plen);

D.leafSpine = {
  title: { de: 'Leaf-Spine-Netz (Clos)', en: 'Leaf-spine fabric (Clos)' },
  aspect: 1.55,
  animated: true,
  draw: diagram(1000, 645, (ctx, lang, t) => {
    // Zeilenbeschriftung
    const rc = C.dim;
    txt(ctx, 'Edge', 16, 62, 23, rc, 'left', 600, 150);
    txt(ctx, 'Super-Spine', 16, 165, 23, rc, 'left', 600, 150);
    txt(ctx, 'Spine', 16, 285, 23, rc, 'left', 600, 150);
    txt(ctx, 'Leaf / ToR', 16, 405, 23, rc, 'left', 600, 150);
    txt(ctx, 'Server', 16, 486, 23, rc, 'left', 600, 150);
    // Pods
    for (let p = 0; p < 2; p++) {
      rr(ctx, 172 + p * 300, 236, 276, 198, 14); ctx.fillStyle = 'rgba(255,255,255,0.025)'; ctx.fill();
      strk(ctx, C.line, 1.6, [7, 6]);
    }
    // Vermaschung
    const mc = ca(C.line, 0.6);
    ctx.beginPath();
    for (let p = 0; p < 2; p++) for (let i = 0; i < 4; i++) for (let s = 0; s < 2; s++) { ctx.moveTo(LS_L[p * 4 + i], 388); ctx.lineTo(LS_S[p * 2 + s], 304); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { ctx.moveTo(LS_S[i], 266); ctx.lineTo(LS_S[j], 184); }
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { ctx.moveTo(LS_S[i], 146); ctx.lineTo(LS_E[j], 82); }
    strk(ctx, mc, 1.6);
    tag(ctx, 'Pod 1', 180, 251, 19, C.dim, C.bg, 'left', 600);
    tag(ctx, 'Pod 2', 480, 251, 19, C.dim, C.bg, 'left', 600);
    // ECMP-Pfade
    for (let k = 0; k < 4; k++) { pline(ctx, LS_PATH[k], 0); strk(ctx, ca(C.data, 0.2), 5); }
    // Internet
    arrow(ctx, 345, 40, 345, 8, C.line, 2, 11); arrow(ctx, 575, 40, 575, 8, C.line, 2, 11);
    txt(ctx, 'Internet', 460, 22, 21, C.dim, 'center', 600);
    // Kästen
    for (let i = 0; i < 2; i++) box(ctx, LS_E[i] - 42, 42, 84, 40, { c: C.dim, t: 'Edge ' + (i + 1), ts: 21, r: 8 });
    for (let i = 0; i < 4; i++) box(ctx, LS_S[i] - 38, 146, 76, 38, { c: C.data, t: 'SS' + (i + 1), ts: 22, r: 8, fill: C.box2 });
    for (let i = 0; i < 4; i++) box(ctx, LS_S[i] - 36, 266, 72, 38, { c: C.data, t: 'S' + (i + 1), ts: 22, r: 8 });
    for (let i = 0; i < 8; i++) {
      const x = LS_L[i], hl = i === 0 || i === 6;
      line(ctx, x, 422, x, 472, C.line, 1.6);
      for (let j = 0; j < 3; j++) {
        rr(ctx, x - 23, 474 + j * 12, 46, 9, 2); ctx.fillStyle = C.box2; ctx.fill();
        strk(ctx, hl ? C.data : C.line, 1.5);
      }
      box(ctx, x - 28, 388, 56, 34, { c: C.mm, t: 'L' + (i + 1), ts: 21, r: 7 });
    }
    txt(ctx, tr(lang, 'Quelle', 'Source'), 205, 528, 20, C.data, 'center', 600);
    txt(ctx, tr(lang, 'Ziel', 'Destination'), 645, 528, 20, C.data, 'center', 600);
    // Pakete (ECMP: jeder Flow einen anderen gleich langen Pfad)
    for (let k = 0; k < 4; k++) {
      const P = LS_PATH[k], L = LS_PL[k];
      const d = fmod(t / 5 + k / 4, 1) * L;
      const fade = smooth(0, 18, d) * (1 - smooth(L - 18, L, d));
      for (let j = 4; j >= 1; j--) { const p = pat(P, d - j * 10); if (d - j * 10 > 0) glow(ctx, p.x, p.y, 4.5 - j * 0.6, C.data, fade * (0.5 - j * 0.09)); }
      const p = pat(P, d);
      glow(ctx, p.x, p.y, 7, C.data, fade);
    }
    // Überbuchung
    line(ctx, 743, 405, 768, 405, C.line, 1.6, [4, 4]);
    panel(ctx, 768, 148, 222, 306, C.panel, C.edge);
    txt(ctx, tr(lang, 'Überbuchung', 'Oversubscription'), 879, 176, 23, C.text, 'center', 700, 205);
    txt(ctx, tr(lang, 'je Leaf-Switch', 'per leaf switch'), 879, 202, 20, C.dim, 'center', 400, 205);
    txt(ctx, 'Downlinks 48 × 100G', 784, 238, 20, C.dim, 'left', 400, 196);
    rr(ctx, 784, 252, 190, 28, 6); ctx.fillStyle = ca(C.data, 0.3); ctx.fill(); strk(ctx, C.data, 1.8);
    txt(ctx, tr(lang, '4,8 Tbit/s', '4.8 Tbit/s'), 879, 266, 20, C.text, 'center', 700);
    txt(ctx, 'Uplinks 8 × 400G', 784, 304, 20, C.dim, 'left', 400, 196);
    rr(ctx, 784, 318, 127, 28, 6); ctx.fillStyle = ca(C.mm, 0.3); ctx.fill(); strk(ctx, C.mm, 1.8);
    txt(ctx, tr(lang, '3,2 Tbit/s', '3.2 Tbit/s'), 847, 332, 20, C.text, 'center', 700);
    txt(ctx, tr(lang, '4,8 : 3,2', '4.8 : 3.2'), 879, 376, 21, C.dim, 'center', 400);
    txt(ctx, tr(lang, '= 1,5 : 1', '= 1.5 : 1'), 879, 414, 34, C.data, 'center', 700, 205);
    // ECMP-Hinweis
    const w = tag(ctx, 'ECMP', 172, 592, 22, C.bg, C.data, 'left', 700);
    txt(ctx, tr(lang, 'Hash (5-Tupel) verteilt Flows auf gleich lange Pfade', 'Hash (5-tuple) spreads flows over equal-cost paths'),
      184 + w, 592, 22, C.text, 'left', 400, 800 - w);
  }),
};

// ---------------------------------------------------------------------------
// 4) requestFlow — Weg einer HTTP-Anfrage durch das Rechenzentrum (mit DSR)
// ---------------------------------------------------------------------------
const RF_N = [[115, 95], [115, 280], [370, 95], [630, 95], [885, 95], [885, 280], [885, 465], [630, 465], [370, 465]];
const RF_BOX = [
  ['laptop', 'Client', 'Client', 'Browser', 'browser'],
  ['dns', 'DNS', 'DNS', 'Resolver', 'resolver'],
  ['globe', 'Internet', 'Internet', 'IXP · Anycast', 'IXP · anycast'],
  ['router', 'Edge-Router', 'Edge router', 'BGP', 'BGP'],
  ['shield', 'Firewall', 'Firewall', 'DDoS-Schutz', 'DDoS filter'],
  ['lb', 'L4-LB', 'L4 LB', 'ECMP · VIP', 'ECMP · VIP'],
  ['lock', 'L7-Proxy', 'L7 proxy', 'TLS · HTTP', 'TLS · HTTP'],
  ['app', 'App-Server', 'App server', 'Anwendung', 'application'],
  ['db', 'Storage', 'Storage', 'Datenbank', 'database'],
];
const RF_LEGS = [
  [100, 137, 100, 238], [130, 238, 130, 137], [215, 84, 270, 84], [470, 84, 530, 84], [730, 95, 785, 95],
  [885, 137, 885, 238], [885, 322, 885, 423], [785, 452, 730, 452], [530, 452, 470, 452], [470, 478, 530, 478],
  [730, 478, 785, 478], [785, 436, 757, 436, 757, 168, 700, 168, 700, 137], [530, 108, 470, 108], [270, 108, 215, 108],
];
const RF_TO = [1, 0, 2, 3, 4, 5, 6, 7, 8, 7, 6, 3, 2, 0];
const RF_RESP = [0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1];
const RF_STEP = [0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 9, 9, 9];
const RF_LL = RF_LEGS.map(plen);
const RF_T0 = [], RF_T1 = [];
let RF_PERIOD = 0;
{
  let acc = 0.8;
  for (let i = 0; i < RF_LEGS.length; i++) { RF_T0.push(acc); acc += Math.max(0.55, RF_LL[i] / 230); RF_T1.push(acc); acc += 0.55; }
  RF_PERIOD = acc + 1.2;
}
const RF_CAP = [
  ['DNS-Auflösung', 'Der Name shop.example wird zur\nAnycast-VIP 203.0.113.10 aufgelöst',
    'DNS lookup', 'The name shop.example resolves to\nthe anycast VIP 203.0.113.10'],
  ['Internet & IXP', 'Anycast: BGP führt zum nächsten\nStandort, Peering am Internetknoten',
    'Internet & IXP', 'Anycast: BGP leads to the nearest\nsite, peering at the exchange (IXP)'],
  ['Edge-Router', 'Grenze zum Internet: BGP mit\nvoller Routing-Tabelle',
    'Edge router', 'Border to the internet: BGP with\nthe full routing table'],
  ['DDoS-Schutz & Firewall', 'Angriffe werden gefiltert, nur\nerlaubte Ports (z. B. 443) passieren',
    'DDoS protection & firewall', 'Attacks are filtered, only allowed\nports (e.g. 443) pass'],
  ['L4-Load-Balancer', 'ECMP + Hash (5-Tupel) wählt\neinen L7-Proxy aus',
    'L4 load balancer', 'ECMP + hash (5-tuple) picks\none L7 proxy'],
  ['L7-Proxy', 'TLS wird entschlüsselt, HTTP nach\nHost/Pfad weitergeleitet',
    'L7 proxy', 'TLS is terminated, HTTP is routed\nby host/path'],
  ['App-Server', 'Die Anwendung (z. B. im Container)\nverarbeitet die Anfrage',
    'App server', 'The application (e.g. a container)\nprocesses the request'],
  ['Storage', 'Daten kommen aus der Datenbank\noder dem Objektspeicher',
    'Storage', 'Data comes from the database\nor object storage'],
  ['Antwort', 'Die Antwort läuft zurück über\nApp-Server und L7-Proxy',
    'Response', 'The response travels back via\napp server and L7 proxy'],
  ['Direct Server Return', 'Die Antwort geht am L4-LB vorbei\ndirekt zum Client',
    'Direct server return', 'The response bypasses the L4 LB\nand goes straight to the client'],
];

D.requestFlow = {
  title: { de: 'Weg einer Web-Anfrage', en: 'Journey of a web request' },
  aspect: 1.55,
  animated: true,
  draw: diagram(1000, 645, (ctx, lang, t) => {
    const tt = fmod(t, RF_PERIOD);
    let cur = -1;
    for (let i = 0; i < RF_LEGS.length; i++) if (tt >= RF_T0[i]) cur = i;
    const moving = cur >= 0 && tt < RF_T1[cur];
    const u = moving ? (tt - RF_T0[cur]) / (RF_T1[cur] - RF_T0[cur]) : 1;
    const step = cur < 0 ? 0 : RF_STEP[cur];
    const node = cur < 0 ? 0 : RF_TO[cur];
    const hcol = cur >= 0 && RF_RESP[cur] ? C.ok : C.data;
    // Pfeile: erledigt = farbig, aktuell = hell, offen = grau
    for (let i = 0; i < RF_LEGS.length; i++) {
      const col = RF_RESP[i] ? C.ok : C.data;
      const active = cur === i && moving, done = cur > i || (cur === i && !moving);
      ctx.globalAlpha = active ? 1 : done ? 0.8 : 0.6;
      parrow(ctx, RF_LEGS[i], active || done ? col : C.line, active ? 3.4 : 2.4, 10, 13, RF_RESP[i] ? [7, 6] : null, -t * 18);
      ctx.globalAlpha = 1;
    }
    tag(ctx, 'https://shop.example', 15, 24, 19, C.dim, C.panel, 'left', 600, C.edge);
    // Stationen
    for (let i = 0; i < 9; i++) {
      const b = RF_BOX[i], n = RF_N[i];
      const hi = i === node ? (moving ? smooth(0.55, 1, u) : 1) : 0;
      box(ctx, n[0] - 100, n[1] - 42, 200, 84, {
        c: hi > 0 ? hcol : '#3f5871', icon: b[0], ic: hi > 0 ? hcol : C.dim, is: 40,
        t: tr(lang, b[1], b[2]), s: tr(lang, b[3], b[4]), ts: 24, ss: 20, hi,
      });
    }
    // Paket
    if (moving) {
      const e = u * u * (3 - 2 * u);
      const p = pat(RF_LEGS[cur], e * RF_LL[cur]);
      glow(ctx, p.x, p.y, 8, hcol);
    }
    // Erklärung des aktuellen Schritts
    panel(ctx, 240, 172, 495, 222, C.panel, C.edge, 14);
    const cap = RF_CAP[step];
    txt(ctx, tr(lang, 'Schritt ', 'Step ') + (step + 1) + ' / 10', 264, 201, 20, C.dim, 'left', 600);
    txt(ctx, tr(lang, cap[0], cap[2]), 264, 240, 28, hcol, 'left', 700, 450);
    txtM(ctx, tr(lang, cap[1], cap[3]), 264, 298, 23, C.text, 'left', 400, 452);
    for (let i = 0; i < 10; i++) {
      const x = 290 + i * 44, y = 364;
      if (i === step) { dot(ctx, x, y, 8, hcol); ring(ctx, x, y, 13, ca(hcol, 0.5), 2); }
      else if (i < step) dot(ctx, x, y, 6, ca(i >= 8 ? C.ok : C.data, 0.55));
      else ring(ctx, x, y, 6, C.line, 2);
    }
    // Legende
    arrow(ctx, 60, 592, 112, 592, C.data, 2.6, 12);
    txt(ctx, tr(lang, 'Anfrage', 'Request'), 124, 592, 21, C.dim, 'left', 400, 180);
    arrow(ctx, 330, 592, 382, 592, C.ok, 2.6, 12, [7, 6]);
    txt(ctx, tr(lang, 'Antwort (DSR = Direct Server Return)', 'Response (DSR = direct server return)'), 394, 592, 21, C.dim, 'left', 400, 590);
  }),
};

// ---------------------------------------------------------------------------
// 5) loadBalancer — Verteilung auf 4 Backends, Health-Check-Ausfall und Rückkehr
// ---------------------------------------------------------------------------
const LB_P = 18, LB_DT = 0.375;
const LB_CY = [130, 240, 350, 460];
const LB_BY = [110, 235, 360, 485];
const LB_COL = ['#5ee0ff', '#f2c500', '#ff7eb6', '#b39cff'];
const LB_NAME = ['A', 'B', 'C', 'D'];
const lbEntry = (c) => 262 + c * 22;
const lbExit = (b) => 262 + b * 22;
/** Punkt auf der Kurve vom LB-Ausgang zu Backend b (u 0..1) */
function lbCurve(b, u) {
  const y0 = lbExit(b), y3 = LB_BY[b], v = 1 - u;
  PT.x = v * v * v * 415 + 3 * v * v * u * 520 + 3 * v * u * u * 525 + u * u * u * 630;
  PT.y = v * v * v * y0 + 3 * v * v * u * y0 + 3 * v * u * u * y3 + u * u * u * y3;
  return PT;
}
function lbState(tt) { return tt < 6 ? 0 : tt < 7 ? 1 : tt < 13 ? 2 : tt < 14 ? 3 : 0; }
function lbTarget(c, ta) { return c === 2 && ta >= 7 && ta < 14 ? 3 : c; }

D.loadBalancer = {
  title: { de: 'Load Balancer & Health-Checks', en: 'Load balancer & health checks' },
  aspect: 1.6,
  animated: true,
  draw: diagram(1000, 625, (ctx, lang, t) => {
    const tt = fmod(t, LB_P);
    const st = lbState(tt);
    txt(ctx, tr(lang, 'Konsistentes Hashing', 'Consistent hashing'), 20, 30, 23, C.data, 'left', 700, 560);
    txt(ctx, tr(lang, 'gleicher Client → gleiches Backend', 'same client → same backend'), 20, 58, 20, C.dim, 'left', 400, 560);
    txt(ctx, tr(lang, '(Round Robin wäre: reihum 1 → 2 → 3 → 4)', '(round robin would be: 1 → 2 → 3 → 4 in turn)'), 20, 84, 17, C.faint, 'left', 400, 420);
    txt(ctx, 'Health-Check', 905, 40, 20, C.dim, 'center', 600, 160);
    // Leitungen
    for (let c = 0; c < 4; c++) line(ctx, 92, LB_CY[c], 215, lbEntry(c), ca(LB_COL[c], 0.35), 2);
    for (let b = 0; b < 4; b++) {
      const y0 = lbExit(b), y3 = LB_BY[b];
      ctx.beginPath(); ctx.moveTo(415, y0); ctx.bezierCurveTo(520, y0, 525, y3, 630, y3);
      if (b === 2 && st >= 2) strk(ctx, ca(C.line, 0.5), 2, [5, 6]); else strk(ctx, ca(C.line, 0.85), 2);
    }
    // Clients
    for (let c = 0; c < 4; c++) {
      icon(ctx, 'laptop', 62, LB_CY[c] - 6, 48, LB_COL[c]);
      txt(ctx, 'Client ' + LB_NAME[c], 62, LB_CY[c] + 32, 20, C.dim, 'center', 600, 110);
    }
    // Load Balancer
    box(ctx, 215, 228, 200, 140, { c: C.data, fill: C.box2 });
    icon(ctx, 'lb', 315, 262, 44, C.data);
    txt(ctx, 'Load Balancer', 315, 305, 24, C.text, 'center', 700, 186);
    txt(ctx, 'VIP 203.0.113.10', 315, 336, 19, C.dim, 'center', 400, 186);
    // Backends
    const s3 = tt < 7 ? 1 : tt < 14 ? 1 - smooth(7, 7.6, tt) : smooth(14, 14.6, tt);
    for (let b = 0; b < 4; b++) {
      const y = LB_BY[b];
      const bad = b === 2 && (st === 1 || st === 2);
      const out = b === 2 && (st === 2 || st === 3);
      const sc = bad ? C.alarm : C.ok;
      ctx.globalAlpha = out ? 0.5 : 1;
      rr(ctx, 630, y - 46, 190, 92, 12); ctx.fillStyle = bad ? ca(C.alarm, 0.1) : C.box; ctx.fill();
      strk(ctx, bad ? C.alarm : out ? C.line : '#3f5871', 2.4, out ? [7, 6] : null);
      icon(ctx, 'server', 664, y - 4, 40, bad ? C.alarm : C.dim);
      txt(ctx, 'Backend ' + (b + 1), 750, y - 24, 23, C.text, 'center', 700, 124);
      txt(ctx, '10.0.1.' + (11 + b), 750, y + 2, 19, C.dim, 'center', 400, 124);
      ctx.globalAlpha = 1;
      // Lastanteil
      const share = b === 2 ? s3 : b === 3 ? 2 - s3 : 1;
      rr(ctx, 692, y + 20, 100, 12, 6); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
      if (share > 0.02) { rr(ctx, 692, y + 20, 100 * share / 2, 12, 6); ctx.fillStyle = ca(C.data, 0.75); ctx.fill(); }
      // Status-LED
      const blink = bad ? 0.35 + 0.65 * (Math.sin(t * 9) > 0 ? 1 : 0) : 1;
      ctx.globalAlpha = blink; dot(ctx, 807, y + 26, 6, sc); ctx.globalAlpha = 1;
      // Health-Check
      const hp = fmod(tt, 2) / 0.7;
      if (hp < 1) { ctx.globalAlpha = 1 - hp; ring(ctx, 858, y, 15 + hp * 16, sc, 2.5); ctx.globalAlpha = 1; }
      badge(ctx, 858, y, 15, !bad);
      txt(ctx, bad ? 'Timeout' : 'OK', 882, y, 20, bad ? C.alarm : C.ok, 'left', 700, 108);
      if (out) tag(ctx, st === 2 ? tr(lang, 'aus dem Pool', 'out of pool') : tr(lang, 'wird geprüft', 'checking'), 725, y + 26, 18,
        C.bg, st === 2 ? C.alarm : C.warn, 'center', 700);
    }
    // Anfragen
    const n0 = Math.ceil((t - 1.8) / LB_DT), n1 = Math.floor(t / LB_DT);
    for (let n = n0; n <= n1; n++) {
      const ts = n * LB_DT, c = fmod(n, 4), col = LB_COL[c];
      const a = t - ts;
      const ta = fmod(ts + 0.67, LB_P);
      const b = lbTarget(c, ta);
      const fail = c === 2 && ta >= 6 && ta < 7;
      if (a < 0.55) {
        const u = a / 0.55;
        glow(ctx, lerp(92, 215, u), lerp(LB_CY[c], lbEntry(c), u), 6, col, smooth(0, 0.1, u));
      } else if (a >= 0.67 && a < 1.47) {
        const u = (a - 0.67) / 0.8;
        const p = lbCurve(b, u);
        glow(ctx, p.x, p.y, 6, fail && u > 0.6 ? C.alarm : col, 1 - smooth(0.9, 1, u) * 0.5);
      } else if (fail && a >= 1.47 && a < 1.8) {
        const u = (a - 1.47) / 0.33;
        ctx.globalAlpha = 1 - u; ring(ctx, 630, LB_BY[b], 8 + u * 18, C.alarm, 3); xMark(ctx, 630, LB_BY[b], 16, C.alarm); ctx.globalAlpha = 1;
      }
    }
    // Erklärung
    const msg = st === 0 ? (tt < 6 ? tr(lang, 'Alle 4 Backends gesund – Hash(Client) wählt immer dasselbe Backend',
      'All 4 backends healthy – hash(client) always picks the same backend')
      : tr(lang, 'Backend 3 zurück im Pool – Client C kehrt zurück', 'Backend 3 back in the pool – client C returns'))
      : st === 1 ? tr(lang, 'Backend 3 antwortet nicht – Health-Check schlägt fehl!', 'Backend 3 stops responding – health check fails!')
        : st === 2 ? tr(lang, 'Backend 3 entfernt – nur Client C wechselt zu Backend 4', 'Backend 3 removed – only client C moves to backend 4')
          : tr(lang, 'Backend 3 antwortet wieder – Health-Checks OK', 'Backend 3 responds again – health checks OK');
    panel(ctx, 20, 560, 960, 52, C.panel, st === 1 || st === 2 ? ca(C.alarm, 0.6) : C.edge, 12);
    txt(ctx, msg, 500, 586, 22, st === 1 ? '#ff8a8a' : C.text, 'center', 600, 930);
  }),
};

// ---------------------------------------------------------------------------
// 6) osiDc — OSI-/TCP-IP-Schichten und die passenden Komponenten im RZ
// ---------------------------------------------------------------------------
const OSI = [
  [7, 'Anwendung', 'Application', 'Daten', 'data', '#3ccf7a'],
  [6, 'Darstellung', 'Presentation', 'Kodierung, Verschlüsselung', 'encoding, encryption', '#3ccf7a'],
  [5, 'Sitzung', 'Session', 'Sitzungen', 'sessions', '#3ccf7a'],
  [4, 'Transport', 'Transport', 'Segmente · Ports', 'segments · ports', '#5a9cf0'],
  [3, 'Vermittlung', 'Network', 'Pakete · IP-Adressen', 'packets · IP addresses', '#5ee0ff'],
  [2, 'Sicherung', 'Data link', 'Frames · MAC-Adressen', 'frames · MAC addresses', '#3cc8c8'],
  [1, 'Bitübertragung', 'Physical', 'Bits · Licht / Strom', 'bits · light / current', '#f2c500'],
];
const OSI_TCP = [[0, 2, 'Anwendung', 'Application'], [3, 3, 'Transport', 'Transport'], [4, 4, 'Internet', 'Internet'], [5, 6, 'Netzzugang', 'Link']];
const OSI_DC = [
  [0, 2, 'lock', 'L7-Reverse-Proxy', 'L7 reverse proxy', 'HTTP(S) · TLS · DNS', 'HTTP(S) · TLS · DNS', 'Webserver · APIs', 'web servers · APIs'],
  [3, 3, 'lb', 'L4-Load-Balancer', 'L4 load balancer', 'TCP · UDP · Ports · VIP', 'TCP · UDP · ports · VIP'],
  [4, 4, 'router', 'Router · Spine · Edge', 'Router · spine · edge', 'IP · BGP · ECMP', 'IP · BGP · ECMP'],
  [5, 5, 'switch', 'Leaf-/ToR-Switch', 'Leaf/ToR switch', 'Ethernet · VLAN · VXLAN', 'Ethernet · VLAN · VXLAN'],
  [6, 6, 'fiber', 'Kabel & Optiken', 'Cables & optics', 'Glasfaser · DAC · Transceiver', 'fiber · DAC · transceivers'],
];

D.osiDc = {
  title: { de: 'OSI-Modell im Rechenzentrum', en: 'OSI model in the data center' },
  aspect: 1.35,
  animated: false,
  draw: diagram(1000, 740, (ctx, lang) => {
    const Y0 = 62, RH = 94;
    txt(ctx, tr(lang, 'OSI-Modell', 'OSI model'), 175, 32, 22, C.dim, 'center', 700, 300);
    txt(ctx, 'TCP/IP', 408, 32, 22, C.dim, 'center', 700, 128);
    txt(ctx, tr(lang, 'Im Rechenzentrum', 'In the data center'), 670, 32, 22, C.dim, 'center', 700, 350);
    txt(ctx, 'Mgmt', 928, 32, 22, C.dim, 'center', 700, 120);
    for (let i = 0; i < 7; i++) {
      const L = OSI[i], top = Y0 + i * RH, cy = top + RH / 2, col = L[5];
      panel(ctx, 20, top + 4, 310, RH - 8, ca(col, 0.08), ca(col, 0.45), 10);
      dot(ctx, 56, cy, 22, col);
      txt(ctx, String(L[0]), 56, cy + 1, 24, C.bg, 'center', 700);
      txt(ctx, tr(lang, L[1], L[2]), 92, cy - 13, 24, C.text, 'left', 700, 228);
      txt(ctx, tr(lang, L[3], L[4]), 92, cy + 15, 20, C.dim, 'left', 400, 228);
    }
    for (const g of OSI_TCP) {
      const top = Y0 + g[0] * RH, h = (g[1] - g[0] + 1) * RH, col = OSI[g[0]][5];
      panel(ctx, 344, top + 4, 128, h - 8, ca(col, 0.06), ca(col, 0.35), 10);
      txt(ctx, tr(lang, g[2], g[3]), 408, top + h / 2, 21, C.text, 'center', 600, 116);
    }
    for (const g of OSI_DC) {
      const top = Y0 + g[0] * RH, h = (g[1] - g[0] + 1) * RH, cy = top + h / 2, col = OSI[g[0]][5];
      line(ctx, 472, cy, 490, cy, ca(col, 0.6), 2);
      rr(ctx, 490, top + 4, 360, h - 8, 12); ctx.fillStyle = C.box; ctx.fill(); strk(ctx, col, 2.2);
      icon(ctx, g[2], 532, cy, 46, col);
      if (g.length > 7) {
        txt(ctx, tr(lang, g[3], g[4]), 574, cy - 30, 25, C.text, 'left', 700, 266);
        txt(ctx, tr(lang, g[5], g[6]), 574, cy + 2, 21, C.dim, 'left', 400, 266);
        txt(ctx, tr(lang, g[7], g[8]), 574, cy + 30, 21, C.dim, 'left', 400, 266);
      } else {
        txt(ctx, tr(lang, g[3], g[4]), 574, cy - 14, 24, C.text, 'left', 700, 266);
        txt(ctx, tr(lang, g[5], g[6]), 574, cy + 15, 20, C.dim, 'left', 400, 266);
      }
    }
    // Management / Out-of-Band – quer zu allen Schichten
    panel(ctx, 868, Y0 + 4, 120, 7 * RH - 8, ca(C.oob, 0.1), C.oob, 12);
    icon(ctx, 'terminal', 928, 118, 50, C.oobT);
    txt(ctx, 'OOB', 928, 172, 28, C.text, 'center', 700, 108);
    txtM(ctx, 'Manage-\nment', 928, 214, 20, C.dim, 'center', 400, 108);
    line(ctx, 888, 250, 968, 250, ca(C.oob, 0.6), 1.6);
    txt(ctx, 'BMC', 928, 284, 21, C.text, 'center', 600, 108);
    txt(ctx, 'Redfish', 928, 320, 21, C.text, 'center', 600, 108);
    txt(ctx, 'IPMI', 928, 356, 21, C.text, 'center', 600, 108);
    txtM(ctx, tr(lang, 'Konsolen-\nserver', 'console\nservers'), 928, 410, 21, C.text, 'center', 600, 108);
    line(ctx, 888, 460, 968, 460, ca(C.oob, 0.6), 1.6);
    txtM(ctx, tr(lang, 'eigenes\nNetz', 'separate\nnetwork'), 928, 506, 20, C.dim, 'center', 400, 108);
    txtM(ctx, tr(lang, 'für alle\nEbenen', 'for all\nlayers'), 928, 640, 20, C.oobT, 'center', 600, 108);
  }),
};

// ---------------------------------------------------------------------------
// 7) rackElevation — 48U-Rack, Frontansicht mit HE-Nummern
// ---------------------------------------------------------------------------
const RK_P = 16.6, RK_Y0 = 52;
const rkTop = (u) => RK_Y0 + (48 - u) * RK_P;     // Oberkante der HE u

function rkLabel(ctx, yDev, yLab, head, rest) {   // Führungslinie + Beschriftung
  ctx.beginPath(); ctx.moveTo(386, yDev); ctx.lineTo(446, yDev); ctx.lineTo(470, yLab); ctx.lineTo(480, yLab);
  strk(ctx, C.line, 1.6);
  dot(ctx, 386, yDev, 3, C.dim);
  const w = txt(ctx, head, 488, yLab, 23, C.text, 'left', 700);
  txt(ctx, rest, 496 + w, yLab, 22, C.dim, 'left', 400, 490 - w);
}
function rkBracket(ctx, y0, y1, x) {
  ctx.beginPath(); ctx.moveTo(x - 6, y0 + 1); ctx.lineTo(x, y0 + 1); ctx.lineTo(x, y1 - 1); ctx.lineTo(x - 6, y1 - 1);
  strk(ctx, C.dim, 2);
}

D.rackElevation = {
  title: { de: 'Rack-Frontansicht (48 HE)', en: 'Rack elevation (48U)' },
  aspect: 1.1,
  animated: false,
  draw: diagram(1000, 909, (ctx, lang) => {
    const p = RK_P;
    // HE-Lineal
    ctx.beginPath();
    for (let u = 1; u <= 48; u++) { const y = rkTop(u) + p / 2, maj = u % 6 === 0 || u === 1; ctx.moveTo(maj ? 96 : 101, y); ctx.lineTo(108, y); }
    strk(ctx, C.line, 1.4);
    for (let u = 6; u <= 48; u += 6) txt(ctx, String(u), 90, rkTop(u) + p / 2, 19, C.dim, 'right', 600);
    txt(ctx, '1', 90, rkTop(1) + p / 2, 19, C.dim, 'right', 600);
    txt(ctx, tr(lang, 'HE', 'U'), 90, 30, 19, C.faint, 'right', 700);
    // PDU-Leisten A (links) und B (rechts)
    const pdu = (x, col) => {
      rr(ctx, x, 60, 26, 782, 6); ctx.fillStyle = ca(col, 0.16); ctx.fill(); strk(ctx, col, 2);
      rr(ctx, x + 4, 66, 18, 22, 3); ctx.fillStyle = '#0b1117'; ctx.fill();
      dot(ctx, x + 13, 77, 3, C.ok);
      ctx.fillStyle = ca(col, 0.85);
      for (let i = 0; i < 22; i++) { rr(ctx, x + 7, 104 + i * 33.5, 12, 14, 2); ctx.fill(); }
    };
    pdu(116, C.pA); pdu(408, C.pB);
    txt(ctx, 'PDU A', 129, 888, 20, C.pA, 'center', 700);
    txt(ctx, 'PDU B', 421, 888, 20, C.pBt, 'center', 700);
    // Rahmen
    rr(ctx, 150, 34, 250, 832, 6); ctx.fillStyle = '#10171e'; ctx.fill(); strk(ctx, '#56626e', 2);
    ctx.fillStyle = '#2a323b'; ctx.fillRect(150, 34, 250, 18); ctx.fillRect(150, 849, 250, 17);
    ctx.fillRect(150, 52, 16, 797); ctx.fillRect(384, 52, 16, 797);
    ctx.fillStyle = '#1a2027';
    for (let u = 1; u <= 48; u++) { const y = rkTop(u) + p / 2 - 1.5; ctx.fillRect(156, y, 4, 3); ctx.fillRect(390, y, 4, 3); }
    // Geräte
    const X0 = 167, W = 216;
    const dev = (u, fill) => { const y = rkTop(u) + 0.8; rr(ctx, X0, y, W, p - 1.6, 2); ctx.fillStyle = fill; ctx.fill(); return y; };
    // U48 Glasfaser-Kassette
    let y = dev(48, '#bfc8d1');
    for (let i = 0; i < 12; i++) { ctx.fillStyle = i < 9 ? C.fiber : C.mm; ctx.fillRect(178 + i * 16, y + 4, 4.5, 7); ctx.fillRect(184 + i * 16, y + 4, 4.5, 7); }
    // U47 ToR-Switch
    y = dev(47, '#2b333c');
    ctx.fillStyle = '#8b97a3';
    for (let i = 0; i < 18; i++) { ctx.fillRect(176 + i * 9, y + 2.5, 6, 4.5); ctx.fillRect(176 + i * 9, y + 8.5, 6, 4.5); }
    ctx.fillStyle = C.data;
    for (let i = 0; i < 4; i++) ctx.fillRect(344 + i * 9.5, y + 3, 7, 9);
    // U46 OOB-Switch
    y = dev(46, '#232a32');
    for (let i = 0; i < 16; i++) { ctx.fillStyle = '#0e1318'; ctx.fillRect(178 + i * 11.5, y + 3, 8, 8.5); if (i % 3 !== 2) { ctx.fillStyle = C.oob; ctx.fillRect(179.5 + i * 11.5, y + 6, 5, 4); } }
    dot(ctx, 372, y + 7.5, 2.4, C.ok);
    // U45 Kabelführung, U44 Bürstenleiste, U43 Blindplatte
    y = dev(45, '#1b2128');
    ctx.fillStyle = '#3d4853';
    for (let i = 0; i < 9; i++) ctx.fillRect(176 + i * 24, y + 2, 6, p - 5.6);
    y = dev(44, '#1b2128');
    line(ctx, 180, y + 7.5, 370, y + 7.5, '#05080b', 4.5);
    y = dev(43, '#20262d');
    dot(ctx, 174, y + 7.5, 2, '#3a444f'); dot(ctx, 376, y + 7.5, 2, '#3a444f');
    // U7–U42: 36 Server
    for (let u = 7; u <= 42; u++) {
      y = dev(u, u % 2 ? '#29313a' : '#2d3640');
      ctx.fillStyle = '#3d4955';
      for (let i = 0; i < 6; i++) ctx.fillRect(176 + i * 14, y + 2.5, 11, p - 6.6);
      ctx.fillStyle = '#1c232a';
      for (let i = 0; i < 14; i++) ctx.fillRect(268 + i * 5.5, y + 3.5, 2.5, p - 8.6);
      dot(ctx, 358, y + 7.5, 2.4, C.ok);
      if (u === 23) dot(ctx, 368, y + 7.5, 2.4, '#4aa3ff');
    }
    // U1–U6 Blindplatten
    for (let u = 1; u <= 6; u++) { y = dev(u, '#20262d'); dot(ctx, 174, y + 7.5, 2, '#3a444f'); dot(ctx, 376, y + 7.5, 2, '#3a444f'); }
    // Beschriftungen
    txt(ctx, tr(lang, '19" · 48 HE (1 HE = 44,45 mm) · Frontansicht', '19" · 48U (1U = 44.45 mm) · front view'), 488, 18, 20, C.faint, 'left', 400, 500);
    rkLabel(ctx, rkTop(48) + p / 2, 58, 'U48', tr(lang, 'Glasfaser-Kassette', 'fiber cassette'));
    rkLabel(ctx, rkTop(47) + p / 2, 102, 'U47', tr(lang, 'ToR-Switch (Leaf)', 'ToR switch (leaf)'));
    rkLabel(ctx, rkTop(46) + p / 2, 146, 'U46', tr(lang, 'OOB-Switch (Management)', 'OOB switch (management)'));
    rkBracket(ctx, rkTop(45), rkTop(43) + p, 446);
    ctx.beginPath(); ctx.moveTo(446, rkTop(44) + p / 2); ctx.lineTo(470, 190); ctx.lineTo(480, 190); strk(ctx, C.line, 1.6);
    const w1 = txt(ctx, 'U43–45', 488, 190, 23, C.text, 'left', 700);
    txt(ctx, tr(lang, 'Kabelführung, Blindplatten', 'cable mgmt, blanking'), 496 + w1, 190, 22, C.dim, 'left', 400, 490 - w1);
    rkBracket(ctx, rkTop(42), rkTop(7) + p, 446);
    line(ctx, 446, 450, 480, 450, C.line, 1.6);
    const w2 = txt(ctx, 'U7–42', 488, 450, 25, C.text, 'left', 700);
    txt(ctx, tr(lang, '36 × 1U-Server', '36 × 1U servers'), 496 + w2, 450, 25, C.text, 'left', 400, 490 - w2);
    txt(ctx, tr(lang, 'je 2 CPUs, NVMe-SSDs, 2 Netzteile', 'each 2 CPUs, NVMe SSDs, 2 PSUs'), 488, 484, 21, C.dim, 'left', 400, 500);
    txt(ctx, tr(lang, 'zusammen ≈ 15 kW pro Rack', 'together ≈ 15 kW per rack'), 488, 512, 21, C.dim, 'left', 400, 500);
    rkBracket(ctx, rkTop(6), rkTop(1) + p, 446);
    line(ctx, 446, rkTop(3) + p / 2, 480, rkTop(3) + p / 2, C.line, 1.6);
    const w3 = txt(ctx, 'U1–6', 488, rkTop(3) + p / 2, 23, C.text, 'left', 700);
    txt(ctx, tr(lang, 'Blindplatten (Reserve)', 'blanking panels (reserve)'), 496 + w3, rkTop(3) + p / 2, 22, C.dim, 'left', 400, 490 - w3);
    txtM(ctx, tr(lang, 'Rack-PDU A + B (hinten im Rack):\nzwei getrennte Strompfade', 'Rack PDU A + B (at the rear):\ntwo separate power paths'),
      488, 866, 21, C.dim, 'left', 400, 500);
  }),
};

// ---------------------------------------------------------------------------
// 8) serverTop — 1U-Server von oben, Luftstrom vorn (kalt) → hinten (warm)
// ---------------------------------------------------------------------------
function stLead(ctx, x, y0, y1) { line(ctx, x, y0, x, y1, C.line, 1.6); dot(ctx, x, y1, 3, C.dim); }

D.serverTop = {
  title: { de: '1U-Server von oben', en: '1U server, top view' },
  aspect: 1.5,
  animated: true,
  draw: diagram(1000, 667, (ctx, lang, t) => {
    // Gehäuse und Mainboard
    rr(ctx, 100, 92, 800, 476, 10); ctx.fillStyle = '#121a22'; ctx.fill(); strk(ctx, '#6a7886', 2.5);
    rr(ctx, 206, 97, 689, 466, 6); ctx.fillStyle = '#13211d'; ctx.fill();
    ctx.fillStyle = '#6a7886'; ctx.fillRect(92, 92, 9, 40); ctx.fillRect(92, 528, 9, 40);
    // NVMe-Einschübe vorn
    for (let i = 0; i < 10; i++) {
      const y = 100 + i * 46.2;
      rr(ctx, 106, y, 92, 40, 4); ctx.fillStyle = '#26323e'; ctx.fill(); strk(ctx, '#4b5a69', 1.5);
      dot(ctx, 113, y + 20, 2.6, C.ok);
      line(ctx, 128, y + 20, 188, y + 20, '#3b4856', 3);
    }
    ctx.fillStyle = '#3b4a3f'; ctx.fillRect(200, 96, 6, 468);
    // Lüfterreihe
    for (let i = 0; i < 7; i++) {
      const y = 99 + i * 66.9;
      rr(ctx, 222, y, 44, 61, 5); ctx.fillStyle = '#1c252e'; ctx.fill(); strk(ctx, '#56636f', 1.5);
      icon(ctx, 'fan', 244, y + 30.5, 38, '#8593a0', t * 11 + i * 0.7);
    }
    // 2 CPUs mit je 12 DIMMs
    for (let g = 0; g < 2; g++) {
      const o = g * 238;
      for (let j = 0; j < 6; j++) {
        rr(ctx, 352, 102 + o + j * 8, 236, 5.6, 1.5); ctx.fillStyle = '#4a6075'; ctx.fill();
        rr(ctx, 352, 268 + o + j * 8, 236, 5.6, 1.5); ctx.fill();
      }
      rr(ctx, 410, 156 + o, 120, 104, 6); ctx.fillStyle = '#5a6673'; ctx.fill(); strk(ctx, '#7c8894', 1.5);
      ctx.beginPath();
      for (let k = 0; k < 15; k++) { const y = 163 + o + k * 6.4; ctx.moveTo(416, y); ctx.lineTo(524, y); }
      strk(ctx, '#46515c', 1.6);
    }
    // PCIe, OCP-NIC, M.2, BMC, TPM, Netzteile
    rr(ctx, 640, 104, 180, 46, 4); ctx.fillStyle = '#1f3a33'; ctx.fill(); strk(ctx, '#3e6a5c', 1.6);
    ctx.fillStyle = '#c9a23a'; ctx.fillRect(650, 146, 160, 4);
    rr(ctx, 832, 104, 62, 104, 4); ctx.fillStyle = '#1f3a33'; ctx.fill(); strk(ctx, C.data, 1.8);
    ctx.fillStyle = C.data; ctx.fillRect(886, 118, 10, 22); ctx.fillRect(886, 166, 10, 22);
    rr(ctx, 640, 318, 104, 18, 4); ctx.fillStyle = '#2b3845'; ctx.fill(); strk(ctx, C.dim, 1.5);
    ctx.fillStyle = '#11161b'; ctx.fillRect(656, 322, 22, 10); ctx.fillRect(686, 322, 22, 10);
    rr(ctx, 690, 410, 40, 40, 4); ctx.fillStyle = '#0d1217'; ctx.fill(); strk(ctx, C.oobT, 1.8);
    rr(ctx, 756, 418, 24, 24, 3); ctx.fillStyle = '#0d1217'; ctx.fill(); strk(ctx, C.warn, 1.8);
    ctx.fillStyle = C.oob; ctx.fillRect(884, 300, 12, 18);
    rr(ctx, 748, 480, 146, 40, 5); ctx.fillStyle = '#232a31'; ctx.fill(); strk(ctx, C.pA, 2);
    rr(ctx, 748, 524, 146, 40, 5); ctx.fillStyle = '#232a31'; ctx.fill(); strk(ctx, C.pB, 2);
    ring(ctx, 878, 500, 11, '#56636f', 1.5); ring(ctx, 878, 544, 11, '#56636f', 1.5);
    // Luftteilchen (vorn kalt → hinten warm)
    for (let j = 0; j < 32; j++) {
      const y = 108 + j * 14.3;
      const x = 20 + fmod((j * 211) % 900 + (150 + ((j * 37) % 5) * 14) * t, 960);
      const a = 0.7 * smooth(20, 70, x) * (1 - smooth(915, 975, x));
      if (a <= 0.01) continue;
      ctx.globalAlpha = a;
      line(ctx, x - 20, y, x, y, mix(C.cold, C.hot, (x - 110) / 790), 2.8);
    }
    ctx.globalAlpha = 1;
    // Beschriftung im Gehäuse
    tag(ctx, 'CPU 1', 470, 208, 21, C.text, ca(C.bg, 0.88), 'center', 700);
    tag(ctx, 'CPU 2', 470, 446, 21, C.text, ca(C.bg, 0.88), 'center', 700);
    tag(ctx, 'M.2', 692, 362, 19, C.text, ca(C.bg, 0.88), 'center', 700);
    tag(ctx, 'BMC', 710, 474, 19, C.oobT, ca(C.bg, 0.88), 'center', 700);
    tag(ctx, 'TPM', 768, 396, 19, C.warn, ca(C.bg, 0.88), 'center', 700);
    txt(ctx, 'PSU 1', 812, 500, 19, C.text, 'center', 700);
    txt(ctx, 'PSU 2', 812, 544, 19, C.text, 'center', 700);
    // Luft rein / raus
    for (let i = 0; i < 4; i++) {
      const y = 186 + i * 104;
      arrow(ctx, 16, y, 88, y, C.cold, 7, 20);
      arrow(ctx, 908, y, 984, y, C.hot, 7, 20);
    }
    txt(ctx, '24 °C', 50, 118, 24, C.coldT, 'center', 700, 92);
    txt(ctx, tr(lang, 'kalt', 'cold'), 50, 146, 20, C.dim, 'center', 400, 92);
    txt(ctx, '38 °C', 950, 118, 24, C.hotT, 'center', 700, 92);
    txt(ctx, tr(lang, 'warm', 'hot'), 950, 146, 20, C.dim, 'center', 400, 92);
    txt(ctx, tr(lang, 'vorn', 'front'), 50, 600, 20, C.faint, 'center', 600, 92);
    txt(ctx, tr(lang, 'hinten', 'rear'), 950, 600, 20, C.faint, 'center', 600, 92);
    // Beschriftung außen
    stLead(ctx, 244, 54, 99); stLead(ctx, 470, 54, 102); stLead(ctx, 730, 54, 104); stLead(ctx, 863, 54, 104);
    txt(ctx, tr(lang, 'Lüfter', 'Fans'), 244, 38, 22, C.text, 'center', 600, 130);
    txt(ctx, tr(lang, 'CPU 1 + 12 DIMMs', 'CPU 1 + 12 DIMMs'), 470, 38, 22, C.text, 'center', 600, 220);
    txt(ctx, tr(lang, 'PCIe-Karte', 'PCIe card'), 715, 38, 22, C.text, 'center', 600, 130);
    txt(ctx, 'OCP-NIC', 870, 38, 22, C.text, 'center', 600, 110);
    stLead(ctx, 152, 610, 560); stLead(ctx, 470, 610, 552); stLead(ctx, 821, 610, 564);
    txt(ctx, tr(lang, 'NVMe-SSDs', 'NVMe SSDs'), 152, 628, 22, C.text, 'center', 600, 160);
    txt(ctx, tr(lang, 'CPU 2 + 12 DIMMs (DDR5)', 'CPU 2 + 12 DIMMs (DDR5)'), 470, 628, 22, C.text, 'center', 600, 300);
    txt(ctx, tr(lang, '2 Netzteile (A/B)', '2 PSUs (A/B)'), 821, 628, 22, C.text, 'center', 600, 200);
  }),
};

// ---------------------------------------------------------------------------
// 9) power2N — zwei unabhängige Strompfade A (orange) und B (violett)
// ---------------------------------------------------------------------------
const PW_X = [52, 150, 248, 346, 440, 528, 622, 716, 806];
const PW_LBL = [
  ['Stromnetz', '110 kV', 'Grid', '110 kV'],
  ['Umspannwerk', '110/20 kV', 'Substation', '110/20 kV'],
  ['MS-Anlage', '20 kV', 'MV switchgear', '20 kV'],
  ['Trafo', '20/0,4 kV', 'Transformer', '20/0.4 kV'],
  ['ATS', 'Umschaltung', 'ATS', 'transfer switch'],
  ['NSHV', '400 V', 'LV main board', '400 V'],
  ['USV', '+ Batterie', 'UPS', '+ battery'],
  ['Stromschiene', '/ PDU', 'Busway', '/ PDU'],
  ['Rack-PDU', 'A + B', 'Rack PDU', 'A + B'],
];
function pwLabel(ctx, s1, s2, x, y) {
  fnt(ctx, Math.max(22, MINF), 700); const w1 = ctx.measureText(s1).width;
  fnt(ctx, Math.max(19, MINF), 400); const w2 = ctx.measureText(s2).width;
  const w = Math.max(w1, w2) + 16;
  x = Math.max(x, w / 2 + 4);
  rr(ctx, x - w / 2, y - 17, w, 58, 8); ctx.fillStyle = C.bg; ctx.fill();
  txt(ctx, s1, x, y, 22, C.text, 'center', 700);
  txt(ctx, s2, x, y + 25, 19, C.dim, 'center', 400);
}
function pwLane(ctx, y, col, dir, t) {
  // Leitung + laufende Striche (Energiefluss)
  line(ctx, 52, y, 878, y, ca(col, 0.55), 5);
  line(ctx, 52, y, 878, y, mix(col, '#ffffff', 0.4), 3.2, [12, 16], -t * 40);
  // Generator über ATS (Bereitschaft)
  const gy = y - dir * 98;
  line(ctx, 440, gy + dir * 28, 440, y - dir * 22, C.line, 2.4, [5, 6]);
  dot(ctx, 440, gy, 30, C.bg);
  icon(ctx, 'gen', 440, gy, 56, ca(col, 0.9));
  // Symbole
  icon(ctx, 'pylon', 52, y, 70, col);
  rr(ctx, 118, y - 30, 64, 60, 8); ctx.fillStyle = C.box; ctx.fill(); strk(ctx, col, 2.2);
  icon(ctx, 'trafo', 150, y, 42, col);
  rr(ctx, 222, y - 32, 52, 64, 6); ctx.fillStyle = C.box; ctx.fill(); strk(ctx, col, 2.2);
  for (let k = -1; k <= 1; k += 2) { rr(ctx, 241, y + k * 14 - 7, 14, 14, 2); strk(ctx, col, 1.8); xMark(ctx, 248, y + k * 14, 11, col); }
  dot(ctx, 346, y - 15, 22, C.bg); dot(ctx, 346, y + 15, 22, C.bg);
  icon(ctx, 'trafo', 346, y, 58, col);
  rr(ctx, 420, y - 22, 40, 44, 6); ctx.fillStyle = C.box; ctx.fill(); strk(ctx, col, 2.2);
  dot(ctx, 427, y, 3.2, col); dot(ctx, 453, y, 3.2, col); dot(ctx, 440, y - dir * 13, 3.2, C.line);
  line(ctx, 427, y, 453, y, col, 2.6);
  rr(ctx, 500, y - 34, 56, 68, 6); ctx.fillStyle = C.box; ctx.fill(); strk(ctx, col, 2.2);
  ctx.beginPath();
  for (let k = -1; k <= 1; k++) { ctx.moveTo(508, y + k * 14); ctx.lineTo(548, y + k * 14); }
  strk(ctx, ca(col, 0.85), 3);
  rr(ctx, 594, y - 28, 56, 56, 7); ctx.fillStyle = C.box; ctx.fill(); strk(ctx, col, 2.2);
  icon(ctx, 'ups', 622, y, 38, col);
  line(ctx, 622, y + dir * 28, 622, y + dir * 48, col, 2.6);
  dot(ctx, 622, y + dir * 62, 24, C.bg);
  icon(ctx, 'battery', 622, y + dir * 62, 44, col, 1);
  rr(ctx, 682, y - 11, 68, 22, 5); ctx.fillStyle = ca(col, 0.25); ctx.fill(); strk(ctx, col, 2.2);
  ctx.fillStyle = col; ctx.fillRect(692, y - dir * 11 - (dir > 0 ? 9 : 0), 12, 9); ctx.fillRect(726, y - dir * 11 - (dir > 0 ? 9 : 0), 12, 9);
  rr(ctx, 796, y - 34, 20, 68, 5); ctx.fillStyle = C.box; ctx.fill(); strk(ctx, col, 2.2);
  for (let k = 0; k < 4; k++) dot(ctx, 806, y - 21 + k * 14, 3.2, col);
}

D.power2N = {
  title: { de: '2N-Stromversorgung: Pfad A und B', en: '2N power: path A and B' },
  aspect: 1.65,
  animated: true,
  draw: diagram(1000, 606, (ctx, lang, t) => {
    const yA = 150, yB = 452;
    // Führungslinien und Spaltenbeschriftung (gilt für beide Pfade)
    ctx.beginPath();
    for (let i = 0; i < 9; i++) { ctx.moveTo(PW_X[i], 196); ctx.lineTo(PW_X[i], 408); }
    strk(ctx, ca(C.line, 0.7), 1.6, [2, 6]);
    for (let i = 0; i < 9; i++) {
      const L = PW_LBL[i];
      pwLabel(ctx, tr(lang, L[0], L[2]), tr(lang, L[1], L[3]), PW_X[i], i % 2 ? 330 : 262);
    }
    pwLane(ctx, yA, C.pA, 1, t);
    pwLane(ctx, yB, C.pB, -1, t);
    // Generator-Beschriftung
    txt(ctx, 'Generator A', 478, 42, 21, C.text, 'left', 700, 200);
    txt(ctx, tr(lang, 'Bereitschaft', 'standby'), 478, 66, 18, C.dim, 'left', 400, 160);
    txt(ctx, 'Generator B', 478, 540, 21, C.text, 'left', 700, 200);
    txt(ctx, tr(lang, 'Bereitschaft', 'standby'), 478, 564, 18, C.dim, 'left', 400, 160);
    // Pfad-Kennzeichnung
    tag(ctx, tr(lang, 'Pfad A', 'Path A'), 52, 96, 20, C.bg, C.pA, 'center', 700);
    tag(ctx, tr(lang, 'Pfad B', 'Path B'), 52, 508, 20, '#ffffff', C.pB, 'center', 700);
    // Server mit zwei Netzteilen
    rr(ctx, 866, 112, 122, 380, 12); ctx.fillStyle = C.box; ctx.fill(); strk(ctx, '#3f5871', 2.4);
    rr(ctx, 878, yA - 24, 98, 48, 7); ctx.fillStyle = ca(C.pA, 0.2); ctx.fill(); strk(ctx, C.pA, 2.2);
    txt(ctx, 'PSU 1', 927, yA, 21, C.text, 'center', 700, 90);
    rr(ctx, 878, yB - 24, 98, 48, 7); ctx.fillStyle = ca(C.pB, 0.25); ctx.fill(); strk(ctx, C.pB, 2.2);
    txt(ctx, 'PSU 2', 927, yB, 21, C.text, 'center', 700, 90);
    icon(ctx, 'server', 927, 252, 52, C.dim);
    txt(ctx, 'Server', 927, 306, 23, C.text, 'center', 700, 110);
    txtM(ctx, tr(lang, 'A oder B\ngenügt', 'A or B\nis enough'), 927, 352, 19, C.dim, 'center', 400, 110);
    // 2N-Erklärung
    rr(ctx, 650, 18, 66, 46, 9); ctx.fillStyle = ca(C.data, 0.15); ctx.fill(); strk(ctx, C.data, 2);
    txt(ctx, '2N', 683, 42, 28, C.data, 'center', 700);
    txtM(ctx, tr(lang, 'zwei unabhängige Pfade,\njeder trägt 100 % Last', 'two independent paths,\neach carries 100 % load'), 728, 41, 19, C.dim, 'left', 400, 266);
  }),
};

// ---------------------------------------------------------------------------
// 10) powerFailure — Netzausfall im Zeitraffer: USV → Generator → Rückschaltung
// ---------------------------------------------------------------------------
const PF_P = 22;
const PF_SEG = [[0, 2.5, 0], [2.5, 4.5, 1], [4.5, 8, 2], [8, 9, 3], [9, 14, 4], [14, 17, 5], [17, 20, 6], [20, 22, 0]];
const PF_COL = [C.ok, C.alarm, C.warn, C.data, C.pA, '#c9d84b', C.data];
const PF_CAP = [
  ['Normalbetrieb: Netz versorgt die Last, Batterie voll, Generator aus', 'Normal operation: grid feeds the load, battery full, generator off'],
  ['Netzausfall! Die USV übernimmt sofort aus der Batterie', 'Grid failure! The UPS takes over instantly from the battery'],
  ['Generator startet (≈ 10–15 s) und synchronisiert auf 50 Hz', 'Generator starts (≈ 10–15 s) and synchronizes to 50 Hz'],
  ['ATS schaltet die Last vom Netz auf den Generator um', 'ATS transfers the load from the grid to the generator'],
  ['Generatorbetrieb – die Batterien werden wieder geladen', 'Generator operation – the batteries are recharged'],
  ['Netz ist zurück – Stabilitätsphase abwarten (Minuten)', 'Grid is back – wait for a stability period (minutes)'],
  ['Rückschaltung aufs Netz, Generator läuft nach und stoppt', 'Retransfer to the grid, generator cools down and stops'],
];
const PF_GRID = [135, 212, 200, 212, 200, 268, 248, 268];
const PF_GEN = [132, 352, 200, 352, 200, 304, 248, 304];
const PF_A2U = [304, 286, 430, 286], PF_U2L = [550, 286, 690, 286];
const PF_BUP = [490, 360, 490, 326], PF_BDN = [490, 326, 490, 360];
const PF_LC = [C.ok, C.warn, C.pA], PF_LI = ['pylon', 'battery', 'gen'];
function pfPhase(tt) { return tt < 2.5 ? 0 : tt < 4.5 ? 1 : tt < 8 ? 2 : tt < 9 ? 3 : tt < 14 ? 4 : tt < 17 ? 5 : tt < 20 ? 6 : 0; }
function pfRpm(tt) {
  if (tt < 3.2) return 0;
  if (tt < 3.6) return (tt - 3.2) / 0.4 * 250;
  if (tt < 6.6) { const f = (tt - 3.6) / 3; return 250 + 1250 * (1 - (1 - f) * (1 - f)); }
  if (tt < 19) return 1500;
  if (tt < 20.2) { const f = (tt - 19) / 1.2; return 1500 * (1 - f) * (1 - f * 0.3); }
  return 0;
}
function pfSrc(tt) { return tt < 2.5 ? 0 : tt < 8.5 ? 1 : tt < 17 ? 2 : tt < 17.35 ? 1 : 0; }   // 0 Netz, 1 Batterie, 2 Generator
function pfAts(tt) { return tt < 8 ? 0 : tt < 8.5 ? -1 : tt < 17 ? 1 : tt < 17.35 ? -1 : 0; }  // 0 Netz, 1 Generator, -1 offen
function pfGrid(tt) { return tt < 2.5 ? 0 : tt < 14 ? 1 : tt < 17 ? 2 : 0; }                   // 0 ok, 1 ausgefallen, 2 zurück
function pfBatt(tt) {
  if (tt < 2.5) return 100;
  if (tt < 8.5) return 100 - (tt - 2.5) / 6 * 4.4;
  if (tt < 14) { const f = (tt - 8.5) / 5.5; return 95.6 + 4.4 * (1 - (1 - f) * (1 - f)); }
  return 100;
}
function pfClock(tt) {
  if (tt < 2.5 || tt >= 20.5) return '';
  if (tt < 9) return 'T+' + Math.round((tt - 2.5) / 6.5 * 20) + ' s';
  if (tt < 9.5) return 'T+' + Math.round(20 + (tt - 9) / 0.5 * 40) + ' s';
  if (tt < 14) return 'T+' + Math.round(1 + (tt - 9.5) / 4.5 * 29) + ' min';
  if (tt < 17) return 'T+' + Math.round(30 + (tt - 14) / 3 * 5) + ' min';
  return 'T+' + Math.round(35 + (tt - 17) / 3.5 * 5) + ' min';
}
const fmtInt = (n, lang) => { const s = String(Math.round(n)); return s.length > 3 ? s.slice(0, -3) + (lang === 'en' ? ',' : '.') + s.slice(-3) : s; };

function pfFlow(ctx, P, on, col, t, idle) {
  pline(ctx, P, 8);
  if (on) { strk(ctx, ca(col, 0.45), 6); pline(ctx, P, 8); strk(ctx, mix(col, '#ffffff', 0.35), 3.4, [12, 14], -t * 45); }
  else strk(ctx, idle || ca(C.line, 0.8), 3);
}

D.powerFailure = {
  title: { de: 'Netzausfall: USV und Generator übernehmen', en: 'Grid failure: UPS and generator take over' },
  aspect: 1.5,
  animated: true,
  draw: diagram(1000, 667, (ctx, lang, t) => {
    const tt = fmod(t, PF_P);
    const ph = pfPhase(tt), src = pfSrc(tt), ats = pfAts(tt), grid = pfGrid(tt), rpm = pfRpm(tt), pct = pfBatt(tt);
    const charging = tt >= 8.5 && tt < 14;
    // Zeitleiste
    const X0 = 40, XW = 920;
    for (const s of PF_SEG) {
      const x0 = X0 + s[0] / PF_P * XW, x1 = X0 + s[1] / PF_P * XW, col = PF_COL[s[2]];
      rr(ctx, x0 + 1, 46, x1 - x0 - 2, 18, 4); ctx.fillStyle = ca(col, s[2] === ph && s[0] <= tt && tt < s[1] ? 0.95 : 0.4); ctx.fill();
      if (s[2] > 0) { dot(ctx, (x0 + x1) / 2, 86, 12, ca(col, 0.9)); txt(ctx, String(s[2]), (x0 + x1) / 2, 87, 17, C.bg, 'center', 700); }
    }
    const cx = X0 + tt / PF_P * XW;
    line(ctx, cx, 38, cx, 72, '#ffffff', 2.4);
    head(ctx, cx, 40, Math.PI / 2, 12, '#ffffff');
    txt(ctx, tr(lang, 'Zeitraffer', 'Time-lapse'), X0, 20, 19, C.faint, 'left', 600);
    const clk = pfClock(tt);
    if (clk) txt(ctx, clk, X0 + XW, 20, 22, C.text, 'right', 700);
    // Phasentext
    txt(ctx, tr(lang, PF_CAP[ph][0], PF_CAP[ph][1]), 500, 124, 24, ph === 1 ? '#ff8a8a' : ph === 0 ? C.text : mix(PF_COL[ph], '#ffffff', 0.3), 'center', 600, 950);
    // Leitungen
    pfFlow(ctx, PF_GRID, src === 0 && ats === 0, C.pA, t, grid === 1 ? ca(C.alarm, 0.45) : ca(C.ok, 0.55));
    pfFlow(ctx, PF_GEN, src === 2, C.pA, t, rpm > 0 ? ca(C.pA, 0.45) : null);
    pfFlow(ctx, PF_A2U, src !== 1, C.pA, t);
    pfFlow(ctx, PF_U2L, true, C.pA, t);
    if (src === 1) pfFlow(ctx, PF_BUP, true, C.warn, t);
    else if (charging) pfFlow(ctx, PF_BDN, true, C.ok, t);
    else pfFlow(ctx, PF_BDN, false, C.pA, t);
    // Netz
    icon(ctx, 'pylon', 100, 212, 70, grid === 1 ? C.faint : C.dim);
    if (grid === 1) badge(ctx, 146, 184, 13, false); else badge(ctx, 146, 184, 13, true, grid === 2 ? C.warn : C.ok);
    txt(ctx, tr(lang, 'Netz', 'Grid'), 100, 268, 21, C.text, 'center', 700);
    // Generator
    const genOn = rpm > 1;
    if (genOn) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 20); dot(ctx, 100, 352, 38, C.pA); ctx.globalAlpha = 1; }
    dot(ctx, 100, 352, 33, C.bg);
    icon(ctx, 'gen', 100, 352, 64, genOn ? C.pA : C.faint);
    txt(ctx, 'Generator', 100, 408, 21, C.text, 'center', 700);
    // ATS
    rr(ctx, 230, 248, 90, 76, 10); ctx.fillStyle = C.box; ctx.fill(); strk(ctx, C.dim, 2.2);
    dot(ctx, 250, 268, 4, C.dim); dot(ctx, 250, 304, 4, C.dim); dot(ctx, 302, 286, 4.5, C.text);
    const ly = ats === 0 ? 268 : ats === 1 ? 304 : 286, lx = ats === -1 ? 266 : 252;
    line(ctx, 302, 286, lx, ly, C.text, 3.4);
    txt(ctx, 'ATS', 275, 342, 21, C.text, 'center', 700);
    // USV + Batterie
    rr(ctx, 430, 246, 120, 80, 10); ctx.fillStyle = C.box; ctx.fill(); strk(ctx, src === 1 ? C.warn : C.dim, 2.4);
    icon(ctx, 'ups', 462, 286, 42, src === 1 ? C.warn : C.dim);
    txt(ctx, tr(lang, 'USV', 'UPS'), 516, 286, 23, C.text, 'center', 700);
    dot(ctx, 490, 388, 33, C.bg);
    icon(ctx, 'battery', 490, 388, 60, src === 1 ? C.warn : charging ? C.ok : C.dim, pct / 100);
    // IT-Last: läuft immer
    rr(ctx, 690, 236, 270, 100, 12); ctx.fillStyle = ca(C.ok, 0.08); ctx.fill(); strk(ctx, C.ok, 2.4);
    icon(ctx, 'rack', 732, 286, 62, C.ok);
    txt(ctx, tr(lang, 'IT-Last', 'IT load'), 856, 262, 24, C.text, 'center', 700, 190);
    txtM(ctx, tr(lang, 'läuft weiter\nohne Unterbrechung', 'keeps running\nno interruption'), 856, 304, 19, C.ok, 'center', 600, 196);
    // Anzeigen
    panel(ctx, 24, 440, 300, 212, C.panel, C.edge, 12);
    panel(ctx, 350, 440, 300, 212, C.panel, C.edge, 12);
    panel(ctx, 676, 440, 300, 212, C.panel, C.edge, 12);
    txt(ctx, tr(lang, 'Batterie (USV)', 'Battery (UPS)'), 174, 468, 21, C.dim, 'center', 700, 280);
    txt(ctx, tr(lang, 'Last versorgt von', 'Load supplied by'), 500, 468, 21, C.dim, 'center', 700, 280);
    txt(ctx, tr(lang, 'Generator-Drehzahl', 'Generator speed'), 826, 468, 21, C.dim, 'center', 700, 280);
    // Batterie-Anzeige
    const bcol = src === 1 ? C.warn : C.ok;
    icon(ctx, 'battery', 112, 548, 120, bcol, pct / 100);
    const ps = lang === 'en' ? pct.toFixed(1) : pct.toFixed(1).replace('.', ',');
    txt(ctx, ps + ' %', 248, 536, 30, C.text, 'center', 700, 140);
    txt(ctx, src === 1 ? tr(lang, 'entlädt', 'discharging') : charging ? tr(lang, 'lädt', 'charging') : tr(lang, 'voll', 'full'),
      248, 572, 19, bcol, 'center', 600, 140);
    txt(ctx, tr(lang, 'reicht für ≈ 5–10 min', 'lasts ≈ 5–10 min'), 174, 626, 18, C.faint, 'center', 400, 280);
    // Lastquelle
    for (let i = 0; i < 3; i++) {
      const x = 402 + i * 98, on = src === i;
      if (on) { ctx.globalAlpha = 0.25; dot(ctx, x, 540, 36, PF_LC[i]); ctx.globalAlpha = 1; dot(ctx, x, 540, 27, PF_LC[i]); }
      else { dot(ctx, x, 540, 27, C.box); ring(ctx, x, 540, 27, C.line, 2); }
      icon(ctx, PF_LI[i], x, 540, 30, on ? C.bg : C.faint, 1);
    }
    txt(ctx, tr(lang, 'Netz', 'Grid'), 402, 592, 19, src === 0 ? C.text : C.faint, 'center', 600, 86);
    txt(ctx, tr(lang, 'Batterie', 'Battery'), 500, 592, 19, src === 1 ? C.text : C.faint, 'center', 600, 86);
    txt(ctx, 'Generator', 598, 592, 19, src === 2 ? C.text : C.faint, 'center', 600, 86);
    txt(ctx, tr(lang, 'IT-Last: 0 ms Unterbrechung', 'IT load: 0 ms interruption'), 500, 626, 18, C.ok, 'center', 600, 280);
    // Drehzahl-Messgerät
    const gx = 826, gy = 590, gr = 80;
    ctx.beginPath(); ctx.arc(gx, gy, gr, Math.PI, TAU); strk(ctx, '#26323f', 12);
    ctx.beginPath(); ctx.arc(gx, gy, gr + 12, Math.PI + 1450 / 1800 * Math.PI, Math.PI + 1550 / 1800 * Math.PI); strk(ctx, C.ok, 4);
    if (rpm > 5) { ctx.beginPath(); ctx.arc(gx, gy, gr, Math.PI, Math.PI + rpm / 1800 * Math.PI); strk(ctx, C.pA, 12); }
    ctx.beginPath();
    for (let v = 0; v <= 1800; v += 300) { const a = Math.PI + v / 1800 * Math.PI; ctx.moveTo(gx + Math.cos(a) * (gr - 14), gy + Math.sin(a) * (gr - 14)); ctx.lineTo(gx + Math.cos(a) * (gr - 6), gy + Math.sin(a) * (gr - 6)); }
    strk(ctx, C.faint, 2);
    const na = Math.PI + rpm / 1800 * Math.PI;
    line(ctx, gx, gy, gx + Math.cos(na) * (gr - 16), gy + Math.sin(na) * (gr - 16), C.text, 4);
    dot(ctx, gx, gy, 7, C.text);
    txt(ctx, fmtInt(rpm < 5 ? 0 : Math.round(rpm / 10) * 10, lang) + tr(lang, ' U/min', ' rpm'), gx, 614, 22, C.text, 'center', 700, 270);
    const sync = rpm >= 1499 && tt >= 7 && tt < 19;
    txt(ctx, rpm < 5 ? tr(lang, 'aus', 'off') : sync ? tr(lang, 'synchron · 50 Hz', 'synchronized · 50 Hz') : tr(lang, 'Hochlauf / Nachlauf …', 'run-up / run-down …'),
      gx, 638, 18, sync ? C.ok : C.dim, 'center', 600, 270);
  }),
};

// ---------------------------------------------------------------------------
// 11) airflow — Schnitt: Lüfterwand → Kaltgang → Rack → Warmgang → Kamin → Plenum → Register
// ---------------------------------------------------------------------------
const AF_LANES = [];
for (let side = 0; side < 2; side++) {
  for (let k = 0; k < 5; k++) {
    const yF = 252 + k * 70, yR = 390 + k * 36, xc = 438 + k * 14, yP = 70 + k * 22, xd = 30 + k * 7, yC = 232 + k * 72;
    const P = [170, yF, 330, yR, 420, yR, xc, yR, xc, yP, xd, yP, xd, yC, 86, yC, 150, yF, 170, yF];
    if (side) for (let i = 0; i < P.length; i += 2) P[i] = 1000 - P[i];
    AF_LANES.push({ P, L: plen(P), side });
  }
}
/** Temperaturfarbe eines Luftteilchens (Segment seg, x-Position) */
function afColor(seg, x, side) {
  const xx = side ? 1000 - x : x;
  if (seg === 1) return mix(C.coldT, C.hotT, (xx - 330) / 90);
  if (seg >= 2 && seg <= 5) return C.hotT;
  if (seg === 6) return xx < 64 ? C.hotT : mix(C.hotT, C.coldT, (xx - 64) / 22);
  return C.coldT;
}

D.airflow = {
  title: { de: 'Luftstrom: Kaltgang, Warmgang, Rückluft', en: 'Airflow: cold aisle, hot aisle, return air' },
  aspect: 1.6,
  animated: true,
  draw: diagram(1000, 625, (ctx, lang, t) => {
    // Zonen
    ctx.fillStyle = ca(C.hot, 0.08); ctx.fillRect(22, 50, 956, 122);
    ctx.fillStyle = ca(C.hot, 0.07); ctx.fillRect(22, 172, 42, 376); ctx.fillRect(936, 172, 42, 376);
    ctx.fillStyle = ca(C.cold, 0.1); ctx.fillRect(86, 200, 84, 348); ctx.fillRect(830, 200, 84, 348);
    ctx.fillStyle = ca(C.cold, 0.13); ctx.fillRect(170, 172, 660, 376);
    ctx.fillStyle = ca(C.hot, 0.16); ctx.fillRect(420, 172, 160, 376);
    // Bauwerk
    ctx.fillStyle = '#2a333d';
    ctx.fillRect(14, 38, 972, 12); ctx.fillRect(14, 548, 972, 14); ctx.fillRect(14, 38, 8, 524); ctx.fillRect(978, 38, 8, 524);
    ctx.fillStyle = '#4a5662';
    ctx.fillRect(170, 170, 250, 5); ctx.fillRect(580, 170, 250, 5);       // Zwischendecke
    ctx.fillRect(86, 198, 84, 4); ctx.fillRect(830, 198, 84, 4);          // Abdeckung Zuluftkammer
    for (let s = 0; s < 2; s++) {
      const xr = s ? 914 : 64;                                            // Kühlregister
      ctx.fillStyle = '#34404c'; ctx.fillRect(xr, 200, 22, 348);
      ctx.beginPath();
      for (let y = 206; y < 548; y += 8) { ctx.moveTo(xr + 2, y); ctx.lineTo(xr + 20, y); }
      strk(ctx, '#56636f', 1.4);
      line(ctx, xr + 6, 200, xr + 6, 180, C.cold, 4); line(ctx, xr + 16, 200, xr + 16, 180, C.hot, 4);
      ctx.fillStyle = '#26303a'; ctx.fillRect(s ? 830 : 150, 200, 20, 348); // Lüfterwand
    }
    // Racks + Einhausung
    for (let s = 0; s < 2; s++) {
      const x = s ? 580 : 330, fx = s ? 666 : 334;
      rr(ctx, x, 372, 90, 176, 3); ctx.fillStyle = '#1b232c'; ctx.fill(); strk(ctx, '#6a7886', 2);
      ctx.beginPath();
      for (let y = 384; y < 544; y += 11) { ctx.moveTo(x + 8, y); ctx.lineTo(x + 82, y); }
      strk(ctx, '#3a4653', 2);
      for (let y = 389; y < 544; y += 22) dot(ctx, fx, y, 2, C.ok);
      ctx.fillStyle = 'rgba(190,205,220,0.5)'; ctx.fillRect(s ? 576 : 420, 175, 4, 197);
    }
    // Strömungsbahnen (schwach) + Richtungspfeile
    for (let i = 0; i < AF_LANES.length; i++) { pline(ctx, AF_LANES[i].P, 14); strk(ctx, 'rgba(255,255,255,0.05)', 3); }
    // Luftteilchen
    for (let i = 0; i < AF_LANES.length; i++) {
      const ln = AF_LANES[i], k = i % 5;
      for (let j = 0; j < 8; j++) {
        const d = fmod(t * 120 + j * ln.L / 8 + k * 41, ln.L);
        const p = pat(ln.P, d);
        const dx = Math.cos(p.a) * 7, dy = Math.sin(p.a) * 7;
        line(ctx, p.x - dx, p.y - dy, p.x + dx, p.y + dy, afColor(p.seg, p.x, ln.side), 4.2);
      }
    }
    // Lüfter
    for (let s = 0; s < 2; s++) for (let f = 0; f < 4; f++) {
      const x = s ? 840 : 160, y = 250 + f * 85;
      dot(ctx, x, y, 22, '#1d2730');
      icon(ctx, 'fan', x, y, 42, '#9fb0c0', t * 9 + f);
    }
    // Beschriftung
    tag(ctx, tr(lang, 'Deckenplenum · Rückluft ≈ 38 °C', 'Ceiling plenum · return air ≈ 38 °C'), 500, 104, 21, C.hotT, ca(C.bg, 0.8), 'center', 700);
    tag(ctx, tr(lang, 'Kamin (eingehaust)', 'Chimney (contained)'), 500, 232, 20, C.text, ca(C.bg, 0.8), 'center', 600);
    tag(ctx, '38 °C', 500, 450, 28, C.hotT, ca(C.bg, 0.75), 'center', 700);
    tag(ctx, '24 °C', 250, 300, 28, C.coldT, ca(C.bg, 0.75), 'center', 700);
    tag(ctx, '24 °C', 750, 300, 28, C.coldT, ca(C.bg, 0.75), 'center', 700);
    tag(ctx, tr(lang, 'Kühlregister', 'Cooling coil'), 96, 124, 19, C.text, ca(C.bg, 0.85), 'center', 600, C.line);
    tag(ctx, tr(lang, 'Lüfterwand', 'Fan wall'), 250, 212, 19, C.text, ca(C.bg, 0.85), 'center', 600, C.line);
    tag(ctx, tr(lang, 'Luft → Wasser', 'air → water'), 96, 154, 17, C.dim, ca(C.bg, 0.85), 'center', 400);
    const yl = 580;
    txt(ctx, tr(lang, 'Galerie', 'Gallery'), 96, yl, 21, C.dim, 'center', 600, 140);
    txt(ctx, tr(lang, 'Kaltgang', 'Cold aisle'), 250, yl, 21, C.coldT, 'center', 600, 150);
    txt(ctx, 'Rack', 375, yl, 21, C.dim, 'center', 600, 90);
    txt(ctx, tr(lang, 'Warmgang', 'Hot aisle'), 500, yl, 21, C.hotT, 'center', 600, 150);
    txt(ctx, 'Rack', 625, yl, 21, C.dim, 'center', 600, 90);
    txt(ctx, tr(lang, 'Kaltgang', 'Cold aisle'), 750, yl, 21, C.coldT, 'center', 600, 150);
    txt(ctx, tr(lang, 'Galerie', 'Gallery'), 904, yl, 21, C.dim, 'center', 600, 140);
    txt(ctx, tr(lang, 'Rack: vorn kalt ansaugen, hinten warm ausblasen', 'Rack: cold air in at the front, hot air out at the back'),
      500, 607, 19, C.faint, 'center', 400, 960);
  }),
};

// ---------------------------------------------------------------------------
// 12) coolingLoop — Wärmekette vom Chip bis zur Außenluft (+ Abwärmenutzung)
// ---------------------------------------------------------------------------
const CL_SUP = [522, 282, 200, 282], CL_RET = [200, 330, 540, 330];
const CL_GW = [720, 282, 800, 282], CL_GC = [800, 330, 720, 330];
const CL_CH = [[540, 282, 572, 282, 572, 262], [590, 262, 590, 330, 540, 330]];     // Kältemaschine (Vorlauf, Rücklauf)
const CL_HX = [[540, 282, 590, 282, 590, 350], [572, 350, 572, 330, 540, 330]];     // Wärmetauscher
const CL_CHG = [[668, 262, 668, 282, 720, 282], [720, 330, 686, 330, 686, 262]];   // Glykolseite Kältemaschine
const CL_HXG = [[686, 350, 686, 282, 720, 282], [720, 330, 668, 330, 668, 350]];
const CL_HEAT = [300, 330, 300, 462];

/** Rohrleitung mit laufenden Strichen (Fließrichtung = Punktreihenfolge) */
function flow(ctx, P, col, t, a, lw) {
  const w = lw || 6;
  ctx.globalAlpha = a === undefined ? 1 : a;
  pline(ctx, P, 8); strk(ctx, C.bg, w + 5);
  pline(ctx, P, 8); strk(ctx, ca(col, 0.55), w);
  pline(ctx, P, 8); strk(ctx, mix(col, '#ffffff', 0.45), w * 0.45, [10, 14], -t * 38);
  ctx.globalAlpha = 1;
}

D.coolingLoop = {
  title: { de: 'Kühlkette: vom Chip zur Außenluft', en: 'Cooling chain: from chip to outside air' },
  aspect: 1.6,
  animated: true,
  draw: diagram(1000, 625, (ctx, lang, t) => {
    const tt = fmod(t, 12);
    const wc = smooth(5.7, 6.3, tt) * (1 - smooth(11.7, 12, tt));     // Gewicht Kältemaschine
    const chillerMode = tt >= 6;
    // Wärmequelle
    box(ctx, 20, 36, 180, 70, { c: C.heat, icon: 'chip', t: 'Chip', s: 'CPU · GPU' });
    arrow(ctx, 110, 108, 110, 140, C.heat, 4, 13);
    box(ctx, 20, 142, 180, 80, { c: '#3f5871', t: tr(lang, 'Luft oder\nFlüssigkeit', 'Air or\nliquid'), ts: 22 });
    arrow(ctx, 110, 224, 110, 256, C.heat, 4, 13);
    txt(ctx, tr(lang, 'Luft 24 → 38 °C', 'air 24 → 38 °C'), 214, 166, 19, C.dim, 'left', 400, 290);
    txt(ctx, tr(lang, 'Flüssig 32 → 45 °C', 'liquid 32 → 45 °C'), 214, 192, 19, C.dim, 'left', 400, 290);
    // Kaltwasserkreis
    txt(ctx, tr(lang, 'Kaltwasserkreis', 'Chilled-water loop'), 360, 236, 19, C.dim, 'center', 600, 290);
    flow(ctx, CL_RET, C.hot, t);
    flow(ctx, CL_SUP, C.cold, t);
    txt(ctx, tr(lang, 'Vorlauf 20 °C', 'supply 20 °C'), 360, 262, 20, C.coldT, 'center', 700, 290);
    txt(ctx, tr(lang, 'Rücklauf 30 °C', 'return 30 °C'), 420, 352, 20, C.hotT, 'center', 700, 220);
    box(ctx, 20, 258, 180, 88, { c: C.cold, icon: 'coil', t: 'Register', s: tr(lang, 'oder CDU', 'or CDU') });
    // Abwärmenutzung
    flow(ctx, CL_HEAT, C.hot, t, 1, 5);
    arrow(ctx, 218, 506, 174, 506, C.heat, 5, 16);
    txt(ctx, tr(lang, 'Abwärme', 'Waste heat'), 312, 404, 19, C.hotT, 'left', 600, 190);
    box(ctx, 220, 462, 180, 88, { c: C.heat, icon: 'heatpump', t: tr(lang, 'Wärmepumpe', 'Heat pump'), s: '→ 70 °C', ts: 22 });
    box(ctx, 20, 462, 152, 88, { c: C.heat, icon: 'house', t: tr(lang, 'Fernwärme', 'District\nheating'), ts: 22 });
    // Kälteerzeugung: Kältemaschine ODER freie Kühlung
    rr(ctx, 540, 130, 180, 380, 14); ctx.fillStyle = C.panel; ctx.fill(); strk(ctx, C.edge, 2);
    for (let k = 0; k < 2; k++) {
      const wk = k ? 1 - wc : wc;
      ctx.globalAlpha = 0.25 + 0.75 * wk;
      flow(ctx, k ? CL_HX[0] : CL_CH[0], C.cold, t, wk, 5);
      flow(ctx, k ? CL_HX[1] : CL_CH[1], C.hot, t, wk, 5);
      flow(ctx, k ? CL_HXG[0] : CL_CHG[0], C.glycol, t, wk, 5);
      flow(ctx, k ? CL_HXG[1] : CL_CHG[1], C.glycol, t, wk, 5);
      ctx.globalAlpha = 1;
      box(ctx, 556, k ? 350 : 160, 148, 102, {
        c: k ? C.glycol : C.cold, icon: k ? 'hex' : 'snow', lay: 'top', is: 34, dim: 1 - wk, hi: wk * 0.6,
        t: k ? tr(lang, 'Freie Kühlung', 'Free cooling') : tr(lang, 'Kältemaschine', 'Chiller'),
        s: k ? tr(lang, 'Wärmetauscher', 'heat exchanger') : tr(lang, 'Kompressor', 'compressor'), ts: 21, ss: 18,
      });
    }
    txt(ctx, tr(lang, 'oder', 'or'), 630, 306, 20, C.dim, 'center', 700);
    // Glykolkreis + Rückkühler
    flow(ctx, CL_GW, C.glycol, t);
    flow(ctx, CL_GC, C.glycol, t);
    txt(ctx, tr(lang, 'Glykol', 'Glycol'), 760, 262, 19, C.glycolT, 'center', 700, 80);
    box(ctx, 800, 236, 180, 140, { c: C.glycol, icon: 'fan', ip: t * 6, lay: 'top', is: 46, t: tr(lang, 'Rückkühler', 'Dry cooler'), s: tr(lang, 'Außenluft', 'outside air'), ts: 22 });
    for (let i = 0; i < 3; i++) {
      const x = 850 + i * 40, ph = fmod(t * 0.8 + i * 0.33, 1);
      ctx.globalAlpha = 1 - ph;
      ctx.beginPath(); ctx.moveTo(x, 228 - ph * 40);
      ctx.bezierCurveTo(x - 9, 218 - ph * 40, x + 9, 206 - ph * 40, x, 196 - ph * 40);
      strk(ctx, C.heat, 3.4);
      ctx.globalAlpha = 1;
    }
    // Modus-Anzeige
    panel(ctx, 560, 20, 420, 88, C.panel, chillerMode ? C.cold : C.glycol, 12);
    txt(ctx, chillerMode ? tr(lang, 'Modus: Kältemaschine', 'Mode: chiller') : tr(lang, 'Modus: freie Kühlung', 'Mode: free cooling'),
      770, 50, 23, chillerMode ? C.coldT : C.glycolT, 'center', 700, 400);
    txt(ctx, chillerMode ? tr(lang, 'außen 30 °C – zu warm für freie Kühlung', 'outside 30 °C – too warm for free cooling')
      : tr(lang, 'außen 8 °C – Kältemaschine bleibt aus', 'outside 8 °C – chiller stays off'), 770, 82, 19, C.dim, 'center', 400, 400);
    // Legende
    const ly = 596;
    line(ctx, 440, ly, 476, ly, C.cold, 6); txt(ctx, tr(lang, 'Vorlauf', 'supply'), 484, ly, 19, C.dim, 'left', 400, 110);
    line(ctx, 600, ly, 636, ly, C.hot, 6); txt(ctx, tr(lang, 'Rücklauf', 'return'), 644, ly, 19, C.dim, 'left', 400, 110);
    line(ctx, 760, ly, 796, ly, C.glycol, 6); txt(ctx, tr(lang, 'Glykol', 'glycol'), 804, ly, 19, C.dim, 'left', 400, 80);
    line(ctx, 880, ly, 916, ly, C.heat, 6); txt(ctx, tr(lang, 'Wärme', 'heat'), 924, ly, 19, C.dim, 'left', 400, 70);
  }),
};

// ---------------------------------------------------------------------------
// 13) liquidCooling — Facility Water → CDU → TCS → Manifold → QD → Cold Plates
// ---------------------------------------------------------------------------
const LC_FS = [20, 250, 232, 250], LC_FR = [232, 340, 20, 340];
const LC_TS = [298, 250, 650, 250];
const LC_TR = [955, 520, 955, 556, 330, 556, 330, 340, 298, 340];
const LC_TRAY = [90, 196, 302, 408];
const LC_H = LC_TRAY.map((y) => [[650, y + 46, 716, y + 46], [796, y + 46, 820, y + 46], [900, y + 46, 955, y + 46]]);
const LC_MID = '#8a6bc8';

D.liquidCooling = {
  title: { de: 'Flüssigkühlung mit CDU und Cold Plates', en: 'Liquid cooling with CDU and cold plates' },
  aspect: 1.6,
  animated: true,
  draw: diagram(1000, 625, (ctx, lang, t) => {
    // CDU-Gehäuse (Hintergrund)
    rr(ctx, 200, 150, 200, 310, 14); ctx.fillStyle = C.box2; ctx.fill(); strk(ctx, C.data, 2.4);
    // Facility Water
    txt(ctx, tr(lang, 'Facility Water (FWS)', 'Facility water (FWS)'), 20, 118, 21, C.coldT, 'left', 700, 190);
    txt(ctx, tr(lang, 'von der Kältezentrale', 'from the chiller plant'), 20, 144, 18, C.dim, 'left', 400, 190);
    flow(ctx, LC_FS, C.cold, t);
    flow(ctx, LC_FR, C.hot, t);
    txt(ctx, '≈ 30 °C', 100, 226, 21, C.coldT, 'center', 700);
    txt(ctx, '≈ 40 °C', 100, 366, 21, C.hotT, 'center', 700);
    // TCS-Kreis (hinter der CDU beginnen)
    flow(ctx, LC_TR, C.tcsR, t);
    flow(ctx, LC_TS, C.tcsS, t);
    txtM(ctx, tr(lang, 'Technologie-\nKühlkreis (TCS)', 'Technology\ncooling (TCS)'), 512, 160, 19, C.dim, 'center', 600, 190);
    txt(ctx, tr(lang, 'Vorlauf 32 °C', 'supply 32 °C'), 525, 226, 21, C.tcsS, 'center', 700, 210);
    txt(ctx, tr(lang, 'Rücklauf 45 °C', 'return 45 °C'), 470, 534, 21, C.tcsRt, 'center', 700, 260);
    // CDU-Innenleben
    txt(ctx, 'CDU', 300, 180, 28, C.text, 'center', 700);
    txt(ctx, tr(lang, 'Coolant Distribution Unit', 'coolant distribution unit'), 300, 206, 16, C.dim, 'center', 400, 188);
    rr(ctx, 232, 230, 66, 130, 6); ctx.fillStyle = '#1d2a37'; ctx.fill(); strk(ctx, C.dim, 2);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) { const x = 240 + i * 10; ctx.moveTo(x, 238); ctx.lineTo(x, 352); }
    strk(ctx, '#5f7183', 2.4);
    txtM(ctx, tr(lang, 'Wärme-\nübertrager', 'heat\nexchanger'), 265, 400, 18, C.dim, 'center', 400, 120);
    dot(ctx, 350, 250, 19, C.box2);
    icon(ctx, 'pump', 350, 250, 38, C.tcsS);
    txt(ctx, tr(lang, 'Pumpe', 'pump'), 350, 284, 18, C.dim, 'center', 400, 90);
    // Rack mit Verteilern (Manifolds) und Compute-Trays
    rr(ctx, 620, 30, 365, 510, 10); ctx.fillStyle = '#121a22'; ctx.fill(); strk(ctx, '#6a7886', 2);
    txt(ctx, tr(lang, 'GPU-Rack mit Cold Plates', 'GPU rack with cold plates'), 802, 52, 20, C.text, 'center', 700, 300);
    line(ctx, 650, 66, 650, 520, C.bg, 15); line(ctx, 650, 66, 650, 520, C.tcsS, 10);
    line(ctx, 955, 66, 955, 520, C.bg, 15); line(ctx, 955, 66, 955, 520, C.tcsR, 10);
    tag(ctx, '32 °C', 650, 82, 18, C.bg, C.tcsS, 'center', 700);
    tag(ctx, '45 °C', 955, 82, 18, '#ffffff', C.tcsR, 'center', 700);
    for (let i = 0; i < 4; i++) {
      const y = LC_TRAY[i], ym = y + 46, H = LC_H[i];
      rr(ctx, 672, y, 262, 92, 8); ctx.fillStyle = C.box; ctx.fill(); strk(ctx, C.edge, 1.6);
      flow(ctx, H[0], C.tcsS, t, 1, 5);
      flow(ctx, H[1], LC_MID, t, 1, 5);
      flow(ctx, H[2], C.tcsR, t, 1, 5);
      for (let q = 0; q < 2; q++) {                                  // Schnellkupplungen (QD)
        const qx = q ? 932 : 674;
        rr(ctx, qx - 9, ym - 8, 8, 16, 2); ctx.fillStyle = '#c3ccd5'; ctx.fill();
        rr(ctx, qx + 1, ym - 8, 8, 16, 2); ctx.fill();
      }
      for (let k = 0; k < 2; k++) {                                  // Cold Plates
        const cx = k ? 820 : 716;
        rr(ctx, cx, y + 12, 80, 68, 6); ctx.fillStyle = '#243241'; ctx.fill(); strk(ctx, '#8fa3b5', 1.8);
        ctx.beginPath();
        ctx.moveTo(cx + 8, y + 24); ctx.lineTo(cx + 72, y + 24); ctx.lineTo(cx + 72, y + 38); ctx.lineTo(cx + 8, y + 38);
        ctx.lineTo(cx + 8, y + 52); ctx.lineTo(cx + 72, y + 52); ctx.lineTo(cx + 72, y + 66); ctx.lineTo(cx + 8, y + 66);
        strk(ctx, k ? mix(LC_MID, C.tcsR, 0.5) : mix(C.tcsS, LC_MID, 0.5), 3);
        tag(ctx, k ? 'CPU' : 'GPU', cx + 40, ym, 16, C.text, ca(C.bg, 0.85), 'center', 700);
      }
    }
    txt(ctx, tr(lang, 'QD = Schnellkupplung', 'QD = quick disconnect'), 802, 516, 17, C.dim, 'center', 400, 270);
    // Fazit
    txt(ctx, tr(lang, 'Getrennte Kreisläufe: In die Server fließt nur sauberes TCS-Kühlmittel',
      'Separate loops: only clean TCS coolant flows through the servers'), 500, 600, 21, C.text, 'center', 400, 960);
  }),
};

// ---------------------------------------------------------------------------
// 14) pue — Power Usage Effectiveness: Formel, gestapelter Balken, Vergleich, EnEfG
// ---------------------------------------------------------------------------
const PU_Y = (v) => 480 - (v - 1) * 528;          // Werteachse rechts (1,0 … 1,7)
const PU_SEG = [ // Anteil in %, Farbe, Beschriftung de/en, Beschriftungs-y
  [100, C.data, 'IT-Geräte ≈ 100 %', 'IT equipment ≈ 100 %', 430],
  [11, C.cold, 'Kühlung ≈ 11 %', 'Cooling ≈ 11 %', 270],
  [5, C.pA, 'Stromverluste ≈ 5 %', 'Power losses ≈ 5 %', 236],
  [1, '#8a99a8', 'Sonstiges ≈ 1 %', 'Other ≈ 1 %', 202],
];
const PU_COLS = [ // x, Wert, Wert oben, Farbe, Beschriftung, Kategorie de/en
  [515, 1.6, 1.6, '#8a99a8', '≈ 1.6', 'älteres\nRZ', 'older\nDC'],
  [605, 1.17, 1.17, C.data, '1.17', 'dieses\nRZ', 'this\nDC'],
  [695, 1.1, 1.2, C.ok, '1.1–1.2', 'Hyper-\nscale', 'hyper-\nscale'],
];
const PU_LIM = [[1.5, 'Bestand 2027', 'existing 2027'], [1.3, 'Bestand 2030', 'existing 2030'], [1.2, 'Neubau 2026', 'new DCs 2026']];

D.pue = {
  title: { de: 'PUE – wie effizient ist das Rechenzentrum?', en: 'PUE – how efficient is the data center?' },
  aspect: 1.6,
  animated: false,
  draw: diagram(1000, 625, (ctx, lang) => {
    const dec = (v) => (lang === 'en' ? v : v.replace(/\./g, ','));
    // Formel
    txt(ctx, 'PUE =', 24, 72, 36, C.text, 'left', 700);
    txt(ctx, tr(lang, 'Gesamtenergie des RZ', 'Total facility energy'), 282, 46, 22, C.text, 'center', 600, 268);
    line(ctx, 150, 72, 414, 72, C.text, 2.5);
    txt(ctx, tr(lang, 'Energie der IT-Geräte', 'IT equipment energy'), 282, 98, 22, C.text, 'center', 600, 268);
    txt(ctx, dec('(100 + 11 + 5 + 1) ÷ 100 = 1.17'), 24, 142, 21, C.dim, 'left', 400, 390);
    // gestapelter Balken
    let y = 590;
    for (let i = 0; i < 4; i++) {
      const s = PU_SEG[i], hgt = s[0] * 3.1;
      rr(ctx, 50, y - hgt, 100, hgt, i === 0 ? 6 : 2); ctx.fillStyle = ca(s[1], i === 0 ? 0.45 : 0.85); ctx.fill();
      if (i === 0) strk(ctx, s[1], 2);
      const mid = y - hgt / 2;
      if (i > 0) { ctx.beginPath(); ctx.moveTo(152, mid); ctx.lineTo(168, s[4]); ctx.lineTo(176, s[4]); strk(ctx, C.line, 1.5); }
      txt(ctx, tr(lang, s[2], s[3]), 182, s[4], 21, i === 0 ? C.text : mix(s[1], '#ffffff', 0.35), 'left', 700, 236);
      y -= hgt;
    }
    txt(ctx, tr(lang, 'Server, Netzwerk, Storage', 'servers, network, storage'), 182, 458, 18, C.dim, 'left', 400, 236);
    txt(ctx, 'IT', 100, 418, 26, C.text, 'center', 700);
    txt(ctx, '100 %', 100, 450, 20, C.text, 'center', 600);
    txt(ctx, dec('Σ 117 % → PUE 1.17'), 24, 610, 20, C.data, 'left', 700, 400);
    // Vergleich (Säulen)
    txt(ctx, tr(lang, 'PUE im Vergleich', 'PUE compared'), 470, 30, 23, C.text, 'left', 700, 300);
    ctx.beginPath();
    for (let v = 1.0; v < 1.75; v += 0.2) { const yy = PU_Y(v); ctx.moveTo(470, yy); ctx.lineTo(745, yy); }
    strk(ctx, 'rgba(255,255,255,0.07)', 1.5);
    for (let v = 1.0; v < 1.75; v += 0.2) txt(ctx, dec(v.toFixed(1)), 462, PU_Y(v), 18, C.dim, 'right', 600);
    line(ctx, 470, 480, 745, 480, C.line, 2);
    for (const c of PU_COLS) {
      const x = c[0], top = PU_Y(c[2]), solid = PU_Y(c[1]);
      if (c[2] > c[1]) { rr(ctx, x - 28, top, 56, solid - top, 4); ctx.fillStyle = ca(c[3], 0.25); ctx.fill(); strk(ctx, c[3], 1.6, [4, 4]); }
      rr(ctx, x - 28, solid, 56, 480 - solid, 4); ctx.fillStyle = ca(c[3], 0.6); ctx.fill(); strk(ctx, c[3], 2);
      tag(ctx, dec(c[4]), x, top - 18, 20, C.text, C.bg, 'center', 700);
      txtM(ctx, tr(lang, c[5], c[6]), x, 516, 19, C.dim, 'center', 600, 88);
    }
    // EnEfG-Grenzwerte
    txt(ctx, tr(lang, 'EnEfG-Grenzwerte', 'EnEfG limits'), 752, 150, 20, C.warn, 'left', 700, 232);
    for (const l of PU_LIM) {
      const yy = PU_Y(l[0]);
      line(ctx, 470, yy, 748, yy, C.warn, 2, [8, 6]);
      const w = txt(ctx, dec(l[0].toFixed(1)), 756, yy, 20, C.warn, 'left', 700);
      txt(ctx, '– ' + tr(lang, l[1], l[2]), 762 + w, yy, 19, C.text, 'left', 400, 224 - w);
    }
    txt(ctx, tr(lang, '1,0 wäre ideal: jede kWh nur für die IT', '1.0 would be ideal: every kWh goes to IT'), 727, 592, 19, C.dim, 'center', 400, 500);
  }),
};

// ---------------------------------------------------------------------------
// 15) redundancy — N, N+1, 2N, 2(N+1) im Stresstest (Bedarf: 2 USV-Module)
// ---------------------------------------------------------------------------
const RD_COLS = [ // Titel, Pfade, Module je Pfad, Untertitel de/en, Übersteht-Liste [ok, de, en] ×2
  ['N', 1, 2, 'nur der Bedarf', 'just what is needed', [[0, 'Modulausfall', 'module failure'], [0, 'Wartung', 'maintenance']]],
  ['N+1', 1, 3, '+ 1 Reserve-Modul', '+ 1 spare module', [[1, 'Modulausfall', 'module failure'], [0, 'Pfadausfall', 'path failure']]],
  ['2N', 2, 2, 'alles doppelt', 'everything doubled', [[1, 'Pfadausfall', 'path failure'], [0, 'Wartung + Ausfall', 'maint. + failure']]],
  ['2(N+1)', 2, 3, 'doppelt + Reserve', 'doubled + spare', [[1, 'Pfadausfall', 'path failure'], [1, 'Wartung + Ausfall', 'maint. + failure']]],
];
const RD_SC = [
  ['Normalbetrieb – alle Module laufen', 'Normal operation – all modules running'],
  ['Szenario 1: ein USV-Modul fällt aus', 'Scenario 1: one UPS module fails'],
  ['Szenario 2: ein ganzer Pfad fällt aus (z. B. Schaltanlage)', 'Scenario 2: a whole path fails (e.g. switchgear)'],
  ['Szenario 3: Wartung und gleichzeitig ein Ausfall', 'Scenario 3: maintenance plus a failure at the same time'],
];
const RD_VK = [
  ['#8a99a8', 'Einzelpfad,\nkeine Redundanz', 'single path,\nno redundancy'],
  ['#5fb0d8', 'Einzelpfad,\nredundante\nKomponenten', 'single path,\nredundant\ncomponents'],
  ['#4fc3a1', 'mehrere Pfade,\nWartung im\nBetrieb möglich', 'multiple paths,\nmaintainable\nin operation'],
  [C.ok, 'fehlertolerant,\nauch während\nder Wartung', 'fault-tolerant,\neven during\nmaintenance'],
];
/** Zustand eines Moduls: 0 ok, 1 ausgefallen, 2 Wartung, 3 Pfad ausgefallen */
function rdState(paths, row, j, sc) {
  if (sc === 1) return row === 0 && j === 0 ? 1 : 0;
  if (sc === 2) return row === 0 ? 3 : 0;
  if (sc === 3) {
    if (paths === 1) return j === 0 ? 2 : j === 1 ? 1 : 0;
    return row === 0 ? 2 : j === 0 ? 1 : 0;
  }
  return 0;
}

D.redundancy = {
  title: { de: 'Redundanz: N, N+1, 2N, 2(N+1)', en: 'Redundancy: N, N+1, 2N, 2(N+1)' },
  aspect: 1.45,
  animated: true,
  draw: diagram(1000, 690, (ctx, lang, t) => {
    const tt = fmod(t, 16), sc = Math.floor(tt / 4);
    panel(ctx, 15, 12, 970, 46, C.panel, sc ? ca(C.warn, 0.6) : C.edge, 12);
    txt(ctx, tr(lang, RD_SC[sc][0], RD_SC[sc][1]), 500, 35, 22, sc ? C.warn : C.text, 'center', 700, 940);
    for (let i = 0; i < 4; i++) {
      const col = RD_COLS[i], x0 = 15 + i * 245, cx = x0 + 117.5, paths = col[1], n = col[2];
      // Versorgung prüfen
      let ok = false;
      for (let r = 0; r < paths; r++) {
        let good = 0;
        for (let j = 0; j < n; j++) if (rdState(paths, r, j, sc) === 0) good++;
        if (good >= 2) ok = true;
      }
      panel(ctx, x0, 72, 235, 430, C.panel, sc && !ok ? ca(C.alarm, 0.7) : C.edge, 14);
      txt(ctx, col[0], cx, 106, 34, C.text, 'center', 700, 220);
      txt(ctx, tr(lang, col[3], col[4]), cx, 140, 19, C.dim, 'center', 400, 220);
      for (let r = 0; r < paths; r++) {
        const ry = paths === 1 ? 220 : r ? 276 : 186, pc = r ? C.pB : C.pA;
        let good = 0;
        for (let j = 0; j < n; j++) if (rdState(paths, r, j, sc) === 0) good++;
        const live = good >= 2;
        const bc = live ? pc : ca(C.alarm, 0.55);
        const xa = cx - (n - 1) * 31, xb = cx + (n - 1) * 31;
        // Sammelschiene und Abgang zur Last
        ctx.beginPath();
        for (let j = 0; j < n; j++) { const x = cx + (j - (n - 1) / 2) * 62; ctx.moveTo(x, ry + 25); ctx.lineTo(x, ry + 40); }
        ctx.moveTo(xa, ry + 40); ctx.lineTo(xb, ry + 40);
        if (paths === 1) { ctx.moveTo(cx, ry + 40); ctx.lineTo(cx, 350); }
        else if (r === 0) { ctx.moveTo(xa, ry + 40); ctx.lineTo(x0 + 14, ry + 40); ctx.lineTo(x0 + 14, 372); ctx.lineTo(x0 + 30, 372); }
        else { ctx.moveTo(cx, ry + 40); ctx.lineTo(cx, 350); }
        strk(ctx, bc, 3.2, live ? null : [6, 5]);
        for (let j = 0; j < n; j++) {
          const x = cx + (j - (n - 1) / 2) * 62, s = rdState(paths, r, j, sc);
          rr(ctx, x - 25, ry - 25, 50, 50, 8);
          ctx.fillStyle = s === 1 || s === 3 ? ca(C.alarm, 0.22) : s === 2 ? '#262e37' : C.box; ctx.fill();
          strk(ctx, s === 1 || s === 3 ? C.alarm : s === 2 ? C.faint : pc, 2.2, s === 2 ? [5, 4] : null);
          if (s === 2) icon(ctx, 'wrench', x, ry, 30, C.warn);
          else icon(ctx, 'ups', x, ry, 30, s ? ca(C.alarm, 0.8) : pc);
          if (s === 1) xMark(ctx, x, ry, 34, C.alarm);
        }
      }
      // Last
      rr(ctx, x0 + 30, 350, 175, 44, 10);
      ctx.fillStyle = ok ? ca(C.ok, 0.16) : ca(C.alarm, 0.22); ctx.fill(); strk(ctx, ok ? C.ok : C.alarm, 2.4);
      txt(ctx, tr(lang, 'IT-Last', 'IT load'), cx - 14, 372, 21, C.text, 'center', 700, 120);
      badge(ctx, x0 + 186, 372, 13, ok);
      // übersteht …
      txt(ctx, tr(lang, 'übersteht:', 'survives:'), x0 + 18, 420, 18, C.faint, 'left', 600, 200);
      for (let k = 0; k < 2; k++) {
        const it = col[5][k], y = 452 + k * 32;
        badge(ctx, x0 + 30, y, 11, it[0] === 1);
        txt(ctx, tr(lang, it[1], it[2]), x0 + 50, y, 19, C.text, 'left', 400, 178);
      }
      // EN 50600
      const vk = RD_VK[i];
      rr(ctx, x0, 548, 235, 134, 12); ctx.fillStyle = ca(vk[0], 0.12); ctx.fill(); strk(ctx, vk[0], 2);
      txt(ctx, tr(lang, 'VK ', 'Class ') + (i + 1), cx, 572, 22, vk[0], 'center', 700, 220);
      txtM(ctx, tr(lang, vk[1], vk[2]), cx, 630, 18, C.text, 'center', 400, 220);
    }
    txt(ctx, tr(lang, 'EN 50600 – Verfügbarkeitsklassen (grobe Zuordnung)', 'EN 50600 availability classes (rough mapping)'), 500, 526, 19, C.dim, 'center', 600, 960);
  }),
};

export default { diagrams: D };
