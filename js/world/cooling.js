// =============================================================================
// cooling.js — Agent M3: Kältezentrale, Kaltwasserverteilung im Nordflur,
// 4 Klimagalerien (Kühlregister + Lüfterwände), Wärmerückgewinnung.
//
// Kreisläufe (Punktreihenfolge = Fließrichtung):
//   Kaltwasser (KW): Rücklauf aus den Galerien -> Pumpen -> Freikühl-Wärmetauscher
//     + Kältemaschinen -> Vorlauf -> Pufferspeicher -> Nordflur -> Galerien/Halle 2.
//   Glykol (Rückkühlkreis): Rückkühler (außen) -> Ostwand -> Pumpen -> Verflüssiger
//     + Wärmetauscher -> Ostwand -> Rückkühler.
//   Wärmerückgewinnung: warmer KW-Rücklauf -> Wärmepumpen -> Fernwärme (Südwand).
// =============================================================================

const FNT = '"Segoe UI", Roboto, Arial, sans-serif';
const MON = 'Consolas, "DejaVu Sans Mono", monospace';
const PI = Math.PI, HP = Math.PI / 2;

// ---------------------------------------------------------------------------
// Zeichen-Helfer
// ---------------------------------------------------------------------------
function txt(c, s, x, y, px, col, align = 'center', w = 700, mono = false) {
  c.font = `${w} ${px}px ${mono ? MON : FNT}`;
  c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function fr(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function sr(c, x, y, w, h, col, lw = 1) { c.strokeStyle = col; c.lineWidth = lw; c.strokeRect(x, y, w, h); }
function vgrad(c, x, y, w, h, a, b) {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function dot(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
function ring(c, x, y, r, col, lw = 1) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.stroke(); }
function line(c, pts, col, lw = 2) {
  c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
}
function slots(c, x, y, w, h, n, col) { const s = h / n; for (let i = 0; i < n; i++) fr(c, x, y + i * s + s * 0.3, w, s * 0.4, col); }
function lcd(c, x, y, w, h, lines, col = '#62ffa0', bg = '#0b221a') {
  fr(c, x - 2, y - 2, w + 4, h + 4, '#25282c'); fr(c, x, y, w, h, bg);
  const lh = h / (lines.length + 0.4);
  lines.forEach((s, i) => txt(c, s, x + 3, y + lh * (i + 0.7), Math.max(6, lh * 0.72), col, 'left', 600, true));
}
function estop(c, x, y, r) { dot(c, x, y, r * 1.5, '#f5c400'); dot(c, x, y, r, '#c62828'); dot(c, x - r * 0.3, y - r * 0.3, r * 0.3, '#e86a6a'); }
function handleV(c, x, y, h) { fr(c, x, y, 5, h, '#2f3236'); fr(c, x + 1.5, y + 2, 2, h - 4, '#7d8288'); }
function screws(c, w, h, m, col = '#8d9296') { dot(c, m, m, 1.6, col); dot(c, w - m, m, 1.6, col); dot(c, m, h - m, 1.6, col); dot(c, w - m, h - m, 1.6, col); }

// ---------------------------------------------------------------------------
// Atlas-Kacheln (gleiche Höhen nacheinander)
// ---------------------------------------------------------------------------
function defineTiles(kit) {
  // ---- 384 hoch ------------------------------------------------------------
  kit.tile('cool_transfer', 192, 384, (c, w, h) => {
    vgrad(c, 0, 0, w, h, '#d8dcd8', '#c4c8c4');
    fr(c, 0, 0, 2, h, '#959a96'); fr(c, w - 2, 0, 2, h, '#959a96');
    fr(c, 10, 10, w - 20, 22, '#e8892b'); txt(c, 'FERNWÄRME-ÜBERGABE', w / 2, 21, 11, '#111');
    // Wärmezähler
    fr(c, 16, 42, w - 32, 86, '#2b2f33');
    lcd(c, 24, 50, w - 48, 70, ['E  18 452 MWh', 'P   2.10 MW', 'VL 75.2  RL 49.8', 'V  71.6 m3/h'], '#ffd9a6', '#1d1408');
    txt(c, 'Wärmezähler MID', w / 2, 138, 8, '#222');
    // Regler mit Kurven
    fr(c, 16, 150, w - 32, 70, '#1c2126'); fr(c, 22, 156, w - 44, 58, '#0e1a22');
    line(c, [[26, 200], [60, 186], [94, 192], [128, 176], [166, 180]], '#e8892b', 2);
    line(c, [[26, 206], [60, 204], [94, 205], [128, 200], [166, 202]], '#2d7dd2', 2);
    txt(c, 'Regler TRS', 44, 164, 7, '#9fc4ee', 'left', 600, true);
    // Schema
    fr(c, 16, 230, w - 32, 70, '#eef0ee'); sr(c, 16.5, 230.5, w - 33, 69, '#777');
    sr(c, 80, 244, 32, 42, '#222', 2); for (let i = 0; i < 6; i++) line(c, [[84 + i * 5, 246], [84 + i * 5, 284]], '#888', 1);
    line(c, [[24, 252], [80, 252]], '#d2452d', 3); line(c, [[24, 278], [80, 278]], '#2d7dd2', 3);
    line(c, [[112, 252], [168, 252]], '#e8892b', 3); line(c, [[112, 278], [168, 278]], '#b8651f', 3);
    txt(c, 'WP', 30, 266, 7, '#222'); txt(c, 'FW', 160, 266, 7, '#222');
    // Leuchten + Schalter
    [['#3cff6e', 'BETR'], ['#ffb000', 'WART'], ['#ff4030', 'STÖR']].forEach(([col, s], i) => {
      dot(c, 40 + i * 56, 318, 7, '#2a2d31'); dot(c, 40 + i * 56, 318, 4.5, col); txt(c, s, 40 + i * 56, 334, 6.5, '#222');
    });
    slots(c, 20, 346, w - 40, 30, 4, '#a9ada9');
    handleV(c, w - 14, 160, 40); screws(c, w, h, 5);
  });

  // ---- 256 hoch ------------------------------------------------------------
  kit.tile('cool_coil', 256, 256, (c, w, h) => {
    fr(c, 0, 0, w, h, '#b4bbc1');
    for (let y = 8; y < h; y += 16) { fr(c, 0, y, w, 6, 'rgba(184,115,51,0.38)'); fr(c, 0, y + 6, w, 2, 'rgba(60,40,20,0.25)'); }
    for (let x = 0; x < w; x += 2) fr(c, x, 0, 1, h, 'rgba(70,78,86,0.5)');
    fr(c, 0, 0, w, 4, '#8a9198'); fr(c, 0, h - 4, w, 4, '#8a9198'); fr(c, 0, 0, 4, h, '#8a9198'); fr(c, w - 4, 0, 4, h, '#8a9198');
  });
  kit.tile('cool_filter', 128, 256, (c, w, h) => {
    fr(c, 0, 0, w, h, '#8f979e');
    const cw = w / 4, ch = h / 7;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) {
      const x = i * cw, y = j * ch;
      fr(c, x + 2, y + 2, cw - 4, ch - 4, '#e9e7df');
      for (let k = x + 4; k < x + cw - 4; k += 3) fr(c, k, y + 3, 1.4, ch - 6, '#c9c6bb');
      sr(c, x + 1.5, y + 1.5, cw - 3, ch - 3, '#7a8188', 1.5);
    }
    fr(c, 6, 6, 22, 10, '#ffffff'); txt(c, 'ePM10', 17, 11, 6, '#1d4f8a');
  });
  kit.tile('cool_cab', 128, 256, (c, w, h) => {
    vgrad(c, 0, 0, w, h, '#d8dcd8', '#c4c8c4');
    fr(c, 0, 0, 2, h, '#959a96'); fr(c, w - 2, 0, 2, h, '#959a96');
    for (let k = 0; k < 2; k++) {
      const y = 14 + k * 70;
      fr(c, 16, y, 96, 60, '#2a2e33'); lcd(c, 24, y + 8, 50, 18, [k ? 'P2  41.8 Hz' : 'P1  43.2 Hz'], '#7fe0ff', '#0c1b26');
      for (let i = 0; i < 4; i++) fr(c, 24 + i * 12, y + 34, 9, 7, '#5b6066');
      dot(c, 92, y + 14, 3, '#3cff6e'); dot(c, 92, y + 26, 3, '#3a3f44');
      slots(c, 24, y + 46, 80, 10, 2, '#1a1c1f');
    }
    dot(c, 64, 176, 15, '#f5c400'); fr(c, 60, 162, 8, 28, '#c62828'); txt(c, '0   I', 64, 200, 8, '#222');
    slots(c, 16, 214, 96, 34, 5, '#9fa39f');
    handleV(c, w - 13, 110, 40); screws(c, w, h, 5);
  });
  const panel = (accent, l1, l2, l3) => (c, w, h) => {
    vgrad(c, 0, 0, w, h, '#e2e5e8', '#ccd0d4');
    fr(c, 0, 0, w, 6, accent);
    fr(c, 10, 14, 108, 78, '#1d2126'); vgrad(c, 14, 18, 100, 70, '#103552', '#0a1b2b');
    // Kältekreis-Schema
    sr(c, 22, 26, 26, 16, '#7fe0ff', 1.5); sr(c, 80, 26, 26, 16, '#ffb27f', 1.5);
    sr(c, 22, 60, 26, 16, '#7fe0ff', 1.5); sr(c, 80, 60, 26, 16, '#ffb27f', 1.5);
    line(c, [[48, 34], [80, 34]], '#ffb27f', 1.5); line(c, [[48, 68], [80, 68]], '#7fe0ff', 1.5);
    line(c, [[35, 42], [35, 60]], '#7fe0ff', 1.5); line(c, [[93, 42], [93, 60]], '#ffb27f', 1.5);
    txt(c, l1, 64, 50, 7, '#e8f4ff', 'center', 600, true);
    fr(c, 10, 100, 108, 30, '#0b221a'); txt(c, l2, 64, 110, 8, '#62ffa0', 'center', 600, true); txt(c, l3, 64, 122, 8, '#62ffa0', 'center', 600, true);
    estop(c, 30, 156, 10);
    dot(c, 84, 156, 13, '#d9d9d9'); fr(c, 81, 144, 6, 24, '#c62828');
    for (let i = 0; i < 4; i++) dot(c, 20 + i * 14, 186, 3.5, ['#3cff6e', '#3cff6e', '#ffb000', '#3a3f44'][i]);
    slots(c, 14, 200, 100, 48, 7, '#9aa1a8');
    screws(c, w, h, 5);
  };
  kit.tile('cool_hmi', 128, 256, panel('#2d7dd2', 'COMP 62%', 'LWT 18.0 C', 'COP 6.4'));
  kit.tile('cool_hp', 128, 256, panel('#e8892b', 'COMP 78%', 'VL 72.0 C', 'COP 3.4'));

  // ---- 128 hoch ------------------------------------------------------------
  kit.tile('cool_fancell', 128, 128, (c, w, h) => {
    fr(c, 0, 0, w, h, '#c3c8cc'); sr(c, 1, 1, w - 2, h - 2, '#8f969c', 2.5);
    screws(c, w, h, 7, '#6d747a');
    dot(c, 64, 64, 61, '#4f565d');
    c.save(); c.globalCompositeOperation = 'destination-out'; dot(c, 64, 64, 57, '#000'); c.restore();
    for (let r = 12; r <= 55; r += 7) ring(c, 64, 64, r, '#30353a', 1.8);
    for (let k = 0; k < 8; k++) {
      const a = k * PI / 4;
      line(c, [[64 + Math.cos(a) * 8, 64 + Math.sin(a) * 8], [64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58]], '#30353a', 2.4);
    }
    dot(c, 64, 64, 10, '#30353a');
  });
  kit.tile('cool_hex', 256, 128, (c, w, h) => {
    fr(c, 0, 0, w, h, '#9aa2aa');
    for (let x = 0; x < w; x += 3) { fr(c, x, 6, 2, h - 12, '#cfd4d9'); fr(c, x + 2, 6, 1, h - 12, '#6c747c'); }
    fr(c, 0, 0, w, 6, '#1d1f22'); fr(c, 0, h - 6, w, 6, '#1d1f22');
    for (let x = 1; x < w; x += 6) { fr(c, x, 6, 1, 4, '#2d55a0'); fr(c, x, h - 10, 1, 4, '#2d55a0'); }
  });
  kit.tile('cool_wt', 128, 128, (c, w, h) => {
    fr(c, 0, 0, w, h, '#eef0f2'); sr(c, 1, 1, w - 2, h - 2, '#8a8f94', 2);
    fr(c, 8, 8, w - 16, 14, '#2d7dd2'); txt(c, 'Wasseraufbereitung', w / 2, 15, 7.5, '#fff');
    lcd(c, 14, 30, 100, 40, ['LF  412 uS/cm', 'pH   8.3', 'Inh. 98 ppm'], '#62ffa0');
    for (let i = 0; i < 4; i++) { dot(c, 22 + i * 26, 88, 4, i === 2 ? '#ffb000' : '#3cff6e'); txt(c, ['P1', 'P2', 'P3', 'ENT'][i], 22 + i * 26, 100, 6, '#222'); }
    estop(c, w - 18, 112, 6);
  });

  // ---- 64 hoch -------------------------------------------------------------
  kit.tile('cool_gauge', 64, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    fr(c, 0, 0, w, h, '#2b2e31');
    dot(c, 32, 32, 30, '#c9ced3'); dot(c, 32, 32, 27, '#fbfbf8');
    for (let k = 0; k <= 10; k++) {
      const a = PI * 0.75 + k * PI * 0.15;
      line(c, [[32 + Math.cos(a) * 20, 32 + Math.sin(a) * 20], [32 + Math.cos(a) * 26, 32 + Math.sin(a) * 26]], k > 8 ? '#c62828' : '#111', k % 5 ? 1 : 2);
    }
    const a = PI * 0.75 + 5.6 * PI * 0.15;
    line(c, [[32, 32], [32 + Math.cos(a) * 22, 32 + Math.sin(a) * 22]], '#c62828', 2);
    dot(c, 32, 32, 3, '#111'); txt(c, 'bar', 32, 46, 7, '#333', 'center', 600);
  });
}

// ---------------------------------------------------------------------------
// Geometrie-Helfer
// ---------------------------------------------------------------------------
function cab(kit, x, z, w, d, h, rotY, o = {}) {
  const s = Math.sin(rotY), co = Math.cos(rotY);
  const pl = o.plinth ?? 0.1, hb = h - pl;
  kit.box('paint', [w, pl, d - 0.04], [x, (o.y0 ?? 0) + pl / 2, z], { rotY, color: 0x232427, skip: ['ny', 'py'], ao: false });
  kit.box('paint', [w, hb, d], [x, (o.y0 ?? 0) + pl + hb / 2, z],
    { rotY, color: o.color ?? 0xcfd3cf, skip: o.back ? ['ny'] : ['ny', 'nz'], ao: 0.8, collide: o.collide !== false });
  if (o.tile) {
    const off = d / 2 + 0.0025;
    kit.box('paint', [w - 0.008, hb - 0.008, 0.004], [x + s * off, (o.y0 ?? 0) + pl + hb / 2, z + co * off],
      { rotY, color: 0xffffff, faces: { pz: o.tile }, skip: ['px', 'nx', 'py', 'ny', 'nz'], ao: false });
  }
}
function frontPt(x, z, d, rotY, ux, y, eps = 0.008) {
  const s = Math.sin(rotY), co = Math.cos(rotY), f = d / 2 + eps;
  return [x + co * ux + s * f, y, z - s * ux + co * f];
}
function tpx(px, py, tw, th, w, h, pl = 0.1) { return [-w / 2 + (px / tw) * w, pl + (h - pl) * (1 - py / th)]; }

/** Absperrklappe/-ventil mit Flanschen und Handrad. axis = Rohrachse, hw = Richtung der Spindel. */
function valve(kit, p, axis, r, o = {}) {
  const { THREE } = kit;
  const d = (k) => axis === 'y' ? [p[0], p[1] + k, p[2]] : axis === 'x' ? [p[0] + k, p[1], p[2]] : [p[0], p[1], p[2] + k];
  const off = Math.max(0.06, r * 0.8);
  kit.cyl('metal', r * 1.55, 0.035, d(-off), { axis, color: 0x6b7178, seg: 10 });
  kit.cyl('metal', r * 1.55, 0.035, d(off), { axis, color: 0x6b7178, seg: 10 });
  kit.cyl('paint', r * 1.25, off * 2 - 0.03, p, { axis, color: o.body ?? 0x3a4f6a, seg: 10, open: true });
  const hw = o.hw || (axis === 'y' ? [1, 0, 0] : [0, 1, 0]);
  const L = r * 1.3 + 0.2;
  const sAxis = hw[0] ? 'x' : hw[1] ? 'y' : 'z';
  kit.cyl('metal', 0.016, L, [p[0] + hw[0] * L / 2, p[1] + hw[1] * L / 2, p[2] + hw[2] * L / 2], { axis: sAxis, color: 0x9aa1a8, seg: 6, open: true });
  const tor = new THREE.TorusGeometry(Math.max(0.09, r * 1.05), 0.013, 4, 14);
  const rot = sAxis === 'x' ? [0, HP, 0] : sAxis === 'y' ? [HP, 0, 0] : [0, 0, 0];
  kit.geometry('paint', tor, { position: [p[0] + hw[0] * L, p[1] + hw[1] * L, p[2] + hw[2] * L], rotation: rot, color: o.wheel ?? 0xc62828 });
  tor.dispose();
}
/** Manometer/Thermometer (Zifferblatt zeigt in Richtung rotY) */
function gauge(kit, p, rotY) {
  kit.box('plastic', [0.12, 0.12, 0.03], p, { rotY, color: 0xffffff, faces: { pz: 'cool_gauge' }, ao: false, skip: ['nz', 'ny'] });
}
/** Hallenstrahler (Hochregal-Leuchte), abgehängt vom Dach (9 m) */
function highbay(kit, x, z, y = 8.2, top = 9.0) {
  kit.box('metal', [0.012, top - y - 0.12, 0.012], [x, (top + y + 0.12) / 2, z], { color: 0x8e959c, ao: false, skip: ['py', 'ny'] });
  kit.cyl('metal', 0.3, 0.14, [x, y + 0.07, z], { color: 0x5b6066, seg: 12, rTop: 0.17 });
  kit.cyl('glow', 0.27, 0.012, [x, y - 0.006, z], { color: 0xfff4e0, seg: 12 });
}
/** Trapez-Abhängung: Traverse von x0..x1 (bzw. z0..z1) in Höhe y, Stangen bis 'top' */
function trapeze(kit, a, b, y, top, alongX) {
  if (alongX) {
    kit.block('metal', [a[0], y - 0.05, a[1] - 0.025], [b[0], y, a[1] + 0.025], { color: 0x8e959c, ao: false });
    for (const x of [a[0] + 0.03, b[0] - 0.03]) kit.block('metal', [x - 0.008, y, a[1] - 0.008], [x + 0.008, top, a[1] + 0.008], { color: 0x8e959c, ao: false, skip: ['py', 'ny'] });
  } else {
    kit.block('metal', [a[0] - 0.025, y - 0.05, a[1]], [a[0] + 0.025, y, b[1]], { color: 0x8e959c, ao: false });
    for (const z of [a[1] + 0.03, b[1] - 0.03]) kit.block('metal', [a[0] - 0.008, y, z - 0.008], [a[0] + 0.008, top, z + 0.008], { color: 0x8e959c, ao: false, skip: ['py', 'ny'] });
  }
}
const pipeFn = (kit) => (r, pts, col, o = {}) => kit.pipe('pipe', r, pts, { color: col, seg: o.seg ?? 12, ...o });

/**
 * Wassergekühlte Maschine (Kältemaschine bzw. Wärmepumpe), Längsachse x (50.7 .. xE),
 * Verdampfer südlich (zc+0.45), Verflüssiger nördlich (zc-0.45), Wasseranschlüsse am
 * Westende mit Steigleitungen zu Sammelleitungen in mE (Verdampfer) / mC (Verflüssiger).
 */
function unit(kit, zc, o) {
  const P = pipeFn(kit);
  const xW = 50.7, xE = o.xE;
  const zE = zc + 0.45, zC = zc - 0.45;
  const x0s = xW + 0.3, x1s = xE - 0.6, len = x1s - x0s, xm = (x0s + x1s) / 2;
  kit.block('paint', [xW, 0, zc - 0.92], [xE, 0.12, zc - 0.76], { color: 0x2a2d31 });
  kit.block('paint', [xW, 0, zc + 0.76], [xE, 0.12, zc + 0.92], { color: 0x2a2d31 });
  for (const x of [x0s + 0.4, xm, x1s - 0.4]) kit.block('paint', [x - 0.06, 0.02, zc - 0.76], [x + 0.06, 0.1, zc + 0.76], { color: 0x2a2d31 });
  kit.cyl(o.evapMat || 'rubber', 0.42, len, [xm, 0.62, zE], { axis: 'x', color: o.evapCol, seg: 20, open: true });
  kit.cyl('paint', 0.38, len, [xm, 0.62, zC], { axis: 'x', color: o.condCol, seg: 20, open: true });
  for (const [z, r] of [[zE, 0.44], [zC, 0.4]]) {
    kit.cyl('paint', r, 0.16, [x0s - 0.08, 0.62, z], { axis: 'x', color: 0x56606a, seg: 20 });
    kit.cyl('paint', r, 0.1, [x1s + 0.05, 0.62, z], { axis: 'x', color: 0x56606a, seg: 20 });
    for (const x of [x0s + 0.5, x1s - 0.5]) kit.block('paint', [x - 0.08, 0.12, z - r * 0.75], [x + 0.08, 0.42, z + r * 0.75], { color: 0x2a2d31 });
  }
  // Verdichter + Motor
  kit.block('paint', [xm - 1.0, 1.0, zc - 0.32], [xm + 0.9, 1.13, zc + 0.32], { color: 0x2a2d31 });
  kit.cyl('paint', 0.34, 1.5, [xm - 0.25, 1.47, zc], { axis: 'x', color: o.compCol, seg: 16 });
  kit.cyl('paint', 0.3, 0.9, [xm + 0.95, 1.43, zc], { axis: 'x', color: 0x30343a, seg: 16 });
  kit.cyl('paint', 0.22, 0.3, [xm - 1.15, 1.47, zc], { axis: 'x', color: o.compCol, seg: 14 });
  kit.block('paint', [xm + 0.75, 1.73, zc - 0.15], [xm + 1.1, 1.92, zc + 0.15], { color: 0x30343a });
  kit.pipe('metal', 0.1, [[xm - 0.55, 1.75, zc - 0.05], [xm - 0.55, 1.9, zc - 0.45], [xm - 0.55, 0.98, zC]], { color: 0x8a9096, seg: 10 });
  kit.pipe('metal', 0.12, [[xm - 1.45, 1.0, zE], [xm - 1.45, 1.47, zE], [xm - 1.45, 1.47, zc]], { color: 0x8a9096, seg: 10 });
  kit.cyl('paint', 0.14, 0.7, [x1s - 0.35, 1.37, zC], { color: o.condCol, seg: 12 });
  kit.cable('metal', 0.018, [[x0s + 0.4, 1.0, zE - 0.15], [x0s + 0.3, 1.3, zc], [x0s + 0.4, 0.98, zC + 0.12]], { color: 0xb87333, radial: 5, seg: 8 });
  // Schaltschrank mit HMI am Ostende (Front nach Osten zum Gang)
  cab(kit, xE - 0.175, zc, 0.9, 0.35, 1.97, HP, { tile: o.panelTile, color: 0xdfe2e5, plinth: 0.12 });
  for (let i = 0; i < 3; i++) {
    const q = tpx(20 + i * 14, 186, 128, 256, 0.9, 1.97, 0.12);
    o.leds.push({ p: frontPt(xE - 0.175, zc, 0.35, HP, q[0], q[1]), c: i === 2 ? 0xffb000 : 0x3cff6e, m: i === 1 ? 1 : 0, s: 0.009 });
  }
  kit.collider([xW - 0.12, zc - 0.95], [xE, zc + 0.95]);
  // Wasseranschlüsse
  const xr = x0s - 0.08, rB = 0.11, yN = 0.92;
  const [eIn, eOut] = o.colE, [cIn, cOut] = o.colC;
  const mE = o.mE, mC = o.mC;
  P(rB, [[mE.ret[0], mE.ret[1], zc + 0.25], [mE.ret[0], mE.ret[1] - mE.drop, zc + 0.25], [xr, mE.ret[1] - mE.drop, zc + 0.25], [xr, yN, zc + 0.25]], eIn);
  P(rB, [[xr, yN, zc + 0.65], [xr, mE.sup[1], zc + 0.65], [mE.sup[0], mE.sup[1], zc + 0.65]], eOut);
  P(rB, [[mC.in[0], mC.in[1], zc - 0.25], [mC.in[0], mC.in[1] - mC.drop, zc - 0.25], [xr, mC.in[1] - mC.drop, zc - 0.25], [xr, yN, zc - 0.25]], cIn);
  P(rB, [[xr, yN, zc - 0.65], [xr, mC.out[1], zc - 0.65], [mC.out[0], mC.out[1], zc - 0.65]], cOut);
  for (const dz of [0.25, 0.65, -0.25, -0.65]) valve(kit, [xr, 1.75, zc + dz], 'y', rB, { hw: [1, 0, 0], wheel: dz > 0 ? 0x2d7dd2 : 0x2e8b3a });
  gauge(kit, [xr + 0.13, 1.35, zc + 0.65], HP);
  gauge(kit, [xr + 0.13, 1.35, zc + 0.25], HP);
}

/** Kreiselpumpe auf Sockel: Spiralgehäuse bei xv, Motor in Richtung dir (+1 / -1) */
function pump(kit, xv, zp, dir, col) {
  const X = (s) => xv + dir * s;
  const BX = (s0, s1, y0, y1, z0, z1, c) => kit.block('paint', [Math.min(X(s0), X(s1)), y0, zp + z0], [Math.max(X(s0), X(s1)), y1, zp + z1], { color: c });
  BX(-0.35, 1.85, 0, 0.12, -0.42, 0.42, 0x9a9c9e);
  BX(-0.3, 1.8, 0.12, 0.22, -0.34, 0.34, 0x2a2d31);
  BX(-0.12, 0.12, 0.22, 0.42, -0.14, 0.14, col);
  kit.cyl('paint', 0.3, 0.3, [X(0), 0.62, zp], { axis: 'x', color: col, seg: 16 });
  kit.cyl('paint', 0.11, 0.28, [X(0.29), 0.62, zp], { axis: 'x', color: col, seg: 10 });
  BX(0.43, 0.65, 0.42, 0.82, -0.14, 0.14, 0xf2c200);
  kit.cyl('paint', 0.26, 0.9, [X(1.1), 0.62, zp], { axis: 'x', color: 0x3d4247, seg: 14 });
  BX(0.75, 1.45, 0.22, 0.38, -0.2, 0.2, 0x3d4247);
  kit.cyl('paint', 0.24, 0.16, [X(1.63), 0.62, zp], { axis: 'x', color: 0x26292d, seg: 14 });
  BX(0.95, 1.2, 0.86, 1.0, -0.12, 0.12, 0x3d4247);
  kit.cyl('metal', 0.1, 0.35, [X(-0.32), 0.62, zp], { axis: 'x', color: col, seg: 10 });
  kit.cyl('metal', 0.09, 0.15, [X(0), 0.98, zp], { color: col, seg: 10 });
  kit.collider([Math.min(X(-0.35), X(1.85)), zp - 0.42], [Math.max(X(-0.35), X(1.85)), zp + 0.42]);
}

/** Plattenwärmetauscher (Platten entlang z), Gestellplatte im Norden bei zf */
function hexUnit(kit, zf) {
  const xc = 61.0;
  kit.block('paint', [60.35, 0, zf], [61.65, 2.5, zf + 0.12], { color: 0x2e5d8c });
  kit.box('metal', [1.1, 2.1, 1.5], [xc, 1.3, zf + 0.87], { color: 0xffffff, faces: { px: 'cool_hex', nx: 'cool_hex' } });
  kit.block('paint', [60.35, 0.1, zf + 1.62], [61.65, 2.5, zf + 1.74], { color: 0x2e5d8c });
  kit.block('paint', [60.85, 0, zf + 2.3], [61.15, 2.62, zf + 2.45], { color: 0x2e5d8c });
  kit.block('metal', [60.94, 2.5, zf], [61.06, 2.62, zf + 2.45], { color: 0x9aa1a8 });
  kit.block('metal', [60.94, 0.1, zf + 0.12], [61.06, 0.2, zf + 2.3], { color: 0x9aa1a8 });
  for (const [x, y] of [[60.4, 0.35], [61.6, 0.35], [60.4, 2.25], [61.6, 2.25]]) kit.cyl('metal', 0.022, 1.95, [x, y, zf + 0.85], { axis: 'z', color: 0xb0b6bc, seg: 6 });
  for (const [x, y] of [[60.65, 2.05], [60.65, 0.6], [61.35, 0.6], [61.35, 2.05]]) kit.cyl('metal', 0.1, 0.24, [x, y, zf - 0.12], { axis: 'z', color: 0x8a9096, seg: 10 });
  kit.collider([60.3, zf - 0.25], [61.7, zf + 2.45]);
}

/** Stehender Pufferspeicher mit Klöpperböden, Isolierung (Alu-Mantel) */
function tank(kit, x, z, r, y0, y1, label) {
  const { THREE } = kit;
  for (const [dx, dz] of [[0.75, 0.75], [-0.75, 0.75], [0.75, -0.75], [-0.75, -0.75]]) {
    kit.block('paint', [x + dx - 0.08, 0, z + dz - 0.08], [x + dx + 0.08, y0 + 0.05, z + dz + 0.08], { color: 0x3a3d42 });
  }
  kit.cyl('metal', r, y1 - y0, [x, (y0 + y1) / 2, z], { color: 0xc9ced3, seg: 28, open: true });
  for (let k = 1; k < 5; k++) kit.cyl('metal', r + 0.006, 0.025, [x, y0 + (y1 - y0) * k / 5, z], { color: 0x8a9096, seg: 28, open: true });
  const top = [], bot = [];
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * HP; top.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r * 0.3)); }
  for (let i = 0; i <= 6; i++) { const a = -HP + (i / 6) * HP; bot.push(new THREE.Vector2(Math.max(0.001, Math.cos(a) * r), Math.sin(a) * r * 0.3)); }
  const gT = new THREE.LatheGeometry(top, 28), gB = new THREE.LatheGeometry(bot, 28);
  kit.geometry('metal', gT, { position: [x, y1, z], color: 0xc9ced3 });
  kit.geometry('metal', gB, { position: [x, y0, z], color: 0xc9ced3 });
  gT.dispose(); gB.dispose();
  kit.cyl('metal', 0.32, 0.1, [x - r - 0.03, 1.3, z], { axis: 'x', color: 0xb0b6bc, seg: 14 });
  for (const y of [2.6, 4.0, 5.2]) gauge(kit, [x - r, y, z + 0.25], -HP);
  kit.sign(label, [x - r - 0.012, 2.1, z], -HP, { w: 1.4, h: 0.2, style: 'label' });
  kit.collider([x - r, z - r], [x + r, z + r]);
}

