// =============================================================================
// mmr.js — Meet-Me-Room A (West), Meet-Me-Room B (Süd) und die gelbe
// Glasfaser-Trasse im Hauptflur.                                   (Agent M2)
//
// Der Glasfaserweg ist physisch durchgehend nachvollziehbar:
//   Kabelschacht außen (site.js) → Leerrohre unter dem Gebäude (X-Ray) →
//   gas-/wasserdichte Bodeneinführung (Schacht mit Riffelblech) →
//   Steigleiter mit schwarzen OSP-Kabeln (Biegeradius!) → Kabelleiter →
//   Spleißverteiler → gelbe Trasse → ODF → Cross-Connect → Carrier-Käfige /
//   DWDM → MMR-Uplink-Felder → Wanddurchführung z = −4 (y ≈ 3,2) →
//   Kernnetzraum (corenet.js).  MMR B → Hauptflur-Trasse → Kernnetzraum.
//
// Exporte: build(kit) (Weltmodul) und netParts(kit) – gemeinsame Bauteile
// (Racks, Geräte-Kacheln, Trassen, Kabel …), die corenet.js importiert.
// =============================================================================

const U = 0.04445;                                   // 1 Höheneinheit (19")
const SANS = '"Segoe UI", "Helvetica Neue", Roboto, Arial, sans-serif';
const MONO = '"Cascadia Mono", Consolas, "DejaVu Sans Mono", monospace';
const GRN = 0x30ff60, AMB = 0xffa61a, BLU = 0x3a9bff, RED = 0xff2a2a, CYA = 0x3fe6ff, WHT = 0xdff2ff;
const LEDMAP = new Map();                            // Kachelname → LED-Layout (u,v normiert)