// ---------------------------------------------------------------------------
// Kältezentrale (x 50..64, z -36..15, offen bis zum Dach 9 m)
// ---------------------------------------------------------------------------
function buildPlant(kit) {
  const { COLORS: C, THREE } = kit;
  kit.zone('chiller');
  const P = pipeFn(kit);
  const leds = [];
  const rM = 0.25, rG = 0.22;

  // ---- 3 Kältemaschinen (Westband) -----------------------------------------
  const zcs = [-32.6, -28.6, -24.6];
  zcs.forEach((zc, i) => {
    unit(kit, zc, { xE: 55.9, evapCol: 0x1d1f22, condCol: 0x4d6f8f, compCol: 0x3d6e9e, panelTile: 'cool_hmi',
      mE: { sup: [51.5, 5.6], ret: [52.4, 5.6], drop: 0.6 }, mC: { in: [52.4, 6.8], out: [51.5, 6.8], drop: 0.5 },
      colE: [C.chwReturn, C.chwSupply], colC: [C.glycol, C.glycol], leds });
    kit.sign({ de: `Kältemaschine KM ${i + 1} · 2,5 MW`, en: `Chiller CH ${i + 1} · 2.5 MW` }, [55.912, 2.2, zc], HP, { w: 0.9, h: 0.16, style: 'label' });
  });

  // ---- KW-Kreis: Rücklauf -> Pumpen -> Sammler -> Maschinen/WT -> Vorlauf ---
  P(0.2, [[50.0, 3.4, -20.15], [50.5, 3.4, -20.15], [50.5, 2.9, -20.15], [50.5, 2.9, -18.6], [50.5, 0.62, -18.6], [50.5, 0.62, -11.2]], C.chwReturn);
  P(rM, [[51.45, 2.2, -11.6], [51.45, 2.2, -18.9], [51.45, 4.9, -18.9], [52.4, 4.9, -18.9], [52.4, 5.6, -18.9], [52.4, 5.6, -34.2]], C.chwReturn, { caps: true });
  P(rM, [[51.5, 5.6, -34.25], [51.5, 5.6, -7.0], [60.0, 5.6, -7.0], [60.0, 5.6, -4.0], [60.35, 5.6, -4.0]], C.chwSupply, { caps: true });
  P(0.2, [[60.0, 5.6, -4.0], [60.0, 5.6, -0.4], [60.35, 5.6, -0.4]], C.chwSupply);
  P(0.2, [[60.35, 0.9, -4.0], [59.95, 0.9, -4.0], [59.95, 0.9, -2.2]], C.chwSupply);
  P(0.2, [[60.35, 0.9, -0.4], [59.95, 0.9, -0.4], [59.95, 0.9, -2.2]], C.chwSupply);
  P(0.2, [[59.95, 0.9, -2.2], [59.95, 4.3, -2.2], [52.0, 4.3, -2.2], [52.0, 4.3, -19.55], [50.6, 4.3, -19.55], [50.6, 3.4, -19.55], [50.0, 3.4, -19.55]], C.chwSupply);
  // Wärmerückgewinnung: warmer Rücklauf -> Wärmepumpen, abgekühlt zurück
  P(0.15, [[51.45, 2.2, -11.6], [51.45, 2.2, -10.4], [53.5, 2.2, -10.4], [53.5, 3.4, -10.4], [53.5, 3.4, 15.0]], C.chwReturn);
  P(0.15, [[54.3, 3.4, 15.0], [54.3, 3.4, -9.8], [54.3, 2.8, -9.8], [50.5, 2.8, -9.8], [50.5, 0.62, -9.8], [50.5, 0.62, -11.2]], C.chwSupply);

  // ---- KW-Pumpengruppe (3 + 1), Saugseite West, Druckseite in den Sammler ---
  const zps = [-17.6, -15.6, -13.6, -11.6];
  zps.forEach((zp, i) => {
    pump(kit, 51.45, zp, 1, 0x2d6fb0);
    P(0.12, [[50.5, 0.62, zp], [50.96, 0.62, zp]], C.chwReturn);
    P(0.12, [[51.45, 1.05, zp], [51.45, 2.2, zp]], C.chwReturn);
    valve(kit, [50.82, 0.62, zp], 'x', 0.12, { hw: [0, 1, 0] });
    valve(kit, [51.45, 1.55, zp], 'y', 0.12, { hw: [1, 0, 0] });
    kit.cyl('paint', 0.15, 0.16, [51.45, 1.2, zp], { color: 0x3a4f6a, seg: 10 });
    gauge(kit, [51.59, 1.9, zp], HP);
    leds.push({ p: [52.52, 1.02, zp], c: i === 3 ? 0xffb000 : 0x3cff6e, m: 0, s: 0.01 });
  });
  kit.sign({ de: 'KW-Pumpen P1–P4 (3 + 1 Reserve)', en: 'CHW pumps P1–P4 (3 + 1 standby)' }, [52.0, 2.75, -14.6], HP, { w: 2.0, h: 0.22, style: 'label', double: true });
  for (const z of [-15.5, -13.7]) kit.block('metal', [51.993, 2.86, z - 0.006], [52.007, 4.12, z + 0.006], { color: 0x8e959c, ao: false });

  // ---- Freikühlung: 3 Plattenwärmetauscher (Ostband) -------------------------
  const zfs = [-33.3, -29.3, -25.3];
  for (const zf of zfs) {
    hexUnit(kit, zf);
    P(0.1, [[52.4, 5.6, zf - 0.45], [52.4, 4.9, zf - 0.45], [60.65, 4.9, zf - 0.45], [60.65, 2.05, zf - 0.45], [60.65, 2.05, zf - 0.12]], C.chwReturn);
    P(0.1, [[60.65, 0.6, zf - 0.12], [60.65, 0.6, zf - 0.8], [60.65, 4.4, zf - 0.8], [51.5, 4.4, zf - 0.8], [51.5, 5.6, zf - 0.8]], C.chwSupply);
    P(0.1, [[52.4, 6.8, zf - 0.8], [52.4, 6.4, zf - 0.8], [61.35, 6.4, zf - 0.8], [61.35, 0.6, zf - 0.8], [61.35, 0.6, zf - 0.12]], C.glycol);
    P(0.1, [[61.35, 2.05, zf - 0.12], [61.35, 2.05, zf - 0.4], [61.35, 7.3, zf - 0.4], [51.5, 7.3, zf - 0.4], [51.5, 6.8, zf - 0.4]], C.glycol);
    valve(kit, [60.65, 3.2, zf - 0.45], 'y', 0.1, { hw: [-1, 0, 0], wheel: 0xc62828 });
    valve(kit, [60.65, 1.6, zf - 0.8], 'y', 0.1, { hw: [-1, 0, 0], wheel: 0x2d7dd2 });
    valve(kit, [61.35, 3.2, zf - 0.8], 'y', 0.1, { hw: [0, 0, -1], wheel: 0x2e8b3a });
    gauge(kit, [60.52, 2.6, zf - 0.45], -HP);
    gauge(kit, [60.52, 1.2, zf - 0.8], -HP);
  }
  kit.sign({ de: 'Freikühlung · Plattenwärmetauscher WT 1–3', en: 'Free cooling · plate heat exchangers HX 1–3' }, [59.6, 2.9, -29.3], -HP, { w: 2.4, h: 0.24, style: 'label', double: true });
  for (const z of [-30.3, -28.3]) kit.block('metal', [59.593, 3.03, z - 0.006], [59.607, 9.0, z + 0.006], { color: 0x8e959c, ao: false });

  // ---- Glykolkreis: Ostwand (von/zu Rückkühlern) + Pumpen (2 + 1) ------------
  P(rG, [[63.8, 6.0, -15.5], [63.3, 6.0, -15.5], [63.3, 0.62, -15.5], [63.3, 0.62, -19.8]], C.glycol);
  P(rG, [[62.2, 2.0, -15.8], [62.2, 2.0, -20.6], [62.2, 6.8, -20.6], [52.4, 6.8, -20.6], [52.4, 6.8, -34.2]], C.glycol, { caps: true });
  P(rG, [[51.5, 6.8, -34.25], [51.5, 6.8, -21.2], [51.5, 7.6, -21.2], [63.2, 7.6, -21.2], [63.2, 7.6, -16.5], [63.2, 6.0, -16.5], [63.8, 6.0, -16.5]], C.glycol);
  for (const [zp, i] of [[-19.8, 0], [-17.8, 1], [-15.8, 2]]) {
    pump(kit, 62.2, zp, -1, 0x2e8b57);
    P(0.11, [[63.3, 0.62, zp], [62.7, 0.62, zp]], C.glycol);
    P(0.11, [[62.2, 1.05, zp], [62.2, 2.0, zp]], C.glycol);
    valve(kit, [62.9, 0.62, zp], 'x', 0.11, { hw: [0, 1, 0], wheel: 0x2e8b3a });
    valve(kit, [62.2, 1.5, zp], 'y', 0.11, { hw: [-1, 0, 0], wheel: 0x2e8b3a });
    gauge(kit, [62.07, 1.85, zp], -HP);
    leds.push({ p: [61.125, 1.02, zp], c: i === 2 ? 0xffb000 : 0x3cff6e, m: 0, s: 0.01 });
  }
  kit.sign({ de: 'Glykolpumpen P5–P7 (2 + 1 Reserve)', en: 'Glycol pumps P5–P7 (2 + 1 standby)' }, [63.79, 2.6, -17.8], -HP, { w: 2.2, h: 0.24, style: 'label' });
  kit.sign({ de: 'Glykol von/zu den Rückkühlern (Dach/Außen)', en: 'Glycol from/to dry coolers (outside)' }, [63.79, 5.2, -16.0], -HP, { w: 2.6, h: 0.26, style: 'label' });
  for (const z of [-16.5, -15.5]) kit.cyl('paint', 0.3, 0.05, [63.775, 6.0, z], { axis: 'x', color: 0xc0392b, seg: 14 });

  // ---- Pufferspeicher (2 × Ø 2,6 m, 6,5 m hoch) -----------------------------
  tank(kit, 61.6, -4.0, 1.3, 0.55, 6.45, { de: 'Pufferspeicher 1 · 32 m³', en: 'Buffer tank 1 · 32 m³' });
  tank(kit, 61.6, -0.4, 1.3, 0.55, 6.45, { de: 'Pufferspeicher 2 · 32 m³', en: 'Buffer tank 2 · 32 m³' });
  for (const z of [-4.0, -0.4]) {
    kit.cyl('metal', 0.24, 0.2, [60.3, 5.6, z], { axis: 'x', color: 0x8a9096, seg: 12 });
    kit.cyl('metal', 0.24, 0.2, [60.3, 0.9, z], { axis: 'x', color: 0x8a9096, seg: 12 });
    valve(kit, [60.12, 0.9, z], 'x', 0.2, { hw: [0, 1, 0], wheel: 0x2d7dd2 });
  }

  // ---- Druckhaltung / Ausdehnungsgefäße ----------------------------------------
  for (const z of [-7.4, -6.4]) {
    kit.cyl('paint', 0.38, 1.1, [51.0, 0.85, z], { color: 0xd0302b, seg: 16 });
    const sg = new THREE.SphereGeometry(0.38, 16, 6, 0, PI * 2, 0, HP);
    kit.geometry('paint', sg, { position: [51.0, 1.4, z], scale: [1, 0.45, 1], color: 0xd0302b }); sg.dispose();
    for (const [dx, dz] of [[0.25, 0.25], [-0.25, 0.25], [0.25, -0.25], [-0.25, -0.25]]) kit.block('paint', [51.0 + dx - 0.03, 0, z + dz - 0.03], [51.0 + dx + 0.03, 0.32, z + dz + 0.03], { color: 0x2a2d31 });
    kit.collider([50.6, z - 0.4], [51.4, z + 0.4]);
  }
  P(0.04, [[51.0, 0.3, -6.4], [51.0, 0.15, -6.4], [51.0, 0.15, -10.9], [50.5, 0.15, -10.9], [50.5, 0.45, -10.9]], C.chwReturn);
  kit.sign({ de: 'Druckhaltung · Ausdehnungsgefäße', en: 'Pressurisation · expansion vessels' }, [50.137, 2.2, -6.9], HP, { w: 1.8, h: 0.2, style: 'label' });

  // ---- Wasseraufbereitung (Enthärtung, Dosierung, Teilstromfilter) -----------
  kit.block('paint', [50.6, 0, -5.8], [53.2, 0.12, -2.8], { color: 0x3a3d42 });
  for (const x of [51.0, 51.5]) {
    kit.cyl('plastic', 0.2, 1.5, [x, 0.87, -5.35], { color: 0x2d5f9a, seg: 14 });
    kit.cyl('plastic', 0.12, 0.16, [x, 1.7, -5.35], { color: 0x1f2124, seg: 10 });
  }
  kit.cyl('plastic', 0.3, 1.0, [52.6, 0.62, -5.3], { color: 0xe8e8e8, seg: 16 });
  kit.cyl('metal', 0.18, 1.1, [51.0, 0.67, -3.4], { color: 0xb0b6bc, seg: 12 });
  for (const x of [52.3, 52.75]) {
    kit.cyl('plastic', 0.16, 0.7, [x, 0.47, -3.2], { color: 0xf0f0ea, seg: 12 });
    kit.block('plastic', [x - 0.08, 0.82, -3.28], [x + 0.08, 0.98, -3.12], { color: 0x2d7dd2 });
  }
  kit.block('metal', [53.0, 0.12, -4.62], [53.05, 1.75, -4.58], { color: 0x8e959c });
  kit.block('metal', [53.0, 0.12, -4.02], [53.05, 1.75, -3.98], { color: 0x8e959c });
  kit.box('paint', [0.6, 0.6, 0.08], [53.1, 1.42, -4.3], { rotY: HP, color: 0xffffff, faces: { pz: 'cool_wt' }, ao: false });
  for (let i = 0; i < 4; i++) leds.push({ p: [53.147, 1.42 + 0.3 - 0.6 * (88 / 128), -4.3 - (-0.3 + 0.6 * (22 + i * 26) / 128)], c: i === 2 ? 0xffb000 : 0x3cff6e, m: i === 3 ? 1 : 0, s: 0.009 });
  kit.pipe('metal', 0.03, [[51.0, 1.62, -5.35], [51.0, 1.95, -5.35], [51.5, 1.95, -5.35], [51.5, 1.62, -5.35]], { color: 0x8a9096, seg: 6 });
  kit.pipe('metal', 0.03, [[51.5, 1.95, -5.35], [51.5, 1.95, -3.4], [51.0, 1.95, -3.4], [51.0, 1.22, -3.4]], { color: 0x8a9096, seg: 6 });
  kit.pipe('metal', 0.02, [[52.3, 0.98, -3.2], [52.3, 1.4, -3.2], [52.75, 1.4, -3.2], [52.75, 0.98, -3.2]], { color: 0xdddddd, seg: 6 });
  kit.collider([50.6, -5.8], [53.2, -2.8]);
  kit.sign({ de: 'Wasseraufbereitung · Enthärtung · Dosierung', en: 'Water treatment · softening · dosing' }, [53.14, 2.0, -4.3], HP, { w: 1.6, h: 0.18, style: 'label' });

  // ---- GLT-Schrank (BMS) am Westeingang, Schaltanlage Kälte an der Ostwand --
  cab(kit, 50.35, -22.75, 1.0, 0.4, 2.0, HP, { tile: 'cool_cab' });
  kit.screen([0.84, 0.5], [50.562, 1.6, -22.75], HP, drawBms, { px: [336, 200], fps: 2 });
  kit.sign({ de: 'Gebäudeleittechnik (GLT) · Kälte', en: 'Building management system (BMS) · cooling' }, [50.57, 2.15, -22.75], HP, { w: 1.0, h: 0.15, style: 'label' });
  for (const z of [2.4, 3.2, 4.0, 4.8]) {
    cab(kit, 63.45, z, 0.8, 0.6, 2.0, -HP, { tile: 'cool_cab' });
    for (const py of [28, 98]) { const q = tpx(92, py, 128, 256, 0.8, 2.0); leds.push({ p: frontPt(63.45, z, 0.6, -HP, q[0], q[1]), c: 0x3cff6e, m: 0, s: 0.009 }); }
  }
  kit.sign({ de: 'Schaltanlage Kälte · Frequenzumrichter', en: 'Cooling switchboard · variable speed drives' }, [63.14, 2.15, 3.6], -HP, { w: 2.4, h: 0.18, style: 'label' });

  // ---- Rohrabhängungen, Beleuchtung, Gaswarner, Schilder -------------------------
  for (const z of [-31.0, -27.0, -22.5, -16.0, -12.0, -8.5]) {
    trapeze(kit, [51.1, z], [52.8, z], 5.33, 9.0, true);
    if (z < -20) trapeze(kit, [51.1, z], [52.8, z], 6.56, 9.0, true);
  }
  for (const x of [55.0, 58.0]) { trapeze(kit, [x, -7.25], [x, -6.75], 5.33, 9.0, false); trapeze(kit, [x, -2.45], [x, -1.95], 4.08, 9.0, false); }
  for (const x of [56.0, 59.0]) { trapeze(kit, [x, -20.85], [x, -20.35], 6.56, 9.0, false); trapeze(kit, [x, -21.45], [x, -20.95], 7.36, 9.0, false); }
  trapeze(kit, [62.9, -18.9], [63.5, -18.9], 7.36, 9.0, true);
  // Rohrbrücke: Längsträger auf den Traversen (Ebene KW y≈5,3 / Ebene Glykol y≈6,5)
  for (const x of [51.11, 52.79]) {
    kit.block('metal', [x - 0.03, 5.28, -33.8], [x + 0.03, 5.33, -7.6], { color: 0x7d838a, ao: false });
    kit.block('metal', [x - 0.03, 6.51, -33.8], [x + 0.03, 6.56, -20.2], { color: 0x7d838a, ao: false });
  }
  for (const z of [-33, -27, -21, -15, -9, -3, 3, 9]) highbay(kit, 57.8, z);
  for (const z of [-30, -18, -6, 6]) highbay(kit, 53.2, z);
  for (const z of [-31, -19, -10, 8]) highbay(kit, 61.8, z);
  for (const x of [52.0, 61.0]) {
    kit.box('plastic', [0.16, 0.2, 0.07], [x, 0.45, -35.765], { color: 0xf2c200, ao: false });
    leds.push({ p: [x, 0.5, -35.725], c: 0x3cff6e, m: 1, s: 0.01 });
  }
  kit.sign({ de: 'Kältezentrale · 3 × 2,5 MW + Freikühlung', en: 'Chiller plant · 3 × 2.5 MW + free cooling' }, [57.0, 5.6, -35.79], 0, { w: 4.2, h: 0.5, style: 'dark' });
  kit.sign({ de: 'Achtung Kältemittel – Gaswarnanlage', en: 'Caution: refrigerant – gas detection' }, [53.3, 2.6, -35.79], 0, { w: 2.1, h: 0.3, style: 'warn' });
  kit.sign({ de: 'Gehörschutz benutzen', en: 'Wear hearing protection' }, [50.137, 1.7, -16.8], HP, { w: 1.2, h: 0.32, style: 'mandatory' });
  kit.sign({ de: 'Kaltwasser-Vorlauf 20 °C', en: 'Chilled water supply 20 °C' }, [57.8, 5.12, -7.0], 0, { w: 1.7, h: 0.22, style: 'cold', double: true });
  kit.sign({ de: 'KW-Vorlauf → Nordflur / Datenhallen', en: 'CHW supply → north corridor / halls' }, [57.0, 3.85, -2.2], 0, { w: 2.2, h: 0.22, style: 'cold', double: true });
  kit.sign({ de: 'Kaltwasser-Rücklauf 30 °C', en: 'Chilled water return 30 °C' }, [57.8, 4.47, -33.75], 0, { w: 1.7, h: 0.22, style: 'hot', double: true });
  kit.sign({ de: 'Glykol → Verflüssiger / Wärmetauscher', en: 'Glycol → condensers / heat exchangers' }, [57.8, 6.36, -20.6], 0, { w: 2.4, h: 0.26, style: 'label', double: true });
  kit.leds(leds);

  // ---- Hotspots, Anker, Teleportziel -----------------------------------------
  kit.hotspot('cool.overview', [57.8, 2.2, -20.4], {});
  kit.hotspot('cool.chiller', [56.25, 1.7, -28.6], { box: [50.7, 0, -29.55, 55.9, 2.0, -27.65] });
  kit.hotspot('cool.freeCooling', [59.95, 1.6, -27.9], { box: [60.35, 0, -29.3, 61.65, 2.62, -26.85] });
  kit.hotspot('cool.pumps', [54.0, 1.4, -14.6], { box: [51.1, 0, -18.02, 53.3, 1.3, -11.18] });
  kit.hotspot('cool.buffer', [59.45, 2.4, -4.0], { box: [60.3, 0, -5.3, 62.9, 6.85, 0.9] });
  kit.hotspot('cool.water', [53.55, 1.5, -3.6], { box: [50.6, 0, -5.8, 53.2, 1.9, -2.8] });
  kit.anchor('cool.chiller', [55.92, 1.6, -28.6]);
  kit.anchor('cool.hex', [60.33, 1.6, -28.0]);
  kit.anchor('cool.pumps', [53.35, 0.9, -14.6]);
  kit.anchor('cool.buffer', [60.28, 3.0, -4.0]);
  kit.location('cool_plant', { de: 'Kältezentrale', en: 'Chiller plant' }, [57.8, -20.4], [53.0, -28.6], 'cooling');
}

// ---------------------------------------------------------------------------
// Galerie-Geometrie: wS = Richtung vom Kühlregister zum begehbaren Streifen
// ---------------------------------------------------------------------------
function galGeom(g) {
  const wS = Math.sign((g.walk[0] + g.walk[1]) / 2 - g.coilX);
  const cX = g.coilX;
  return {
    wS, cX, fX: g.fanX, dir: g.dir,
    xr: cX + wS * 0.55,          // Steigleitungen (am Rand des Gangs)
    xs: cX + wS * 1.15,          // Vorlauf-Durchführung durch die Flurwand
    xh: cX + wS * 0.33,          // Sammler unter der Kondensatwanne
    wallX: (wS < 0 ? Math.min(...g.walk) : Math.max(...g.walk)) - wS * 0.125,
  };
}

// ---------------------------------------------------------------------------
// Kaltwasserverteilung im Nordflur (ROUTES.chwCorrN) inkl. Abgänge
// ---------------------------------------------------------------------------
function buildCorridor(kit) {
  const { COLORS: C, L } = kit;
  const R = L.ROUTES.chwCorrN;
  const y = R.y, zS = R.zSupply, zR = R.zReturn, r = R.r;
  const P = pipeFn(kit);
  kit.zone('corridors');
  const G = Object.values(L.GALLERIES).map(galGeom);
  const W1 = galGeom(L.GALLERIES.galW1);
  // Vorlauf: Kältezentrale (Wand x=50) -> nach Westen -> Galerie W1
  P(r, [[50.0, y, zS], [W1.xs, y, zS], [W1.xs, y, -19.0]], C.chwSupply);
  // Rücklauf: Galerie W1 -> nach Osten -> Kältezentrale
  P(r, [[W1.xr, 3.95, -19.0], [W1.xr, 3.95, zR], [W1.xr, y, zR], [50.0, y, zR]], C.chwReturn);
  for (const g of G) {
    if (g === G[0]) continue;   // galW1 bereits in den Hauptleitungen
    P(0.1, [[g.xs, y, zS], [g.xs, y, -19.0]], C.chwSupply);
    P(0.1, [[g.xr, 3.95, -19.0], [g.xr, 3.95, zR], [g.xr, y, zR]], C.chwReturn);
  }
  // Facility Water für Halle 2 (Übergabe an der Hallenwand)
  const fS = L.HALL2.fwsSupply, fR = L.HALL2.fwsReturn;
  P(0.15, [[fS[0], y, zS], [fS[0], fS[1], fS[2]]], C.chwSupply);
  P(0.15, [[fR[0], fR[1], fR[2]], [fR[0], y, -19.2], [fR[0], 3.95, -19.2], [fR[0], 3.95, zR], [fR[0], y, zR]], C.chwReturn);
  // Abhängungen ca. alle 3 m (nicht an Abgängen / Stromschienen)
  const avoid = [-27, -25, 25, 27, fS[0], fR[0]];
  for (const g of G) avoid.push(g.xs, g.xr);
  for (let x = 48.5; x > -48.6; x -= 3) {
    if (avoid.some(a => Math.abs(a - x) < 0.5)) continue;
    kit.block('metal', [x - 0.025, y - r - 0.06, -20.47], [x + 0.025, y - r - 0.01, -19.23], { color: 0x8e959c, ao: false });
    for (const z of [-20.44, -19.26]) kit.block('metal', [x - 0.007, y - r - 0.01, z - 0.007], [x + 0.007, 4.6, z + 0.007], { color: 0x8e959c, ao: false, skip: ['py', 'ny'] });
    for (const z of [zS, zR]) kit.cyl('metal', r + 0.012, 0.04, [x, y, z], { axis: 'x', color: 0xb0b6bc, seg: 10, open: true });
  }
  // Rohrkennzeichnung an der Südwand des Flurs (Blick nach Süden: Westen = rechts)
  for (const x of [38, 12, -12, -40]) {
    kit.sign({ de: 'Kaltwasser-Vorlauf 20 °C  →', en: 'Chilled water supply 20 °C  →' }, [x, 2.85, -19.136], PI, { w: 1.8, h: 0.2, style: 'cold' });
    kit.sign({ de: 'Kaltwasser-Rücklauf 30 °C  ←', en: 'Chilled water return 30 °C  ←' }, [x, 2.6, -19.136], PI, { w: 1.8, h: 0.2, style: 'hot' });
  }
  kit.hotspot('cool.pipes', [-20.0, 2.75, -20.6], { box: [-24.0, y - r - 0.02, zR - r - 0.02, -16.0, y + r + 0.02, zS + r + 0.02] });
}