// ---------------------------------------------------------------------------
// Kleine Zeichenhilfen (2D-Canvas, logische Pixel)
// ---------------------------------------------------------------------------
const clamp255 = (v) => Math.max(0, Math.min(255, Math.round(v)));
function shade(hex, d) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${clamp255((n >> 16) + d)},${clamp255(((n >> 8) & 255) + d)},${clamp255((n & 255) + d)})`;
}
function R(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function RR(c, x, y, w, h, r, col) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  if (col) { c.fillStyle = col; c.fill(); }
}
function SR(c, x, y, w, h, col, lw = 1) { c.strokeStyle = col; c.lineWidth = lw; c.strokeRect(x + lw / 2, y + lw / 2, w - lw, h - lw); }
function VG(c, x, y, w, h, a, b) { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h); }
function HG(c, x, y, w, h, a, b) { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h); }
function TX(c, s, x, y, px, col, o = {}) {
  c.font = `${o.w || 600} ${px}px ${o.mono ? MONO : SANS}`;
  c.fillStyle = col; c.textAlign = o.a || 'left'; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function DOT(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
function RING(c, x, y, r, col, lw) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
function LINE(c, x0, y0, x1, y1, col, lw = 1) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
function screw(c, x, y, r = 2) { DOT(c, x, y, r, '#9ba1a7'); DOT(c, x, y, r * 0.5, '#50555b'); }
function dashes(c, x, y, w, col, n = 5) { for (let i = 0; i < n; i++) R(c, x + i * (w / n), y, w / n * 0.7, 1.2, col); }
function front(c, w, h, base = '#2a2d31', ears = true) {
  VG(c, 0, 0, w, h, shade(base, 16), shade(base, -10));
  R(c, 0, 0, w, 1, 'rgba(255,255,255,0.20)'); R(c, 0, h - 1, w, 1, 'rgba(0,0,0,0.45)');
  if (ears) {
    R(c, 0, 0, 9, h, shade(base, -8)); R(c, w - 9, 0, 9, h, shade(base, -8));
    R(c, 9, 0, 1, h, 'rgba(0,0,0,0.35)'); R(c, w - 10, 0, 1, h, 'rgba(0,0,0,0.35)');
    const n = Math.max(1, Math.round(h / 32));
    for (let i = 0; i < n; i++) { screw(c, 4.5, (i + 0.5) * h / n, 2); screw(c, w - 4.5, (i + 0.5) * h / n, 2); }
  }
}
function vents(c, x, y, w, h, pitch = 4, col = '#111316') { for (let i = x; i < x + w - 0.5; i += pitch) R(c, i, y, Math.max(1, pitch * 0.45), h, col); }
function holes(c, x, y, w, h, pitch, r, col) {
  for (let yy = y + pitch / 2, row = 0; yy < y + h; yy += pitch * 0.87, row++) {
    for (let xx = x + pitch / 2 + (row % 2) * pitch / 2; xx < x + w; xx += pitch) DOT(c, xx, yy, r, col);
  }
}
function cage(c, x, y, w, h) {           // QSFP/OSFP/SFP-Käfig
  R(c, x, y, w, h, '#aab0b6'); R(c, x + 1, y + 1, w - 2, h - 2, '#0f1012');
  R(c, x + 1, y + h - 3, w - 2, 1.4, '#4f555b'); R(c, x + 1, y + 1, w - 2, 1, 'rgba(255,255,255,0.08)');
}
function rj(c, x, y, w, h, col = '#cfd3d7') {
  R(c, x, y, w, h, col); R(c, x + 1, y + 1.4, w - 2, h - 2.4, '#0e0f10'); R(c, x + w * 0.32, y + h - 1.4, w * 0.36, 1.4, '#0e0f10');
}
function lcA(c, x, y, w, h, col, plug) {  // LC-Duplex-Kupplung (optional mit Stecker/Staubkappe)
  RR(c, x, y, w, h, 1.2, col);
  const pw = w / 2 - 1.8;
  R(c, x + 1.2, y + 1.6, pw, h - 3.2, '#0a0b0c'); R(c, x + w / 2 + 0.6, y + 1.6, pw, h - 3.2, '#0a0b0c');
  if (plug) { R(c, x + 1.7, y + 2.4, pw - 1, h - 4.8, plug); R(c, x + w / 2 + 1.1, y + 2.4, pw - 1, h - 4.8, plug); }
}
function mpoA(c, x, y, w, h, col, plug) {
  RR(c, x, y, w, h, 1, col); R(c, x + 1.5, y + h * 0.28, w - 3, h * 0.44, '#0a0b0c');
  if (plug) R(c, x + 2.5, y + h * 0.34, w - 5, h * 0.32, plug);
  R(c, x + w / 2 - 1, y + 0.6, 2, 1.4, '#d8d8d8');
}
function warnTri(c, x, y, s, laser) {
  c.beginPath(); c.moveTo(x + s / 2, y); c.lineTo(x + s, y + s * 0.9); c.lineTo(x, y + s * 0.9); c.closePath();
  c.fillStyle = '#111'; c.fill();
  c.beginPath(); c.moveTo(x + s / 2, y + s * 0.16); c.lineTo(x + s * 0.86, y + s * 0.8); c.lineTo(x + s * 0.14, y + s * 0.8); c.closePath();
  c.fillStyle = '#f5c400'; c.fill();
  if (laser) {
    DOT(c, x + s * 0.42, y + s * 0.58, s * 0.07, '#111');
    for (let k = 0; k < 7; k++) { const a = k * Math.PI / 3.5; LINE(c, x + s * 0.42, y + s * 0.58, x + s * 0.42 + Math.cos(a) * s * 0.17, y + s * 0.58 + Math.sin(a) * s * 0.17, '#111', Math.max(0.6, s * 0.03)); }
    LINE(c, x + s * 0.42, y + s * 0.58, x + s * 0.74, y + s * 0.58, '#111', Math.max(0.8, s * 0.05));
  } else { R(c, x + s * 0.47, y + s * 0.34, s * 0.06, s * 0.27, '#111'); R(c, x + s * 0.47, y + s * 0.66, s * 0.06, s * 0.07, '#111'); }
}
const RAINBOW = ['#e53935', '#fb8c00', '#fdd835', '#7cb342', '#00acc1', '#1e88e5', '#5e35b1', '#d81b60'];

/** Kachel einmalig definieren; draw(c, w, h, led) — led(x, y, farbe, modus, größe) registriert LED-Position */
function defTile(kit, name, w, h, draw) {
  if (kit.atlas.get(name)) return name;
  const leds = [];
  LEDMAP.set(name, leds);
  kit.tile(name, w, h, (c, W, H) => {
    const led = (x, y, col = GRN, m = 2, s) => leds.push({ u: x / W, v: 1 - y / H, c: col, m, s });
    draw(c, W, H, led);
  });
  return name;
}

// ---------------------------------------------------------------------------
// Alle Atlas-Kacheln von M2 (MMR + Kernnetz), nach Höhe gruppiert (Regalpackung)
// ---------------------------------------------------------------------------
function defineTiles(kit) {
  if (kit.atlas.get('m2_rear')) return;              // schon geschehen (2. Modul)
  const D = (n, w, h, f) => defTile(kit, n, w, h, f);

  // ======================= Höhe 32 (1 HE) =======================
  D('m2_lc1u', 320, 32, (c, w, h) => {                // LC-Rangierfeld 24× Duplex
    front(c, w, h, '#202326');
    for (let g = 0; g < 2; g++) {
      const gx = 15 + g * 148;
      R(c, gx, 2.5, 141, 4.5, '#e6e9ec'); dashes(c, gx + 3, 4.2, 132, '#5a6066', 12);
      for (let i = 0; i < 12; i++) {
        const x = gx + i * 11.8;
        const plug = (i * 5 + g * 3) % 7 < 3 ? '#ececec' : null;      // Staubkappe oder frei (Kabel = 3D)
        lcA(c, x, 9, 10.6, 15, '#2f6fd8', plug);
      }
      R(c, gx, 26, 141, 3, '#16181a');
    }
  });
  D('m2_mpo1u', 320, 32, (c, w, h) => {               // MPO-Kassettenfeld (2× LC-Breakout, 2× MPO)
    front(c, w, h, '#202326');
    for (let m = 0; m < 4; m++) {
      const mx = 13 + m * 74;
      R(c, mx, 2.5, 71, 27, '#15171a'); SR(c, mx, 2.5, 71, 27, '#41464c');
      if (m < 2) {
        for (let i = 0; i < 6; i++) lcA(c, mx + 3 + i * 11.2, 5, 10.2, 14, '#2f6fd8', (i + m) % 3 ? null : '#e8e8e8');
      } else {
        for (let i = 0; i < 6; i++) mpoA(c, mx + 3 + i * 11.2, 5, 10, 14, '#17191b', null);
      }
      R(c, mx + 3, 21.5, 65, 5.5, '#e8eaec'); dashes(c, mx + 6, 24.2, 58, '#61676d', 6);
    }
  });
  D('m2_hcm1u', 320, 32, (c, w, h) => {               // horizontaler Kabelmanager
    R(c, 0, 0, w, h, '#161719'); R(c, 11, 4, w - 22, h - 8, '#0a0a0b');
    for (let i = 0; i < 13; i++) { const x = 13 + i * 23.4; RR(c, x, 2.5, 7, h - 5, 2.6, '#2b2d31'); R(c, x + 1.2, 4, 1.2, h - 8, 'rgba(255,255,255,0.14)'); }
    screw(c, 4.5, 16, 2); screw(c, w - 4.5, 16, 2);
  });
  D('m2_srv1u', 320, 32, (c, w, h, led) => {          // 1-HE-Server (L4-Load-Balancer-Knoten)
    front(c, w, h, '#2b2f34');
    for (let i = 0; i < 10; i++) {
      const x = 13 + i * 20.6;
      R(c, x, 3.5, 18.6, 25, '#1a1c1f'); SR(c, x, 3.5, 18.6, 25, '#4b5157');
      vents(c, x + 3, 6.5, 12.5, 14, 2.5, '#0b0c0d');
      R(c, x + 2, 23, 14.6, 3.2, '#26292d');
      DOT(c, x + 4.5, 24.6, 1.1, '#0b0c0d'); if (i % 3 === 0) led(x + 4.5, 24.6, GRN, 0, 0.0026);
      DOT(c, x + 14.2, 24.6, 1.1, '#0b0c0d'); led(x + 14.2, 24.6, BLU, 2, 0.003);
    }
    R(c, 222, 3.5, 86, 25, '#202327'); vents(c, 225, 6, 38, 20, 3, '#0d0e0f');
    RING(c, 276, 11, 3.4, '#8f959b', 1.2); DOT(c, 276, 11, 2.2, '#2f3338'); led(276, 11, GRN, 0, 0.0042);
    DOT(c, 287, 11, 1.2, '#0b0c0d'); led(287, 11, BLU, 1, 0.003);
    DOT(c, 296, 11, 1.2, '#0b0c0d'); led(296, 11, GRN, 2, 0.003);
    R(c, 268, 19, 9, 5, '#0d0e0f'); SR(c, 268, 19, 9, 5, '#80868c');
    R(c, 281, 19, 22, 6, '#d9dde0'); dashes(c, 283, 22, 18, '#555', 4);
  });
  D('m2_leaf1u', 320, 32, (c, w, h, led) => {         // 1-HE-Switch 32× 100G QSFP28 (Leaf / Boundary Clock)
    front(c, w, h, '#2a2e33');
    for (let i = 0; i < 32; i++) {
      const x = 13 + i * 8.6 + Math.floor(i / 8) * 1.5;
      cage(c, x, 7, 7.4, 17); DOT(c, x + 3.7, 4.2, 0.9, '#0b0c0d');
      if ((i * 5 + 3) % 9 !== 0) led(x + 3.7, 4.2, (i % 13 === 6) ? AMB : GRN, 2, 0.0026);
    }
    R(c, 300, 5, 10, 22, '#1c1e21');
    [GRN, GRN, BLU].forEach((col, k) => { DOT(c, 305, 9 + k * 7, 1.2, '#0b0c0d'); led(305, 9 + k * 7, col, k === 2 ? 1 : 0, 0.003); });
    R(c, 13, 26, 60, 4, '#d9dde0');
  });
  D('m2_cons1u', 320, 32, (c, w, h, led) => {         // Konsolenserver 48× RJ45 (seriell)
    front(c, w, h, '#2a2d31');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 24; i++) {
      const x = 13 + i * 9.7 + Math.floor(i / 6) * 2, y = 3.5 + r * 12.8;
      rj(c, x, y, 8.4, 10.6, '#d6d9dd');
      if ((i * 3 + r) % 4 !== 0) led(x + 4.2, r ? y + 11.4 : y - 0.9, (i + r) % 9 ? GRN : AMB, 2, 0.0024);
    }
    R(c, 262, 3.5, 47, 25, '#1f2226');
    rj(c, 265, 7, 10, 11, '#d6d9dd'); rj(c, 277, 7, 10, 11, '#d6d9dd');
    [GRN, GRN, AMB].forEach((col, k) => { DOT(c, 292 + k * 6, 9, 1.3, '#0b0c0d'); led(292 + k * 6, 9, col, k === 2 ? 1 : 0, 0.003); });
    TX(c, 'CONSOLE', 285, 23, 5, '#b8bfc6', { w: 700 });
  });
  D('m2_oob1u', 320, 32, (c, w, h, led) => {          // OOB-Switch 48× 1G + 4× SFP+
    front(c, w, h, '#30353b');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 24; i++) {
      const x = 12 + i * 10.1 + Math.floor(i / 12) * 4, y = 3.2 + r * 13.2;
      rj(c, x, y, 9, 11.2, '#c9cdd1');
      if ((i + r * 5) % 7 !== 3) led(x + 4.5, r ? y + 12.1 : y - 0.9, GRN, 2, 0.0026);
    }
    for (let k = 0; k < 4; k++) { cage(c, 264 + k * 9, 4, 8, 11); led(268 + k * 9, 18, GRN, 2, 0.0026); }
    rj(c, 264, 20, 9, 9, '#4a90e2'); TX(c, 'MGMT', 288, 25, 4.5, '#b9c0c7', { w: 700 });
    [GRN, GRN, BLU].forEach((col, k) => { DOT(c, 302, 6 + k * 5, 1.2, '#0b0c0d'); led(302, 6 + k * 5, col, k === 2 ? 1 : 0, 0.0028); });
  });
  D('m2_time1u', 320, 32, (c, w, h, led) => {         // GNSS/PTP-Grandmaster
    front(c, w, h, '#2c3036');
    R(c, 13, 4.5, 100, 23, '#08140f'); SR(c, 13, 4.5, 100, 23, '#5a636c', 1.4);
    for (let k = 0; k < 4; k++) RR(c, 118 + k * 10, 10, 8, 12, 2, '#4b5058');
    [['GNSS', GRN, 0], ['PTP', GRN, 1], ['NTP', GRN, 0], ['ALM', null, 0]].forEach(([s, col, m], i) => {
      const x = 164 + i * 15; DOT(c, x, 9.5, 1.6, '#0b0c0d'); TX(c, s, x, 21, 4.4, '#c8ced4', { a: 'center', w: 700 });
      if (col) led(x, 9.5, col, m, 0.0038);
    });
    for (let k = 0; k < 2; k++) { DOT(c, 232 + k * 15, 13, 4.6, '#babfc5'); DOT(c, 232 + k * 15, 13, 2.1, '#1d1f21'); TX(c, k ? '1PPS' : '10MHz', 232 + k * 15, 25, 3.9, '#c8ced4', { a: 'center', w: 700 }); }
    cage(c, 262, 6, 11, 10); cage(c, 276, 6, 11, 10); led(267.5, 20, GRN, 2, 0.0026); led(281.5, 20, GRN, 2, 0.0026);
    rj(c, 292, 6, 11, 11); TX(c, 'PTP', 274, 25, 4.2, '#c8ced4', { a: 'center', w: 700 });
  });
  D('m2_amp1u', 320, 32, (c, w, h, led) => {          // optischer Verstärker (EDFA)
    front(c, w, h, '#33383e');
    TX(c, 'EDFA', 16, 11, 9, '#e3e7ea', { w: 800 }); TX(c, 'BOOST / PRE', 16, 23, 5.2, '#aeb6bd', { w: 700 });
    [['LINE IN', 100], ['LINE OUT', 140], ['MON', 180]].forEach(([s, x]) => { lcA(c, x, 5, 12, 14, '#2f6fd8', null); TX(c, s, x + 6, 25, 4.3, '#c8ced4', { a: 'center', w: 700 }); });
    warnTri(c, 210, 7, 18, true);
    [['PWR', GRN, 0], ['IN', GRN, 0], ['OUT', GRN, 2], ['ALM', null]].forEach(([s, col, m], i) => {
      const x = 242 + i * 16; DOT(c, x, 10, 1.6, '#0b0c0d'); TX(c, s, x, 22, 4.2, '#c8ced4', { a: 'center', w: 700 }); if (col) led(x, 10, col, m, 0.0036);
    });
  });
  D('m2_ntu1u', 320, 32, (c, w, h, led) => {          // Carrier-NTU = Übergabepunkt (Demarc)
    front(c, w, h, '#4a5058');
    R(c, 14, 6, 44, 20, '#f5c400'); SR(c, 14, 6, 44, 20, '#111', 1.2); TX(c, 'DEMARC', 36, 16, 7.4, '#111', { a: 'center', w: 800 });
    TX(c, 'NTU', 70, 11, 8, '#eef1f3', { w: 800 }); TX(c, 'CARRIER', 70, 22, 4.8, '#c9ced3', { w: 700 });
    for (let k = 0; k < 4; k++) { cage(c, 112 + k * 13, 5, 11, 10); led(117.5 + k * 13, 20, GRN, 2, 0.0028); TX(c, 'UNI' + (k + 1), 117.5 + k * 13, 26, 3.6, '#d8dde1', { a: 'center' }); }
    for (let k = 0; k < 2; k++) { cage(c, 172 + k * 13, 5, 11, 10); led(177.5 + k * 13, 20, AMB, 2, 0.0028); TX(c, 'NNI', 177.5 + k * 13, 26, 3.6, '#d8dde1', { a: 'center' }); }
    rj(c, 206, 6, 11, 11); rj(c, 220, 6, 11, 11, '#4a90e2');
    [['PWR', GRN, 0], ['SYNC', GRN, 1], ['LINK', GRN, 2], ['ALM', null]].forEach(([s, col, m], i) => {
      const x = 246 + i * 15; DOT(c, x, 10, 1.5, '#0b0c0d'); TX(c, s, x, 22, 4, '#d8dde1', { a: 'center', w: 700 }); if (col) led(x, 10, col, m, 0.0034);
    });
  });
  D('m2_lcd', 128, 32, (c, w, h) => {                 // leuchtendes Status-LCD (Firewall / DDoS)
    VG(c, 0, 0, w, h, '#06222f', '#041820');
    TX(c, 'HA: ACTIVE', 6, 8, 8, '#6ff0ff', { mono: true, w: 700 });
    TX(c, 'CPU 23%  SES 1.8M', 6, 18, 7, '#6ff0ff', { mono: true });
    TX(c, 'THREAT: LOW', 6, 27, 7, '#8dff9e', { mono: true });
  });
  D('m2_tlcd', 128, 32, (c, w, h) => {                // Zeitserver-Display
    VG(c, 0, 0, w, h, '#06180f', '#03100a');
    TX(c, 'GNSS LOCK  14 SV', 5, 8, 7.4, '#7dff9c', { mono: true, w: 700 });
    TX(c, 'PTP GM  CLASS 6', 5, 17.5, 7.4, '#7dff9c', { mono: true });
    TX(c, '12:00:00.000 UTC', 5, 27, 7.4, '#c8ffd5', { mono: true, w: 700 });
  });
  D('m2_hazard', 256, 32, (c, w, h) => {              // Gelb-Schwarz-Schraffur
    R(c, 0, 0, w, h, '#f5c400'); c.fillStyle = '#161616';
    for (let x = -h; x < w + h; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 16 + h, 0); c.lineTo(x + h, 0); c.closePath(); c.fill(); }
  });
  D('mmr_xlabel', 64, 32, (c, w, h) => {              // Etikett auf Transceivern
    R(c, 0, 0, w, h, '#f2f3f4'); SR(c, 0, 0, w, h, '#b0b5ba');
    for (let i = 0; i < 22; i++) R(c, 4 + i * 2.1, 4, (i % 3 ? 1 : 1.6), 11, '#1b1b1b');
    dashes(c, 4, 20, 52, '#333', 6); dashes(c, 4, 25, 40, '#555', 5);
  });
  D('core_basket', 128, 32, (c, w, h) => {            // Gitterrinne (Unterflur), Löcher halbtransparent
    c.clearRect(0, 0, w, h); R(c, 0, 0, w, h, 'rgba(40,44,48,0.40)');
    for (let x = 0; x <= w; x += 10.6) R(c, Math.min(w - 2.4, x), 0, 2.4, h, '#c2c8ce');
    R(c, 0, 0, w, 3, '#d0d5da'); R(c, 0, h - 3, w, 3, '#b3b9bf'); R(c, 0, h / 2 - 1.2, w, 2.4, '#bfc5cb');
  });

  // ======================= Höhe 64 (2 HE u. a.) =======================
  D('m2_ss800', 320, 64, (c, w, h, led) => {          // Super-Spine 2 HE, 64× OSFP 800G
    front(c, w, h, '#24272b');
    const x0 = 13, p = 8.9;
    for (let r = 0; r < 2; r++) for (let i = 0; i < 32; i++) {
      const x = x0 + i * p, y = r ? 35 : 9;
      cage(c, x, y, 7.7, 19);
      const ly = r ? 58 : 5.4; DOT(c, x + 3.85, ly, 1, '#0b0c0d');
      if ((i * 7 + r * 3) % 11 !== 0) led(x + 3.85, ly, ((i + r) % 17 === 5) ? AMB : GRN, 2, 0.0031);
    }
    for (let i = 0; i < 32; i += 4) TX(c, String(i * 2 + 1), x0 + i * p + 3.9, 31.5, 4.4, '#9aa3ab', { a: 'center', w: 700 });
    R(c, 299, 5, 12, 54, '#1c1e21');
    [GRN, GRN, GRN, BLU].forEach((col, k) => { DOT(c, 305, 10 + k * 7, 1.4, '#0b0c0d'); led(305, 10 + k * 7, col, k === 3 ? 1 : 0, 0.0034); });
    rj(c, 300, 42, 10, 10);
  });
  D('m2_ddos2u', 320, 64, (c, w, h, led) => {         // DDoS-Mitigation-Appliance
    front(c, w, h, '#2f343b');
    R(c, 13, 9, 70, 28, '#0b0d10'); SR(c, 13, 9, 70, 28, '#626b73', 1.4);
    for (let k = 0; k < 4; k++) RR(c, 15 + k * 17, 43, 13, 9, 2, '#4d535b');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) {
      const x = 92 + i * 12.6, y = r ? 35 : 10; cage(c, x, y, 11, 18); led(x + 5.5, r ? 57 : 6.2, i % 5 === 4 ? AMB : GRN, 2, 0.0032);
    }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) {
      const x = 196 + i * 9.4, y = r ? 35 : 13; cage(c, x, y, 8.2, 13); led(x + 4.1, r ? 51 : 9.5, GRN, 2, 0.0026);
    }
    R(c, 274, 8, 36, 48, '#1d2024'); rj(c, 278, 12, 11, 11); rj(c, 292, 12, 11, 11, '#4a90e2');
    [GRN, GRN, AMB, null].forEach((col, k) => { DOT(c, 280 + k * 7, 34, 1.4, '#0b0c0d'); if (col) led(280 + k * 7, 34, col, k === 2 ? 1 : 0, 0.0034); });
    TX(c, 'DDoS', 292, 48, 6.5, '#ff8a65', { a: 'center', w: 800 });
  });
  D('m2_fw2u', 320, 64, (c, w, h, led) => {           // Next-Gen-Firewall 2 HE
    front(c, w, h, '#353a41');
    R(c, 0, 0, w, 3, '#b3261e');
    for (let i = 0; i < 8; i++) { const x = 14 + i * 12.6; cage(c, x, 9, 11, 18); led(x + 5.5, 31, GRN, 2, 0.0032); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) {
      const x = 120 + i * 9.2 + Math.floor(i / 6) * 3, y = r ? 36 : 10; cage(c, x, y, 8, 13); led(x + 4, r ? 52.5 : 26.5, (i + r) % 6 ? GRN : AMB, 2, 0.0026);
    }
    for (let i = 0; i < 4; i++) { rj(c, 14 + i * 12.4, 38, 10.4, 11, '#d0d4d8'); led(19.2 + i * 12.4, 53, GRN, 2, 0.0026); }
    rj(c, 70, 38, 10.4, 11, '#f5c400'); rj(c, 83, 38, 10.4, 11, '#f5c400'); TX(c, 'HA', 89, 55, 4.6, '#f5c400', { a: 'center', w: 800 });
    R(c, 236, 9, 70, 26, '#0b0d10'); SR(c, 236, 9, 70, 26, '#626b73', 1.4);
    [GRN, GRN, BLU, null].forEach((col, k) => { DOT(c, 244 + k * 9, 46, 1.5, '#0b0c0d'); if (col) led(244 + k * 9, 46, col, k === 2 ? 1 : 0, 0.0035); });
    TX(c, 'FW', 294, 47, 8, '#ff8a80', { a: 'center', w: 800 });
  });
  D('m2_lc2u', 320, 64, (c, w, h, led) => {           // Router-Linecard 36× 400G QSFP-DD
    R(c, 0, 0, w, h, '#16181b'); VG(c, 2, 2, w - 4, h - 4, '#3a3e45', '#2b2e33');
    for (const x of [3, w - 12]) { RR(c, x, 5, 9, 54, 2, '#c3c8cd'); R(c, x + 3, 9, 3, 46, '#7c838a'); }
    DOT(c, 17, 12, 1.5, '#0b0c0d'); led(17, 12, GRN, 0, 0.0038);
    DOT(c, 17, 20, 1.5, '#0b0c0d'); led(17, 20, BLU, 1, 0.003);
    for (let i = 0; i < 36; i++) {
      const x = 23 + i * 7.55 + Math.floor(i / 12) * 2.5;
      cage(c, x, 21, 6.5, 26); DOT(c, x + 3.25, 16.5, 0.9, '#0b0c0d');
      if ((i * 5) % 13 !== 7) led(x + 3.25, 16.5, (i % 19 === 11) ? AMB : GRN, 2, 0.0026);
    }
    TX(c, '36x400G QSFP-DD', 26, 55, 6, '#cdd3d9', { w: 700 });
    R(c, 210, 51, 90, 7, '#e2e5e8'); dashes(c, 213, 54.5, 82, '#555', 8);
  });
  D('m2_rp2u', 320, 64, (c, w, h, led) => {           // 2 Routing-Prozessoren (halbe Breite)
    R(c, 0, 0, w, h, '#16181b');
    for (let k = 0; k < 2; k++) {
      const x0 = 2 + k * 158;
      VG(c, x0, 2, 154, h - 4, '#41464d', '#30343a');
      RR(c, x0 + 2, 6, 8, 52, 2, '#c3c8cd'); RR(c, x0 + 144, 6, 8, 52, 2, '#c3c8cd');
      TX(c, 'RP' + k, x0 + 16, 12, 8, '#e5e9ec', { w: 800 });
      rj(c, x0 + 16, 22, 11, 11); TX(c, 'CON', x0 + 21.5, 39, 4.3, '#c8ced4', { a: 'center', w: 700 });
      rj(c, x0 + 32, 22, 11, 11, '#4a90e2'); TX(c, 'MGMT', x0 + 37.5, 39, 4.3, '#c8ced4', { a: 'center', w: 700 });
      R(c, x0 + 49, 24, 10, 6, '#0b0c0d'); SR(c, x0 + 49, 24, 10, 6, '#8a9096');
      cage(c, x0 + 65, 21, 10, 13); cage(c, x0 + 78, 21, 10, 13); TX(c, 'SYNC', x0 + 77, 39, 4.3, '#c8ced4', { a: 'center', w: 700 });
      [['ACT', k ? null : GRN], ['STBY', k ? AMB : null], ['ALM', null], ['PWR', GRN]].forEach(([s, col], i) => {
        const x = x0 + 98 + i * 11; DOT(c, x, 22, 1.5, '#0b0c0d'); TX(c, s, x, 31, 3.8, '#c8ced4', { a: 'center', w: 700 });
        if (col) led(x, 22, col, 0, 0.0036);
      });
      R(c, x0 + 16, 46, 120, 7, '#e2e5e8'); dashes(c, x0 + 19, 49.5, 112, '#555', 9);
    }
  });
  D('m2_fan2u', 320, 64, (c, w, h, led) => {          // Lüftereinschub
    front(c, w, h, '#2a2d31');
    R(c, 14, 6, 270, 52, '#16181b'); holes(c, 16, 8, 266, 48, 5.2, 1.9, '#060607');
    RR(c, 290, 10, 18, 44, 3, '#c3c8cd'); DOT(c, 299, 6, 1.4, '#0b0c0d'); led(299, 6, GRN, 0, 0.0036);
    TX(c, 'FAN', 299, 59, 4.6, '#c8ced4', { a: 'center', w: 800 });
  });
  D('m2_psu2u', 320, 64, (c, w, h, led) => {          // Netzteilreihe (6 PSU)
    R(c, 0, 0, w, h, '#17191b');
    for (let k = 0; k < 6; k++) {
      const x = 6 + k * 51.5;
      VG(c, x, 3, 49, 58, '#3b4046', '#2d3136');
      DOT(c, x + 20, 30, 15, '#111214'); for (const r of [14, 10, 6]) RING(c, x + 20, 30, r, '#4a4f56', 1.1);
      LINE(c, x + 6, 30, x + 34, 30, '#4a4f56', 1); LINE(c, x + 20, 16, x + 20, 44, '#4a4f56', 1);
      RR(c, x + 39, 8, 7, 46, 2, '#b9bfc5'); DOT(c, x + 42.5, 56, 1.5, '#0b0c0d'); led(x + 42.5, 56, GRN, 0, 0.0036);
      R(c, x + 4, 50, 30, 6, '#e2e5e8');
      TX(c, k % 2 ? 'B' : 'A', x + 8, 9.5, 5.5, k % 2 ? '#a18bff' : '#ffad5b', { w: 800 });
    }
  });
  D('m2_mux2u', 320, 64, (c, w, h, led) => {          // DWDM-Mux/Demux 48 Kanäle
    front(c, w, h, '#2e3338');
    TX(c, 'MUX/DEMUX 48λ  C-BAND 1530–1565 nm', 14, 7, 5.6, '#d9dee2', { w: 700 });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 24; i++) {
      const x = 14 + i * 10.6, y = r ? 38 : 14;
      R(c, x, y, 8.6, 13, '#2f6fd8'); R(c, x + 2.3, y + 2, 4, 9, '#0a0b0c');
      R(c, x, y + 14.5, 8.6, 3, RAINBOW[(i + r * 24) % 8]);
    }
    for (const [s, x] of [['LINE', 278], ['MON', 296]]) { lcA(c, x - 6, 20, 13, 15, '#2f6fd8', null); TX(c, s, x + 0.5, 42, 4.6, '#d9dee2', { a: 'center', w: 700 }); }
    DOT(c, 300, 54, 1.4, '#0b0c0d'); led(300, 54, GRN, 0, 0.0032);
  });
  D('m2_crtr2u', 320, 64, (c, w, h, led) => {         // Carrier-Router (kompakt)
    front(c, w, h, '#3b4047');
    for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) {
      const x = 14 + i * 9.4 + Math.floor(i / 6) * 3, y = r ? 36 : 12; cage(c, x, y, 8.2, 13);
      if ((i + r) % 5) led(x + 4.1, r ? 52.5 : 8.5, GRN, 2, 0.0026);
    }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
      const x = 140 + i * 12.6, y = r ? 35 : 10; cage(c, x, y, 11, 18); led(x + 5.5, r ? 56.5 : 6.3, GRN, 2, 0.003);
    }
    R(c, 200, 8, 108, 48, '#2b2f35'); rj(c, 206, 14, 11, 11); rj(c, 220, 14, 11, 11, '#4a90e2');
    [GRN, GRN, BLU, null, GRN].forEach((col, k) => { DOT(c, 242 + k * 9, 18, 1.5, '#0b0c0d'); if (col) led(242 + k * 9, 18, col, k === 2 ? 1 : 0, 0.0034); });
    R(c, 206, 34, 96, 16, '#e2e5e8'); TX(c, 'CPE / PE ROUTER', 254, 42, 6.4, '#222', { a: 'center', w: 800 });
  });
  D('mmr_seal', 64, 64, (c, w, h) => {                // Rohrabdichtung (gas-/wasserdicht)
    R(c, 0, 0, w, h, '#2b2d30');
    DOT(c, 32, 32, 31, '#a3a9af'); DOT(c, 32, 32, 26, '#26282b');
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; LINE(c, 32, 32, 32 + Math.cos(a) * 26, 32 + Math.sin(a) * 26, '#3a3d41', 1.5); DOT(c, 32 + Math.cos(a + 0.5) * 28.5, 32 + Math.sin(a + 0.5) * 28.5, 2.2, '#d0d4d8'); }
    DOT(c, 32, 32, 10, '#0d0d0e'); RING(c, 32, 32, 12, '#45484c', 2);
  });
  D('core_fanguard', 64, 64, (c, w, h) => {           // Lüfterschutzgitter (cutout)
    c.clearRect(0, 0, w, h);
    for (const r of [30, 24.5, 19, 13.5]) RING(c, 32, 32, r, '#2e3236', 2.4);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; LINE(c, 32 + Math.cos(a) * 7, 32 + Math.sin(a) * 7, 32 + Math.cos(a) * 31, 32 + Math.sin(a) * 31, '#2e3236', 2.6); }
    DOT(c, 32, 32, 7, '#2e3236');
  });
  D('mmr_tray', 128, 64, (c, w, h) => {               // Spleißkassette (Draufsicht)
    R(c, 0, 0, w, h, '#e9ebec'); SR(c, 0, 0, w, h, '#9aa0a5', 2);
    RR(c, 8, 8, 112, 48, 22, null); c.strokeStyle = '#c9cdd1'; c.lineWidth = 3; c.stroke();
    for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(64, 32, 50 - k * 2.2, 20 - k * 1.6, 0, 0, Math.PI * 2); c.strokeStyle = RAINBOW[k]; c.lineWidth = 0.9; c.stroke(); }
    R(c, 40, 24, 48, 16, '#d7dadd'); for (let k = 0; k < 12; k++) { R(c, 42 + k * 3.8, 26, 2.6, 12, '#f6f7f8'); R(c, 42.8 + k * 3.8, 27, 1, 10, '#8e959b'); }
    TX(c, 'T05', 108, 10, 6, '#333', { w: 800, a: 'center' });
  });
  D('mmr_reader', 32, 64, (c, w, h, led) => {         // Ausweisleser mit PIN-Feld
    RR(c, 0, 0, w, h, 4, '#1c1e21'); R(c, 5, 6, 22, 8, '#0c2230');
    RR(c, 7, 19, 18, 12, 2, '#e4e7ea'); for (let k = 0; k < 3; k++) RING(c, 16, 25, 2 + k * 2, '#7a838b', 0.8);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) RR(c, 6 + k * 7.5, 35 + r * 6.5, 5.5, 4.5, 1, '#3c4046');
    DOT(c, 16, 3.5, 1.2, '#111'); led(16, 3.5, RED, 0, 0.004);
  });

  // ======================= Höhe 128 =======================
  D('mmr_odf4u', 320, 128, (c, w, h) => {             // ODF-Einschub 4 HE, 6×24 LC-Duplex
    front(c, w, h, '#25282c');
    R(c, 13, 3, 294, 8, '#eceef0'); TX(c, 'F001–F288  OS2', 17, 7.2, 6, '#222', { w: 800 }); dashes(c, 100, 6.6, 200, '#666', 14);
    for (let r = 0; r < 6; r++) {
      TX(c, 'ABCDEF'[r], 15.5, 21 + r * 18.6, 6, '#c3c9cf', { a: 'center', w: 800 });
      for (let i = 0; i < 24; i++) {
        const x = 22 + i * 11.6 + Math.floor(i / 6) * 1.6, y = 13.5 + r * 18.6;
        const v = (i * 7 + r * 11) % 10;
        lcA(c, x, y, 10.6, 15, '#2f6fd8', v < 4 ? '#ececec' : null);
      }
    }
  });
  D('mmr_odf4m', 320, 128, (c, w, h) => {             // ODF-Einschub 4 HE mit MPO-Kassetten
    front(c, w, h, '#25282c');
    R(c, 13, 3, 294, 8, '#eceef0'); TX(c, 'MPO-16 / LC  CASSETTES', 17, 7.2, 6, '#222', { w: 800 });
    for (let k = 0; k < 12; k++) {
      const x = 14 + k * 24.4;
      R(c, x, 14, 22.4, 110, '#17191b'); SR(c, x, 14, 22.4, 110, '#454a50');
      for (let i = 0; i < 6; i++) lcA(c, x + 2.5, 17 + i * 14.6, 17.4, 12.6, '#2f6fd8', (i + k) % 3 ? null : '#ececec');
      R(c, x + 3, 106, 16.4, 15, '#e5e7e9'); TX(c, String(k + 1).padStart(2, '0'), x + 11.2, 113.5, 7, '#222', { a: 'center', w: 800 });
    }
  });
  D('mmr_checker', 128, 128, (c, w, h) => {           // Riffelblech
    VG(c, 0, 0, w, h, '#b0b6bc', '#8e959b');
    for (let y = 4, row = 0; y < h; y += 10, row++) for (let x = 4 + (row % 2) * 5; x < w; x += 10) {
      c.save(); c.translate(x, y); c.rotate(((row + Math.round(x / 10)) % 2) ? 0.75 : -0.75);
      RR(c, -4, -1.3, 8, 2.6, 1.3, '#c8cdd2'); R(c, -3.5, 0.6, 7, 0.9, 'rgba(0,0,0,0.28)'); c.restore();
    }
  });
  D('core_perf', 128, 128, (c, w, h) => {             // Lochplatte (25 % offen, cutout)
    c.clearRect(0, 0, w, h);
    VG(c, 0, 0, w, h, '#c4c8cc', '#b2b7bb');
    for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) {
      const x = 8 + i * 8.3, y = 8 + j * 8.3;
      c.clearRect(x, y, 4.6, 4.6); R(c, x, y, 4.6, 4.6, 'rgba(24,27,31,0.42)');
    }
    SR(c, 0, 0, w, h, '#7d8286', 3); SR(c, 3, 3, w - 6, h - 6, 'rgba(255,255,255,0.4)', 1);
    for (const [x, y] of [[5, 5], [w - 5, 5], [5, h - 5], [w - 5, h - 5]]) screw(c, x, y, 1.8);
  });
  D('core_crah_top', 256, 128, (c, w, h) => {         // Rückluft-Ansauggitter (oben)
    R(c, 0, 0, w, h, '#cfd3d6'); R(c, 6, 6, w - 12, h - 12, '#2a2e33');
    for (let y = 10; y < h - 8; y += 6) { R(c, 8, y, w - 16, 3, '#9ea5ab'); R(c, 8, y + 3, w - 16, 1, '#5c6268'); }
    for (let x = 64; x < w; x += 64) R(c, x - 1.5, 6, 3, h - 12, '#c4c9cd');
  });

  // ======================= Höhe 224 (7 HE) =======================
  D('m2_dwdm7u', 320, 224, (c, w, h, led) => {        // DWDM-Transponder-Shelf (kohärent 400G/800G)
    front(c, w, h, '#2a2e33');
    R(c, 12, 3, 296, 11, '#e7eaec'); TX(c, 'LINE SYSTEM  ·  TRANSPONDER SHELF  ·  400G/800G ZR+', 16, 8.6, 6.4, '#1d2228', { w: 800 });
    const n = 14, cw = 296 / n;
    for (let s = 0; s < n; s++) {
      const x = 12 + s * cw;
      VG(c, x + 0.6, 16, cw - 1.2, 176, '#41474e', '#31363c'); R(c, x + 0.6, 16, 1, 176, 'rgba(255,255,255,0.08)');
      RR(c, x + 3, 17, cw - 6, 8, 2, '#c5cacf'); RR(c, x + 3, 183, cw - 6, 8, 2, '#c5cacf');
      const cx = x + cw / 2;
      if (s === 0 || s === n - 1) {                   // Shelf-Controller / Verstärker
        TX(c, s ? 'OA' : 'SC', cx, 33, 6.4, '#eef1f3', { a: 'center', w: 800 });
        DOT(c, cx, 44, 1.6, '#0b0c0d'); led(cx, 44, GRN, 0, 0.0036);
        DOT(c, cx, 51, 1.6, '#0b0c0d'); led(cx, 51, s ? GRN : BLU, s ? 2 : 1, 0.0032);
        if (s) { for (let k = 0; k < 4; k++) lcA(c, cx - 6, 64 + k * 22, 12, 16, '#2f6fd8', k % 2 ? '#ececec' : null); warnTri(c, cx - 7, 156, 14, true); }
        else { rj(c, cx - 5.5, 64, 11, 11); rj(c, cx - 5.5, 80, 11, 11, '#4a90e2'); R(c, cx - 5, 98, 10, 6, '#0b0c0d'); }
        continue;
      }
      R(c, x + 4, 29, cw - 8, 7, RAINBOW[s % 8]);
      led(cx, 32.5, [CYA, BLU, GRN, 0xb06cff, CYA, AMB][s % 6], s % 4 === 1 ? 1 : 0, 0.0034);   // farbige Kanal-LED
      DOT(c, cx, 43, 1.5, '#0b0c0d'); led(cx, 43, GRN, 0, 0.0034);
      DOT(c, cx, 50, 1.5, '#0b0c0d'); led(cx, 50, s % 5 === 2 ? AMB : GRN, 2, 0.0032);
      for (let k = 0; k < 2; k++) { cage(c, cx - 5, 60 + k * 30, 10, 24); led(cx, 86.5 + k * 30, GRN, 2, 0.0024); }
      lcA(c, cx - 6.5, 132, 13, 18, '#2f6fd8', null);
      TX(c, 'L', cx, 155, 5, '#d0d6db', { a: 'center', w: 800 });
      R(c, x + 3, 162, cw - 6, 16, '#e2e5e8'); dashes(c, x + 4.5, 170, cw - 9, '#555', 2);
    }
    R(c, 12, 194, 296, 26, '#1b1e21'); holes(c, 14, 196, 270, 22, 5, 1.8, '#060607');
    DOT(c, 296, 207, 1.6, '#0b0c0d'); led(296, 207, GRN, 0, 0.0034);
  });
  D('m2_tx7u', 320, 224, (c, w, h, led) => {          // Carrier-Transport-Shelf (OTN/ROADM)
    front(c, w, h, '#c9cdd1');
    R(c, 12, 3, 296, 11, '#2b3036'); TX(c, 'OTN / ROADM  TRANSPORT SHELF', 16, 8.6, 6.4, '#e9edf0', { w: 800 });
    const slots = [2, 1, 1, 1, 1, 1, 1, 2, 1];
    let x = 12;
    const unit = 296 / slots.reduce((a, b) => a + b, 0);
    slots.forEach((wd, s) => {
      const cw = wd * unit, cx = x + cw / 2;
      VG(c, x + 0.6, 16, cw - 1.2, 176, '#e3e6e9', '#cfd3d7'); SR(c, x + 0.6, 16, cw - 1.2, 176, '#9aa1a8');
      RR(c, x + 3, 17, cw - 6, 8, 2, '#7f878f'); RR(c, x + 3, 183, cw - 6, 8, 2, '#7f878f');
      DOT(c, x + 8, 34, 1.6, '#333'); led(x + 8, 34, GRN, 0, 0.0034);
      DOT(c, x + 8, 41, 1.6, '#333'); led(x + 8, 41, s === 3 ? AMB : GRN, 2, 0.003);
      if (wd === 2) {
        TX(c, 'ROADM', cx + 4, 37, 6.4, '#222', { a: 'center', w: 800 });
        for (let r = 0; r < 6; r++) for (let k = 0; k < 2; k++) lcA(c, x + 10 + k * 26, 52 + r * 20, 22, 14, '#2f6fd8', (r + k) % 3 ? null : '#ececec');
      } else {
        TX(c, s === 1 ? 'XC' : 'OTU', cx + 3, 37, 5.2, '#222', { a: 'center', w: 800 });
        for (let k = 0; k < 6; k++) { cage(c, cx - 5, 52 + k * 20, 10, 14); if ((k + s) % 3) led(cx + 7, 59 + k * 20, GRN, 2, 0.0024); }
      }
      x += cw;
    });
    R(c, 12, 194, 296, 26, '#9aa1a8'); holes(c, 14, 196, 270, 22, 5, 1.8, '#2a2d31');
    DOT(c, 296, 207, 1.6, '#333'); led(296, 207, GRN, 0, 0.0034);
  });

  // ======================= Höhe 320: Optik-Schautafel =======================
  D('mmr_optics', 640, 320, drawOpticsBoard);

  // ======================= Höhe 384 =======================
  D('m2_vcm', 64, 384, (c, w, h) => {                 // vertikaler Kabelmanager (Finger)
    R(c, 0, 0, w, h, '#141517'); R(c, 15, 5, 34, h - 10, '#09090a');
    for (let y = 8; y < h - 8; y += 15) { RR(c, 2, y, 13, 9, 3.5, '#2b2d31'); RR(c, w - 15, y, 13, 9, 3.5, '#2b2d31'); R(c, 3, y + 1, 11, 1.2, 'rgba(255,255,255,0.12)'); R(c, w - 14, y + 1, 11, 1.2, 'rgba(255,255,255,0.12)'); }
    R(c, 0, 0, w, 4, '#26282c'); R(c, 0, h - 4, w, 4, '#26282c');
  });
  D('mmr_sdoor', 160, 384, (c, w, h) => {             // Tür Spleißverteiler (RAL 7035)
    VG(c, 0, 0, w, h, '#d6d9db', '#c1c5c8'); SR(c, 0, 0, w, h, '#8f969c', 3); SR(c, 7, 7, w - 14, h - 14, 'rgba(255,255,255,0.5)', 1);
    for (const y0 of [22, 316]) for (let k = 0; k < 8; k++) { RR(c, 26, y0 + k * 6, 108, 3, 1.5, '#6e757b'); }
    RR(c, 132, 160, 12, 64, 4, '#2d3135'); DOT(c, 138, 172, 3.2, '#c9ced3'); DOT(c, 138, 172, 1.4, '#333');
    R(c, 30, 84, 100, 34, '#f4f5f6'); SR(c, 30, 84, 100, 34, '#7b8288', 2);
    TX(c, 'LWL-SPLEISS-', 80, 95, 8.6, '#1c2025', { a: 'center', w: 800 }); TX(c, 'VERTEILER', 80, 108, 8.6, '#1c2025', { a: 'center', w: 800 });
    warnTri(c, 62, 132, 36, true);
    DOT(c, 80, 290, 9, '#f5c400'); RING(c, 80, 290, 9, '#111', 1.5); LINE(c, 80, 283, 80, 292, '#111', 1.6); LINE(c, 74, 292, 86, 292, '#111', 1.6); LINE(c, 76, 295, 84, 295, '#111', 1.4); LINE(c, 78, 298, 82, 298, '#111', 1.2);
  });
  D('mmr_sin', 192, 384, (c, w, h) => {               // offener Spleißverteiler (Innenansicht)
    R(c, 0, 0, w, h, '#dadde0'); SR(c, 0, 0, w, h, '#9aa0a5', 4);
    R(c, 14, 10, 30, 26, '#1b1c1e'); R(c, 20, 0, 18, 12, '#141516'); R(c, 12, 30, 34, 6, '#9da4aa'); screw(c, 18, 33, 2); screw(c, 40, 33, 2);
    for (let k = 0; k < 8; k++) LINE(c, 22 + k * 2.2, 36, 54 + k * 9, 52 + k * 2, RAINBOW[k], 1.6);
    for (let i = 0; i < 24; i++) {
      const y = 56 + i * 11.2;
      R(c, 34, y, 128, 9, '#eef0f1'); R(c, 34, y + 9, 128, 2.2, '#7e848a');
      c.beginPath(); c.ellipse(52, y + 4.5, 12, 3, 0, 0, Math.PI * 2); c.strokeStyle = RAINBOW[i % 8]; c.lineWidth = 0.8; c.stroke();
      R(c, 150, y + 2, 9, 5, '#d3d7da'); TX(c, String(i + 1).padStart(2, '0'), 154.5, y + 4.6, 4.6, '#333', { a: 'center', w: 800 });
    }
    R(c, 166, 50, 18, 280, '#c6cace');
    for (let k = 0; k < 6; k++) LINE(c, 170 + k * 2.4, 52, 170 + k * 2.4, 326, RAINBOW[k], 1.3);
    c.beginPath(); c.ellipse(96, 352, 70, 18, 0, 0, Math.PI * 2); c.strokeStyle = '#f2c500'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.ellipse(96, 352, 62, 14, 0, 0, Math.PI * 2); c.strokeStyle = '#e0b800'; c.lineWidth = 1.5; c.stroke();
  });
  D('mmr_mesh', 96, 384, (c, w, h) => {               // Gittergewebe Käfig (cutout; Ferne: dunkel)
    c.clearRect(0, 0, w, h); R(c, 0, 0, w, h, 'rgba(38,41,45,0.42)');
    for (let x = 0; x < w; x += 8) R(c, x, 0, 2.6, h, '#5d636a');
    for (let y = 0; y < h; y += 8) R(c, 0, y, w, 2.6, '#686e75');
  });
  D('core_crah', 160, 384, (c, w, h) => {             // CRAH-Frontpaneel
    VG(c, 0, 0, w, h, '#e9ebed', '#d6d9dc'); SR(c, 0, 0, w, h, '#9aa1a7', 3); SR(c, 6, 6, w - 12, h - 12, 'rgba(255,255,255,0.7)', 1);
    for (const y of [40, 344]) { DOT(c, 140, y, 5, '#3a3f45'); R(c, 137, y - 1, 6, 2, '#a9b0b6'); }
    for (let k = 0; k < 10; k++) RR(c, 24, 300 + k * 5, 112, 2.6, 1.3, '#8a9197');
    R(c, 24, 18, 60, 12, '#2d7dd2'); TX(c, 'CRAH', 54, 24.5, 8, '#ffffff', { a: 'center', w: 800 });
    warnTri(c, 106, 14, 20, false);
  });
  D('m2_rear', 128, 384, (c, w, h) => {               // Rack-Rücktür (perforiert, opak)
    R(c, 0, 0, w, h, '#1d1f22');
    for (let y = 14; y < h - 12; y += 4.4) for (let x = 12 + ((y / 4.4) % 2) * 2.2; x < w - 12; x += 4.4) R(c, x, y, 2.2, 2.2, '#0a0b0c');
    SR(c, 0, 0, w, h, '#2c2f33', 5); RR(c, w - 11, 170, 6, 44, 2, '#8b9298'); R(c, 3, 40, 4, 22, '#3c4046'); R(c, 3, 320, 4, 22, '#3c4046');
  });
}

// ---------------------------------------------------------------------------
// Schautafel "Optiken & Verkabelung" (640×320 Pixel = 3,2 × 1,6 m)
// Überschriften (zweisprachig) kommen als kit.sign darüber; hier nur
// sprachneutrale technische Beschriftung und Zeichnungen.
// ---------------------------------------------------------------------------
function drawOpticsBoard(c, w, h) {
  R(c, 0, 0, w, h, '#eef0f2'); SR(c, 0, 0, w, h, '#4a5560', 4);
  R(c, 4, 4, w - 8, 40, '#1d2b3a'); R(c, 4, 44, w - 8, 3, '#39a0ff');
  const card = (x0, x1, col) => { R(c, x0, 54, x1 - x0, 210, '#ffffff'); SR(c, x0, 54, x1 - x0, 210, '#c3c9cf', 1.5); R(c, x0, 54, x1 - x0, 20, col); };
  card(10, 284, '#2a2f35'); card(292, 404, '#2a2f35'); card(412, 522, '#2a2f35'); card(530, 630, '#2a2f35');
  // --- Transceiver (4 Steckplätze à 68 px) ---
  const xs = [['SFP28', '25G', '1×25G NRZ', 'SR · LR'], ['QSFP28', '100G', '4×25G NRZ', 'SR4 · LR4'], ['QSFP-DD', '400G', '8×50G PAM4', 'DR4 · FR4'], ['OSFP', '800G', '8×100G PAM4', '2×DR4 · 2×FR4']];
  xs.forEach(([n, g, lanes, kinds], i) => {
    const cx = 44 + i * 68;
    RR(c, cx - 22, 80, 44, 108, 4, '#f4f6f8'); SR(c, cx - 22, 80, 44, 108, '#d6dbe0', 1);
    TX(c, n, cx, 198, 11.5, '#1b232b', { a: 'center', w: 800 });
    TX(c, g, cx, 214, 13, '#1f6fd1', { a: 'center', w: 800 });
    TX(c, lanes, cx, 229, 7.4, '#4a5560', { a: 'center', w: 700 });
    TX(c, kinds, cx, 242, 6.4, '#6a7480', { a: 'center', w: 700 });
  });
  TX(c, 'SR = MM 850 nm  ·  DR/FR/LR = SM 1310 nm  ·  ZR = coherent 1550 nm', 147, 258, 6.4, '#3c4650', { a: 'center', w: 700 });
  // --- Steckverbinder ---
  const lcx = 348;
  RR(c, 304, 86, 88, 64, 6, '#f4f6f8');
  DOT(c, lcx - 16, 112, 12, '#d9dde1'); DOT(c, lcx - 16, 112, 4.5, '#fafafa'); DOT(c, lcx - 16, 112, 1.2, '#f2c500');
  DOT(c, lcx + 16, 112, 12, '#d9dde1'); DOT(c, lcx + 16, 112, 4.5, '#fafafa'); DOT(c, lcx + 16, 112, 1.2, '#f2c500');
  TX(c, 'TX', lcx - 16, 133, 7, '#4a5560', { a: 'center', w: 800 }); TX(c, 'RX', lcx + 16, 133, 7, '#4a5560', { a: 'center', w: 800 });
  TX(c, 'LC duplex · Ø 1.25 mm', lcx, 160, 8, '#1b232b', { a: 'center', w: 800 });
  RR(c, 304, 170, 88, 48, 6, '#f4f6f8'); RR(c, 312, 184, 72, 20, 3, '#1c1e21');
  for (let k = 0; k < 12; k++) DOT(c, 322 + k * 4.7, 194, 1.5, k % 2 ? '#3cc8c8' : '#f2c500');
  DOT(c, 316, 194, 2.2, '#c0c6cc'); DOT(c, 380, 194, 2.2, '#c0c6cc');
  TX(c, 'MPO-12 / MPO-16', lcx, 228, 8, '#1b232b', { a: 'center', w: 800 });
  R(c, 306, 240, 14, 8, '#2f6fd8'); TX(c, 'UPC', 336, 244, 7, '#1b232b', { a: 'center', w: 800 });
  R(c, 352, 240, 14, 8, '#2e9e44'); TX(c, 'APC 8°', 382, 244, 7, '#1b232b', { a: 'center', w: 800 });
  // --- Fasertypen ---
  const fiber = (cx, cy, core, jacket, n1, n2) => {
    DOT(c, cx, cy, 26, jacket); DOT(c, cx, cy, 20, '#f6f8fa'); DOT(c, cx, cy, 16, '#dde3e8'); DOT(c, cx, cy, core, '#7fb8ff');
    TX(c, n1, cx + 38, cy - 7, 11, '#1b232b', { w: 800 }); TX(c, n2, cx + 38, cy + 9, 7.6, '#4a5560', { w: 700 });
  };
  fiber(440, 112, 1.6, '#f2c500', 'OS2', '9/125 µm');
  fiber(440, 186, 6.5, '#3cc8c8', 'OM4', '50/125 µm');
  TX(c, 'SM · 1310/1550 nm', 467, 136, 6.6, '#7a6a00', { a: 'center', w: 700 });
  TX(c, 'MM · 850 nm · ≤ 100 m', 467, 212, 6.6, '#1e7c7c', { a: 'center', w: 700 });
  TX(c, 'TIA-598: SM = yellow · MM = aqua', 467, 252, 6, '#3c4650', { a: 'center', w: 700 });
  // --- DAC / AOC ---
  TX(c, 'DAC', 556, 86, 12, '#1b232b', { a: 'center', w: 800 }); TX(c, 'Cu · ≤ 3 m', 604, 86, 7, '#4a5560', { a: 'center', w: 700 });
  TX(c, 'AOC', 556, 180, 12, '#1b232b', { a: 'center', w: 800 }); TX(c, 'opt. · ≤ 30 m', 604, 180, 7, '#4a5560', { a: 'center', w: 700 });
  // --- Datenraten-Leiste ---
  const steps = ['10G', '25G', '100G', '400G', '800G', '1.6T'];
  HG(c, 20, 276, 600, 26, '#cfe3ff', '#ffd2cc');
  steps.forEach((s, i) => {
    const x = 50 + i * 106; TX(c, s, x, 289, 12, '#1b232b', { a: 'center', w: 800 });
    if (i < steps.length - 1) { c.beginPath(); c.moveTo(x + 30, 284); c.lineTo(x + 70, 284); c.lineTo(x + 70, 280); c.lineTo(x + 78, 289); c.lineTo(x + 70, 298); c.lineTo(x + 70, 294); c.lineTo(x + 30, 294); c.closePath(); c.fillStyle = '#5c6a78'; c.fill(); }
  });
  TX(c, 'mmr.optics', 626, 312, 6, '#9aa3ab', { a: 'right', w: 700 });
}

// ---------------------------------------------------------------------------
// Gemeinsame Bauteile (MMR + Kernnetzraum). Gibt ein Objekt mit Helfern zurück.
// Lokales System eines Geräts: lx = nach rechts (von vorn gesehen), ly = hoch,
// lz = nach vorn (Front). rotY wie kit.box.
// ---------------------------------------------------------------------------
export function netParts(kit) {
  const { THREE, COLORS } = kit;
  defineTiles(kit);
  const P = { U, C: { GRN, AMB, BLU, RED, CYA, WHT } };
  const QS = ['nz', 'px', 'nx', 'py', 'ny'];          // nur Vorderseite (pz)

  P.xf = (base, rotY) => {
    const c = Math.cos(rotY), s = Math.sin(rotY);
    const bx = base[0], by = base.length === 3 ? base[1] : 0, bz = base.length === 3 ? base[2] : base[1];
    return (lx, ly, lz) => [bx + lx * c + lz * s, by + ly, bz - lx * s + lz * c];
  };
  P.axisFor = (rotY) => (Math.abs(Math.sin(rotY)) > 0.5 ? 'x' : 'z');
  P.quad = (T, rotY, mat, w, h, l, o = {}) => kit.box(mat, [w, h, 0.004], T(l[0], l[1], l[2]),
    { rotY, faces: o.tile ? { pz: o.tile } : undefined, skip: QS, ao: false, color: o.color, flip: o.flip, zone: o.zone });
  P.footprint = (x, z, rotY, w, d, pad = 0) => {
    const c = Math.abs(Math.cos(rotY)), s = Math.abs(Math.sin(rotY));
    const hx = (w * c + d * s) / 2 + pad, hz = (w * s + d * c) / 2 + pad;
    kit.collider([x - hx, z - hz], [x + hx, z + hz]);
  };
  P.sign = (text, pos, rotY, w, h, style, o = {}) => kit.sign(text, pos, rotY, { w, h, style, ...o });

  /** LEDs einer Kachel auf eine Gerätefront setzen (cx, cy = Mitte, fw × fh Größe, lz Ebene) */
  P.tileLeds = (tile, T, cx, cy, fw, fh, lz, scale = 1) => {
    const L = LEDMAP.get(tile);
    if (!L || !L.length) return;
    const out = new Array(L.length);
    for (let i = 0; i < L.length; i++) {
      const l = L[i];
      out[i] = { p: T(cx + (l.u - 0.5) * fw, cy + (l.v - 0.5) * fh, lz), c: l.c, m: l.m, s: (l.s ?? 0.004) * scale };
    }
    kit.leds(out);
  };

  // ----------------------------- Racks & Geräte -----------------------------
  /** 19"-Rack ohne Fronttür (Geräte sichtbar). Rückgabe = Rack-Kontext für P.dev */
  P.rack = (x, z, rotY, o = {}) => {
    const W = o.w ?? 0.6, Dp = o.d ?? 1.2, H = o.h ?? 2.3, fr = 0.045;
    const T = P.xf([x, 0, z], rotY);
    const col = o.color ?? COLORS.rack;
    const fcol = o.frame ?? (col === COLORS.rack ? 0x27292d : col);
    const skip = ['ny']; if (o.wallBack) skip.push('nz');
    kit.box('paint', [W, H, Dp - fr], T(0, H / 2, -fr / 2), { rotY, color: col, skip });
    for (const sx of [-1, 1]) kit.box('paint', [0.05, H, fr], T(sx * (W / 2 - 0.025), H / 2, Dp / 2 - fr / 2), { rotY, color: fcol, skip: ['ny', 'nz'] });
    kit.box('paint', [W - 0.1, 0.09, fr], T(0, H - 0.045, Dp / 2 - fr / 2), { rotY, color: fcol, skip: ['nz', 'ny'] });
    kit.box('paint', [W - 0.1, 0.1, fr], T(0, 0.05, Dp / 2 - fr / 2), { rotY, color: 0x141518, skip: ['nz', 'ny', 'py'] });
    if (o.rear) P.quad(P.xf([x, 0, z], rotY + Math.PI), rotY + Math.PI, 'paint', W - 0.06, H - 0.14, [0, H / 2 + 0.02, Dp / 2 + 0.002], { tile: 'm2_rear' });
    if (o.label) kit.sign(o.label, T(0, H - 0.045, Dp / 2), rotY, { style: 'rack', w: Math.min(0.46, W - 0.12), h: 0.065, plate: false });
    if (o.collide) P.footprint(x, z, rotY, W, Dp);
    return { T, rotY, W, D: Dp, H, zf: Dp / 2 - fr + 0.002, x, z };
  };
  /** Gerätefront in HE u (1 = unten), n HE hoch, mit Kachel + LEDs. o.lcd = [tile, tw, th, x0, y0, x1, y1] */
  P.dev = (Rk, u, n, tile, o = {}) => {
    const fw = o.w ?? 0.4826, fh = n * U - 0.0012;
    const cy = 0.1 + (u - 1) * U + n * U / 2, cx = o.x ?? 0;
    kit.box(o.mat ?? 'paint', [fw, fh, 0.004], Rk.T(cx, cy, Rk.zf), { rotY: Rk.rotY, faces: { pz: tile }, skip: QS, ao: false, color: o.color });
    if (o.leds !== false) P.tileLeds(tile, Rk.T, cx, cy, fw, fh, Rk.zf + 0.008, o.ledScale ?? 1);
    if (o.lcd) {
      const [t2, tw, th, x0, y0, x1, y1] = o.lcd;
      const w2 = (x1 - x0) / tw * fw, h2 = (y1 - y0) / th * fh;
      const ox = cx + ((x0 + x1) / 2 / tw - 0.5) * fw, oy = cy + (0.5 - (y0 + y1) / 2 / th) * fh;
      kit.box('glow', [w2, h2, 0.002], Rk.T(ox, oy, Rk.zf + 0.003), { rotY: Rk.rotY, faces: { pz: t2 }, skip: QS, ao: false });
    }
    return { cx, cy, fw, fh };
  };
  /** Geräte von oben nach unten stapeln: list = [[tile|null, HE, opts], ...], top = oberste HE */
  P.stack = (Rk, top, list) => {
    let u = top;
    const out = [];
    for (const [tile, n, o] of list) { const b = u - n + 1; if (tile) out.push({ ...P.dev(Rk, b, n, tile, o || {}), tile }); u -= n; }
    return out;
  };
  /** Brandschott-Rahmen um eine Trassen-Wanddurchführung (Unterkante y), rotY = Blickrichtung */
  P.collar = (x, y, z, rotY, w = 0.3, h = 0.12, o = {}) => {
    const T = P.xf([x, y, z], rotY), t = 0.07, g = { rotY, color: 0xd8dadb, ao: false, zone: o.zone };
    kit.box('paint', [w + 2 * t, t, 0.03], T(0, h + t / 2, 0.015), g);
    kit.box('paint', [w + 2 * t, t, 0.03], T(0, -t / 2, 0.015), g);
    for (const s of [-1, 1]) kit.box('paint', [t, h, 0.03], T(s * (w / 2 + t / 2), h / 2, 0.015), g);
    if (o.label !== false) kit.sign({ de: 'Brandschott', en: 'Firestop' }, T(0, -t - 0.06, 0.012), rotY, { style: 'danger', w: 0.3, h: 0.075, zone: o.zone });
  };
  /** vertikaler Kabelmanager zwischen Racks */
  P.vcm = (x, z, rotY, o = {}) => {
    const W = o.w ?? 0.25, Dp = o.d ?? 1.2, H = o.h ?? 2.3;
    const T = P.xf([x, 0, z], rotY);
    kit.box('paint', [W, H, Dp], T(0, H / 2, 0), { rotY, color: 0x131416, skip: o.wallBack ? ['ny', 'nz'] : ['ny'] });
    P.quad(T, rotY, 'paint', W - 0.02, H - 0.08, [0, H / 2, Dp / 2 + 0.002], { tile: 'm2_vcm' });
    if (o.spools) for (const y of o.spools) {
      kit.cyl('plastic', 0.06, 0.06, T(0, y, Dp / 2 + 0.03), { axis: P.axisFor(rotY), seg: 14, color: 0x24262a });
      kit.cyl('plastic', 0.085, 0.01, T(0, y, Dp / 2 + 0.065), { axis: P.axisFor(rotY), seg: 14, color: 0x34373c });
    }
    return { T, rotY, W, D: Dp, H };
  };
  /** ODF-Gestell (offenes Gestell 0,6 × 0,45 × 2,2 m) mit 10 Einschüben à 4 HE */
  P.odf = (x, z, rotY, o = {}) => {
    const Dp = o.d ?? 0.45, H = 2.2;
    const T = P.xf([x, 0, z], rotY);
    for (const sx of [-1, 1]) kit.box('paint', [0.04, H, Dp], T(sx * 0.28, H / 2, 0), { rotY, color: 0x2a2d31, skip: ['ny'] });
    kit.box('paint', [0.52, 0.1, Dp], T(0, 0.05, 0), { rotY, color: 0x1b1d20, skip: ['ny'] });
    kit.box('paint', [0.52, 0.05, Dp], T(0, H - 0.025, 0), { rotY, color: 0x2a2d31, skip: ['ny'] });
    kit.box('paint', [0.52, 2.05, Dp - 0.1], T(0, 1.125, -0.05), { rotY, color: 0x17181b, skip: ['ny', 'py'] });
    const tiles = o.tiles || ['mmr_odf4u', 'mmr_odf4u', 'mmr_odf4m'];
    for (let i = 0; i < 10; i++) P.quad(T, rotY, 'paint', 0.5, 0.176, [0, 0.11 + i * 0.178 + 0.088, Dp / 2 - 0.045], { tile: tiles[i % tiles.length] });
    kit.box('paint', [0.44, 0.07, Dp - 0.08], T(0, H + 0.035, 0), { rotY, color: 0x202225, skip: ['ny'] });
    if (o.label) kit.sign(o.label, T(0, 2.03, Dp / 2 - 0.05), rotY, { style: 'rack', w: 0.46, h: 0.075, plate: false });
    return { T, rotY, D: Dp, H, zf: Dp / 2 - 0.045 + 0.002 };
  };
  /** Gestellreihe entlang lokaler +x-Achse: items [{k:'vcm'|'odf', w, label, tiles, spools}] → Positionen */
  P.frameRow = (x, z, rotY, items, o = {}) => {
    const T = P.xf([x, 0, z], rotY);
    let lx = 0;
    const out = [];
    for (const it of items) {
      const w = it.w ?? (it.k === 'vcm' ? 0.2 : 0.6);
      const c = T(lx + w / 2, 0, 0);
      let ctx;
      if (it.k === 'vcm') ctx = P.vcm(c[0], c[2], rotY, { w, d: o.d ?? 0.45, h: 2.2, spools: it.spools, wallBack: o.wallBack });
      else ctx = P.odf(c[0], c[2], rotY, { label: it.label, tiles: it.tiles, d: o.d ?? 0.45 });
      out.push({ ...it, lx0: lx, lx1: lx + w, lc: lx + w / 2, pos: [c[0], c[2]], ctx });
      lx += w;
    }
    return { T, items: out, length: lx, rotY };
  };

  // ----------------------------- Kabel -----------------------------
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
  /** Polylinie mit gerundeten Ecken (Biegeradius r) */
  P.path = (pts, r = 0.3, n = 5) => {
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i], d1 = sub(p, pts[i - 1]), d2 = sub(pts[i + 1], p);
      const l1 = len3(d1), l2 = len3(d2);
      if (l1 < 1e-6 || l2 < 1e-6) continue;
      const u1 = d1.map(v => v / l1), u2 = d2.map(v => v / l2);
      const ang = Math.acos(Math.max(-1, Math.min(1, u1[0] * u2[0] + u1[1] * u2[1] + u1[2] * u2[2])));
      if (ang < 0.02) { out.push(p); continue; }
      const t = Math.min(r * Math.tan(ang / 2), l1 * 0.45, l2 * 0.45);
      const A = [p[0] - u1[0] * t, p[1] - u1[1] * t, p[2] - u1[2] * t], B = [p[0] + u2[0] * t, p[1] + u2[1] * t, p[2] + u2[2] * t];
      for (let k = 0; k <= n; k++) {
        const s = k / n, a = (1 - s) * (1 - s), b = 2 * (1 - s) * s, cc = s * s;
        out.push([a * A[0] + b * p[0] + cc * B[0], a * A[1] + b * p[1] + cc * B[1], a * A[2] + b * p[2] + cc * B[2]]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  P.cable = (r, pts, color, o = {}) => kit.cable(o.mat ?? 'rubber', r, pts, { color, radial: o.radial ?? 5, seg: o.seg, zone: o.zone, xray: o.xray, tension: o.tension });
  const plen = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += len3(sub(pts[i], pts[i - 1])); return L; };

  // ----------------------------- Rangierung (geordnete Patchkabel) -----------------------------
  // Wie im echten Rechenzentrum: Stecker bzw. Transceiver mit Knickschutz gerade aus dem Port, dann in eine
  // waagrechte „Lage“ dicht über/unter der Portreihe und seitlich in die Kabelführung (Kabelmanager zwischen
  // den Racks oder Führungsbügel am Rackholm). Dort laufen die Kabel als Bündel mit Klettbändern zum
  // Rangierfeld, über das Rack-Dach in den Auslass der gelben Trasse oder (Kupfer) in den Doppelboden.
  // Kreuzungsfrei: Der Port, der der Kabelführung am nächsten liegt, bekommt die Lage dicht an der Portreihe.
  // Farbcode: gelb = Singlemode-LWL (OS2), blau = Kupfer (Management), grau = Konsole, schwarz = DAC.
  const SMC = COLORS.fiberSM;
  const rng = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const OTUX = [2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 10.5].map(v => 12 + v * 296 / 11);
  const DWX = rng(12, j => 12 + (j + 1.5) * 296 / 14);
  /** Port-Mittelpunkte der Gerätekacheln in Kachelpixeln (wie in defineTiles gezeichnet): rows[r] = { y, xs, k? } */
  const PORTS = {
    m2_lc2u:   { w: 320, h: 64, k: 'qsfp', rows: [{ y: 34, xs: rng(36, i => 26.25 + i * 7.55 + Math.floor(i / 12) * 2.5) }] },
    m2_ss800:  { w: 320, h: 64, k: 'osfp', rows: [18.5, 44.5].map(y => ({ y, xs: rng(32, i => 16.85 + i * 8.9) })) },
    m2_ddos2u: { w: 320, h: 64, k: 'qsfp', rows: [19, 44].map(y => ({ y, xs: rng(8, i => 97.5 + i * 12.6) })) },
    m2_fw2u:   { w: 320, h: 64, k: 'qsfp', rows: [{ y: 18, xs: rng(8, i => 19.5 + i * 12.6) }, { y: 43.5, xs: [75.2, 88.2], k: 'rj' },
      { y: 16.5, xs: rng(12, i => 124 + i * 9.2 + Math.floor(i / 6) * 3), k: 'sfp' }] },
    m2_leaf1u: { w: 320, h: 32, k: 'qsfp', rows: [{ y: 15.5, xs: rng(32, i => 16.7 + i * 8.6 + Math.floor(i / 8) * 1.5) }] },
    m2_oob1u:  { w: 320, h: 32, k: 'rj', rows: [8.8, 22].map(y => ({ y, xs: rng(24, i => 16.5 + i * 10.1 + Math.floor(i / 12) * 4) })) },
    m2_cons1u: { w: 320, h: 32, k: 'rj', rows: [8.8, 21.6].map(y => ({ y, xs: rng(24, i => 17.2 + i * 9.7 + Math.floor(i / 6) * 2) })) },
    m2_time1u: { w: 320, h: 32, k: 'sfp', rows: [{ y: 11, xs: [267.5, 281.5] }] },
    m2_mpo1u:  { w: 320, h: 32, k: 'lc', rows: [{ y: 12, xs: rng(12, i => 21.1 + (i % 6) * 11.2 + Math.floor(i / 6) * 74) },
      { y: 12, xs: rng(12, i => 169.1 + (i % 6) * 11.2 + Math.floor(i / 6) * 74), k: 'mpo' }] },
    m2_lc1u:   { w: 320, h: 32, k: 'lc', rows: [{ y: 16.5, xs: rng(24, i => 20.3 + (i % 12) * 11.8 + Math.floor(i / 12) * 148) }] },
    m2_ntu1u:  { w: 320, h: 32, k: 'sfp', rows: [{ y: 10, xs: [117.5, 130.5, 143.5, 156.5, 177.5, 190.5] }] },
    m2_crtr2u: { w: 320, h: 64, k: 'sfp', rows: [18.5, 42.5].map(y => ({ y, xs: rng(12, i => 18.1 + i * 9.4 + Math.floor(i / 6) * 3) }))
      .concat([{ y: 19, xs: rng(4, i => 145.5 + i * 12.6), k: 'qsfp' }]) },
    m2_amp1u:  { w: 320, h: 32, k: 'lc', rows: [{ y: 12, xs: [106, 146, 186] }] },
    m2_mux2u:  { w: 320, h: 64, k: 'lc', rows: [{ y: 20.5, xs: rng(24, i => 18.3 + i * 10.6) }, { y: 44.5, xs: rng(24, i => 18.3 + i * 10.6) }, { y: 27.5, xs: [278.5, 296.5] }] },
    m2_dwdm7u: { w: 320, h: 224, k: 'lc', rows: [{ y: 141, xs: DWX }, { y: 72, xs: DWX, k: 'qsfp' }, { y: 102, xs: DWX, k: 'qsfp' }] },
    m2_tx7u:   { w: 320, h: 224, k: 'sfp', rows: rng(6, r => ({ y: 59 + r * 20, xs: OTUX })) },
    mmr_odf4u: { w: 320, h: 128, k: 'lc', rows: rng(6, r => ({ y: 21 + r * 18.6, xs: rng(24, i => 27.3 + i * 11.6 + Math.floor(i / 6) * 1.6) })) },
    mmr_odf4m: { w: 320, h: 128, k: 'lc', rows: rng(6, r => ({ y: 23.3 + r * 14.6, xs: rng(12, c => 25.2 + c * 24.4) })) },
  };
  /** Port-Mittelpunkt im lokalen Rack-System: [x, y, Steckertyp]; d = Gerät aus P.stack (mit .tile) */
  P.portXY = (d, r, i) => {
    const M = PORTS[d.tile], R = M.rows[r];
    return [d.cx + (R.xs[i] / M.w - 0.5) * d.fw, d.cy + (0.5 - R.y / M.h) * d.fh, R.k || M.k];
  };
  // Steckertypen: L = Länge vor der Front bis zum Kabelaustritt; xc = Farbe des Steckers in der Optik
  const PLUG = {
    lc:   { L: 0.032, w: 0.0095, h: 0.0095, body: 0x2f6fdb },
    mpo:  { L: 0.036, w: 0.0125, h: 0.0075, body: 0x2e9e44 },
    rj:   { L: 0.03, w: 0.0118, h: 0.0088, body: 0xe4e7ea },
    qsfp: { L: 0.046, w: 0.0175, h: 0.0095, body: 0xb7bdc3, xc: 0x2e9e44 },
    osfp: { L: 0.05, w: 0.021, h: 0.012, body: 0xb7bdc3, xc: 0x2e9e44 },
    sfp:  { L: 0.042, w: 0.0125, h: 0.0085, body: 0xb7bdc3, xc: 0x2f6fdb },
  };
  /** Stecker (bzw. Transceiver + Stecker) mit Knickschutz an einem Port; gibt die lokale z-Ebene des Kabelaustritts zurück */
  P.plug = (T, ry, x, y, face, kind, color) => {
    const k = PLUG[kind] || PLUG.lc, g = { rotY: ry, ao: false, skip: ['nz'] };
    let z = face;
    if (k.xc) {
      kit.box('metal', [k.w, k.h, 0.016], T(x, y, z + 0.008), { ...g, color: k.body });          // Transceiver ragt aus dem Käfig
      kit.box('plastic', [k.w * 0.62, k.h * 0.72, 0.012], T(x, y, z + 0.022), { ...g, color: k.xc }); // MPO- bzw. LC-Stecker
      z += 0.028;
    } else {
      kit.box('plastic', [k.w, k.h, 0.014], T(x, y, z + 0.007), { ...g, color: k.body });
      z += 0.014;
    }
    const lb = face + k.L - z;                                                                       // Knickschutz in Kabelfarbe
    kit.box('rubber', [k.w * 0.5, k.h * 0.6, lb], T(x, y, z + lb / 2), { ...g, color });
    return face + k.L;
  };
  /** Patchkabel: Port → gerade heraus → Lage (c.lane) → seitlich → mündet bei (c.xd, c.zd) nach oben (merge +1) oder unten (−1) ins Bündel */
  P.cord = (T, ry, face, c) => {
    const z0 = P.plug(T, ry, c.x, c.y, face, c.kind, c.color), zc = z0 + 0.018;
    const s = Math.sign(c.xd - c.x) || 1;
    const pts = [[c.x, c.y, z0], [c.x, c.y, zc]];
    if (Math.abs(c.lane - c.y) > 0.003) pts.push([c.x, c.lane, zc + 0.002]);
    if (Math.abs(c.xd - c.x) > 0.075) pts.push([c.xd - s * 0.05, c.lane, zc + 0.002]);
    pts.push([c.xd, c.lane + c.merge * 0.05, c.zd]);
    const path = P.path(pts, 0.012, 2);
    kit.cable('rubber', c.r ?? 0.0022, path.map(p => T(p[0], p[1], p[2])), { color: c.color, radial: 3, seg: Math.max(5, Math.min(30, Math.ceil(plen(path) / 0.02))), tension: 0.3 });
  };
  /** Kabelbündel aus n Kabeln entlang lokaler Punkte; o.strap = [x, y0, y1, z]: Klettbänder auf dem senkrechten Stück */
  P.bundle = (T, ry, pts, n, color, o = {}) => {
    const r = Math.min(0.018, 0.0032 + 0.0016 * Math.sqrt(n));
    const path = P.path(pts, o.bend ?? 0.07, 4);
    kit.cable('rubber', r, path.map(p => T(p[0], p[1], p[2])), { color, radial: 6, seg: Math.max(8, Math.min(90, Math.ceil(plen(path) / 0.035))), tension: 0.3 });
    if (o.strap) {
      const [x, y0, y1, z] = o.strap;
      for (let y = y0 + 0.1; y < y1 - 0.05; y += 0.26) kit.cyl('rubber', r + 0.0022, 0.016, T(x, y, z), { seg: 8, color: 0x161719 });
    }
    return r;
  };
  /**
   * Geordnete Verkabelung eines Racks (Rk = P.rack). jobs: [{ d, row, ports: [Portindex], dir: +1 (Lage oberhalb) | −1 (unterhalb),
   * color, r?, side?: −1 | +1 (Seite erzwingen) }]. o.vcm = { [−1]: bool, [1]: bool }: Kabelmanager links/rechts neben dem Rack
   * (sonst Führungsbügel am Holm). o.end: 'top' = Bündel über das Rack-Dach zum Trassenauslass (o.drop = [x, z], Std. Rackmitte),
   * 'floor' = in den Doppelboden, 'panel' = in die Ports des Rangierfelds o.panel[s] = { d, row } derselben Seite.
   */
  P.cableRack = (Rk, jobs, o = {}) => {
    const T = Rk.T, ry = Rk.rotY, face = Rk.zf, H = Rk.H, end = o.end || 'top';
    const S = {};
    for (const s of [-1, 1]) {
      S[s] = { cords: [], ys: [], D: o.vcm && o.vcm[s]
        ? { x: s * (Rk.W / 2 + 0.09), z: Rk.D / 2 + 0.02, dx: s * (Rk.W / 2 + 0.125) }
        : { x: s * (Rk.W / 2 - 0.028), z: Rk.D / 2 + 0.024, dx: o.drop ? o.drop[0] : 0, rings: true } };
    }
    for (const j of jobs) {
      if (!j.d) continue;
      const list = j.ports.map(i => { const [x, y, k] = P.portXY(j.d, j.row, i); return { x, y, kind: j.kind || k, color: j.color, r: j.r }; });
      for (const s of [-1, 1]) {
        const D = S[s].D;
        list.filter(c => (j.side ? j.side === s : (c.x < 0 ? -1 : 1) === s))
          .sort((a, b) => Math.abs(D.x - a.x) - Math.abs(D.x - b.x))
          .forEach((c, k) => { c.lane = c.y + j.dir * ((j.d0 ?? 0.014) + k * (j.gap ?? 0.0055)); c.xd = D.x; c.zd = D.z; S[s].cords.push(c); });
      }
    }
    for (const s of [-1, 1]) {
      const st = S[s], D = st.D;
      if (!st.cords.length) continue;
      const color = o.bundleColor ?? st.cords[0].color;
      let pan = null, panelY = 0;
      if (end === 'panel' && o.panel && o.panel[s] && o.panel[s].d) {
        const pd = o.panel[s];
        pan = PORTS[pd.d.tile].rows[pd.row].xs.map((_, i) => { const [x, y, k] = P.portXY(pd.d, pd.row, i); return { x, y, kind: k }; })
          .filter(p => (p.x < 0 ? -1 : 1) === s).sort((a, b) => Math.abs(D.x - a.x) - Math.abs(D.x - b.x)).slice(0, st.cords.length);
        if (pan.length) panelY = pan[0].y; else pan = null;
      }
      for (const c of st.cords) {
        c.merge = end === 'floor' ? -1 : (pan ? (Math.sign(panelY - c.lane) || 1) : 1);
        P.cord(T, ry, face, c);
        st.ys.push(c.lane + c.merge * 0.05);
      }
      if (pan) {                                                       // Gegenstück: Kabel aus dem Bündel in das Rangierfeld
        const avg = st.cords.reduce((a, c) => a + c.lane, 0) / st.cords.length, dir = Math.sign(avg - panelY) || -1;
        pan.forEach((p, k) => {
          const c = { x: p.x, y: p.y, kind: p.kind, color, r: st.cords[0].r, lane: p.y + dir * (0.014 + k * 0.0055), xd: D.x, zd: D.z, merge: dir };
          P.cord(T, ry, face, c);
          st.ys.push(c.lane + dir * 0.05);
        });
      }
      const lo = Math.min(...st.ys), hi = Math.max(...st.ys);
      let pts, strap;
      if (end === 'floor') {
        pts = [[D.x, hi + 0.03, D.z], [D.x, 0.12, D.z], [D.x, -0.12, D.z]];
        strap = [D.x, 0.12, hi, D.z];
        kit.box('rubber', [0.09, 0.008, 0.07], T(D.x, 0.004, D.z), { rotY: ry, color: 0x111213, ao: false });   // Bürstendurchlass im Boden
      } else if (pan) {
        pts = [[D.x, lo - 0.03, D.z], [D.x, hi + 0.03, D.z]];
        strap = [D.x, lo, hi, D.z];
      } else {
        const top = H - 0.03, dz = o.drop ? o.drop[1] : 0;
        pts = [[D.x, lo - 0.03, D.z], [D.x, top, D.z], [D.x, H + 0.035, D.z - 0.07], [D.dx, H + 0.045, dz + 0.12], [D.dx, H + 0.07, dz]];
        strap = [D.x, lo, top, D.z];
      }
      P.bundle(T, ry, pts, st.cords.length, color, { strap });
      if (D.rings) for (let y = 0.3; y < H - 0.12; y += 0.4) kit.box('metal', [0.05, 0.012, 0.034], T(D.x, y, Rk.D / 2 + 0.017), { rotY: ry, color: 0x4d535a, ao: false });
    }
  };
  /** kurzes Direktkabel zwischen zwei Ports desselben Racks (a, b = P.portXY-Ergebnisse), seitlich ausgebogen */
  P.jumper = (Rk, a, b, color, o = {}) => {
    const T = Rk.T, ry = Rk.rotY, face = Rk.zf;
    const za = P.plug(T, ry, a[0], a[1], face, a[2], color), zb = P.plug(T, ry, b[0], b[1], face, b[2], color);
    const z = Math.max(za, zb) + 0.016, xm = Math.max(a[0], b[0]) + (o.bow ?? 0.03);
    const pts = P.path([[a[0], a[1], za], [a[0], a[1], z], [xm, (a[1] + b[1]) / 2, z + 0.008], [b[0], b[1], z], [b[0], b[1], zb]], 0.02, 3);
    kit.cable('rubber', o.r ?? 0.0024, pts.map(p => T(p[0], p[1], p[2])), { color, radial: 3, seg: 14, tension: 0.4 });
  };
  /**
   * Brücken (Cross-Connects) zwischen benachbarten Gestellen einer Gestellreihe (row = P.frameRow): Port am rechten Rand des
   * linken Gestells → kurze Lage → in den Kabelmanager → Überlänge als Schlaufe um eine Spule → Port am linken Rand des
   * rechten Gestells. pairs = [{ a: Index des linken Gestells, n: Anzahl }]. Rückgabe: Kabelenden (für Auftrags-Anhänger).
   */
  P.xconnect = (row, pairs) => {
    const T = row.T, ry = row.rotY, items = row.items, out = [];
    const frames = items.filter(it => it.k === 'odf');
    const DEF = ['mmr_odf4u', 'mmr_odf4u', 'mmr_odf4m'];
    const port = (F, pi, r, side, j) => {
      const tiles = F.tiles || DEF, M = PORTS[tiles[pi % tiles.length]], R = M.rows[r % M.rows.length];
      const i = side > 0 ? R.xs.length - 1 - (j % 3) : (j % 3);
      return [F.lc + (R.xs[i] / M.w - 0.5) * 0.5, 0.198 + pi * 0.178 + (0.5 - R.y / M.h) * 0.176, F.ctx.D / 2 - 0.043];
    };
    for (const { a, n } of pairs) {
      const A = frames[a], B = frames[a + 1];
      if (!A || !B) continue;
      const V = items.find(it => it.k === 'vcm' && it.lx0 >= A.lx1 - 1e-6 && it.lx1 <= B.lx0 + 1e-6);
      if (!V) continue;
      const hub0 = V.ctx.D / 2, spools = V.spools || [];
      for (let j = 0; j < n; j++) {
        const [xa, ya, fa] = port(A, 1 + ((j * 3 + a * 2) % 8), (j + a) % 6, 1, j);
        const [xb, yb, fb] = port(B, 1 + ((j * 5 + a + 3) % 8), (j * 2 + a + 1) % 6, -1, j);
        const za = P.plug(T, ry, xa, ya, fa, 'lc', SMC), zb = P.plug(T, ry, xb, yb, fb, 'lc', SMC);
        const zc = Math.max(za, zb) + 0.02, la = ya - 0.014, lb = yb - 0.014;
        const R = 0.064 + (j % 3) * 0.004, zj = hub0 + 0.012 + (j % 6) * 0.0075, xl = V.lc - R, xr = V.lc + R;
        const lo = Math.min(la, lb), hi = Math.max(la, lb);
        const under = spools.filter(y => y + R + 0.05 < lo).sort((p, q) => q - p)[0];
        const over = under === undefined ? spools.filter(y => y - R - 0.05 > hi).sort((p, q) => p - q)[0] : undefined;
        const mid = [];
        if (under !== undefined || over !== undefined) {               // Überlänge als Schlaufe um die Spule
          const ys = under ?? over, sg = under !== undefined ? 1 : -1;
          for (let k = 0; k <= 6; k++) { const t = Math.PI + sg * k * Math.PI / 6; mid.push([V.lc + R * Math.cos(t), ys + R * Math.sin(t), zj]); }
        } else {                                                       // ohne Spule quer durch den Manager (Abstand zu den Spulen)
          let yc = lb;
          for (const ys of spools) if (Math.abs(yc - ys) < 0.1) yc = ys + (yc >= ys ? 0.1 : -0.1);
          mid.push([xl, yc, zj], [xr, yc, zj]);
        }
        const y0 = mid[0][1], y1 = mid[mid.length - 1][1];
        const pts = [[xa, ya, za], [xa, ya, zc], [xa, la, zc], [xl - 0.03, la, zc], [xl, la + Math.sign(y0 - la) * 0.035, zj], ...mid,
          [xr, lb + Math.sign(y1 - lb) * 0.035, zj], [xr + 0.03, lb, zc], [xb, lb, zc], [xb, yb, zc], [xb, yb, zb]];
        const path = P.path(pts, 0.018, 2);
        kit.cable('rubber', 0.0022, path.map(p => T(p[0], p[1], p[2])), { color: SMC, radial: 3, seg: Math.max(10, Math.min(70, Math.ceil(plen(path) / 0.028))), tension: 0.3 });
        out.push({ x: xb, y: lb, z: zc, a, j });
      }
    }
    return out;
  };

  // ----------------------------- Trassen -----------------------------
  function orient(psi, th) {
    const cp = Math.cos(psi), sp = Math.sin(psi), ct = Math.cos(th), st = Math.sin(th);
    return (x, y, z) => { const a = x * ct - y * st, b = x * st + y * ct; return [a * cp + z * sp, b, -a * sp + z * cp]; };
  }
  /** U-förmiger Kanal (gelbe LWL-Trasse) zwischen zwei Bodenmittelpunkten */
  P.channel = (p0, p1, o = {}) => {
    const w = o.w ?? 0.3, h = o.h ?? 0.12, col = o.color ?? COLORS.trayYellow;
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2];
    const hl = Math.hypot(dx, dz), L = Math.hypot(hl, dy);
    if (L < 1e-3) return;
    const psi = hl > 1e-6 ? Math.atan2(-dz, dx) : (o.psi ?? 0), th = Math.atan2(dy, hl);
    const M = orient(psi, th), rot = [0, psi, th];
    const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, mz = (p0[2] + p1[2]) / 2;
    const at = (x, y, z) => { const v = M(x, y, z); return [mx + v[0], my + v[1], mz + v[2]]; };
    const zo = { rot, color: col, ao: false, zone: o.zone };
    kit.box('plastic', [L, 0.008, w], at(0, 0.004, 0), zo);
    kit.box('plastic', [L, h, 0.008], at(0, h / 2, w / 2 - 0.004), zo);
    kit.box('plastic', [L, h, 0.008], at(0, h / 2, -w / 2 + 0.004), zo);
    if (o.fill !== false) kit.box('rubber', [L, 0.035, w * 0.62], at(0, 0.026, 0), { rot, color: o.fillColor ?? 0xd9b400, ao: false, skip: ['ny'], zone: o.zone });
  };
  P.joint = (p, o = {}) => {
    const w = o.w ?? 0.3, h = o.h ?? 0.12;
    kit.box('plastic', [w + 0.03, h + 0.014, w + 0.03], [p[0], p[1] + h / 2 + 0.001, p[2]], { color: o.color ?? COLORS.trayYellow, ao: false, zone: o.zone });
  };
  P.hangers = (p0, p1, o = {}) => {
    const dx = p1[0] - p0[0], dz = p1[2] - p0[2], dy = p1[1] - p0[1];
    const L = Math.hypot(dx, dz);
    if (L < 0.5 || Math.abs(dy) > 0.01 || !o.ceil) return;
    const sp = o.spacing ?? 1.5, n = Math.max(1, Math.round(L / sp)), w = o.w ?? 0.3;
    const ux = dx / L, uz = dz / L, psi = Math.atan2(-dz, dx);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = p0[0] + dx * t, z = p0[2] + dz * t, yb = p0[1];
      kit.box('metal', [0.045, 0.035, w + 0.16], [x, yb - 0.0175, z], { rot: [0, psi, 0], color: 0x9aa2aa, ao: false, zone: o.zone });
      const rodH = o.ceil - (yb - 0.035);
      if (rodH > 0.02) for (const s of [-1, 1]) {
        const ox = -uz * s * (w / 2 + 0.05), oz = ux * s * (w / 2 + 0.05);
        kit.box('metal', [0.012, rodH, 0.012], [x + ox, yb - 0.035 + rodH / 2, z + oz], { color: 0x7d848b, skip: ['py', 'ny'], ao: false, zone: o.zone });
      }
    }
  };
  /** Trasse entlang Polylinie (Bodenmittelpunkte), mit Stoßabdeckungen und Abhängungen */
  P.route = (pts, o = {}) => {
    for (let i = 0; i < pts.length - 1; i++) { P.channel(pts[i], pts[i + 1], o); P.hangers(pts[i], pts[i + 1], o); }
    for (let i = 1; i < pts.length - 1; i++) P.joint(pts[i], o);
    for (const p of (o.joints || [])) P.joint(p, o);
  };
  /** Auslass ("Wasserfall") aus der Trasse senkrecht nach unten zum Rack */
  P.drop = (x, z, yTop, yBot, o = {}) => {
    const col = o.color ?? COLORS.trayYellow;
    kit.cyl('plastic', 0.03, 0.07, [x, yTop - 0.035, z], { rTop: 0.05, seg: 10, color: col, zone: o.zone });
    const L = yTop - 0.07 - yBot;
    if (L > 0.02) kit.cyl('plastic', 0.022, L, [x, yBot + L / 2, z], { seg: 8, open: true, color: o.tube ?? col, zone: o.zone });
    kit.cyl('rubber', 0.03, 0.02, [x, yBot + 0.01, z], { seg: 8, color: 0x1a1a1a, zone: o.zone });
  };
  /** waagrechte Kabelleiter (verzinkt) entlang 'x' oder 'z'; c = Mittellage quer, y = Unterkante */
  P.ladderH = (axis, a0, a1, c, y, wd, o = {}) => {
    const L = Math.abs(a1 - a0), m = (a0 + a1) / 2, lo = Math.min(a0, a1), col = o.color ?? 0xa6adb4;
    const P3 = (al, ac, yy) => (axis === 'x' ? [al, yy, ac] : [ac, yy, al]);
    const S = (al, yy, ac) => (axis === 'x' ? [al, yy, ac] : [ac, yy, al]);
    for (const s of [-1, 1]) kit.box('metal', S(L, 0.06, 0.012), P3(m, c + s * wd / 2, y + 0.03), { color: col, ao: false, zone: o.zone });
    const n = Math.max(1, Math.floor(L / 0.3));
    for (let i = 0; i <= n; i++) kit.box('metal', S(0.03, 0.014, wd), P3(lo + 0.05 + i * ((L - 0.1) / n), c, y + 0.012), { color: col, ao: false, skip: ['ny'], zone: o.zone });
  };
  /** senkrechte Leiter vor einer Wand (lokal: lz = Abstand von der Wand) */
  P.ladderV = (T, rotY, lx, lz, y0, y1, wd) => {
    const L = y1 - y0;
    for (const s of [-1, 1]) kit.box('metal', [0.012, L, 0.07], T(lx + s * wd / 2, y0 + L / 2, lz), { rotY, color: 0xa6adb4, ao: false });
    for (let y = y0 + 0.15; y < y1 - 0.05; y += 0.3) kit.box('metal', [wd, 0.03, 0.014], T(lx, y, lz - 0.02), { rotY, color: 0xa6adb4, ao: false });
  };

  // ----------------------------- Käfige -----------------------------
  /** Gitterwand: axis 'x' = Wand entlang x (bei z = fixed), 'z' = entlang z (bei x = fixed) */
  P.meshWall = (axis, fixed, a0, a1, y0, y1, o = {}) => {
    const L = Math.abs(a1 - a0), n = Math.max(1, Math.round(L / 0.6)), sw = L / n, H = y1 - y0, lo = Math.min(a0, a1);
    for (let i = 0; i < n; i++) {
      const m = lo + (i + 0.5) * sw;
      if (axis === 'x') kit.box('cutout', [sw - 0.03, H, 0.004], [m, y0 + H / 2, fixed], { faces: { pz: 'mmr_mesh' }, skip: QS, ao: false });
      else kit.box('cutout', [0.004, H, sw - 0.03], [fixed, y0 + H / 2, m], { faces: { px: 'mmr_mesh' }, skip: ['nz', 'pz', 'nx', 'py', 'ny'], ao: false });
    }
    const pc = o.post ?? 0x2b2e33;
    if (o.posts !== false) for (let i = 0; i <= n; i++) {
      const m = lo + i * sw;
      kit.box('paint', [0.035, H + 0.04, 0.035], axis === 'x' ? [m, y0 + H / 2, fixed] : [fixed, y0 + H / 2, m], { color: pc, ao: false, skip: ['ny'] });
    }
    for (const yy of [y0 + 0.015, y1]) kit.box('paint', axis === 'x' ? [L, 0.03, 0.03] : [0.03, 0.03, L], axis === 'x' ? [lo + L / 2, yy, fixed] : [fixed, yy, lo + L / 2], { color: pc, ao: false });
  };
  /** Gitterdach aus Streifen (0,6 m breit in x, Länge entlang z) */
  P.meshRoof = (x0, z0, x1, z1, y) => {
    const L = x1 - x0, n = Math.max(1, Math.round(L / 0.6)), sw = L / n;
    for (let i = 0; i < n; i++) kit.box('cutout', [sw - 0.02, 0.004, z1 - z0 - 0.02], [x0 + (i + 0.5) * sw, y, (z0 + z1) / 2], { faces: { py: 'mmr_mesh' }, skip: ['nz', 'pz', 'nx', 'px', 'ny'], ao: false });
  };
  /** Gittertür: Scharnier (hx, hz), Grundrichtung angle0 (rad, wie rotY der Blattachse), Öffnungswinkel open */
  P.meshDoor = (hx, hz, beta, wd, ht, o = {}) => {
    const dx = Math.cos(beta), dz = -Math.sin(beta);
    const cx = hx + dx * wd / 2, cz = hz + dz * wd / 2;
    kit.box('cutout', [wd - 0.05, ht - 0.06, 0.004], [cx, 0.06 + ht / 2, cz], { rotY: beta, faces: { pz: 'mmr_mesh' }, skip: QS, ao: false });
    const T = P.xf([cx, 0, cz], beta);
    for (const s of [-1, 1]) kit.box('paint', [0.03, ht, 0.03], T(s * (wd / 2 - 0.015), 0.04 + ht / 2, 0), { rotY: beta, color: 0x2b2e33, ao: false });
    for (const yy of [0.06, 0.04 + ht]) kit.box('paint', [wd, 0.03, 0.03], T(0, yy, 0), { rotY: beta, color: 0x2b2e33, ao: false });
    kit.box('metal', [0.025, 0.14, 0.05], T(-(wd / 2 - 0.08), 1.05, 0.02), { rotY: beta, color: 0x1c1c1c, ao: false });
    return T;
  };

  // ----------------------------- Sicherheit & Ausstattung -----------------------------
  /** Absperrständer (gelb-schwarz) um eine Bodenöffnung, mit Kollision */
  P.stand = (x0, z0, x1, z1, o = {}) => {
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
      kit.box('paint', [0.04, 1.0, 0.04], [x, 0.5, z], { color: 0xf5c400, skip: ['ny'], ao: false, zone: o.zone });
      kit.box('paint', [0.2, 0.03, 0.2], [x, 0.015, z], { color: 0x222222, skip: ['ny'], ao: false, zone: o.zone });
    }
    for (const y of [0.55, 0.97]) {
      for (const z of [z0, z1]) kit.box('paint', [x1 - x0, 0.07, 0.016], [(x0 + x1) / 2, y, z], { faces: { pz: 'm2_hazard', nz: 'm2_hazard' }, ao: false, zone: o.zone });
      for (const x of [x0, x1]) kit.box('paint', [0.016, 0.07, z1 - z0], [x, y, (z0 + z1) / 2], { faces: { px: 'm2_hazard', nx: 'm2_hazard' }, ao: false, zone: o.zone });
    }
    kit.collider([x0 - 0.06, z0 - 0.06], [x1 + 0.06, z1 + 0.06]);
  };
  /** Wand-Feuerlöscher (CO₂) mit Schild; x,z = Wandfläche, rotY = Blickrichtung in den Raum */
  P.extinguisher = (x, z, rotY, o = {}) => {
    const T = P.xf([x, 0, z], rotY);
    kit.box('paint', [0.2, 0.09, 0.03], T(0, 1.0, 0.015), { rotY, color: 0x2b2b2b, ao: false });
    kit.cyl('paint', 0.075, 0.52, T(0, 0.88, 0.11), { seg: 12, color: 0xc8211b });
    kit.sphere('paint', 0.075, T(0, 1.14, 0.11), { seg: 10, color: 0xc8211b });
    kit.cyl('metal', 0.025, 0.08, T(0, 1.24, 0.11), { seg: 8, color: 0x2a2a2a });
    kit.box('paint', [0.14, 0.022, 0.03], T(0.04, 1.29, 0.11), { rotY, color: 0x1d1d1d, ao: false });
    kit.box('paint', [0.13, 0.1, 0.004], T(0, 0.8, 0.186), { rotY, color: 0xf3f3f3, skip: QS, ao: false });
    P.cable(0.009, [T(0.03, 1.22, 0.13), T(0.12, 1.12, 0.16), T(0.12, 0.84, 0.17)], 0x151515, { radial: 6 });
    kit.cyl('rubber', 0.035, 0.16, T(0.12, 0.76, 0.17), { seg: 8, rTop: 0.02, color: 0x111111 });
    kit.sign({ de: 'Feuerlöscher', en: 'Fire extinguisher' }, T(0, 1.62, 0.012), rotY, { style: 'danger', w: 0.36, h: 0.12 });
    P.footprint(T(0, 0, 0.12)[0], T(0, 0, 0.12)[2], rotY, 0.3, 0.24);
  };
  /** Ausweisleser (Zutritt) an der Wand */
  P.reader = (x, y, z, rotY) => {
    const T = P.xf([x, y, z], rotY);
    kit.box('plastic', [0.08, 0.15, 0.03], T(0, 0, 0.015), { rotY, faces: { pz: 'mmr_reader' }, ao: false });
    P.tileLeds('mmr_reader', T, 0, 0, 0.08, 0.15, 0.036);
  };

  // ----------------------------- Gebäudeeinführung -----------------------------
  /**
   * Bodenschacht mit Aufkantung, Riffelblech (eine Hälfte hochgeklappt), abgedichteten
   * Leerrohren, Steigleiter, Kabelleiter und schwarzen OSP-Kabeln zu den Spleißverteilern.
   * o.c = [x, z] Mitte, o.rotY (lokal +z = in den Raum, Wand bei lz = −0,6),
   * o.cabs = [{lx, lz}] Kabelziele (Oberkante Spleißverteiler y = 2,0), o.ladderTo = lx-Ende
   */
  P.entry = (o) => {
    const ry = o.rotY, T = P.xf([o.c[0], 0, o.c[1]], ry);
    const W = 1.8, Dd = 1.2, hU = 0.22, t = 0.06;
    const g = { rotY: ry, ao: false };
    // Aufkantung (verzinkt) + Schraffur außen
    kit.box('metal', [W, hU, t], T(0, hU / 2, -Dd / 2 + t / 2), { ...g, color: 0x9aa1a8, skip: ['ny'] });
    kit.box('metal', [W, hU, t], T(0, hU / 2, Dd / 2 - t / 2), { ...g, color: 0x9aa1a8, skip: ['ny'] });
    kit.box('metal', [t, hU, Dd - 2 * t], T(-W / 2 + t / 2, hU / 2, 0), { ...g, color: 0x9aa1a8, skip: ['ny'] });
    kit.box('metal', [t, hU, Dd - 2 * t], T(W / 2 - t / 2, hU / 2, 0), { ...g, color: 0x9aa1a8, skip: ['ny'] });
    P.quad(T, ry, 'paint', W, hU - 0.03, [0, hU / 2 - 0.01, Dd / 2 + 0.003], { tile: 'm2_hazard' });
    P.quad(P.xf([o.c[0], 0, o.c[1]], ry + Math.PI / 2), ry + Math.PI / 2, 'paint', Dd, hU - 0.03, [0, hU / 2 - 0.01, W / 2 + 0.003], { tile: 'm2_hazard' });
    P.quad(P.xf([o.c[0], 0, o.c[1]], ry - Math.PI / 2), ry - Math.PI / 2, 'paint', Dd, hU - 0.03, [0, hU / 2 - 0.01, W / 2 + 0.003], { tile: 'm2_hazard' });
    kit.box('concrete', [W - 2 * t, 0.012, Dd - 2 * t], T(0, 0.006, 0), { ...g, color: 0x4e5358, skip: ['ny'] });
    // Riffelblech: rechte Hälfte zu, linke Hälfte hochgeklappt (Scharnier entlang lokal z)
    const pw = W / 2 - t, pd = Dd - 2 * t;
    kit.box('metal', [pw, 0.012, pd], T(pw / 2, hU + 0.006, 0), { ...g, faces: { py: 'mmr_checker' } });
    const a = 1.75, hx = -W / 2 + t;
    kit.box('metal', [pw, 0.012, pd], T(hx + Math.cos(a) * pw / 2, hU + Math.sin(a) * pw / 2, 0), { rot: [0, ry, a], faces: { py: 'mmr_checker', ny: 'mmr_checker' }, ao: false });
    kit.box('metal', [0.012, 0.012, 0.32], T(hx - 0.05, hU + 0.3, -0.25), { rot: [0, ry, 0.6], color: 0x6c7379, ao: false });
    // Leerrohre (HDPE) mit Dichtungen; 3 belegt, 3 Reserve (rote Stopfen)
    const disc = new THREE.CircleGeometry(0.05, 16);
    const ducts = [];
    for (const lz of [-0.3, 0, 0.3]) for (const lx of [-0.62, -0.32]) ducts.push([lx, lz]);
    ducts.forEach(([lx, lz], i) => {
      const used = lx > -0.4;
      kit.cyl('plastic', 0.055, 0.12, T(lx, 0.07, lz), { seg: 14, color: [0xe07b1a, 0x2a2b2c, 0x3d8f3d][i % 3] });
      if (used) {
        kit.geometry('paint', disc, { position: T(lx, 0.1315, lz), rotation: [-Math.PI / 2, 0, 0], tile: 'mmr_seal' });
        kit.cyl('metal', 0.059, 0.03, T(lx, 0.118, lz), { seg: 14, open: true, color: 0xb9c0c6 });
      } else kit.cyl('plastic', 0.05, 0.03, T(lx, 0.14, lz), { seg: 12, color: 0xc62828 });
    });
    disc.dispose();
    // X-Ray: Leerrohre und Kabel unter dem Gebäude (von der Außenwand, Tiefe 0,9 m)
    ducts.forEach(([lx, lz], i) => {
      const bx = lx + 0.47, by = -0.9 + [-0.12, 0, 0.12][Math.floor(i / 2)];
      const pts = P.path([[bx, by, -1.15], [lx, by, lz - 0.55], [lx, by, lz], [lx, 0.0, lz]], 0.4, 6).map(p => T(p[0], p[1], p[2]));
      kit.cable('plastic', 0.055, pts, { color: [0xe07b1a, 0x2a2b2c, 0x3d8f3d][i % 3], radial: 8, xray: true });
      if (lx > -0.4) kit.cable('rubber', 0.016, pts, { color: 0x101112, radial: 5, xray: true });
    });
    // Steigleiter an der Wand + waagrechte Kabelleiter Richtung Spleißverteiler (lokal +x)
    P.ladderV(T, ry, 0, -0.6, 0.3, 2.62, 0.46);
    const lzH = -0.47, yH = 2.56;
    {
      const a0 = T(-0.12, 0, lzH), a1 = T(o.ladderTo, 0, lzH);
      const alongX = Math.abs(a1[0] - a0[0]) > Math.abs(a1[2] - a0[2]);
      if (alongX) P.ladderH('x', a0[0], a1[0], a0[2], yH, 0.28);
      else P.ladderH('z', a0[2], a1[2], a0[0], yH, 0.28);
    }
    // schwarze OSP-Kabel (1728/3456 Fasern), Biegeradius ≥ 20 × Ø
    const rs = [0.017, 0.015, 0.014], lzs = [-0.3, 0, 0.3], lxs = [-0.13, 0, 0.13], lzh = [-0.55, -0.47, -0.39];
    for (let i = 0; i < 3; i++) {
      const cab = o.cabs[i % o.cabs.length];
      const yTop = yH + 0.03 + rs[i];
      const pts = P.path([
        [-0.32, 0.13, lzs[i]], [-0.32, 0.5, lzs[i]], [lxs[i], 1.0, -0.54], [lxs[i], yTop, -0.54],
        [cab.lx, yTop, lzh[i]], [cab.lx, 2.02, cab.lz ?? -0.5]], 0.38, 6).map(p => T(p[0], p[1], p[2]));
      kit.cable('rubber', rs[i], pts, { color: 0x121314, radial: 6 });
      for (let y = 0.75; y < 2.4; y += 0.6) kit.box('plastic', [0.05, 0.012, 0.012], T(lxs[i], y, -0.54 + rs[i] + 0.004), { rotY: ry, color: 0xf0f0f0, ao: false });
    }
    const tags = [{ de: 'OSP-01 · 1728 F · Carrier 1', en: 'OSP-01 · 1,728 f · Carrier 1' },
      { de: 'OSP-02 · 3456 F · Carrier 2', en: 'OSP-02 · 3,456 f · Carrier 2' },
      { de: 'OSP-03 · 864 F · Dark Fiber', en: 'OSP-03 · 864 f · dark fiber' }];
    tags.forEach((tx, i) => kit.sign(o.tags ? o.tags[i] : tx, T(0.42, 1.05 + i * 0.13, -0.6 + 0.012), ry, { style: 'label', w: 0.3, h: 0.08 }));
    kit.sign(o.label, T(-0.78, 1.62, -0.64), ry, { style: 'info', w: 0.66, h: 0.22 });
    kit.sign({ de: 'Biegeradius ≥ 20 × Ø', en: 'Bend radius ≥ 20 × Ø' }, T(0.62, 1.95, -0.64), ry, { style: 'warn', w: 0.5, h: 0.13 });
    // Kettenabsperrung vor dem Schacht
    for (const sx of [-1, 1]) {
      kit.cyl('paint', 0.025, 0.9, T(sx * 0.98, 0.45, 0.78), { seg: 8, color: 0xf5c400 });
      kit.cyl('paint', 0.11, 0.03, T(sx * 0.98, 0.015, 0.78), { seg: 12, color: 0x222222 });
    }
    P.cable(0.008, [T(-0.98, 0.86, 0.78), T(-0.5, 0.7, 0.8), T(0, 0.64, 0.8), T(0.5, 0.7, 0.8), T(0.98, 0.86, 0.78)], 0xf5c400, { radial: 4 });
    const c0 = T(-1.05, 0, -0.66), c1 = T(1.05, 0, 0.83);
    kit.collider([Math.min(c0[0], c1[0]), Math.min(c0[2], c1[2])], [Math.max(c0[0], c1[0]), Math.max(c0[2], c1[2])]);
    return T;
  };

  /** Spleißverteiler 0,8 × 0,4 × 2,0 m; o.open = Tür offen mit sichtbaren Spleißkassetten */
  P.spliceCab = (x, z, rotY, o = {}) => {
    const W = 0.8, Dp = 0.4, H = 2.0, T = P.xf([x, 0, z], rotY);
    kit.box('paint', [W, H, Dp], T(0, H / 2, 0), { rotY, color: 0xc9ccce, skip: o.open ? ['ny', 'pz'] : ['ny'] });
    kit.box('paint', [W, 0.12, 0.004], T(0, H - 0.06, Dp / 2 + 0.002), { rotY, color: 0xb3b8bc, skip: QS, ao: false });
    if (o.label) kit.sign(o.label, T(0, H - 0.06, Dp / 2 + 0.004), rotY, { style: 'rack', w: 0.42, h: 0.07, plate: false });
    if (!o.open) {
      P.quad(T, rotY, 'paint', W - 0.03, H - 0.16, [0, (H - 0.12) / 2, Dp / 2 + 0.003], { tile: 'mmr_sdoor' });
    } else {
      // Innenseiten, Rückwand mit Kassettenstapel, Tür offen (≈105°)
      kit.box('paint', [0.02, H - 0.14, Dp - 0.02], T(-W / 2 + 0.025, (H - 0.12) / 2 + 0.01, 0), { rotY, color: 0xd4d7da, ao: false, skip: ['nx'] });
      kit.box('paint', [0.02, H - 0.14, Dp - 0.02], T(W / 2 - 0.025, (H - 0.12) / 2 + 0.01, 0), { rotY, color: 0xd4d7da, ao: false, skip: ['px'] });
      kit.box('paint', [W - 0.06, 0.02, Dp - 0.02], T(0, 0.04, 0), { rotY, color: 0xbfc3c6, ao: false });
      kit.box('paint', [W - 0.06, 0.02, Dp - 0.02], T(0, H - 0.13, 0), { rotY, color: 0xb9bdc1, ao: false, skip: ['py'] });
      P.quad(T, rotY, 'paint', W - 0.07, H - 0.2, [0, (H - 0.12) / 2, -Dp / 2 + 0.03], { tile: 'mmr_sin' });
      const phi = 1.83, beta = rotY + Math.PI + phi;
      const hinge = T(W / 2, 0, Dp / 2), d = [Math.cos(beta), -Math.sin(beta)];
      kit.box('paint', [W - 0.02, H - 0.14, 0.022], [hinge[0] + d[0] * (W / 2), (H - 0.12) / 2, hinge[2] + d[1] * (W / 2)], { rotY: beta, color: 0xe4e6e8, faces: { nz: 'mmr_sdoor' }, ao: false });
      const e = [hinge[0] + d[0] * W, hinge[2] + d[1] * W];
      kit.collider([Math.min(hinge[0], e[0]) - 0.04, Math.min(hinge[2], e[1]) - 0.04], [Math.max(hinge[0], e[0]) + 0.04, Math.max(hinge[2], e[1]) + 0.04]);
      for (let i = 0; i < 7; i++) {                     // herausgezogene Kassetten
        const y = 0.95 + i * 0.045, open = i === 4;
        if (open) kit.box('plastic', [0.34, 0.012, 0.2], T(0.04, y + 0.06, 0.06), { rot: [0, rotY, 0], color: 0xffffff, faces: { py: 'mmr_tray' }, ao: false });
        else kit.box('plastic', [0.34, 0.014, 0.18], T(0.04, y, -0.06 + (i % 2) * 0.03), { rotY, color: 0xe8eaeb, ao: false });
      }
      for (let k = 0; k < 6; k++) P.cable(0.0028, [T(-0.22, 1.88, -0.12), T(-0.24 + k * 0.012, 1.55, -0.1), T(-0.15, 1.3, -0.04), T(-0.12 + k * 0.01, 1.05 + k * 0.04, 0.0)], parseInt(RAINBOW[k].slice(1), 16), { radial: 4, seg: 10 });
      P.cable(0.016, [T(-0.25, 2.02, -0.12), T(-0.25, 1.88, -0.12)], 0x121314, { radial: 6, seg: 3 });
    }
    if (o.collide !== false) P.footprint(x, z, rotY, W, Dp + 0.05);
    return T;
  };
  return P;
}

// ---------------------------------------------------------------------------
// Live-Bildschirm: DWDM-Spektrum der DCI-Strecke (C-Band, 48 Kanäle)
// ---------------------------------------------------------------------------
function drawDwdm(ctx, W, H, t, lang) {
  const de = lang !== 'en';
  ctx.fillStyle = '#050b12'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#0e2438'; ctx.fillRect(0, 0, W, 34);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.font = `700 17px ${SANS}`; ctx.fillStyle = '#e8f3ff';
  ctx.fillText(de ? 'DWDM-Linie DCI-West → AZ-2 (62 km)' : 'DWDM line DCI-West → AZ-2 (62 km)', 10, 17);
  ctx.textAlign = 'right'; ctx.fillStyle = '#7dff9c'; ctx.font = `700 14px ${MONO}`;
  ctx.fillText('● OK', W - 10, 17);
  const x0 = 46, x1 = W - 12, y0 = 48, y1 = H - 62;
  ctx.strokeStyle = 'rgba(120,160,200,0.18)'; ctx.lineWidth = 1;
  ctx.font = `500 11px ${MONO}`; ctx.fillStyle = '#7f9bb5'; ctx.textAlign = 'right';
  for (let k = 0; k <= 4; k++) {
    const y = y0 + (y1 - y0) * k / 4;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.fillText(String(0 - k * 7), x0 - 6, y);
  }
  ctx.textAlign = 'center';
  ['1530', '1540', '1550', '1560 nm'].forEach((s, k) => ctx.fillText(s, x0 + (x1 - x0) * (k * 10 + 2) / 36, y1 + 12));
  const hue = (i) => `hsl(${(i * 7.2) % 360},85%,60%)`;
  const yOf = (db) => y0 + (y1 - y0) * Math.min(1, Math.max(0, -db / 28));
  ctx.beginPath(); ctx.moveTo(x0, yOf(-24));
  for (let x = x0; x <= x1; x += 4) ctx.lineTo(x, yOf(-23.5 + Math.sin(x * 0.03 + t) * 0.6));
  ctx.strokeStyle = 'rgba(90,140,190,0.6)'; ctx.stroke();
  let act = 0;
  for (let i = 0; i < 48; i++) {
    const on = (i % 12) !== 7 && i < 46;
    if (!on) continue;
    act++;
    const xc = x0 + (i + 0.5) * (x1 - x0) / 48, p = -2.2 + Math.sin(i * 1.7) * 0.8 + Math.sin(t * 1.3 + i) * 0.3;
    const yp = yOf(p), hw = (x1 - x0) / 48 * 0.42;
    ctx.beginPath(); ctx.moveTo(xc - hw * 1.6, yOf(-23)); ctx.quadraticCurveTo(xc - hw * 0.5, yp, xc, yp);
    ctx.quadraticCurveTo(xc + hw * 0.5, yp, xc + hw * 1.6, yOf(-23)); ctx.closePath();
    ctx.fillStyle = hue(i); ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.textAlign = 'left'; ctx.font = `600 13px ${SANS}`; ctx.fillStyle = '#cfe3f5';
  const osnr = (24.6 + Math.sin(t * 0.4) * 0.4).toFixed(1);
  ctx.fillText(de ? `Kanäle aktiv: ${act}/48 · 75 GHz · je 400G ZR+` : `Active channels: ${act}/48 · 75 GHz · 400G ZR+ each`, 10, H - 34);
  ctx.fillText(de ? `OSNR min: ${osnr} dB · Kapazität ${(act * 0.4).toFixed(1)} Tbit/s · AES-256` : `OSNR min: ${osnr} dB · capacity ${(act * 0.4).toFixed(1)} Tbit/s · AES-256`, 10, H - 14);
}

// =============================================================================
// Weltmodul
// =============================================================================
export function build(kit) {
  const P = netParts(kit);
  buildMmrA(kit, P);
  buildMmrB(kit, P);
  buildCorridor(kit, P);
}

function buildMmrA(kit, P) {
  const { COLORS } = kit;
  const PI = Math.PI, E = PI / 2, WST = -PI / 2;
  const Y = 2.85, CEIL = 4.0, SM = COLORS.fiberSM;
  kit.zone('mmrA');

  // ---- 1) Gebäudeeinführung an der Westwand (Kabel kommen in 0,9 m Tiefe an) ----
  P.entry({
    c: [-63.15, -11.5], rotY: E, ladderTo: 6.95,
    cabs: [{ lx: 4.6, lz: -0.5 }, { lx: 5.5, lz: -0.5 }, { lx: 6.4, lz: -0.5 }],
    label: { de: 'Gebäudeeinführung Trasse 1 (West)\ngas- und wasserdicht', en: 'Building entry route 1 (west)\ngas- and water-tight' },
  });

  // ---- 2) Spleißverteiler (außen → innen), Front nach Osten ----
  [-16.1, -17.0, -17.9].forEach((z, i) => P.spliceCab(-63.55, z, E, { open: i === 1, label: `SV-A0${i + 1}` }));

  // ---- 3) ODF-Reihe (Front Ost), z −13,4 … −18,4 ----
  const odfItems = [];
  for (let i = 0; i < 6; i++) {
    odfItems.push({ k: 'vcm', spools: [0.55, 1.0, 1.45] });
    odfItems.push({ k: 'odf', label: `ODF A-0${i + 1}`, tiles: i % 2 ? ['mmr_odf4u', 'mmr_odf4m'] : ['mmr_odf4u', 'mmr_odf4u', 'mmr_odf4m'] });
  }
  odfItems.push({ k: 'vcm', spools: [0.55, 1.0, 1.45] });
  const odf = P.frameRow(-60.825, -13.4, E, odfItems);
  kit.collider([-61.06, -18.42], [-60.55, -13.38]);
  P.xconnect(odf, [0, 1, 2, 3, 4].map(a => ({ a, n: 4 })));

  // ---- 4) Cross-Connect-Feld (Front West), z −16,6 … −14,0 ----
  const xc = P.frameRow(-55.075, -16.6, WST, [
    { k: 'vcm', spools: [0.6, 1.1] }, { k: 'odf', label: { de: 'XC-01 Carrier', en: 'XC-01 Carrier' }, tiles: ['mmr_odf4u'] },
    { k: 'vcm', spools: [0.6, 1.1] }, { k: 'odf', label: { de: 'XC-02 Betreiber', en: 'XC-02 Operator' }, tiles: ['mmr_odf4u', 'mmr_odf4m'] },
    { k: 'vcm', spools: [0.6, 1.1] }, { k: 'odf', label: { de: 'XC-03 Reserve', en: 'XC-03 Spare' }, tiles: ['mmr_odf4m'] },
    { k: 'vcm' }]);
  kit.collider([-55.32, -16.62], [-54.83, -13.98]);
  {
    const ends = P.xconnect(xc, [{ a: 0, n: 10 }]);                 // XC-01 Carrier ↔ XC-02 Betreiber (XC-03 = Reserve)
    [['XC 2026-11-0412', ends[1]], ['XC 2026-11-0398', ends[6]]].forEach(([t, e]) => {   // Auftrags-Anhänger (LOA/CFA)
      if (e) kit.sign(t, xc.T(e.x - 0.08, e.y - 0.03, e.z + 0.004), WST, { style: 'label', w: 0.13, h: 0.04, plate: false });
    });
  }

  // ---- 5) Carrier-Käfige an der Ostwand (Übergabepunkt / Demarc) ----
  const cz = [-18.7, -16.5, -14.3, -12.1], xf = -52.85, xb = -50.2;
  const carriers = [
    { name: 'Carrier 1', col: COLORS.rack },
    { name: 'Carrier 2', col: COLORS.rackWhite },
    { name: 'Carrier 3', col: 0x3a3e44 }];
  const OPEN2 = 1.66;                                                   // Tür von Käfig 2 ganz offen (≈ 95°, nach außen)
  for (let i = 0; i < 3; i++) carrierCage(kit, P, i, cz[i], cz[i + 1], xf, xb, carriers[i], i === 1 ? OPEN2 : 0, i === 2);
  // Käfige 1 und 3 sind verschlossen. Käfig 2 ist begehbar: Kollision nur für Gitterfront, Racks und offenes Türblatt.
  kit.collider([xf - 0.04, cz[0]], [xb, cz[1]]);
  kit.collider([xf - 0.04, cz[2]], [xb, cz[3]]);
  {
    const zc = (cz[1] + cz[2]) / 2;
    kit.collider([xf - 0.04, cz[1]], [xf + 0.04, zc - 0.45]);           // Gitterfront südlich der Tür
    kit.collider([xf - 0.04, zc + 0.45], [xf + 0.04, cz[2]]);           // Gitterfront nördlich der Tür
    kit.collider([-51.65, zc - 0.6], [xb, zc + 0.6]);                   // zwei Racks (Front West, 1,2 m tief)
    const b = Math.PI / 2 + OPEN2, hz = zc + 0.45, ex = xf + Math.cos(b) * 0.9, ez = hz - Math.sin(b) * 0.9;
    kit.collider([Math.min(xf, ex) - 0.03, Math.min(hz, ez) - 0.03], [Math.max(xf, ex) + 0.03, Math.max(hz, ez) + 0.03]);   // Türblatt
  }

  // ---- 6) DWDM-Line-System + MMR-Uplink-Felder (Südwand, Front Nord) ----
  const rowT = P.xf([-59.9, 0, -4.95], PI);
  ['MMR-UPL-2', 'MMR-UPL-1', 'DWDM-4', 'DWDM-3', 'DWDM-2', 'DWDM-1'].forEach((nm, k) => {
    const c = rowT(0.3 + k * 0.6, 0, 0);
    const Rk = P.rack(c[0], c[2], PI, { label: nm, wallBack: true });
    if (k < 2) uplinkRack(P, Rk); else dwdmRack(P, Rk, k);
  });
  kit.collider([-63.52, -5.57], [-59.88, -4.3]);

  // ---- 7) Gelbe LWL-Trassen (y 2,85–2,97) mit Abhängungen und Auslässen ----
  const ro = { ceil: CEIL, spacing: 1.5 };
  P.route([[-60.825, Y, -18.45], [-60.825, Y, -4.95]], ro);                                   // über ODF
  P.route([[-63.3, Y, -4.95], [-59.4, Y, -4.95], [-59.4, Y, -4.7], [-59.4, 3.14, -4.42], [-59.4, 3.14, -4.0]], ro); // DWDM/Uplink → Kernnetz
  P.route([[-63.35, Y, -15.7], [-63.35, Y, -18.3]], ro);                                     // über Spleißverteilern
  P.route([[-63.35, Y, -17.0], [-60.825, Y, -17.0]], ro);
  P.route([[-60.825, Y, -15.3], [-51.05, Y, -15.3]], ro);                                    // Querverbindung ODF ↔ XC ↔ Käfige
  P.route([[-55.075, Y, -16.6], [-55.075, Y, -14.0]], ro);                                   // über XC
  P.route([[-51.05, Y, -18.45], [-51.05, Y, -12.4]], ro);                                    // über Käfigen
  for (const p of [[-60.825, -17.0], [-60.825, -15.3], [-60.825, -4.95], [-55.075, -15.3], [-51.05, -15.3], [-63.35, -17.0]]) P.joint([p[0], Y, p[1]]);
  for (const z of [-16.1, -17.0, -17.9]) P.drop(-63.42, z, Y, 2.0);
  for (const it of odf.items) if (it.k === 'odf') P.drop(it.pos[0], it.pos[1], Y, 2.27);
  for (const it of xc.items) if (it.k === 'odf') P.drop(it.pos[0], it.pos[1], Y, 2.27);
  for (const z of [-17.9, -17.3, -15.7, -15.1, -13.5, -12.9]) P.drop(-51.05, z, Y, 2.3);
  for (let k = 0; k < 6; k++) { const c = rowT(0.3 + k * 0.6, 0, 0); P.drop(c[0], c[2], Y, 2.3); }
  P.collar(-59.4, 3.14, -4.125, PI);
  kit.sign({ de: 'Uplink-Trunks → Kernnetzraum', en: 'Uplink trunks → core room' }, [-59.4, 3.55, -4.135], PI, { style: 'info', w: 0.7, h: 0.12 });
  kit.sign({ de: 'LWL-Trasse (gelb) · Singlemode', en: 'Fiber raceway (yellow) · single-mode' }, [-58.2, 2.68, -15.3], 0, { style: 'label', w: 0.75, h: 0.1, double: true });

  // ---- 8) Schautafel "Optiken & Verkabelung" (Ostwand) ----
  opticsBoard(kit, P);

  // ---- 9) DWDM-Monitor + Spleißarbeitsplatz (Westwand) ----
  {
    const T = P.xf([-63.8, 0, -7.0], E);
    kit.box('plastic', [0.68, 0.42, 0.03], T(0, 1.62, 0.015), { rotY: E, color: 0x111214, ao: false });
    kit.box('metal', [0.1, 0.12, 0.02], T(0, 1.62, 0.005), { rotY: E, color: 0x55595e, ao: false });
    kit.screen([0.62, 0.36], T(0, 1.62, 0.034), E, drawDwdm, { px: [496, 288], fps: 2 });
    kit.sign({ de: 'DCI-Strecke (Rechenzentrum ↔ AZ-2)', en: 'DCI link (data center ↔ AZ-2)' }, T(0, 1.95, 0.012), E, { style: 'screen', w: 0.66, h: 0.09 });
    const B = P.xf([-63.8, 0, -9.1], E);                       // Spleißtisch
    kit.box('paint', [1.3, 0.04, 0.62], B(0, 0.9, 0.33), { rotY: E, color: 0xd9dcde, ao: false });
    for (const sx of [-0.6, 0.6]) for (const sz of [0.08, 0.58]) kit.box('metal', [0.04, 0.88, 0.04], B(sx, 0.44, sz), { rotY: E, color: 0x8d949a, ao: false, skip: ['ny'] });
    kit.box('paint', [1.2, 0.03, 0.5], B(0, 0.3, 0.33), { rotY: E, color: 0x9aa0a6, ao: false });
    kit.box('plastic', [0.2, 0.15, 0.17], B(-0.3, 0.995, 0.36), { rotY: E, color: 0x3a3f45 });   // Spleißgerät
    kit.box('glow', [0.1, 0.07, 0.004], B(-0.3, 1.02, 0.447), { rotY: E, color: 0x5fd6ff, ao: false });
    kit.box('plastic', [0.08, 0.05, 0.12], B(-0.3, 1.095, 0.36), { rotY: E, color: 0x2a2e33 });
    kit.box('metal', [0.07, 0.05, 0.06], B(0.05, 0.945, 0.4), { rotY: E, color: 0x9aa2aa });    // Trenngerät (Cleaver)
    kit.cyl('plastic', 0.06, 0.12, B(0.38, 0.98, 0.42), { seg: 12, color: 0xf2f2f2 });           // Faserreste-Behälter
    kit.cyl('plastic', 0.064, 0.02, B(0.38, 1.05, 0.42), { seg: 12, color: 0xc62828 });
    kit.box('paint', [0.3, 0.02, 0.2], B(0.15, 0.93, 0.18), { rotY: E, color: 0xe9ebec, ao: false });
    kit.sign({ de: 'Spleißplatz · Faserreste nur in den Sammelbehälter', en: 'Splicing station · fiber scraps into the bin only' }, B(0, 1.55, 0.012), E, { style: 'warn', w: 0.9, h: 0.15 });
    kit.collider([-63.8, -9.8], [-63.12, -8.4]);
  }

  // ---- 10) Markierungen, Schilder, Sicherheit ----
  for (const x of [-58.6, -55.4]) kit.floorQuad('paint', [0.05, 14.2], [x, 0, -11.5], { color: COLORS.safety });
  kit.sign({ de: 'Fluchtweg freihalten', en: 'Keep escape route clear' }, [-57.0, 0.004, -17.2], PI, { style: 'floor', floor: true, w: 1.4, h: 0.22 });
  kit.sign({ de: 'Fluchtweg freihalten', en: 'Keep escape route clear' }, [-57.0, 0.004, -5.6], 0, { style: 'floor', floor: true, w: 1.4, h: 0.22 });
  kit.sign({ de: 'Laserstrahlung – nicht in Faserenden blicken', en: 'Laser radiation – do not stare into fiber ends' }, [-60.825, 1.75, -13.388], 0, { style: 'warn', w: 0.44, h: 0.2 });
  kit.sign({ de: 'Kreuzverbindungen nur mit Auftrag (LOA/CFA)', en: 'Cross-connects only with order (LOA/CFA)' }, [-55.075, 1.75, -13.988], 0, { style: 'info', w: 0.44, h: 0.2 });
  P.extinguisher(-54.3, -18.875, 0);
  kit.zone('corridors');
  P.reader(-54.65, 1.05, -19.125, PI);
  kit.sign({ de: 'Zutritt nur für\nberechtigtes Personal', en: 'Authorized\npersonnel only' }, [-54.0, 1.22, -19.135], PI, { style: 'danger', w: 0.62, h: 0.22 });
  kit.zone('mmrA');

  // ---- 11) Hotspots, Anker, Orte ----
  kit.hotspot('mmr.overview', [-57.0, 2.2, -16.6], { box: [-63.8, 0, -18.875, -50.125, 3.3, -4.125] });
  kit.hotspot('mmr.entry', [-62.25, 1.5, -11.5], { box: [-63.8, 0, -12.5, -62.4, 2.75, -10.5] });
  kit.hotspot('mmr.splice', [-62.9, 1.65, -17.0], { box: [-63.8, 0, -18.35, -63.3, 2.05, -15.65] });
  kit.hotspot('mmr.odf', [-60.3, 1.8, -15.9], { box: [-61.1, 0, -18.45, -60.55, 2.3, -13.35] });
  kit.hotspot('mmr.xcon', [-55.65, 1.8, -15.3], { box: [-55.35, 0, -16.65, -54.8, 3.0, -13.95] });
  kit.hotspot('mmr.carrier', [-53.15, 1.8, -14.62], { box: [-52.9, 0, -16.5, -50.2, 2.5, -14.3] });
  kit.hotspot('mmr.dwdm', [-62.3, 1.8, -5.9], { box: [-63.55, 0, -5.6, -61.1, 2.35, -4.3] });
  kit.hotspot('mmr.optics', [-50.55, 1.7, -8.3], { box: [-50.32, 0.75, -9.95, -50.1, 2.45, -6.65] });
  kit.anchor('fiber.entryA', [-63.07, 0.15, -11.5]);
  kit.anchor('fiber.spliceA', [-63.35, 1.2, -17.0]);
  kit.anchor('fiber.odfA', [-60.6, 1.4, -15.9]);
  kit.anchor('fiber.xconA', [-55.3, 1.4, -15.3]);
  kit.anchor('fiber.carrierA', [-51.65, 1.4, -15.4]);
  kit.anchor('fiber.dwdmA', [-62.3, 1.4, -5.55]);
  kit.location('mmrA', { de: 'Meet-Me-Room A (West)', en: 'Meet-Me Room A (west)' }, [-57.0, -16.9], [-61.0, -12.5], 'network');
}

/** Carrier-Käfig (Gitter, Tür, Dach) mit zwei Racks (Front West) */
function carrierCage(kit, P, i, z0, z1, xf, xb, car, open, last) {
  const zc = (z0 + z1) / 2, WST = -Math.PI / 2;
  P.meshWall('z', xf, z0, zc - 0.45, 0.03, 2.45);
  P.meshWall('z', xf, zc + 0.45, z1, 0.03, 2.45);
  P.meshDoor(xf, zc + 0.45, Math.PI / 2 + open, 0.9, 2.3);
  P.meshWall('x', z0, xf, xb, 0.03, 2.45);
  if (last) P.meshWall('x', z1, xf, xb, 0.03, 2.45);
  P.meshRoof(xf, z0, xb, z1, 2.45);
  P.reader(xf - 0.02, 1.15, zc + 0.62, WST);
  kit.sign(car.name, [xf - 0.03, 1.72, zc - 0.78], WST, { style: 'dark', w: 0.5, h: 0.13 });
  for (let k = 0; k < 2; k++) {
    const z = zc - 0.3 + k * 0.6;
    const Rk = P.rack(-51.05, z, WST, { color: car.col, label: `${car.name} · R${k + 1}`, wallBack: true });
    const list = (k + i) % 2 === 0
      ? [['m2_lc1u', 1], ['m2_ntu1u', 1], ['m2_hcm1u', 1], ['m2_crtr2u', 2], ['m2_hcm1u', 1], ['m2_tx7u', 7], [null, 1], ['m2_amp1u', 1], ['m2_amp1u', 1], [null, 2], ['m2_mux2u', 2], [null, 6], ['m2_psu2u', 2]]
      : [['m2_lc1u', 1], ['m2_lc1u', 1], ['m2_hcm1u', 1], ['m2_tx7u', 7], ['m2_hcm1u', 1], ['m2_tx7u', 7], [null, 2], ['m2_crtr2u', 2], ['m2_ntu1u', 1], [null, 4], ['m2_oob1u', 1]];
    const devs = P.stack(Rk, 45, list);
    const ntu = devs.find(d => d.tile === 'm2_ntu1u');
    if (ntu && k === 0) kit.sign({ de: 'Übergabepunkt (Demarc)', en: 'Demarcation point' }, Rk.T(0.135, ntu.cy, Rk.zf + 0.006), WST, { style: 'warn', w: 0.19, h: 0.034, plate: false });
    carrierCabling(P, Rk, devs);
  }
}

/** Carrier-Rack: NTU (Übergabepunkt), Carrier-Router und Transport-Shelf sind auf das LC-Feld oben im Rack rangiert */
function carrierCabling(P, Rk, devs) {
  const SM = 0xf2c500, by = (t) => devs.filter(x => x.tile === t), jobs = [];
  for (const x of by('m2_ntu1u')) jobs.push({ d: x, row: 0, ports: [0, 1, 2, 3], dir: -1, color: SM });            // UNI-Ports → Kunde
  for (const x of by('m2_crtr2u')) jobs.push({ d: x, row: 0, ports: [0, 1], dir: 1, color: SM }, { d: x, row: 2, ports: [2, 3], dir: 1, color: SM });
  for (const x of by('m2_tx7u')) jobs.push({ d: x, row: 0, ports: [0, 6], dir: 1, color: SM });
  const lc = by('m2_lc1u'), panel = lc[lc.length - 1];
  if (panel) P.cableRack(Rk, jobs, { end: 'panel', panel: { [-1]: { d: panel, row: 0 }, [1]: { d: panel, row: 0 } } });
}

/** DWDM-Line-System-Rack (Betreiber): Leitungsseite der Transponder → Mux/Demux, Kundenseite → LC-Feld, Verstärkerkette */
function dwdmRack(P, Rk, k) {
  const list = [['m2_lc1u', 1], ['m2_hcm1u', 1], ['m2_mux2u', 2], ['m2_amp1u', 1], ['m2_amp1u', 1], ['m2_hcm1u', 1],
    ['m2_dwdm7u', 7], ['m2_hcm1u', 1], ['m2_dwdm7u', 7], ['m2_hcm1u', 1], ['m2_dwdm7u', 7], [null, 3], ['m2_oob1u', 1], [null, 2], ['m2_psu2u', 2]];
  const d = P.stack(Rk, 45, list);
  const SM = 0xf2c500, by = (t) => d.filter(x => x.tile === t), jobs = [];
  by('m2_dwdm7u').forEach((x, n) => {
    jobs.push({ d: x, row: 0, ports: [9 + (n + k) % 3], dir: -1, color: SM, side: 1 });   // farbiger Kanal (Leitung) → Mux
    jobs.push({ d: x, row: 1, ports: [(n + k) % 3], dir: 1, color: SM, side: -1 });       // Grau-Optik (Kunde) → LC-Feld → Router
  });
  P.cableRack(Rk, jobs, { end: 'panel', panel: { [-1]: { d: by('m2_lc1u')[0], row: 0 }, [1]: { d: by('m2_mux2u')[0], row: 1 } } });
  const amp = by('m2_amp1u');
  if (amp.length > 1) P.jumper(Rk, P.portXY(amp[0], 0, 0), P.portXY(amp[1], 0, 1), SM, { bow: 0.035 });
}

/** MMR-Uplink-Rangierfeld: MPO-Trunks (hinten) zum Kernnetzraum; vorne LC-/MPO-Brücken über die Trasse zum Cross-Connect */
function uplinkRack(P, Rk) {
  const list = [];
  for (let b = 0; b < 4; b++) { list.push(['m2_mpo1u', 1], ['m2_mpo1u', 1], ['m2_mpo1u', 1], ['m2_mpo1u', 1], ['m2_hcm1u', 1]); }
  list.push([null, 6], ['m2_lc1u', 1], ['m2_lc1u', 1], ['m2_hcm1u', 1]);
  const d = P.stack(Rk, 45, list);
  const jobs = [];
  d.filter(x => x.tile === 'm2_mpo1u').forEach((x, n) => {
    if (n % 2) return;
    jobs.push({ d: x, row: 0, ports: [n % 4 ? 1 : 0], dir: -1, color: 0xf2c500 });
    jobs.push({ d: x, row: 1, ports: [n % 4 ? 10 : 11], dir: -1, color: 0xf2c500, r: 0.0028 });
  });
  P.cableRack(Rk, jobs, { end: 'top' });
}

/** Schautafel mit 3D-Modellen (Maßstab 2:1) an der Ostwand */
function opticsBoard(kit, P) {
  const ry = -Math.PI / 2, T = P.xf([-50.125, 0, -8.3], ry);
  const lx = (px) => px * 0.005 - 1.6, ly = (py) => 2.4 - py * 0.005;
  kit.box('paint', [3.2, 1.6, 0.03], T(0, 1.6, 0.015), { rotY: ry, faces: { pz: 'mmr_optics' }, ao: false });
  for (const s of [-1, 1]) {
    kit.box('metal', [3.24, 0.025, 0.04], T(0, 1.6 + s * 0.8, 0.02), { rotY: ry, color: 0xb9c0c6, ao: false });
    kit.box('metal', [0.025, 1.6, 0.04], T(s * 1.61, 1.6, 0.02), { rotY: ry, color: 0xb9c0c6, ao: false });
  }
  const sg = (t, x, y, w, h) => kit.sign(t, T(x, y, 0.031), ry, { style: 'dark', w, h, plate: false });
  sg({ de: 'Optiken & Verkabelung im Rechenzentrum', en: 'Optics & cabling in the data center' }, 0, ly(24), 2.6, 0.17);
  sg({ de: 'Transceiver (steckbare Optiken)', en: 'Transceivers (pluggable optics)' }, lx(147), ly(64), 1.3, 0.09);
  sg({ de: 'Steckverbinder', en: 'Connectors' }, lx(348), ly(64), 0.52, 0.09);
  sg({ de: 'Fasertypen', en: 'Fiber types' }, lx(467), ly(64), 0.52, 0.09);
  sg({ de: 'Kupfer & aktive Kabel', en: 'Copper & active cables' }, lx(580), ly(64), 0.48, 0.09);
  kit.sign({ de: 'Modelle im Maßstab 2:1', en: 'Models at 2:1 scale' }, T(lx(232), ly(263), 0.031), ry, { style: 'label', w: 0.36, h: 0.06, plate: false });
  // Transceiver-Modelle (Breite, Dicke, Länge in m, ×2) mit gestecktem Kabel
  const mods = [[0.0274, 0.017, 0.113, 0xd8c79f, kit.COLORS.fiberMM, 'lc'], [0.0367, 0.017, 0.145, 0x2f6fd8, kit.COLORS.fiberSM, 'lc'],
    [0.0367, 0.017, 0.179, 0xf2c500, kit.COLORS.fiberSM, 'mpo'], [0.0452, 0.026, 0.216, 0xe53935, kit.COLORS.fiberSM, 'mpo']];
  mods.forEach(([w, t, L, tab, fcol, con], i) => {
    const x = lx(44 + i * 68), yTop = ly(84), y = yTop - L / 2, z0 = 0.03;
    kit.box('metal', [w, L, t], T(x, y, z0 + t / 2), { rotY: ry, color: 0xbfc5cb, ao: false });
    P.quad(T, ry, 'paint', w * 0.8, L * 0.32, [x, y + L * 0.18, z0 + t + 0.0015], { tile: 'mmr_xlabel' });
    if (i === 3) for (let f = 0; f < 4; f++) kit.box('metal', [0.004, L * 0.55, 0.008], T(x - w * 0.36 + f * w * 0.24, y - L * 0.12, z0 + t + 0.004), { rotY: ry, color: 0x9aa1a8, ao: false });
    const yb = yTop - L;
    kit.box('plastic', [w * 1.04, 0.012, t * 1.08], T(x, yb + 0.008, z0 + t / 2), { rotY: ry, color: tab, ao: false });   // Bügel/Zuglasche (Farbcode)
    if (con === 'lc') {
      for (const s of [-1, 1]) kit.box('plastic', [w * 0.32, 0.028, t * 0.7], T(x + s * w * 0.2, yb - 0.014, z0 + t / 2), { rotY: ry, color: 0x2f6fd8, ao: false });
      kit.box('rubber', [w * 0.75, 0.04, t * 0.6], T(x, yb - 0.048, z0 + t / 2), { rotY: ry, color: 0x1e2a3a, ao: false });
    } else {
      kit.box('plastic', [w * 0.8, 0.03, t * 0.75], T(x, yb - 0.015, z0 + t / 2), { rotY: ry, color: 0x2e9e44, ao: false });
      kit.box('rubber', [w * 0.6, 0.045, t * 0.55], T(x, yb - 0.052, z0 + t / 2), { rotY: ry, color: 0x2a2c30, ao: false });
    }
    const yc = yb - 0.07;
    P.cable(con === 'lc' ? 0.0035 : 0.0055, [T(x, yc, z0 + t / 2), T(x, yc - 0.06, z0 + t / 2 + 0.004), T(x + 0.05, yc - 0.13, z0 + 0.012), T(x + 0.1, yc - 0.1, z0 + 0.01), T(x + 0.13, yc - 0.03, z0 + 0.01)], fcol, { radial: 5, seg: 14 });
  });
  // DAC (Kupfer, schwarz) und AOC (aqua) als aufgehängte Schlaufen
  [[ly(108), 0x17181a, 0.0055], [ly(200), kit.COLORS.fiberMM, 0.004]].forEach(([y, col, r], i) => {
    const x = lx(580);
    kit.cyl('metal', 0.008, 0.05, T(x, y + 0.02, 0.055), { axis: P.axisFor(ry), seg: 8, color: 0x9aa1a8 });
    for (const s of [-1, 1]) {
      kit.box('metal', [0.037, 0.12, 0.017], T(x + s * 0.03, y - 0.05, 0.045), { rotY: ry, color: 0xbfc5cb, ao: false });
      kit.box('plastic', [0.02, 0.04, 0.004], T(x + s * 0.03, y + 0.025, 0.054), { rotY: ry, color: i ? 0xf28c28 : 0x2a2a2a, ao: false });
    }
    P.cable(r, [T(-0.03 + x, y - 0.11, 0.045), T(x - 0.11, y - 0.2, 0.04), T(x, y - 0.3, 0.038), T(x + 0.11, y - 0.2, 0.04), T(x + 0.03, y - 0.11, 0.045)], col, { radial: 6, seg: 24 });
  });
  kit.collider([-50.3, -9.95], [-50.12, -6.65]);
}

// =============================================================================
// Meet-Me-Room B (Süd): kleinere Kopie mit eigener Trasse (Leitungswege-Diversität)
// =============================================================================
function buildMmrB(kit, P) {
  const { COLORS } = kit;
  const PI = Math.PI, E = PI / 2, WST = -PI / 2;
  const Y = 2.85;
  kit.zone('mmrB');

  // Einführung an der Südwand (x = 27), Kabel kommen in 0,9 m Tiefe von Schacht Süd
  P.entry({
    c: [27.0, 35.15], rotY: PI, ladderTo: 2.4,
    cabs: [{ lx: 1.86, lz: -0.5 }, { lx: 2.0, lz: -0.5 }, { lx: 2.14, lz: -0.5 }],
    label: { de: 'Gebäudeeinführung Trasse 2 (Süd)\ngas- und wasserdicht', en: 'Building entry route 2 (south)\ngas- and water-tight' },
    tags: [{ de: 'OSP-11 · 1728 F · Carrier 3', en: 'OSP-11 · 1,728 f · Carrier 3' },
      { de: 'OSP-12 · 1728 F · Carrier 4', en: 'OSP-12 · 1,728 f · Carrier 4' },
      { de: 'OSP-13 · 864 F · Dark Fiber AZ-2', en: 'OSP-13 · 864 f · dark fiber AZ-2' }],
  });
  P.spliceCab(25.0, 35.55, PI, { label: 'SV-B01' });

  // ODF-Reihe an der Südwand (Front Nord), x 24,2 … 20,8
  const items = [];
  for (let i = 0; i < 4; i++) { items.push({ k: 'vcm', spools: [0.6, 1.1] }); items.push({ k: 'odf', label: `ODF B-0${i + 1}` }); }
  items.push({ k: 'vcm', spools: [0.6, 1.1] });
  const odf = P.frameRow(24.2, 35.525, PI, items, { wallBack: true });
  kit.collider([20.78, 35.28], [24.22, 35.78]);
  P.xconnect(odf, [0, 1, 2].map(a => ({ a, n: 3 })));
  kit.sign({ de: 'Laserstrahlung – nicht in Faserenden blicken', en: 'Laser radiation – do not stare into fiber ends' }, [24.212, 1.75, 35.525], E, { style: 'warn', w: 0.44, h: 0.2 });

  // DWDM + Uplink an der Westwand (Front Ost), z 25,6 … 22,6
  const rowT = P.xf([20.95, 0, 25.6], E);
  ['MMR-UPL-B2', 'MMR-UPL-B1', 'DWDM-B3', 'DWDM-B2', 'DWDM-B1'].forEach((nm, k) => {
    const c = rowT(0.3 + k * 0.6, 0, 0);
    const Rk = P.rack(c[0], c[2], E, { label: nm, wallBack: true });
    if (k < 2) uplinkRack(P, Rk); else dwdmRack(P, Rk, k);
  });
  kit.collider([20.33, 22.58], [21.57, 25.62]);

  // Carrier-Käfige 3 + 4 an der Ostwand (Carrier 3 ist in beiden MMRs → Diversität)
  const cz = [24.0, 26.2, 28.4], xf = 31.2, xb = 33.75;
  const cars = [{ name: 'Carrier 3', col: 0x3a3e44 }, { name: 'Carrier 4', col: 0x1f3550 }];
  for (let i = 0; i < 2; i++) carrierCageB(kit, P, i, cz[i], cz[i + 1], xf, xb, cars[i]);
  kit.collider([xf - 0.04, cz[0]], [xb, cz[2]]);

  // Trassen: Einspeisung aus dem Hauptflur (y 3,5) → Raumnetz (y 2,85)
  const ro = { ceil: 4.0, spacing: 1.5 };
  P.route([[27.0, 3.45, 19.0], [27.0, 3.45, 20.15], [27.0, Y, 20.75], [27.0, Y, 21.0]], { w: 0.3, h: 0.1 });
  P.route([[21.0, Y, 21.0], [33.0, Y, 21.0]], ro);
  P.route([[21.0, Y, 21.0], [21.0, Y, 35.525], [25.0, Y, 35.525]], ro);
  P.route([[33.0, Y, 21.0], [33.0, Y, 28.2]], ro);
  for (const p of [[27.0, 21.0], [21.0, 21.0], [33.0, 21.0]]) P.joint([p[0], Y, p[1]]);
  for (let k = 0; k < 5; k++) { const c = rowT(0.3 + k * 0.6, 0, 0); P.drop(c[0], c[2], Y, 2.3); }
  for (const it of odf.items) if (it.k === 'odf') P.drop(it.pos[0], it.pos[1], Y, 2.27);
  P.drop(25.0, 35.45, Y, 2.0);
  for (const z of [24.8, 25.4, 27.0, 27.6]) P.drop(33.0, z, Y, 2.3);
  P.collar(27.0, 3.45, 19.125, 0, 0.3, 0.1);
  kit.sign({ de: 'Trasse vom Kernnetzraum (Hauptflur)', en: 'Raceway from core room (main corridor)' }, [28.0, 3.5, 19.135], 0, { style: 'info', w: 0.8, h: 0.12 });

  // Reserveflächen (gestrichelt) für künftige Käfige
  dashedRect(kit, 21.9, 27.2, 25.2, 33.6, COLORS.safety);
  kit.sign({ de: 'Reservefläche', en: 'Reserved area' }, [23.55, 0.004, 30.4], E, { style: 'floor', floor: true, w: 1.6, h: 0.3 });
  dashedRect(kit, 29.4, 29.2, 33.5, 34.6, COLORS.safety);
  kit.sign({ de: 'Reserve: Carrier-Käfig', en: 'Reserved: carrier cage' }, [31.45, 0.004, 31.9], WST, { style: 'floor', floor: true, w: 1.9, h: 0.3 });
  kit.sign({ de: 'Fluchtweg freihalten', en: 'Keep escape route clear' }, [27.0, 0.004, 20.9], PI, { style: 'floor', floor: true, w: 1.4, h: 0.22 });
  P.extinguisher(29.7, 19.125, 0);
  kit.zone('corridors');
  P.reader(29.35, 1.05, 18.875, PI);
  kit.sign({ de: 'Zutritt nur für\nberechtigtes Personal', en: 'Authorized\npersonnel only' }, [29.95, 1.22, 18.865], PI, { style: 'danger', w: 0.62, h: 0.22 });
  kit.zone('mmrB');

  kit.hotspot('mmrB.overview', [27.0, 2.1, 22.6], { box: [20.125, 0, 19.125, 33.875, 3.3, 35.8] });
  kit.anchor('fiber.entryB', [27.32, 0.15, 35.15]);
  kit.anchor('fiber.odfB', [22.5, 1.4, 35.3]);
  kit.location('mmrB', { de: 'Meet-Me-Room B (Süd)', en: 'Meet-Me Room B (south)' }, [27.0, 21.8], [27.0, 33.5], 'network');
}

function carrierCageB(kit, P, i, z0, z1, xf, xb, car) {
  const zc = (z0 + z1) / 2, WST = -Math.PI / 2;
  P.meshWall('z', xf, z0, zc - 0.45, 0.03, 2.45);
  P.meshWall('z', xf, zc + 0.45, z1, 0.03, 2.45);
  P.meshDoor(xf, zc + 0.45, Math.PI / 2, 0.9, 2.3);
  P.meshWall('x', z0, xf, xb, 0.03, 2.45);
  if (i === 1) P.meshWall('x', z1, xf, xb, 0.03, 2.45);
  P.meshRoof(xf, z0, xb, z1, 2.45);
  P.reader(xf - 0.02, 1.15, zc + 0.62, WST);
  kit.sign(car.name, [xf - 0.03, 1.72, zc - 0.78], WST, { style: 'dark', w: 0.5, h: 0.13 });
  for (let k = 0; k < 2; k++) {
    const Rk = P.rack(33.0, zc - 0.3 + k * 0.6, WST, { color: car.col, label: `${car.name} · R${k + 1}`, wallBack: true });
    const d = P.stack(Rk, 45, k === 0
      ? [['m2_lc1u', 1], ['m2_ntu1u', 1], ['m2_hcm1u', 1], ['m2_crtr2u', 2], ['m2_hcm1u', 1], ['m2_tx7u', 7], [null, 2], ['m2_amp1u', 1], [null, 8], ['m2_psu2u', 2]]
      : [['m2_lc1u', 1], ['m2_hcm1u', 1], ['m2_tx7u', 7], ['m2_hcm1u', 1], ['m2_mux2u', 2], [null, 3], ['m2_crtr2u', 2]]);
    carrierCabling(P, Rk, d);
  }
}

/** gestrichelte gelbe Bodenlinie als Rechteck */
function dashedRect(kit, x0, z0, x1, z1, col) {
  const dash = 0.35, gap = 0.2, w = 0.05;
  const run = (a0, a1, f) => { for (let a = a0; a < a1 - 0.05; a += dash + gap) { const b = Math.min(a1, a + dash); f((a + b) / 2, b - a); } };
  run(x0, x1, (m, l) => { kit.floorQuad('paint', [l, w], [m, 0, z0], { color: col }); kit.floorQuad('paint', [l, w], [m, 0, z1], { color: col }); });
  run(z0, z1, (m, l) => { kit.floorQuad('paint', [w, l], [x0, 0, m], { color: col }); kit.floorQuad('paint', [w, l], [x1, 0, m], { color: col }); });
}

// =============================================================================
// Hauptflur: gelbe LWL-Trasse (ROUTES.fiberCorrS) vom Kernnetzraum bis MMR B,
// Abzweige in Halle 1 / Halle 2 (bis zur Wand) und quer in MMR B.
// =============================================================================
function buildCorridor(kit, P) {
  const L = kit.L, R = L.ROUTES.fiberCorrS;
  kit.zone('corridors');
  const w = R.w, h = R.h, yb = R.y - h / 2, zc = R.z;
  const o = { w, h, ceil: 4.0, spacing: 1.5, zone: 'corridors' };
  const xW = -57, xE = 27;                                           // über Kernnetzraum-Tür … MMR-B-Tür
  P.route([[xW - 0.15, yb, zc], [xE + 0.15, yb, zc]], o);
  for (const x of [xW, L.HALL1.fiberIn[0], L.HALL2.fiberIn[0]]) {      // Stiche bis Wandmitte (z = 15)
    P.channel([x, yb, 15.0], [x, yb, zc - w / 2 + 0.01], o);
    P.joint([x, yb, zc], o);
    P.collar(x, yb, 15.125, 0, w, h, { zone: 'corridors', label: x === xW });
  }
  P.channel([xE, yb, zc + w / 2 - 0.01], [xE, yb, 19.0], o);          // quer zum MMR B
  P.hangers([xE, yb, zc + 0.4], [xE, yb, 18.8], { ...o, spacing: 1.4 });
  P.joint([xE, yb, zc], o);
  P.collar(xE, yb, 18.875, Math.PI, w, h, { zone: 'corridors', label: false });
  for (let x = xW + 3; x < xE - 1; x += 3) kit.box('plastic', [0.05, h + 0.012, w + 0.02], [x, yb + h / 2 + 0.001, zc], { color: kit.COLORS.trayYellow, ao: false });
  for (const x of [-48, -12, 12]) {
    kit.sign({ de: 'LWL-Trasse · Kernnetz ↔ Hallen ↔ MMR B', en: 'Fiber raceway · core ↔ halls ↔ MMR B' }, [x, yb + h / 2, zc + w / 2 + 0.004], 0, { style: 'label', w: 0.9, h: 0.08, plate: false });
  }
  kit.sign({ de: 'Glasfaser → Halle 1', en: 'Fiber → Hall 1' }, [L.HALL1.fiberIn[0] + 0.75, yb + 0.02, 15.135], 0, { style: 'label', w: 0.5, h: 0.08 });
  kit.sign({ de: 'Glasfaser → Halle 2', en: 'Fiber → Hall 2' }, [L.HALL2.fiberIn[0] - 0.75, yb + 0.02, 15.135], 0, { style: 'label', w: 0.5, h: 0.08 });
}