// ---------------------------------------------------------------------------
// Klimagalerie: Lüfterwand (Hallenzone), Kühlregister, Filter, Sammler, Licht
// ---------------------------------------------------------------------------
function buildGallery(kit, id, g, fanC, detail) {
  const { COLORS: C } = kit;
  const P = pipeFn(kit);
  const q = galGeom(g);
  const { wS, cX, fX, dir, xr, xs, xh, wallX } = q;
  const Z0 = -18.875, Z1 = 14.875, ZL = Z1 - Z0;
  const faceW = wS < 0 ? -HP : HP;          // Blickrichtung zum Gang
  const toCoil = wS < 0 ? HP : -HP;         // Wandschild zeigt zum Register

  // ---- Lüfterwand (in der Hallenzone -> aus der ganzen Halle sichtbar) -------
  kit.zone(g.hall);
  const nZ = 30, cell = 1.1, zA = Z0 + (ZL - nZ * cell) / 2;
  const rows = [0.9, 2.0, 3.1, 4.2];
  const gX = fX + dir * 0.03, rX = fX - dir * 0.07, bX = fX - dir * 0.32;
  for (let i = 0; i < nZ; i++) {
    const zc = zA + cell * (i + 0.5);
    for (const yy of rows) {
      kit.box('cutout', [cell, cell, 0.01], [gX, yy, zc], { rotY: HP, color: 0xffffff, faces: { pz: 'cool_fancell' }, skip: ['px', 'nx', 'py', 'ny', 'nz'], ao: false });
      fanC[g.hall].push([rX, yy, zc]);
    }
  }
  kit.block('paint', [bX - 0.01, 0.35, Z0], [bX + 0.01, 4.75, Z1], { color: 0x16181b, ao: false });
  kit.block('paint', [fX - 0.06, 0, Z0], [fX + 0.06, 0.35, Z1], { color: 0x8c9298, ao: false });
  kit.block('paint', [fX - 0.06, 4.75, Z0], [fX + 0.06, 5.0, Z1], { color: 0x8c9298, ao: false });
  kit.block('paint', [fX - 0.05, 0.35, Z0], [fX + 0.05, 4.75, zA], { color: 0x8c9298, ao: false });
  kit.block('paint', [fX - 0.05, 0.35, zA + nZ * cell], [fX + 0.05, 4.75, Z1], { color: 0x8c9298, ao: false });
  for (let i = 0; i <= nZ; i += 5) {
    const z = zA + cell * i;
    kit.block('paint', [fX - 0.07, 0.35, z - 0.04], [fX + 0.07, 4.75, z + 0.04], { color: 0x6f757c, ao: false });
  }
  const signX = fX + dir * 0.065;
  kit.sign({ de: 'Lüfterwand · Zuluft (EC-Ventilatoren, N+1)', en: 'Fan wall · supply air (EC fans, N+1)' },
    [signX, 4.875, -2.0], dir > 0 ? HP : -HP, { w: 2.6, h: 0.2, style: 'info' });
  if (detail) {
    kit.hotspot('cool.fanWall', [fX + dir * 0.35, 2.0, -2.0], { box: [fX - 0.06, 0, -4.2, fX + 0.06, 4.75, 0.2] });
    kit.anchor('cool.fanW1', [gX, 2.0, -2.0]);
  }

  // ---- Galerie-Zone ----------------------------------------------------------
  kit.zone(id);
  const nM = 15, mL = ZL / nM;
  for (let k = 0; k < nM; k++) {
    const zc = Z0 + mL * (k + 0.5);
    kit.box('metal', [0.4, 4.25, mL - 0.06], [cX, 0.6 + 2.125, zc], { color: 0xffffff, faces: { px: 'cool_coil', nx: 'cool_coil' }, skip: ['ny', 'py'], ao: false });
    if (k < nM - 1) kit.block('metal', [cX - 0.23, 0.4, zc + mL / 2 - 0.03], [cX + 0.23, 4.95, zc + mL / 2 + 0.03], { color: 0x9aa1a8, ao: false });
    const open = (detail && k === 7) || k === 0 || k === nM - 1;   // Endmodule frei (Türbereich)
    if (!open) {
      kit.box('paint', [0.12, 4.15, mL - 0.1], [cX + wS * 0.26, 0.65 + 2.075, zc], { color: 0xffffff,
        faces: { [wS < 0 ? 'nx' : 'px']: 'cool_filter' }, skip: ['ny', wS < 0 ? 'px' : 'nx'], ao: false });
    }
  }
  kit.block('metal', [cX - 0.23, 4.85, Z0], [cX + 0.23, 5.0, Z1], { color: 0x8c9298, ao: false });
  const zT0 = Z0 + 1.275, zT1 = Z1 - 1.275;   // Kondensatwanne/Sammler nicht im Türbereich
  kit.block('metal', [Math.min(cX - wS * 0.2, cX + wS * 0.45), 0.4, zT0], [Math.max(cX - wS * 0.2, cX + wS * 0.45), 0.6, zT1], { color: 0xb8bec4, ao: false });
  kit.block('metal', [Math.min(cX - wS * 0.2, cX + wS * 0.2), 0.4, Z0], [Math.max(cX - wS * 0.2, cX + wS * 0.2), 0.6, zT0], { color: 0xb8bec4, ao: false });
  kit.block('metal', [Math.min(cX - wS * 0.2, cX + wS * 0.2), 0.4, zT1], [Math.max(cX - wS * 0.2, cX + wS * 0.2), 0.6, Z1], { color: 0xb8bec4, ao: false });
  kit.block('metal', [Math.min(cX + 0.2 * -wS, fX), 4.97, Z0], [Math.max(cX + 0.2 * -wS, fX), 5.03, Z1], { color: 0x8c9298, ao: false });
  kit.collider([Math.min(cX + wS * 0.47, fX), zT0], [Math.max(cX + wS * 0.47, fX), zT1]);
  kit.collider([Math.min(cX + wS * 0.2, fX), -19.0], [Math.max(cX + wS * 0.2, fX), zT0]);
  kit.collider([Math.min(cX + wS * 0.2, fX), zT1], [Math.max(cX + wS * 0.2, fX), 15.0]);

  // Sammler + Steigleitungen (Vorlauf blau unten, Rücklauf rot darüber)
  P(0.1, [[xs, 3.4, -19.0], [xs, 3.4, -17.3], [xr, 3.4, -17.3], [xr, 0.12, -17.3], [xh, 0.12, -17.3], [xh, 0.12, zT1 - 0.3]], C.chwSupply, { caps: true });
  P(0.1, [[xh, 0.31, zT1 - 0.3], [xh, 0.31, -16.8], [xr, 0.31, -16.8], [xr, 3.95, -16.8], [xr, 3.95, -19.0]], C.chwReturn, { caps: true });
  valve(kit, [xr, 1.45, -17.3], 'y', 0.1, { hw: [0, 0, 1], wheel: 0x2d7dd2 });
  valve(kit, [xr, 1.45, -16.8], 'y', 0.1, { hw: [0, 0, 1], wheel: 0xc62828 });
  gauge(kit, [xr + wS * 0.12, 1.1, -17.3], faceW);
  gauge(kit, [xr + wS * 0.12, 1.1, -16.8], faceW);
  // Stichleitungen zu den Registermodulen (kurz, unter der Wanne)
  for (let k = 2; k < nM - 1; k += 2) {
    const zc = Z0 + mL * (k + 0.5);
    kit.cyl('metal', 0.035, 0.22, [cX + wS * 0.22, 0.12, zc], { axis: 'x', color: 0x8a9096, seg: 6 });
    kit.cyl('metal', 0.035, 0.22, [cX + wS * 0.22, 0.31, zc + 0.3], { axis: 'x', color: 0x8a9096, seg: 6 });
  }
  // Differenzdruck-Anzeigen der Filter
  for (const z of [-12, 0, 12]) gauge(kit, [cX + wS * 0.335, 1.6, z + 0.6], faceW);

  // Beleuchtung im Gang (Wandleuchten) + Hallenstrahler oben
  for (let z = -16.5; z < 14; z += 4.2) {
    kit.block('metal', [Math.min(wallX, wallX - wS * 0.07), 2.75, z - 0.65], [Math.max(wallX, wallX - wS * 0.07), 2.87, z + 0.65], { color: 0xd8dadc, ao: false });
    kit.block('glow', [Math.min(wallX - wS * 0.071, wallX - wS * 0.075), 2.77, z - 0.6], [Math.max(wallX - wS * 0.071, wallX - wS * 0.075), 2.85, z + 0.6], { color: 0xf4f8ff, ao: false });
  }
  const xMid = (wallX + cX + wS * 0.47) / 2;
  for (const z of [-12, -1, 10]) highbay(kit, xMid, z, 8.3, 9.0);

  // Schilder
  kit.sign({ de: 'Klimagalerie · Rückluftseite\nFilter → Kühlregister → Lüfterwand', en: 'Air gallery · return-air side\nfilters → cooling coil → fan wall' },
    [wallX - wS * 0.012, 1.9, -15.2], toCoil, { w: 1.6, h: 0.42, style: 'info' });
  kit.sign({ de: 'Zuluftkammer – kein Zutritt', en: 'Supply-air plenum – no entry' }, [cX + wS * 0.336, 2.3, 9.0], faceW, { w: 1.6, h: 0.3, style: 'warn' });

  if (detail) {
    kit.sign({ de: 'Filter entnommen: Blick auf das Kühlregister', en: 'Filter removed: view of the cooling coil' }, [cX + wS * 0.336, 4.45, -2.0], faceW, { w: 1.9, h: 0.2, style: 'label' });
    kit.hotspot('cool.coil', [cX + wS * 0.62, 1.9, -2.0], { box: [Math.min(cX - wS * 0.2, cX + wS * 0.47), 0.4, -2.0 - mL / 2, Math.max(cX - wS * 0.2, cX + wS * 0.47), 4.85, -2.0 + mL / 2] });
    kit.anchor('cool.coilW1', [cX + wS * 0.47, 2.0, -2.0]);
    kit.location('cool_galW1', { de: 'Klimagalerie West (Halle 1)', en: 'Air gallery west (Hall 1)' }, [(wallX + cX + wS * 0.47) / 2, -7.0], [cX, -2.0], 'cooling');
  }
}

// ---------------------------------------------------------------------------
// Wärmerückgewinnung (x 50..64, z 19..36, Decke 6 m)
// ---------------------------------------------------------------------------
function buildHeat(kit) {
  const { COLORS: C } = kit;
  const P = pipeFn(kit);
  const leds = [];
  const HS = C.heatReuse, HRc = 0xb8651f;

  // Querung Hauptflur (x 53.5 / 54.3, y 3.4) – Zone Flure
  kit.zone('corridors');
  P(0.15, [[53.5, 3.4, 15.0], [53.5, 3.4, 19.0]], C.chwReturn);
  P(0.15, [[54.3, 3.4, 19.0], [54.3, 3.4, 15.0]], C.chwSupply);
  for (const z of [16.3, 17.7]) trapeze(kit, [53.2, z], [54.6, z], 3.24, 4.0, true);

  kit.zone('heat');
  // Rohrabhängungen (Decke 6 m)
  for (const z of [24.6, 28.2]) { trapeze(kit, [51.2, z], [52.7, z], 3.24, 6.0, true); trapeze(kit, [51.2, z], [52.7, z], 4.44, 6.0, true); }
  for (const x of [55.0, 57.5]) trapeze(kit, [x, 29.3], [x, 30.35], 3.84, 6.0, false);
  // ---- 2 Wärmepumpen (Wasser/Wasser), Front zum Gang -------------------------
  [22.9, 26.4].forEach((zc, i) => {
    unit(kit, zc, { xE: 55.5, evapCol: 0x3d6e9e, evapMat: 'paint', condCol: 0xd9772a, compCol: 0x5a6068, panelTile: 'cool_hp',
      mE: { sup: [51.5, 3.4], ret: [52.4, 3.4], drop: 0.5 }, mC: { in: [52.4, 4.6], out: [51.5, 4.6], drop: 0.5 },
      colE: [C.chwReturn, C.chwSupply], colC: [HRc, HS], leds });
    kit.sign({ de: `Wärmepumpe WP ${i + 1} · 1,2 MW th`, en: `Heat pump HP ${i + 1} · 1.2 MW th` }, [55.512, 2.2, zc], HP, { w: 0.9, h: 0.16, style: 'label' });
  });
  // Quellenseite (warmer KW-Rücklauf aus der Kältezentrale)
  P(0.15, [[53.5, 3.4, 19.0], [53.5, 3.4, 20.2], [52.4, 3.4, 20.2], [52.4, 3.4, 26.65]], C.chwReturn, { caps: true });
  P(0.15, [[51.5, 3.4, 27.05], [51.5, 3.4, 20.6], [51.5, 3.9, 20.6], [54.3, 3.9, 20.6], [54.3, 3.4, 20.6], [54.3, 3.4, 19.0]], C.chwSupply, { caps: true });
  // Heizseite: Wärmepumpen -> Plattenwärmetauscher (Systemtrennung) -> zurück
  P(0.15, [[51.5, 4.6, 22.25], [51.5, 4.6, 30.05], [58.9, 4.6, 30.05], [58.9, 1.8, 30.05], [59.3, 1.8, 30.05]], HS, { caps: true });
  P(0.15, [[59.3, 0.6, 30.05], [58.6, 0.6, 30.05], [58.6, 0.6, 29.5], [58.6, 4.0, 29.5], [52.4, 4.0, 29.5], [52.4, 4.6, 29.5], [52.4, 4.6, 22.65]], HRc, { caps: true });
  // Fernwärmenetz (Südwand): Rücklauf vom Netz -> WT -> Vorlauf ins Netz
  P(0.15, [[60.8, 2.9, 36.0], [60.8, 2.9, 33.2], [58.45, 2.9, 33.2], [58.45, 0.6, 33.2], [58.45, 0.6, 30.65], [59.3, 0.6, 30.65]], HRc);
  P(0.15, [[59.3, 1.8, 30.65], [59.0, 1.8, 30.65], [59.0, 2.3, 30.65], [59.0, 2.3, 34.2], [60.0, 2.3, 34.2], [60.0, 2.9, 34.2], [60.0, 2.9, 36.0]], HS);
  for (const x of [60.0, 60.8]) kit.cyl('paint', 0.26, 0.05, [x, 2.9, 35.775], { axis: 'z', color: 0xc0392b, seg: 14 });
  // Plattenwärmetauscher (Platten entlang x), Anschlüsse auf der Westseite
  kit.block('paint', [59.3, 0, 29.8], [59.45, 2.4, 30.9], { color: 0x2e5d8c });
  kit.box('metal', [1.3, 2.0, 0.84], [60.1, 1.25, 30.35], { color: 0xffffff, faces: { pz: 'cool_hex', nz: 'cool_hex' } });
  kit.block('paint', [60.75, 0.1, 29.8], [60.9, 2.4, 30.9], { color: 0x2e5d8c });
  kit.block('paint', [61.4, 0, 30.2], [61.55, 2.5, 30.5], { color: 0x2e5d8c });
  kit.block('metal', [59.3, 2.4, 30.3], [61.55, 2.5, 30.4], { color: 0x9aa1a8 });
  kit.block('metal', [59.45, 0.1, 30.3], [61.4, 0.2, 30.4], { color: 0x9aa1a8 });
  for (const [z, y] of [[29.86, 0.3], [30.84, 0.3], [29.86, 2.25], [30.84, 2.25]]) kit.cyl('metal', 0.02, 1.75, [60.1, y, z], { axis: 'x', color: 0xb0b6bc, seg: 6 });
  for (const [y, z] of [[1.8, 30.05], [0.6, 30.05], [0.6, 30.65], [1.8, 30.65]]) kit.cyl('metal', 0.1, 0.2, [59.2, y, z], { axis: 'x', color: 0x8a9096, seg: 10 });
  kit.collider([59.15, 29.75], [61.6, 30.95]);
  kit.sign({ de: 'Plattenwärmetauscher · Systemtrennung', en: 'Plate heat exchanger · system separation' }, [59.288, 2.16, 30.35], -HP, { w: 1.0, h: 0.2, style: 'label' });
  // Übergabestation: Regler + Wärmemengenzähler, Stell- und Absperrarmaturen
  cab(kit, 63.45, 31.0, 1.2, 0.6, 2.0, -HP, { tile: 'cool_transfer' });
  for (const [px, col, m] of [[40, 0x3cff6e, 0], [96, 0xffb000, 0], [152, 0xff4030, 0]]) {
    if (col === 0xff4030) continue;
    const q = tpx(px, 318, 192, 384, 1.2, 2.0);
    leds.push({ p: frontPt(63.45, 31.0, 0.6, -HP, q[0], q[1]), c: col, m: col === 0xffb000 ? 1 : m, s: 0.012 });
  }
  kit.cyl('metal', 0.2, 0.36, [59.0, 2.3, 32.4], { axis: 'z', color: 0x7d858d, seg: 14 });
  kit.box('plastic', [0.18, 0.14, 0.08], [59.0, 2.6, 32.4], { rotY: -HP, color: 0xf0f0ea, ao: false });
  leds.push({ p: [58.955, 2.62, 32.4], c: 0x62ffa0, m: 2, s: 0.012 });
  valve(kit, [58.45, 1.6, 33.2], 'y', 0.15, { hw: [1, 0, 0], wheel: 0xf2c200 });
  kit.block('paint', [58.62, 1.47, 33.06], [58.86, 1.73, 33.34], { color: 0x3a3d42 });
  valve(kit, [59.0, 2.3, 31.3], 'z', 0.15, { hw: [0, 1, 0], wheel: 0xc62828 });
  valve(kit, [60.0, 2.9, 35.0], 'z', 0.15, { hw: [0, -1, 0], wheel: 0xc62828 });
  valve(kit, [60.8, 2.9, 35.0], 'z', 0.15, { hw: [0, -1, 0], wheel: 0xc62828 });
  gauge(kit, [58.83, 2.3, 31.8], -HP);
  gauge(kit, [58.28, 1.15, 32.6], -HP);
  gauge(kit, [58.73, 1.8, 29.9], -HP);
  // Schilder
  kit.sign({ de: 'Übergabe Fernwärmenetz', en: 'District heating network handover' }, [63.79, 2.55, 31.0], -HP, { w: 2.4, h: 0.34, style: 'info' });
  kit.sign({ de: 'Fernwärme-Vorlauf 75 °C → Netz', en: 'District heating supply 75 °C → grid' }, [60.3, 3.55, 35.79], PI, { w: 2.4, h: 0.24, style: 'hot' });
  kit.sign({ de: 'Fernwärme-Rücklauf 50 °C ← Netz', en: 'District heating return 50 °C ← grid' }, [60.4, 2.3, 35.79], PI, { w: 2.4, h: 0.24, style: 'label' });
  kit.sign({ de: 'Achtung: heiße Oberflächen', en: 'Caution: hot surfaces' }, [52.6, 2.2, 19.137], 0, { w: 1.6, h: 0.3, style: 'warn' });
  // Live-Anzeige abgegebene Wärme
  kit.block('paint', [59.5, 1.36, 19.125], [61.3, 2.44, 19.131], { color: 0x1d2024, ao: false });
  kit.screen([1.6, 0.9], [60.4, 1.9, 19.137], 0, drawHeat, { px: [400, 225], fps: 1 });
  kit.leds(leds);

  kit.hotspot('cool.heatReuse', [58.0, 1.9, 30.35], { box: [59.15, 0, 29.75, 61.6, 2.5, 30.95] });
  kit.hotspot('cool.heatReuse', [55.95, 1.75, 24.65], { box: [50.7, 0, 21.95, 55.5, 2.0, 27.35] });
  kit.anchor('cool.heatReuse', [59.2, 1.6, 30.35]);
  kit.location('cool_heat', { de: 'Wärmerückgewinnung', en: 'Heat recovery station' }, [57.0, 22.0], [53.0, 24.6], 'cooling');
}

// ---------------------------------------------------------------------------
// Live-Bildschirme
// ---------------------------------------------------------------------------
function nf(v, d, de) { const s = (Number.isFinite(v) ? v : 0).toFixed(d); return de ? s.replace('.', ',') : s; }

function drawBms(c, w, h, t, lang, app) {
  const T = (app && app.telemetry) || {};
  const de = lang !== 'en';
  vgrad(c, 0, 0, w, h, '#0e2234', '#08131d');
  fr(c, 0, 0, w, 24, '#17344f');
  txt(c, de ? 'GLT · Kältezentrale' : 'BMS · chiller plant', 8, 12, 13, '#e8f4ff', 'left', 700);
  const al = (T.alarms || []).length;
  txt(c, al ? `${al} ${de ? 'Alarm(e)' : 'alarm(s)'}` : (de ? 'keine Alarme' : 'no alarms'), w - 8, 12, 11, al ? '#ff6b5a' : '#62ffa0', 'right', 700);
  const fc = Math.max(0, Math.min(100, T.freeCoolingPct ?? 0));
  const nCh = fc >= 95 ? 0 : fc >= 55 ? 1 : 2;
  const rows = [
    [de ? 'Außentemperatur' : 'Outside air', `${nf(T.outsideC, 1, de)} °C`, '#e8f4ff'],
    [de ? 'KW-Vorlauf' : 'CHW supply', `${nf(T.chwSupplyC, 1, de)} °C`, '#7fb8ff'],
    [de ? 'KW-Rücklauf' : 'CHW return', `${nf(T.chwReturnC, 1, de)} °C`, '#ff9a8a'],
    [de ? 'Freikühlung' : 'Free cooling', `${nf(fc, 0, de)} %`, '#62ffa0'],
    ['PUE', nf(T.pue, 2, de), '#ffd27f'],
  ];
  rows.forEach(([k, v, col], i) => { txt(c, k, 10, 40 + i * 19, 12, '#9fc4ee', 'left', 600); txt(c, v, 190, 40 + i * 19, 13, col, 'right', 700, true); });
  fr(c, 10, 140, 180, 8, '#1d3550'); fr(c, 10, 140, 1.8 * fc, 8, '#62ffa0');
  // Anlagenstatus
  const st = (x, y, s, on) => { fr(c, x, y, 58, 22, on ? '#1f5a37' : '#2a3440'); sr(c, x, y, 58, 22, on ? '#62ffa0' : '#55626f', 1.5); txt(c, s, x + 29, y + 11, 10, on ? '#e8fff0' : '#9aa7b4', 'center', 700, true); };
  for (let i = 0; i < 3; i++) st(206, 34 + i * 28, `KM ${i + 1}`, i < nCh);
  for (let i = 0; i < 3; i++) st(270, 34 + i * 28, `WT ${i + 1}`, fc > 5 && i < (fc > 60 ? 3 : 2));
  txt(c, de ? 'Pumpen 3 + 1' : 'Pumps 3 + 1', 206, 130, 11, '#9fc4ee', 'left', 600);
  for (let i = 0; i < 4; i++) dot(c, 300 + i * 9, 130, 3.2, i < 3 ? (Math.sin(t * 6 + i) > -0.8 ? '#62ffa0' : '#2a5') : '#55626f');
  const ph = (t * 0.6) % 1;
  line(c, [[10, 172], [w - 10, 172]], '#2d7dd2', 3); line(c, [[10, 186], [w - 10, 186]], '#d2452d', 3);
  for (let k = 0; k < 6; k++) {
    const xA = 10 + ((k / 6 + ph) % 1) * (w - 20), xB = w - 10 - ((k / 6 + ph) % 1) * (w - 20);
    dot(c, xA, 186, 2.5, '#fff'); dot(c, xB, 172, 2.5, '#fff');
  }
  txt(c, de ? '← Vorlauf zu den Hallen' : '← supply to halls', 12, 162, 9, '#7fb8ff', 'left', 600);
  txt(c, de ? 'Rücklauf aus den Hallen →' : 'return from halls →', w - 12, 196, 9, '#ff9a8a', 'right', 600);
}

function drawHeat(c, w, h, t, lang, app) {
  const T = (app && app.telemetry) || {};
  const de = lang !== 'en';
  vgrad(c, 0, 0, w, h, '#2a1606', '#120a03');
  fr(c, 0, 0, w, 30, '#5a2f0c');
  txt(c, de ? 'Wärmerückgewinnung · Fernwärme' : 'Heat recovery · district heating', 12, 15, 15, '#ffe6c9', 'left', 700);
  const mw = T.heatReuseMW ?? 0;
  const fac = Math.max(0.1, T.facilityMW ?? 15);
  const erf = mw / fac * 100;
  txt(c, de ? 'Abgegebene Wärme' : 'Heat delivered', 14, 50, 13, '#e8b98a', 'left', 600);
  txt(c, `${nf(mw, 2, de)} MW`, 14, 86, 40, '#ffb062', 'left', 800);
  txt(c, `ERF ${nf(erf, 1, de)} %`, 14, 126, 16, '#ffe6c9', 'left', 700);
  txt(c, de ? '(Energy Reuse Factor, EnEfG)' : '(energy reuse factor, EnEfG)', 120, 126, 10, '#c9a27a', 'left', 600);
  const rows = [[de ? 'Vorlauf Netz' : 'Grid supply', '75 °C'], [de ? 'Rücklauf Netz' : 'Grid return', '50 °C'], [de ? 'Quelle (KW-RL)' : 'Source (CHW ret.)', `${nf(T.chwReturnC ?? 30, 1, de)} °C`], ['COP', nf(3.4, 1, de)]];
  rows.forEach(([k, v], i) => { txt(c, k, 250, 52 + i * 22, 12, '#e8b98a', 'left', 600); txt(c, v, w - 12, 52 + i * 22, 13, '#fff1e0', 'right', 700, true); });
  // Verlauf (Sparkline)
  fr(c, 14, 150, w - 28, 50, '#1f1206'); sr(c, 14, 150, w - 28, 50, '#5a2f0c', 1);
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const v = mw * (0.86 + 0.1 * Math.sin((t * 0.15) + i * 0.35) + 0.04 * Math.sin(i * 1.7));
    pts.push([14 + i * (w - 28) / 40, 196 - Math.max(0, Math.min(44, v / Math.max(0.5, mw * 1.2) * 44))]);
  }
  line(c, pts, '#ffb062', 2);
  txt(c, de ? '24 h' : '24 h', w - 18, 160, 9, '#c9a27a', 'right', 600);
  const ph = (t * 0.5) % 1;
  for (let k = 0; k < 5; k++) dot(c, 250 + ((k / 5 + ph) % 1) * (w - 262), 140, 2.6, '#ffb062');
  txt(c, de ? '→ Fernwärmenetz' : '→ district heating grid', w - 12, 128, 10, '#ffd2a6', 'right', 700);
}

// ---------------------------------------------------------------------------
// Einstieg
// ---------------------------------------------------------------------------
export function build(kit) {
  const L = kit.L;
  defineTiles(kit);
  buildPlant(kit);
  buildCorridor(kit);
  const fanC = { hall1: [], hall2: [] };
  for (const [id, g] of Object.entries(L.GALLERIES)) buildGallery(kit, id, g, fanC, id === 'galW1');
  kit.fans(fanC.hall1, 0.48, { rotY: HP, zone: 'hall1', speed: 3.2 });
  kit.fans(fanC.hall2, 0.48, { rotY: HP, zone: 'hall2', speed: 3.2 });
  buildHeat(kit);
}
