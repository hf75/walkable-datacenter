// =============================================================================
// support.js — Räume am Südband (z 19 … 36)                                 [Agent M4]
//   Empfang & Sicherheit (Lobby, Vereinzelungsanlage), Leitwarte (NOC), Integration & Burn-in,
//   Anlieferung (Dock), Ersatzteillager & Datenträgervernichtung, Löschgaszentrale.
// Wände, Türen, Böden, Decken + Licht und Raumschilder baut building.js (Lead).
// Ausnahme: die Vereinzelungsanlage (Tür-Typ 'mantrap') wird hier gebaut (2 animierte Glasflügel).
// =============================================================================

const PI = Math.PI;
const FONT = '"Segoe UI", Roboto, Arial, sans-serif';
const MONO = 'Consolas, "DejaVu Sans Mono", monospace';

export function build(kit) {
  defineTiles(kit);
  buildLobby(kit);
  buildMantrap(kit);
  buildNoc(kit);
  buildStaging(kit);
  buildDock(kit);
  buildStore(kit);
  buildFire(kit);
}

// -----------------------------------------------------------------------------
// Zeichen-Helfer
// -----------------------------------------------------------------------------
function fr(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function sr(c, col, lw, x, y, w, h) { c.strokeStyle = col; c.lineWidth = lw; c.strokeRect(x, y, w, h); }
function txt(c, s, x, y, px, col, align = 'left', mono = false, weight = '600') {
  c.font = `${weight} ${px}px ${mono ? MONO : FONT}`; c.fillStyle = col;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function dot(c, col, x, y, r) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
function hslots(c, col, x, y, w, h, step, sh) { c.fillStyle = col; for (let j = y; j + sh <= y + h + 0.01; j += step) c.fillRect(x, j, w, sh); }
function vslots(c, col, x, y, w, h, step, sw) { c.fillStyle = col; for (let i = x; i + sw <= x + w + 0.01; i += step) c.fillRect(i, y, sw, h); }
function prng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function warnTri(c, x, y, s) {
  c.fillStyle = '#111'; c.beginPath(); c.moveTo(x + s / 2, y); c.lineTo(x + s, y + s * 0.9); c.lineTo(x, y + s * 0.9); c.closePath(); c.fill();
  c.fillStyle = '#f5c400'; c.beginPath(); c.moveTo(x + s / 2, y + s * 0.18); c.lineTo(x + s * 0.86, y + s * 0.8); c.lineTo(x + s * 0.14, y + s * 0.8); c.closePath(); c.fill();
  fr(c, '#111', x + s * 0.46, y + s * 0.36, s * 0.08, s * 0.24); fr(c, '#111', x + s * 0.46, y + s * 0.66, s * 0.08, s * 0.07);
}
function lineChart(c, x, y, w, h, R, col, n = 40) {
  c.strokeStyle = col; c.lineWidth = 1.5; c.beginPath();
  let v = 0.5;
  for (let i = 0; i < n; i++) { v = Math.max(0.08, Math.min(0.92, v + (R() - 0.5) * 0.25)); const px = x + i * w / (n - 1), py = y + h - v * h; if (i) c.lineTo(px, py); else c.moveTo(px, py); }
  c.stroke();
}
function uiFrame(c, w, h, title) {
  fr(c, '#0b1118', 0, 0, w, h); fr(c, '#16222e', 0, 0, w, 14); txt(c, title, 5, 7, 8, '#9fd3ff', 'left', true);
  fr(c, '#1b1d20', 0, h - 3, w, 3);
}

// -----------------------------------------------------------------------------
// Atlas-Kacheln (≈ 1,0 M px²)
// -----------------------------------------------------------------------------
function defineTiles(kit) {
  // ---- 512/448/384 -------------------------------------------------------------
  kit.tile('sup_wrap', 128, 512, (c, w, h) => {
    const R = prng(31);
    fr(c, '#141518', 0, 0, w, h);
    for (let y = 30; y < h - 40; y += 8.6) { fr(c, '#2a2d31', 10, y, w - 20, 7); if (R() < 0.6) dot(c, '#2f6b3f', w - 16, y + 3.5, 1.4); }
    fr(c, '#6a6f75', 0, h - 26, w, 26); vslots(c, '#4a4f55', 4, h - 22, w - 8, 18, 22, 14);
    // Stretchfolie: milchige Bahnen und Glanzlichter
    for (let i = 0; i < 26; i++) {
      c.fillStyle = `rgba(225,232,238,${0.18 + R() * 0.16})`;
      const y = i * 20 - 10; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 26); c.lineTo(w, y + 40); c.lineTo(0, y + 14); c.closePath(); c.fill();
    }
    for (let i = 0; i < 10; i++) fr(c, 'rgba(255,255,255,0.35)', 6 + R() * (w - 12), R() * h, 2, 30 + R() * 60);
    fr(c, '#f4f4f0', 18, 120, 92, 64); for (let k = 0; k < 30; k++) fr(c, '#111', 24 + k * 2.7, 154, k % 3 ? 1.2 : 2, 22);
    txt(c, 'H2 · GPU RACK', 64, 130, 9, '#111', 'center', true); txt(c, 'PO 4711-23', 64, 143, 8, '#333', 'center', true);
    fr(c, '#d0302b', 30, 220, 68, 22); txt(c, 'FRAGILE', 64, 231, 11, '#fff', 'center', false, '800');
  });
  kit.tile('sup_bins_a', 192, 384, (c, w, h) => binsTile(c, w, h, ['HDD 22 TB', 'SSD 7.68 TB', 'E1.S 15 TB', 'U.2 NVMe', 'DIMM 64 GB', 'DIMM 96 GB', 'DIMM 128 GB', 'M.2 BOOT', 'CPU HS', 'TPM 2.0'], 5));
  kit.tile('sup_bins_b', 192, 384, (c, w, h) => binsTile(c, w, h, ['PSU 3 kW', 'PSU 5.5 kW', 'FAN 80 mm', 'FAN 60 mm', 'OSFP 800G', 'QSFP112', 'AOC 3 m', 'DAC 2 m', 'MPO-16', 'LC/LC SM'], 9));
  kit.tile('sup_rackdoor', 96, 384, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    fr(c, '#1a1b1e', 0, 0, w, h);
    c.globalCompositeOperation = 'destination-out';
    let row = 0;
    for (let y = 14; y < h - 12; y += 5.2, row++) for (let x = 10 + (row % 2) * 3; x < w - 10; x += 6) { c.beginPath(); c.arc(x, y, 1.9, 0, 6.2832); c.fill(); }
    c.globalCompositeOperation = 'source-over';
    fr(c, '#3a3f45', w - 9, h / 2 - 30, 4, 60);
  });
  kit.tile('sup_bmz', 224, 320, (c, w, h) => {
    fr(c, '#d9dcdf', 0, 0, w, h); fr(c, '#c62828', 0, 0, w, 30); txt(c, 'BRANDMELDEZENTRALE', w / 2, 15, 13, '#fff', 'center', false, '800');
    fr(c, '#24302a', 14, 40, w - 28, 56); fr(c, '#9fd8a0', 18, 44, w - 36, 48);
    txt(c, 'Normalbetrieb', 24, 56, 11, '#14301a', 'left', true); txt(c, '412 Melder · 0 Alarm', 24, 72, 10, '#14301a', 'left', true); txt(c, '12:04  VESDA OK', 24, 86, 10, '#14301a', 'left', true);
    const L = [['Betrieb', '#39ff79'], ['Feuer', '#3a1a1a'], ['Störung', '#3a3418'], ['Abschaltung', '#3a3418'], ['Prüfung', '#3a3418']];
    L.forEach(([t, col], i) => { dot(c, col, 22, 112 + i * 16, 4.5); txt(c, t, 32, 112 + i * 16, 10, '#222'); });
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { fr(c, '#5d636a', 128 + k * 26, 104 + r * 20, 22, 16); txt(c, '123456789*0#'[r * 3 + k], 139 + k * 26, 112 + r * 20, 10, '#fff', 'center'); }
    fr(c, '#f08c1a', 10, 196, w - 20, 112); txt(c, 'FEUERWEHR-BEDIENFELD', w / 2, 208, 10, '#111', 'center', false, '800');
    const B = ['Akustik ab', 'BMZ rückst.', 'ÜE ab', 'Steuerung ab', 'Löschen ab', 'Prüfen'];
    B.forEach((t, i) => { const x = 18 + (i % 2) * 98, y = 222 + Math.floor(i / 2) * 28; fr(c, '#fff7e8', x, y, 90, 22); dot(c, '#3a3a3a', x + 12, y + 11, 6); txt(c, t, x + 22, y + 11, 9, '#111'); });
  });
  kit.tile('sup_loesch', 224, 320, (c, w, h) => {
    fr(c, '#d9dcdf', 0, 0, w, h); fr(c, '#f5c400', 0, 0, w, 30); txt(c, 'LÖSCHSTEUERZENTRALE', w / 2, 15, 13, '#111', 'center', false, '800');
    txt(c, 'Inertgas IG-55 · 300 bar', w / 2, 42, 10, '#333', 'center');
    const Z = ['Bereich 1 · Datenhalle 1', 'Bereich 2 · Datenhalle 2', 'Bereich 3 · MMR/Kernnetz', 'Bereich 4 · Elektro'];
    Z.forEach((t, i) => { const y = 62 + i * 22; dot(c, '#39ff79', 20, y, 4.5); dot(c, '#3a1a1a', 34, y, 4.5); dot(c, '#3a3418', 48, y, 4.5); txt(c, t, 60, y, 9.5, '#222'); });
    txt(c, 'Bereit  Ausgelöst  Gesperrt', 20, 150, 8, '#555');
    fr(c, '#24302a', 14, 160, w - 28, 34); fr(c, '#9fd8a0', 18, 164, w - 36, 26); txt(c, 'Vorwarnzeit 30 s · bereit', 24, 177, 10, '#14301a', 'left', true);
    dot(c, '#2a2d31', 46, 230, 16); fr(c, '#c9cdd1', 42, 218, 8, 24); txt(c, 'SPERRE', 46, 258, 9, '#222', 'center');
    fr(c, '#f5c400', 104, 206, 104, 96); fr(c, '#d0302b', 116, 218, 80, 60); fr(c, 'rgba(255,255,255,0.35)', 120, 222, 72, 18);
    txt(c, 'HAND-', 156, 288, 9, '#111', 'center', false, '800'); txt(c, 'AUSLÖSUNG', 156, 297, 8, '#111', 'center', false, '800');
  });
  kit.tile('sup_shredder', 160, 256, (c, w, h) => {
    fr(c, '#3a3f45', 0, 0, w, h); fr(c, '#2a2e33', 8, 8, w - 16, 70);
    txt(c, 'SHREDDER', w / 2, 24, 15, '#e6e9ec', 'center', false, '800'); txt(c, 'HDD · SSD · TAPE', w / 2, 42, 10, '#c9cdd1', 'center');
    txt(c, 'DIN 66399  H-5 / E-4', w / 2, 60, 9, '#f5c400', 'center', true);
    fr(c, '#1b1e21', 20, 92, w - 40, 40); txt(c, 'READY', w / 2, 112, 13, '#39ff79', 'center', true);
    dot(c, '#2a9d4a', 40, 160, 11); dot(c, '#c0392b', 80, 160, 11); dot(c, '#f5c400', 120, 160, 15); dot(c, '#d0302b', 120, 160, 10);
    txt(c, 'START   STOP   NOT-AUS', w / 2, 184, 8, '#e6e9ec', 'center');
    hslots(c, '#2a2e33', 14, 200, w - 28, 44, 6, 3);
  });
  // ---- 256/224/192 ------------------------------------------------------------
  kit.tile('sup_locker', 224, 256, (c, w, h) => {
    fr(c, '#8a9098', 0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
      const x = 4 + k * 54, y = 4 + r * 62;
      fr(c, '#d7d2c8', x, y, 52, 60); sr(c, '#9b958b', 1, x + 1, y + 1, 50, 58);
      fr(c, '#1d2024', x + 34, y + 20, 12, 18); dot(c, r * 4 + k === 6 ? '#d0302b' : '#39ff79', x + 40, y + 24, 1.6);
      txt(c, String(r * 4 + k + 1), x + 8, y + 10, 10, '#333');
    }
  });
  kit.tile('sup_dcim', 320, 192, (c, w, h) => {
    const R = prng(5);
    uiFrame(c, w, h, 'DCIM · BMS  —  Kapazität & Umgebung');
    fr(c, '#101a24', 6, 20, 196, 160);
    for (let row = 0; row < 8; row++) for (let k = 0; k < 14; k++) {
      const v = R(); fr(c, v > 0.93 ? '#d0302b' : v > 0.8 ? '#f5c400' : v > 0.12 ? '#2a9d4a' : '#2f3b47', 12 + k * 13.5, 28 + row * 19, 11, 14);
    }
    const g = (x, y, label, val, col) => { fr(c, '#16222e', x, y, 108, 36); txt(c, label, x + 6, y + 10, 8, '#8fb4cc'); txt(c, val, x + 6, y + 26, 14, col, 'left', true, '700'); };
    g(208, 20, 'PUE', '1.17', '#5ee0ff'); g(208, 60, 'IT-Last MW', '12.97', '#39ff79'); g(208, 100, 'Kühlung kW', '1 840', '#2ec4d6');
    fr(c, '#16222e', 208, 140, 108, 40); txt(c, 'Alarm: 0 · Warn: 2', 214, 152, 9, '#ffb020'); txt(c, 'Raumtemp. 24.1 °C', 214, 168, 9, '#cfe8ff');
  });
  kit.tile('sup_baler', 160, 224, (c, w, h) => {
    fr(c, '#e2b631', 0, 0, w, h); fr(c, '#3a3f45', 10, 14, w - 20, 92); fr(c, '#1d2024', 16, 20, w - 32, 80);
    hslots(c, '#3a3f45', 16, 24, w - 32, 72, 10, 2);
    txt(c, 'BALLENPRESSE', w / 2, 122, 12, '#111', 'center', false, '800'); txt(c, 'Karton / Folie', w / 2, 138, 10, '#222', 'center');
    warnTri(c, 16, 150, 30); warnTri(c, 56, 150, 30); dot(c, '#d0302b', 124, 170, 13); dot(c, '#f5c400', 124, 170, 17); dot(c, '#d0302b', 124, 170, 11);
    fr(c, '#3a3f45', 0, h - 22, w, 22);
  });
  kit.tile('sup_mediabin', 128, 192, (c, w, h) => {
    fr(c, '#5d6670', 0, 0, w, h); fr(c, '#4a525b', 0, 0, w, 30); fr(c, '#111', 30, 12, 68, 8);
    fr(c, '#f4f4f0', 14, 60, 100, 52); txt(c, 'DATENTRÄGER', 64, 74, 10, '#111', 'center', false, '800'); txt(c, 'vertraulich', 64, 88, 9, '#c62828', 'center'); txt(c, 'Plombe Nr. 0815', 64, 102, 8, '#333', 'center', true);
    fr(c, '#c9a24a', 54, 124, 20, 24); sr(c, '#8a6d2a', 3, 57, 114, 14, 14);
  });
  kit.tile('sup_degauss', 192, 128, (c, w, h) => {
    fr(c, '#cfd2cc', 0, 0, w, h); fr(c, '#2a2e33', 14, 60, w - 28, 40); fr(c, '#111', 22, 74, w - 44, 10);
    fr(c, '#1d2b3a', 12, 10, 96, 34); txt(c, 'READY 9 000 Oe', 18, 27, 10, '#5ee0ff', 'left', true);
    dot(c, '#2a9d4a', 128, 26, 8); dot(c, '#c0392b', 152, 26, 8); txt(c, 'DEGAUSSER', w / 2, 114, 11, '#222', 'center', false, '800');
  });
  kit.tile('sup_mon_a', 192, 128, (c, w, h) => {
    const R = prng(21); uiFrame(c, w, h, 'Monitoring · Hall 1/2');
    for (let k = 0; k < 4; k++) { const x = 6 + (k % 2) * 92, y = 20 + Math.floor(k / 2) * 52; fr(c, '#101a24', x, y, 88, 48); lineChart(c, x + 3, y + 6, 82, 38, R, ['#5ee0ff', '#39ff79', '#ffb020', '#e07ac0'][k]); }
  });
  kit.tile('sup_mon_b', 192, 128, (c, w, h) => {
    uiFrame(c, w, h, 'Incidents / Tickets');
    const T = [['INC-4711', 'P3', 'Link flap leaf-17', '#ffb020'], ['CHG-2210', 'P4', 'FW update spine', '#5ee0ff'], ['INC-4712', 'P2', 'CDU-07 dT high', '#ff5a4a'], ['REQ-993', 'P4', 'Cross-connect MMR B', '#9fb4c8'], ['INC-4709', 'P4', 'PSU fail rack H1-B12', '#ffb020'], ['CHG-2208', 'P3', 'Patch hosts batch 7', '#5ee0ff']];
    T.forEach(([id, p, t, col], i) => { const y = 24 + i * 16; fr(c, i % 2 ? '#0f1821' : '#131f2a', 4, y - 7, w - 8, 15); txt(c, id, 8, y, 8, col, 'left', true); txt(c, p, 62, y, 8, '#fff', 'left', true); txt(c, t, 80, y, 8, '#cfe8ff', 'left', true); });
  });
  kit.tile('sup_mon_c', 192, 128, (c, w, h) => {
    const R = prng(77); uiFrame(c, w, h, 'Fabric topology');
    const sp = [], lf = [];
    for (let i = 0; i < 4; i++) sp.push([30 + i * 44, 34]);
    for (let i = 0; i < 8; i++) lf.push([14 + i * 23, 92]);
    c.lineWidth = 0.8;
    for (const a of sp) for (const b of lf) { c.strokeStyle = R() < 0.04 ? '#ff5a4a' : 'rgba(94,224,255,0.45)'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    for (const p of sp) { fr(c, '#5ee0ff', p[0] - 8, p[1] - 5, 16, 10); }
    for (const p of lf) { fr(c, '#39ff79', p[0] - 6, p[1] - 4, 12, 8); }
    txt(c, 'SPINE', 6, 22, 7, '#8fb4cc', 'left', true); txt(c, 'LEAF', 6, 110, 7, '#8fb4cc', 'left', true);
  });
  kit.tile('sup_leveler', 256, 192, (c, w, h) => {
    fr(c, '#7d8389', 0, 0, w, h);
    for (let y = 6; y < h; y += 12) for (let x = 4 + ((y / 12) % 2) * 6; x < w; x += 12) { c.save(); c.translate(x, y); c.rotate(((x + y) % 24 ? 0.7 : -0.7)); fr(c, '#a2a8ae', -4, -1.2, 8, 2.4); c.restore(); }
    for (let x = -h; x < w; x += 24) { c.fillStyle = '#f5c400'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 12, 0); c.lineTo(x + 24, 12); c.lineTo(x + 12, 12); c.closePath(); c.fill(); }
    fr(c, '#111', 0, 12, w, 2);
    for (let x = -h; x < w; x += 24) { c.fillStyle = '#f5c400'; c.beginPath(); c.moveTo(x, h - 12); c.lineTo(x + 12, h - 12); c.lineTo(x + 24, h); c.lineTo(x + 12, h); c.closePath(); c.fill(); }
  });
  kit.tile('sup_board', 320, 160, (c, w, h) => {
    fr(c, '#c7c9c4', 0, 0, w, h);
    for (let y = 6; y < h; y += 10) for (let x = 6; x < w; x += 10) dot(c, '#8f928c', x, y, 1.4);
    const tool = (x, y, len, col, head) => { fr(c, col, x, y, 5, len); fr(c, head, x - 3, y + len, 11, 18); };
    for (let i = 0; i < 6; i++) tool(16 + i * 14, 20, 40 + (i % 3) * 8, '#8a9097', ['#d0302b', '#f5c400', '#2d7dd2'][i % 3]);
    c.strokeStyle = '#3a3f45'; c.lineWidth = 5;
    for (let i = 0; i < 3; i++) { const x = 120 + i * 30; c.beginPath(); c.moveTo(x, 20); c.lineTo(x + 8, 70); c.moveTo(x + 16, 20); c.lineTo(x + 8, 70); c.stroke(); }
    fr(c, '#2d7dd2', 214, 20, 80, 40); txt(c, 'Cable tester', 254, 40, 9, '#fff', 'center');
    fr(c, '#3a3f45', 214, 70, 44, 24); txt(c, 'Cleaver', 236, 82, 8, '#fff', 'center');
    fr(c, '#f5c400', 266, 70, 40, 24); txt(c, 'Crimp', 286, 82, 8, '#111', 'center');
    fr(c, '#5d636a', 20, 110, 150, 14); txt(c, 'TORQUE 0.6–5 Nm', 95, 117, 8, '#fff', 'center', true);
    fr(c, '#1565c0', 190, 108, 110, 40); txt(c, 'ESD', 245, 128, 18, '#fff', 'center', false, '800');
  });
  kit.tile('sup_desk', 512, 96, (c, w, h) => {
    fr(c, '#f1f0ec', 0, 0, w, h); fr(c, '#b08a5a', 0, 0, w, 10); fr(c, '#7fc8ff', 0, h - 18, w, 4);
    for (let i = 0; i < 9; i++) fr(c, 'rgba(0,0,0,0.04)', i * 57, 10, 2, h - 28);
    fr(c, '#d6d4ce', 0, h - 14, w, 14);
  });
  // ---- 128er und kleiner --------------------------------------------------------
  kit.tile('sup_esd', 256, 128, (c, w, h) => {
    fr(c, '#3b5a78', 0, 0, w, h); for (let x = 0; x < w; x += 16) fr(c, 'rgba(255,255,255,0.06)', x, 0, 1, h);
    for (let y = 0; y < h; y += 16) fr(c, 'rgba(255,255,255,0.06)', 0, y, w, 1);
    dot(c, '#c9cdd1', 14, 14, 5); dot(c, '#c9cdd1', w - 14, 14, 5); txt(c, 'ESD', w - 30, h - 16, 14, 'rgba(255,255,255,0.5)', 'center', false, '800');
  });
  kit.tile('sup_box', 128, 128, (c, w, h) => {
    fr(c, '#b88a55', 0, 0, w, h); fr(c, '#c99d68', 0, 54, w, 20);
    fr(c, '#f4f4f0', 12, 84, 56, 34); for (let k = 0; k < 16; k++) fr(c, '#111', 16 + k * 3, 100, k % 3 ? 1 : 2, 14);
    txt(c, '↑↑', 100, 98, 18, '#222', 'center', false, '800'); txt(c, 'SERVER', 40, 90, 8, '#111', 'center', true);
  });
  kit.tile('sup_spool', 128, 128, (c, w, h) => {
    fr(c, '#b08a5a', 0, 0, w, h);
    for (let r = 8; r < 64; r += 5) { c.strokeStyle = `rgba(90,60,30,${0.15 + (r % 3) * 0.08})`; c.lineWidth = 1.5; c.beginPath(); c.arc(64, 64, r, 0, 6.2832); c.stroke(); }
    dot(c, '#3a2a18', 64, 64, 9); txt(c, 'FIBER 288F', 64, 100, 10, '#2a1a08', 'center', false, '800');
  });
  kit.tile('sup_mesh', 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    fr(c, '#8f969d', 0, 0, w, 3); fr(c, '#8f969d', 0, h - 3, w, 3);
    for (let i = 0; i <= w; i += 8) { fr(c, '#9aa1a8', i - 1, 0, 2.4, h); fr(c, '#9aa1a8', 0, i - 1, w, 2.4); }
  });
  kit.tile('sup_iris', 64, 128, (c, w, h) => {
    fr(c, '#1d2024', 0, 0, w, h); dot(c, '#3a3f45', 32, 46, 22); dot(c, '#0b0c0d', 32, 46, 15); dot(c, '#1e4f7a', 32, 46, 8); dot(c, '#9fd3ff', 29, 43, 2.5);
    for (let k = 0; k < 12; k++) dot(c, '#39ff79', 32 + Math.cos(k * 0.52) * 25, 46 + Math.sin(k * 0.52) * 25, 1.2);
    txt(c, 'IRIS', 32, 88, 11, '#cfd5da', 'center', false, '700'); fr(c, '#39ff79', 16, 104, 32, 4);
  });
  kit.tile('sup_reader', 64, 192, (c, w, h) => {
    fr(c, '#2a2e33', 0, 0, w, h);
    fr(c, '#14171a', 8, 8, 48, 50); c.strokeStyle = '#9fd3ff'; c.lineWidth = 2;
    for (let r = 6; r < 20; r += 5) { c.beginPath(); c.arc(32, 34, r, -0.9, 0.9); c.stroke(); }
    dot(c, '#39ff79', 48, 14, 2.5); txt(c, 'CARD', 32, 52, 8, '#cfd5da', 'center');
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { fr(c, '#c9cdd1', 10 + k * 16, 68 + r * 18, 13, 14); txt(c, '123456789*0#'[r * 3 + k], 16.5 + k * 16, 75 + r * 18, 9, '#111', 'center'); }
    fr(c, '#14171a', 12, 148, 40, 36); c.fillStyle = '#3a4048'; c.beginPath(); c.ellipse(32, 166, 12, 15, 0, 0, 6.2832); c.fill();
    c.strokeStyle = '#7a828c'; c.lineWidth = 1; for (let r = 3; r < 13; r += 3) { c.beginPath(); c.ellipse(32, 166, r * 0.8, r, 0, 0, 6.2832); c.stroke(); }
  });
  kit.tile('sup_dockctl', 64, 128, (c, w, h) => {
    fr(c, '#d9dcdf', 0, 0, w, h); txt(c, 'TOR', 32, 12, 10, '#222', 'center', false, '800');
    dot(c, '#2a9d4a', 32, 36, 9); txt(c, '▲', 32, 36, 9, '#fff', 'center'); dot(c, '#2a2e33', 32, 60, 9); txt(c, '■', 32, 60, 8, '#fff', 'center');
    dot(c, '#c0392b', 32, 84, 9); txt(c, '▼', 32, 84, 9, '#fff', 'center'); dot(c, '#f5c400', 32, 110, 12); dot(c, '#d0302b', 32, 110, 8);
  });
  kit.tile('sup_cyl', 64, 128, (c, w, h) => {
    fr(c, '#f4f4f0', 0, 0, w, h); fr(c, '#3a7d3a', 0, 0, w, 14); txt(c, 'IG-55', 32, 28, 12, '#111', 'center', false, '800');
    txt(c, '300 bar', 32, 46, 9, '#111', 'center'); txt(c, '80 l', 32, 60, 9, '#111', 'center');
    c.fillStyle = '#3a7d3a'; c.beginPath(); c.moveTo(32, 74); c.lineTo(50, 92); c.lineTo(32, 110); c.lineTo(14, 92); c.closePath(); c.fill();
    txt(c, '2.2', 32, 92, 9, '#fff', 'center', false, '800');
  });
  kit.tile('sup_wood', 128, 64, (c, w, h) => {
    fr(c, '#a07a4a', 0, 0, w, h); fr(c, '#6b5030', 0, 0, w, 3); fr(c, '#6b5030', 0, h - 3, w, 3);
    for (const x of [0, 54, 108]) fr(c, '#8a6838', x, 0, 20, h);
    for (let y = 8; y < h; y += 9) fr(c, 'rgba(60,40,20,0.2)', 0, y, w, 1);
  });
  kit.tile('sup_kbd', 128, 64, (c, w, h) => {
    fr(c, '#2a2d31', 0, 0, w, h);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 14; k++) fr(c, '#4a4f55', 4 + k * 8.6 + (r % 2) * 2, 6 + r * 11, 7, 9);
  });
  kit.tile('sup_scale', 64, 64, (c, w, h) => {
    fr(c, '#d9dcdf', 0, 0, w, h); fr(c, '#14301a', 6, 10, w - 12, 22); txt(c, '1 384 kg', 32, 21, 10, '#9fd8a0', 'center', true);
    dot(c, '#2a9d4a', 18, 46, 5); dot(c, '#c0392b', 46, 46, 5); txt(c, 'TARA', 32, 58, 7, '#222', 'center');
  });
  kit.tile('sup_gauge', 64, 64, (c, w, h) => {
    fr(c, '#2a2d31', 0, 0, w, h); dot(c, '#f4f4f0', 32, 32, 28);
    c.strokeStyle = '#d0302b'; c.lineWidth = 4; c.beginPath(); c.arc(32, 32, 23, 0.2, 0.9); c.stroke();
    c.strokeStyle = '#2a9d4a'; c.beginPath(); c.arc(32, 32, 23, -0.9, 0.2); c.stroke();
    c.strokeStyle = '#111'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(32, 32); c.lineTo(50, 24); c.stroke(); dot(c, '#111', 32, 32, 3);
    txt(c, 'bar', 32, 48, 8, '#111', 'center');
  });
}

function binsTile(c, w, h, labels, seed) {
  const R = prng(seed);
  fr(c, '#e8e9ea', 0, 0, w, h);
  fr(c, '#1f5fb0', 0, 0, 8, h); fr(c, '#1f5fb0', w - 8, 0, 8, h);
  const rows = 5, rh = (h - 10) / rows;
  const binCols = ['#2d7dd2', '#2d7dd2', '#f2c500', '#7d848b', '#2d7dd2'];
  let n = 0;
  for (let r = 0; r < rows; r++) {
    const y = 4 + r * rh;
    fr(c, '#f08c1a', 8, y + rh - 6, w - 16, 6);
    const per = 2;
    for (let k = 0; k < per; k++) {
      const bw = (w - 20) / per, bx = 10 + k * bw;
      const col = binCols[(r + k + seed) % binCols.length];
      fr(c, col, bx + 2, y + 14, bw - 4, rh - 22); fr(c, 'rgba(0,0,0,0.18)', bx + 2, y + 14, bw - 4, 6);
      fr(c, '#ffffff', bx + 8, y + rh - 30, bw - 16, 18);
      txt(c, labels[n % labels.length], bx + bw / 2, y + rh - 21, 9.5, '#111', 'center', false, '700');
      for (let q = 0; q < 3; q++) fr(c, 'rgba(255,255,255,0.25)', bx + 10 + q * 14 + R() * 4, y + 18, 8, 10);
      n++;
    }
  }
}

// -----------------------------------------------------------------------------
// Möbel-Helfer
// -----------------------------------------------------------------------------
function chair(kit, x, z, rotY, y0 = 0, col = 0x2a2d31) {
  const c = Math.cos(rotY), s = Math.sin(rotY);
  const P = (lx, y, lz) => [x + lx * c + lz * s, y0 + y, z - lx * s + lz * c];
  kit.box('plastic', [0.5, 0.08, 0.48], P(0, 0.48, 0), { rotY, color: col, ao: false });
  kit.box('plastic', [0.46, 0.55, 0.06], P(0, 0.82, -0.24), { rotY, color: col, ao: false });
  kit.cyl('metal', 0.025, 0.36, P(0, 0.27, 0), { seg: 6, color: 0x8a9097 });
  for (let k = 0; k < 5; k++) { const a = k * 1.2566; kit.box('plastic', [0.05, 0.03, 0.3], P(Math.sin(a) * 0.14, 0.06, Math.cos(a) * 0.14), { rotY: rotY + a, color: 0x1a1b1d, ao: false }); }
  kit.collider([x - 0.3, z - 0.3], [x + 0.3, z + 0.3]);
}
const ALL = (t) => ({ px: t, nx: t, py: t, ny: t, pz: t, nz: t });
/** Monitor auf Fuß. rotY = Blickrichtung des Bildschirms */
function monitor(kit, x, y, z, rotY, tile, w = 0.6, h = 0.36) {
  const c = Math.cos(rotY), s = Math.sin(rotY);
  kit.box('plastic', [w + 0.02, h + 0.02, 0.03], [x - s * 0.004, y + h / 2 + 0.12, z - c * 0.004], { rotY, color: 0x1d1f22, ao: false });
  kit.box('glow', [w, h, 0.004], [x + s * 0.013, y + h / 2 + 0.12, z + c * 0.013], { rotY, faces: { pz: tile }, color: 0xd8d8d8, skip: ['ny', 'py', 'px', 'nx', 'nz'], ao: false });
  kit.box('plastic', [0.05, 0.14, 0.03], [x - s * 0.04, y + 0.07, z - c * 0.04], { rotY, color: 0x1d1f22, ao: false });
  kit.box('plastic', [0.22, 0.015, 0.16], [x - s * 0.04, y + 0.008, z - c * 0.04], { rotY, color: 0x1d1f22, ao: false });
}
function plant(kit, x, z, s = 1) {
  kit.cyl('paint', 0.28 * s, 0.55 * s, [x, 0.275 * s, z], { seg: 12, color: 0x3a3f45 });
  kit.cyl('paint', 0.26 * s, 0.02, [x, 0.55 * s, z], { seg: 12, color: 0x3b2a1c, open: true });
  for (const [dx, y, dz, r, col] of [[0, 1.0, 0, 0.42, 0x3f7a3a], [0.15, 1.45, 0.05, 0.34, 0x4f8f42], [-0.12, 1.3, -0.1, 0.3, 0x356b30]]) {
    kit.sphere('plastic', r * s, [x + dx * s, y * s, z + dz * s], { seg: 10, color: col });
  }
  kit.collider([x - 0.3 * s, z - 0.3 * s], [x + 0.3 * s, z + 0.3 * s]);
}
function sofa(kit, x, z, rotY, len = 2.2, col = 0x4a5563) {
  const c = Math.cos(rotY), s = Math.sin(rotY);
  const P = (lx, y, lz) => [x + lx * c + lz * s, y, z - lx * s + lz * c];
  kit.box('paint', [len, 0.42, 0.85], P(0, 0.21, 0), { rotY, color: col });
  kit.box('paint', [len, 0.45, 0.2], P(0, 0.62, -0.33), { rotY, color: col, ao: false });
  for (const sx of [-1, 1]) kit.box('paint', [0.18, 0.62, 0.85], P(sx * (len / 2 - 0.09), 0.31, 0), { rotY, color: col });
  const hx = (len * Math.abs(c) + 0.85 * Math.abs(s)) / 2, hz = (len * Math.abs(s) + 0.85 * Math.abs(c)) / 2;
  kit.collider([x - hx, z - hz], [x + hx, z + hz]);
}

// -----------------------------------------------------------------------------
// Empfang & Sicherheit (Lobby): Empfangstresen, Wartebereich, Info-Screen, Schließfächer,
// Sicherheitsleitstand mit Videowand (CCTV)
// -----------------------------------------------------------------------------
function buildLobby(kit) {
  kit.zone('lobby');
  // Sauberlaufmatte am Eingang
  kit.floorQuad('rubber', [3.2, 1.6], [-57, 0, 34.9], { color: 0x2a2d31 });
  // Empfangstresen (Front nach Westen)
  kit.block('paint', [-54.2, 0, 25.8], [-53.6, 1.05, 29.8], { color: 0xf1f0ec, skip: ['ny'] });
  kit.box('paint', [4.0, 1.05, 0.04], [-54.22, 0.525, 27.8], { rotY: -PI / 2, faces: { pz: 'sup_desk' }, ao: false });
  kit.block('paint', [-54.38, 1.05, 25.72], [-53.5, 1.1, 29.88], { color: 0xd8d4cc, ao: false });
  kit.block('paint', [-53.6, 0.72, 26.0], [-52.85, 0.76, 29.6], { color: 0xb08a5a, ao: false });
  kit.block('paint', [-53.0, 0, 26.05], [-52.9, 0.72, 29.55], { color: 0xd6d4ce, ao: false });
  monitor(kit, -53.25, 0.76, 27.2, PI / 2, 'sup_mon_b', 0.55, 0.33);
  monitor(kit, -53.25, 0.76, 28.4, PI / 2, 'sup_mon_a', 0.55, 0.33);
  kit.box('plastic', [0.16, 0.02, 0.42], [-53.15, 0.77, 27.8], { faces: ALL('sup_kbd'), ao: false });
  kit.box('plastic', [0.26, 0.2, 0.3], [-53.85, 1.2, 26.3], { color: 0xe8e9ea });                 // Ausweisdrucker
  kit.box('plastic', [0.22, 0.02, 0.16], [-54.1, 1.11, 28.9], { color: 0x1d2024, ao: false });     // Unterschriftenpad
  kit.collider([-54.4, 25.72], [-52.85, 29.88]);
  chair(kit, -52.35, 27.8, -PI / 2);
  kit.sign({ de: 'Empfang · Besucheranmeldung', en: 'Reception · Visitor registration' }, [-54.0, 2.9, 27.8], -PI / 2, { w: 2.0, h: 0.3, style: 'info', double: true });
  kit.sign({ de: 'Empfang', en: 'Reception' }, [-50.14, 3.2, 27.8], -PI / 2, { w: 2.4, h: 0.5, style: 'dark' });
  kit.sign({ de: 'Bitte Lichtbildausweis bereithalten\nBesucher nur in Begleitung', en: 'Please have photo ID ready\nVisitors must be escorted' }, [-54.25, 1.21, 26.05], -PI / 2, { w: 0.5, h: 0.2, style: 'label' });

  // Wartebereich (Westseite, vor der Glasfassade)
  sofa(kit, -63.0, 28.2, PI / 2, 2.3);
  sofa(kit, -60.0, 28.2, -PI / 2, 2.3);
  kit.block('paint', [-61.9, 0.36, 27.5], [-61.1, 0.4, 28.9], { color: 0xb08a5a });
  for (const [x, z] of [[-61.85, 27.55], [-61.15, 27.55], [-61.85, 28.85], [-61.15, 28.85]]) kit.cyl('metal', 0.015, 0.36, [x, 0.18, z], { seg: 6, color: 0x8a9097 });
  kit.collider([-61.9, 27.5], [-61.1, 28.9]);
  plant(kit, -63.1, 34.9, 1.1); plant(kit, -51.0, 35.0, 1.1); plant(kit, -63.1, 20.0); plant(kit, -51.0, 23.6, 0.9);
  // Besucherschließfächer an der Ostwand
  for (const z of [31.4, 33.0]) kit.box('paint', [1.6, 2.0, 0.45], [-50.35, 1.0, z], { rotY: -PI / 2, faces: { pz: 'sup_locker' }, color: 0xffffff, skip: ['ny'] });
  kit.collider([-50.6, 30.6], [-50.125, 33.8]);
  kit.sign({ de: 'Besucherschließfächer\nSmartphones & Kameras hier einschließen', en: 'Visitor lockers\nLock away smartphones & cameras' }, [-50.6 - 0.01, 2.3, 32.2], -PI / 2, { w: 1.6, h: 0.3, style: 'info' });
  kit.sign({ de: 'Videoüberwachter Bereich', en: 'CCTV surveillance area' }, [-50.14, 2.2, 34.9], -PI / 2, { w: 0.8, h: 0.2, style: 'info' });

  // Live-Infoscreen an der Nordwand (Westteil)
  kit.box('paint', [2.1, 1.25, 0.06], [-61.0, 2.1, 19.16], { color: 0x16171a, ao: false });
  kit.screen([2.0, 1.15], [-61.0, 2.1, 19.195], 0, drawLobbyInfo, { px: [512, 294], fps: 1 });
  kit.sign({ de: 'Live-Daten aus dem Rechenzentrum', en: 'Live data from the data center' }, [-61.0, 1.32, 19.14], 0, { w: 1.2, h: 0.14, style: 'info' });

  // Sicherheitsleitstand: Pult an der Nordwand, CCTV-Wand darüber
  kit.block('paint', [-54.6, 0.72, 19.55], [-51.4, 0.77, 20.45], { color: 0x5d6670, ao: false });
  kit.block('paint', [-54.55, 0, 19.6], [-51.45, 0.72, 19.75], { color: 0x3a3f45, ao: false });
  for (const x of [-54.5, -51.5]) kit.block('paint', [x - 0.03, 0, 19.6], [x + 0.03, 0.72, 20.4], { color: 0x3a3f45, ao: false });
  monitor(kit, -53.55, 0.77, 19.85, 0, 'sup_mon_c', 0.55, 0.33);
  monitor(kit, -52.45, 0.77, 19.85, 0, 'sup_mon_a', 0.55, 0.33);
  kit.box('plastic', [0.42, 0.02, 0.16], [-53.0, 0.78, 20.2], { faces: ALL('sup_kbd'), ao: false });
  kit.box('plastic', [0.18, 0.1, 0.14], [-51.75, 0.82, 20.1], { color: 0x1d2024 });           // Telefon/Gegensprechanlage
  kit.box('paint', [0.12, 0.12, 0.08], [-54.25, 0.83, 20.2], { color: 0xd0302b });             // Alarm-Taster
  kit.collider([-54.6, 19.55], [-51.4, 20.45]);
  chair(kit, -53.0, 21.0, PI);
  kit.box('paint', [2.5, 1.1, 0.06], [-53.0, 2.0, 19.16], { color: 0x111214, ao: false });
  kit.screen([2.4, 1.0], [-53.0, 2.0, 19.195], 0, drawCctv, { px: [600, 250], fps: 2 });
  kit.sign({ de: 'Sicherheitsleitstand · 24/7', en: 'Security control · 24/7' }, [-53.0, 2.75, 19.14], 0, { w: 1.6, h: 0.22, style: 'dark' });
  kit.leds([{ p: [-54.25, 0.9, 20.25], c: 0xff3020, m: 0, s: 0.01 }, { p: [-51.75, 0.88, 20.18], c: 0x39ff79, m: 1, s: 0.008 }]);

  kit.hotspot('sec.lobby', [-54.75, 1.5, 27.8], { box: [-54.38, 0, 25.72, -53.5, 1.1, 29.88] });
  kit.hotspot('sec.control', [-52.0, 1.6, 20.95], { box: [-54.6, 0, 19.125, -51.4, 2.55, 20.45] });
  kit.location('lobby', { de: 'Empfang & Sicherheitsschleuse', en: 'Lobby & security mantrap' }, [-57, 31.5], [-57, 20], 'ops');
}

function drawLobbyInfo(ctx, w, h, t, lang, app) {
  const T = app.telemetry, de = lang === 'de';
  const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0d2236'); g.addColorStop(1, '#123a4f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.fillStyle = '#e8f4ff'; ctx.font = `700 30px ${FONT}`;
  ctx.fillText(de ? 'Willkommen im Rechenzentrum' : 'Welcome to the data center', 22, 36);
  ctx.font = `500 16px ${FONT}`; ctx.fillStyle = '#9fd3ff';
  ctx.fillText(de ? 'Bitte melden Sie sich am Empfang an.' : 'Please register at the reception desk.', 22, 70);
  const tile = (x, y, label, val, unit, col) => {
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(x, y, 150, 86);
    ctx.font = `500 14px ${FONT}`; ctx.fillStyle = '#9fd3ff'; ctx.fillText(label, x + 10, y + 18);
    ctx.font = `700 32px ${MONO}`; ctx.fillStyle = col; ctx.fillText(val, x + 10, y + 52);
    ctx.font = `500 13px ${FONT}`; ctx.fillStyle = '#cfe8ff'; ctx.fillText(unit, x + 10, y + 76);
  };
  const it = (T.itMW ? T.itMW.h1 + T.itMW.h2 : 13).toFixed(1);
  tile(22, 100, 'PUE', (T.pue ?? 1.17).toFixed(2), de ? 'Energieeffizienz' : 'energy efficiency', '#5ee0ff');
  tile(184, 100, de ? 'IT-Leistung' : 'IT power', it, 'MW', '#39ff79');
  tile(346, 100, de ? 'Abwärme genutzt' : 'Heat reused', (T.heatReuseMW ?? 2).toFixed(1), de ? 'MW Fernwärme' : 'MW district heat', '#ffb020');
  ctx.font = `500 15px ${FONT}`; ctx.fillStyle = '#cfe8ff';
  ctx.fillText((de ? 'Außentemperatur ' : 'Outside ') + (T.outsideC ?? 12).toFixed(1) + ' °C  ·  ' + (de ? 'Freie Kühlung ' : 'Free cooling ') + Math.round(T.freeCoolingPct ?? 70) + ' %', 22, 214);
  ctx.fillText(de ? 'Strom: 100 % erneuerbar (PPA)' : 'Power: 100 % renewable (PPA)', 22, 240);
  const ok = (T.powerState || 'normal') === 'normal';
  ctx.fillStyle = ok ? '#39ff79' : '#ffb020';
  ctx.fillText(ok ? (de ? '● Alle Systeme normal' : '● All systems normal') : (de ? '● Netzstörung – Notstrom aktiv' : '● Grid event – backup power active'), 22, 268);
}

const CAMS = ['CAM 01 Zaun Nord', 'CAM 07 Tor', 'CAM 12 Halle 2', 'CAM 15 Anlieferung', 'CAM 21 Lobby', 'CAM 24 MMR A'];
function drawCctv(ctx, w, h, t, lang, app) {
  ctx.fillStyle = '#050607'; ctx.fillRect(0, 0, w, h);
  const cw = w / 3, ch = h / 2;
  const alarms = (app.telemetry.alarms || []).length;
  for (let i = 0; i < 6; i++) {
    const x = (i % 3) * cw, y = Math.floor(i / 3) * ch;
    ctx.fillStyle = '#1b2025'; ctx.fillRect(x + 2, y + 2, cw - 4, ch - 4);
    ctx.strokeStyle = 'rgba(160,175,185,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath();
    const vx = x + cw * (0.35 + 0.1 * (i % 3)), vy = y + ch * 0.42;
    for (const [ax, ay] of [[x + 2, y + ch - 2], [x + cw - 2, y + ch - 2], [x + 2, y + 12], [x + cw - 2, y + 12]]) { ctx.moveTo(ax, ay); ctx.lineTo(vx, vy); }
    if (i === 0 || i === 1) for (let k = 1; k < 8; k++) { const px = x + k * cw / 8; ctx.moveTo(px, y + ch - 2); ctx.lineTo(vx + (px - vx) * 0.3, vy + (y + ch - vy) * 0.3); }
    ctx.stroke();
    if (i === 2 || i === 4) { const ph = (t * 0.15 + i * 0.3) % 1; ctx.fillStyle = '#c9cdd1'; ctx.fillRect(x + cw * (0.15 + 0.6 * ph), y + ch * 0.55, 5, 16); }
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x + 2, y + 2, cw - 4, 13);
    ctx.font = `500 9px ${MONO}`; ctx.fillStyle = '#e8e8e8'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillText(CAMS[i], x + 5, y + 9);
    ctx.textAlign = 'right'; const s = Math.floor(t) % 60;
    ctx.fillText(`14:2${Math.floor(t / 60) % 10}:${s < 10 ? '0' : ''}${s}`, x + cw - 5, y + 9);
    if (alarms && i === 1 && Math.floor(t * 2) % 2) { ctx.strokeStyle = '#ff3020'; ctx.lineWidth = 3; ctx.strokeRect(x + 3, y + 3, cw - 6, ch - 6); }
  }
}

// -----------------------------------------------------------------------------
// Vereinzelungsanlage (Mantrap) in der Türöffnung x = -57 / z = 19
// Glas-/Stahlkabine z 19,1 … 20,96, zwei Schiebetüren (animiert, gegenseitig verriegelt),
// Kartenleser + PIN + Fingerabdruck außen, Iris-Scanner innen. Mittelgang 1 m kollisionsfrei.
// -----------------------------------------------------------------------------
function buildMantrap(kit) {
  kit.zone('lobby');
  const { THREE } = kit;
  const steel = 0x5d6670, X0 = -57.9, X1 = -56.1, Z0 = 19.125, Z1 = 20.9;
  for (const x of [X0, X1]) for (const z of [Z0 + 0.04, Z1]) kit.box('metal', [0.06, 2.5, 0.06], [x, 1.25, z], { color: steel, ao: false });
  kit.block('metal', [X0 - 0.05, 2.5, Z0], [X1 + 0.05, 2.62, Z1 + 0.06], { color: steel });
  kit.box('glow', [0.9, 0.035, 0.01], [-57.0, 2.56, Z1 + 0.066], { color: 0x39ff79, ao: false });
  for (const x of [X0, X1]) {
    kit.box('glass', [0.012, 2.38, Z1 - Z0 - 0.1], [x, 1.25, (Z0 + Z1) / 2 + 0.02], { color: 0xd8e4ea });
    kit.box('metal', [0.04, 0.06, Z1 - Z0], [x, 0.03, (Z0 + Z1) / 2], { color: steel, ao: false });
  }
  // feste Seitenteile vorn und in der Wandöffnung
  for (const [xa, xb] of [[X0 + 0.03, -57.5], [-56.5, X1 - 0.03]]) {
    kit.box('glass', [xb - xa, 2.38, 0.012], [(xa + xb) / 2, 1.25, Z1], { color: 0xd8e4ea });
    kit.box('metal', [0.03, 2.4, 0.04], [xa > -57 ? xa : xb, 1.25, Z1], { color: steel, ao: false });
  }
  for (const [xa, xb] of [[-57.8, -57.5], [-56.5, -56.2]]) {
    kit.box('glass', [xb - xa, 2.42, 0.012], [(xa + xb) / 2, 1.25, 19.0], { color: 0xd8e4ea });
    kit.collider([xa, 18.97], [xb, 19.03]);
  }
  kit.block('metal', [-58.62, 2.43, Z1 + 0.025], [X1, 2.5, Z1 + 0.075], { color: steel, ao: false });     // Laufschiene außen
  // Wiegeboden (Anti-Tailgating) + Wartelinie
  kit.floorQuad('rubber', [1.6, 1.62], [-57, 0, 20.02], { color: 0x3a3f45 });
  for (const z of [19.22, 20.82]) kit.floorQuad('paint', [1.6, 0.04], [-57, 0.001, z], { color: kit.COLORS.safety });
  kit.floorQuad('paint', [2.4, 0.08], [-57, 0, 22.5], { color: kit.COLORS.safety });
  kit.sign({ de: 'Bitte einzeln eintreten', en: 'One person at a time' }, [-57, 0, 21.9], 0, { w: 1.6, h: 0.28, style: 'floor', floor: true, plate: false });
  kit.sign({ de: 'Sicherheitsschleuse · Zutritt nur mit Berechtigung', en: 'Security mantrap · authorized access only' }, [-57.0, 2.76, Z1 + 0.07], 0, { w: 1.9, h: 0.22, style: 'room' });
  // Leser: Säule außen (Karte + PIN + Fingerabdruck), Iris innen, Ausgangsleser flurseitig
  kit.box('paint', [0.14, 1.3, 0.1], [-55.85, 0.65, 21.12], { color: 0x2a2e33 });
  kit.box('plastic', [0.12, 0.36, 0.02], [-55.85, 1.25, 21.18], { faces: { ...ALL('sup_kbd'), pz: 'sup_reader' }, ao: false });
  kit.collider([-55.93, 21.06], [-55.77, 21.18]);
  kit.box('plastic', [0.1, 0.2, 0.03], [X1 - 0.03, 1.55, 19.5], { rotY: -PI / 2, faces: { ...ALL('sup_kbd'), pz: 'sup_iris' }, ao: false });
  kit.box('plastic', [0.1, 0.3, 0.03], [-55.95, 1.25, 18.86], { rotY: PI, faces: { ...ALL('sup_kbd'), pz: 'sup_reader' }, ao: false });
  kit.leds([{ p: [-55.83, 1.414, 21.195], c: 0x39ff79, m: 1, s: 0.008 }, { p: [X1 - 0.05, 1.63, 19.5], c: 0x39ff79, m: 2, s: 0.006 }]);
  // Kollision: Seitenwände und feste Teile (Mitte x -57,5 … -56,5 bleibt frei)
  kit.collider([X0 - 0.04, Z0], [X0 + 0.04, Z1 + 0.06]);
  kit.collider([X1 - 0.04, Z0], [X1 + 0.04, Z1 + 0.06]);
  kit.collider([X0 - 0.04, Z1 - 0.04], [-57.5, Z1 + 0.06]);
  kit.collider([-56.5, Z1 - 0.04], [X1 + 0.04, Z1 + 0.06]);

  // Zwei animierte Schiebeflügel (je 1 Mesh mit Glas- und Rahmen-Material)
  const leaf = (z) => {
    const parts = [
      { g: kit.makeBoxGeometry([1.03, 2.36, 0.016], { mat: 'paint', color: 0xd8e4ea }), p: [0, 0, 0], grp: 0 },
      { g: kit.makeBoxGeometry([0.04, 2.4, 0.03], { mat: 'metal', color: 0xb8bec4 }), p: [-0.515, 0, 0], grp: 1 },
      { g: kit.makeBoxGeometry([0.04, 2.4, 0.03], { mat: 'metal', color: 0xb8bec4 }), p: [0.515, 0, 0], grp: 1 },
      { g: kit.makeBoxGeometry([1.07, 0.05, 0.03], { mat: 'metal', color: 0xb8bec4 }), p: [0, 1.18, 0], grp: 1 },
      { g: kit.makeBoxGeometry([1.07, 0.08, 0.03], { mat: 'metal', color: 0xb8bec4 }), p: [0, -1.17, 0], grp: 1 },
      { g: kit.makeBoxGeometry([0.03, 0.8, 0.06], { mat: 'metal', color: 0x8a9097 }), p: [0.42, 0, 0], grp: 1 },
      { g: kit.makeBoxGeometry([0.9, 0.08, 0.018], { mat: 'paint', color: 0xf2f4f6 }), p: [0, 0.35, 0], grp: 0 },
    ];
    const geo = mergeGroups(THREE, parts);
    const mesh = new THREE.Mesh(geo, [kit.mat('glass'), kit.mat('metal')]);
    mesh.position.set(-57.0, 1.23, z);
    mesh.renderOrder = 2;
    mesh.name = 'mantrapLeaf';
    kit.add(mesh);
    return mesh;
  };
  const leafO = leaf(Z1 + 0.05), leafI = leaf(19.03);
  const v = new THREE.Vector3();
  let open0 = 0, openI = 0, from = 1;
  kit.onUpdate((dt, t, app) => {
    app.camera.getWorldPosition(v);
    const dx = Math.abs(v.x + 57);
    const inside = dx < 0.95 && v.z > 19.0 && v.z < Z1 + 0.05;
    const nearS = dx < 1.8 && v.z >= Z1 + 0.05 && v.z < 23.4;
    const nearN = dx < 1.8 && v.z <= 19.0 && v.z > 16.4;
    let tO = 0, tI = 0;
    if (nearS) { from = 1; tO = openI < 0.02 ? 1 : 0; } else if (nearN) { from = -1; tI = open0 < 0.02 ? 1 : 0; } else if (inside) {
      if (from > 0) tI = open0 < 0.02 ? 1 : 0; else tO = openI < 0.02 ? 1 : 0;
    }
    const sp = dt * 2.6;
    open0 += Math.max(-sp, Math.min(sp, tO - open0));
    openI += Math.max(-sp, Math.min(sp, tI - openI));
    leafO.position.x = -57.0 - open0;
    leafI.position.x = -57.0 - openI;
  }, { zone: 'lobby' });

  kit.hotspot('sec.mantrap', [-57.0, 2.15, 21.35], { box: [X0 - 0.05, 0, Z0, X1 + 0.05, 2.62, Z1 + 0.08] });
}

/** Box-Geometrien (aus kit.makeBoxGeometry) zu einer Geometrie mit 2 Material-Gruppen zusammenfassen */
function mergeGroups(THREE, parts) {
  parts.sort((a, b) => a.grp - b.grp);
  let nv = 0, ni = 0;
  for (const p of parts) { nv += p.g.attributes.position.count; ni += p.g.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3);
  const idx = new Uint16Array(ni);
  let vo = 0, io = 0, g0 = 0;
  for (const p of parts) {
    const g = p.g, P = g.attributes.position.array, n = g.attributes.position.count;
    for (let i = 0; i < n; i++) { pos[(vo + i) * 3] = P[i * 3] + p.p[0]; pos[(vo + i) * 3 + 1] = P[i * 3 + 1] + p.p[1]; pos[(vo + i) * 3 + 2] = P[i * 3 + 2] + p.p[2]; }
    nor.set(g.attributes.normal.array, vo * 3); uv.set(g.attributes.uv.array, vo * 2); col.set(g.attributes.color.array, vo * 3);
    const I = g.index.array;
    for (let i = 0; i < I.length; i++) idx[io + i] = I[i] + vo;
    if (p.grp === 0) g0 += I.length;
    vo += n; io += I.length;
    g.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.addGroup(0, g0, 0);
  geo.addGroup(g0, ni - g0, 1);
  geo.computeBoundingSphere();
  return geo;
}

// -----------------------------------------------------------------------------
// Leitwarte (NOC): Videowand (4 Live-Screens) an der Ostwand, zwei Arbeitsplatzreihen
// (hintere auf Podest), DCIM/BMS-Arbeitsplatz an der Westwand
// -----------------------------------------------------------------------------
function buildNoc(kit) {
  kit.zone('noc');
  // Videowand
  kit.box('paint', [9.5, 2.62, 0.08], [-32.2, 2.1, 27.5], { rotY: -PI / 2, color: 0x0c0d0f, ao: false });
  kit.block('paint', [-32.75, 0, 22.8], [-32.125, 0.85, 32.2], { color: 0x2a2e33, skip: ['ny'] });
  kit.block('paint', [-32.77, 0.85, 22.78], [-32.125, 0.88, 32.22], { color: 0x5d6670, ao: false });
  kit.collider([-32.8, 22.8], [-32.125, 32.2]);
  kit.sign({ de: 'Leitwarte · Network Operations Center', en: 'Network Operations Center (NOC)' }, [-32.26, 3.62, 27.5], -PI / 2, { w: 3.2, h: 0.3, style: 'dark' });
  const ROOMS = kit.L.ROOMS;
  const hist = { n: 0, pue: new Float32Array(90), it: new Float32Array(90), cold: new Float32Array(90), liq: new Float32Array(90), chw: new Float32Array(90), tin: new Float32Array(90), tout: new Float32Array(90) };
  const draws = [
    (ctx, w, h, t, lang, app) => vwPower(ctx, w, h, t, lang, app, hist),
    (ctx, w, h, t, lang, app) => vwCooling(ctx, w, h, t, lang, app, hist),
    (ctx, w, h, t, lang, app) => vwNetwork(ctx, w, h, t, lang, app, hist),
    (ctx, w, h, t, lang, app) => vwPlan(ctx, w, h, t, lang, app, ROOMS),
  ];
  const zc = [23.99, 26.33, 28.67, 31.01];
  draws.forEach((d, i) => kit.screen([2.3, 2.4], [-32.25, 2.1, zc[i]], -PI / 2, d, { px: [552, 576], fps: 1 }));
  kit.leds([{ p: [-32.3, 0.6, 23.2], c: 0x39ff79, m: 0, s: 0.01 }, { p: [-32.3, 0.6, 31.8], c: 0x39ff79, m: 0, s: 0.01 }]);

  // Arbeitsplatzreihen: Reihe 1 (Boden), Reihe 2 (Podest 0,3 m)
  const desk = (x0, y0, chairX) => {
    kit.block('paint', [x0, y0 + 0.72, 22.8], [x0 + 1.0, y0 + 0.76, 32.2], { color: 0xc9ccd0, ao: false });
    kit.block('paint', [x0 + 0.95, y0, 22.85], [x0 + 1.0, y0 + 0.72, 32.15], { color: 0x2a2e33, ao: false });
    for (const z of [22.85, 25.15, 27.5, 29.85, 32.15]) kit.block('paint', [x0 + 0.05, y0, z - 0.03], [x0 + 0.95, y0 + 0.72, z + 0.03], { color: 0x3a3f45, ao: false });
    [23.975, 26.325, 28.675, 31.025].forEach((zp, i) => {
      monitor(kit, x0 + 0.78, y0 + 0.76, zp - 0.64, -PI / 2 + 0.25, 'sup_mon_b', 0.6, 0.36);
      monitor(kit, x0 + 0.82, y0 + 0.76, zp, -PI / 2, i === 1 ? 'sup_mon_c' : 'sup_mon_a', 0.6, 0.36);
      monitor(kit, x0 + 0.78, y0 + 0.76, zp + 0.64, -PI / 2 - 0.25, i === 2 ? 'sup_mon_b' : 'sup_mon_c', 0.6, 0.36);
      kit.box('plastic', [0.16, 0.02, 0.44], [x0 + 0.3, y0 + 0.77, zp], { faces: ALL('sup_kbd'), ao: false });
      kit.box('plastic', [0.1, 0.02, 0.06], [x0 + 0.32, y0 + 0.77, zp + 0.36], { color: 0x1d1f22, ao: false });
      kit.box('plastic', [0.06, 0.16, 0.12], [x0 + 0.6, y0 + 0.84, zp + 0.98], { color: 0x1d1f22 });            // Headset-Halter
      chair(kit, chairX, zp, PI / 2, y0);
    });
    kit.collider([x0, 22.8], [x0 + 1.0, 32.2]);
  };
  desk(-37.4, 0, -38.05);
  kit.block('paint', [-44.2, 0, 22.4], [-40.0, 0.3, 32.6], { color: 0x4a5058 });
  kit.block('paint', [-42.6, 0, 21.95], [-41.4, 0.15, 22.4], { color: 0x5d636a });
  kit.box('glow', [0.02, 0.02, 10.2], [-39.99, 0.28, 27.5], { color: 0x5ee0ff, ao: false });
  kit.collider([-44.2, 21.95], [-40.0, 32.6]);
  desk(-41.8, 0.3, -42.45);
  kit.sign({ de: 'Schichtleitung', en: 'Shift lead' }, [-41.3, 2.55, 22.6], 0, { w: 0.7, h: 0.15, style: 'dark', double: true });

  // DCIM/BMS-Arbeitsplatz an der Westwand
  kit.block('paint', [-49.8, 0.72, 22.6], [-49.0, 0.76, 25.4], { color: 0xc9ccd0, ao: false });
  for (const z of [22.65, 25.35]) kit.block('paint', [-49.78, 0, z - 0.03], [-49.02, 0.72, z + 0.03], { color: 0x3a3f45, ao: false });
  monitor(kit, -49.5, 0.76, 23.55, PI / 2, 'sup_dcim', 0.8, 0.48);
  monitor(kit, -49.5, 0.76, 24.45, PI / 2, 'sup_dcim', 0.8, 0.48);
  kit.box('plastic', [0.16, 0.02, 0.44], [-49.2, 0.77, 24.0], { faces: ALL('sup_kbd'), ao: false });
  kit.collider([-49.875, 22.6], [-49.0, 25.4]);
  chair(kit, -48.35, 24.0, -PI / 2);
  kit.sign({ de: 'DCIM / BMS · Gebäudeleittechnik', en: 'DCIM / BMS · building management' }, [-49.86, 1.95, 24.0], PI / 2, { w: 1.5, h: 0.22, style: 'dark' });

  // Wand: Uhr, Rufbereitschaft, Incident-Prozess
  kit.cyl('paint', 0.22, 0.04, [-36.0, 3.2, 19.15], { axis: 'z', seg: 20, color: 0xf4f4f0 });
  kit.box('paint', [0.03, 0.15, 0.01], [-36.0, 3.26, 19.175], { rot: [0, 0, 0.5], color: 0x111111, ao: false });
  kit.box('paint', [0.02, 0.2, 0.01], [-35.95, 3.2, 19.18], { rot: [0, 0, -1.2], color: 0x111111, ao: false });
  kit.sign({ de: 'Rufbereitschaft heute\nNetz: Team Blau · Strom: Team Orange\nKälte: Team Grün · Security: Leitstand',
    en: 'On-call today\nNetwork: team blue · Power: team orange\nCooling: team green · Security: control room' }, [-46.5, 1.9, 19.14], 0, { w: 1.9, h: 0.6, style: 'info' });
  kit.sign({ de: 'Incident: Erkennen → Bewerten → Eskalieren → Beheben → Dokumentieren', en: 'Incident: detect → assess → escalate → resolve → document' },
    [-36.0, 2.35, 19.14], 0, { w: 3.4, h: 0.2, style: 'info' });
  kit.sign({ de: 'Leitwarte im Betrieb – bitte leise sein', en: 'NOC in operation – please keep quiet' }, [-43.6, 2.1, 19.14], 0, { w: 1.1, h: 0.16, style: 'info' });

  kit.hotspot('ops.noc', [-38.7, 1.7, 22.3], { box: [-37.4, 0, 22.8, -36.4, 1.3, 32.2] });
  kit.hotspot('ops.videowall', [-33.3, 2.2, 27.5], { box: [-32.3, 0.9, 22.84, -32.15, 3.3, 32.16] });
  kit.hotspot('ops.dcim', [-48.1, 1.55, 24.0], { box: [-49.8, 0, 22.6, -49.0, 1.4, 25.4] });
  kit.location('noc', { de: 'Leitwarte (NOC)', en: 'Network Operations Center (NOC)' }, [-39.2, 27.5], [-32.2, 27.5], 'ops');
}

// ---- Videowand-Inhalte -------------------------------------------------------
function vwPanel(ctx, w, h, title, t) {
  ctx.fillStyle = '#050c14'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#0f2233'; ctx.fillRect(0, 0, w, 44);
  ctx.fillStyle = '#5ee0ff'; ctx.fillRect(0, 44, w, 2);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = `700 24px ${FONT}`; ctx.fillStyle = '#e6f4ff';
  ctx.fillText(title, 16, 23);
  ctx.textAlign = 'right'; ctx.font = `500 16px ${MONO}`; ctx.fillStyle = '#7fa9c4';
  const s = Math.floor(t) % 60, m = Math.floor(t / 60) % 60;
  ctx.fillText(`UTC 13:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`, w - 14, 23);
  ctx.textAlign = 'left';
}
function vwKV(ctx, x, y, label, val, unit, col, big = 40) {
  ctx.font = `500 16px ${FONT}`; ctx.fillStyle = '#8fb4cc'; ctx.fillText(label, x, y);
  ctx.font = `700 ${big}px ${MONO}`; ctx.fillStyle = col; ctx.fillText(val, x, y + big * 0.85);
  const vw = ctx.measureText(val).width;
  ctx.font = `500 17px ${FONT}`; ctx.fillStyle = '#8fb4cc'; ctx.fillText(unit, x + vw + 8, y + big * 0.95);
}
function push(buf, i, v) { buf[i % buf.length] = v; }
function spark(ctx, buf, n, x, y, w, h, lo, hi, col) {
  ctx.strokeStyle = '#1f3b52'; ctx.lineWidth = 1; ctx.strokeRect(x, y, w, h);
  const m = Math.min(n, buf.length);
  if (m < 2) return;
  ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.beginPath();
  for (let i = 0; i < m; i++) {
    const v = buf[(n - m + i) % buf.length];
    const px = x + (i / (buf.length - 1)) * w, py = y + h - Math.max(0, Math.min(1, (v - lo) / (hi - lo))) * h;
    if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
  }
  ctx.stroke();
}
function vwPower(ctx, w, h, t, lang, app, H) {
  const T = app.telemetry, de = lang === 'de';
  push(H.pue, H.n, T.pue ?? 1.17); push(H.it, H.n, (T.itMW ? T.itMW.h1 + T.itMW.h2 : 13)); H.n++;
  vwPanel(ctx, w, h, de ? 'ENERGIE · PUE' : 'POWER · PUE', t);
  vwKV(ctx, 20, 72, 'PUE', (T.pue ?? 1.17).toFixed(2), '', '#5ee0ff', 84);
  vwKV(ctx, 300, 72, de ? 'Gesamtleistung' : 'Facility power', (T.facilityMW ?? 15).toFixed(1), 'MW', '#e6f4ff', 40);
  vwKV(ctx, 300, 150, de ? 'IT-Leistung' : 'IT power', (T.itMW ? T.itMW.h1 + T.itMW.h2 : 13).toFixed(2), 'MW', '#39ff79', 40);
  spark(ctx, H.pue, H.n, 20, 190, 250, 50, 1.0, 1.6, '#5ee0ff');
  // IT-Last je Halle
  const bars = [[de ? 'Halle 1 · Cloud' : 'Hall 1 · cloud', T.itMW ? T.itMW.h1 : 4.6, '#2d7dd2'], [de ? 'Halle 2 · KI' : 'Hall 2 · AI', T.itMW ? T.itMW.h2 : 8.3, '#c0479a']];
  bars.forEach(([lab, v, col], i) => {
    const y = 268 + i * 52;
    ctx.font = `500 17px ${FONT}`; ctx.fillStyle = '#cfe8ff'; ctx.fillText(lab, 20, y);
    ctx.fillStyle = '#13283a'; ctx.fillRect(20, y + 14, w - 140, 20);
    ctx.fillStyle = col; ctx.fillRect(20, y + 14, (w - 140) * Math.min(1, v / 10), 20);
    ctx.font = `700 18px ${MONO}`; ctx.fillStyle = '#e6f4ff'; ctx.fillText(v.toFixed(2) + ' MW', w - 112, y + 24);
  });
  // Energiepfad
  const st = T.powerState || 'normal';
  const grid = T.gridOk !== false, bat = !!T.onBattery, gen = (T.gensRunning || 0) > 0;
  const box = (x, y, bw, label, col) => { ctx.fillStyle = '#0f1c28'; ctx.fillRect(x, y, bw, 46); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.strokeRect(x, y, bw, 46); ctx.font = `600 15px ${FONT}`; ctx.fillStyle = '#e6f4ff'; ctx.textAlign = 'center'; ctx.fillText(label, x + bw / 2, y + 23); ctx.textAlign = 'left'; };
  const line = (x0, y0, x1, y1, on) => { ctx.strokeStyle = on ? '#39ff79' : '#3a4652'; ctx.lineWidth = on ? 4 : 2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  const y0 = 400;
  box(14, y0, 112, de ? 'Netz 110 kV' : 'Grid 110 kV', grid ? '#39ff79' : '#ff5a4a');
  box(150, y0, 112, de ? 'NSHV' : 'LV board', grid || gen ? '#39ff79' : '#ffb020');
  box(286, y0, 112, bat ? `${de ? 'USV' : 'UPS'} ${Math.round(T.batteryPct ?? 100)}%` : (de ? 'USV' : 'UPS'), bat ? '#ffb020' : '#39ff79');
  box(422, y0, 112, 'IT', '#39ff79');
  box(150, y0 + 84, 112, de ? `NEA ${T.gensRunning || 0}×` : `Gen ${T.gensRunning || 0}×`, gen ? '#39ff79' : '#3a4652');
  line(126, y0 + 23, 150, y0 + 23, grid); line(262, y0 + 23, 286, y0 + 23, grid || gen); line(398, y0 + 23, 422, y0 + 23, true);
  line(206, y0 + 84, 206, y0 + 46, gen);
  ctx.font = `600 18px ${FONT}`; ctx.fillStyle = st === 'normal' ? '#39ff79' : '#ffb020';
  const stTxt = { normal: de ? 'Normalbetrieb (Netz)' : 'Normal operation (grid)', gridFail: de ? 'Netzausfall!' : 'Grid failure!', onBattery: de ? 'USV-Batterie überbrückt' : 'UPS on battery', genStart: de ? 'NEA startet …' : 'Generators starting …', onGen: de ? 'Betrieb auf Notstrom (NEA)' : 'Running on generators', retransfer: de ? 'Rückschaltung auf Netz' : 'Retransfer to grid' };
  ctx.fillText(stTxt[st] || st, 290, y0 + 108);
}
function vwCooling(ctx, w, h, t, lang, app, H) {
  const T = app.telemetry, de = lang === 'de';
  const k = H.n;
  push(H.cold, k, T.h1ColdC ?? 24); push(H.liq, k, T.h2LiquidOutC ?? 44.5); push(H.chw, k, T.chwSupplyC ?? 20);
  vwPanel(ctx, w, h, de ? 'KÜHLUNG · TEMPERATUREN' : 'COOLING · TEMPERATURES', t);
  const f1 = (v, d = 1) => (v ?? 0).toFixed(d);
  vwKV(ctx, 20, 70, de ? 'Kaltwasser VL / RL' : 'Chilled water S / R', `${f1(T.chwSupplyC)} / ${f1(T.chwReturnC)}`, '°C', '#2d9bf0', 34);
  vwKV(ctx, 20, 140, de ? 'Freie Kühlung' : 'Free cooling', String(Math.round(T.freeCoolingPct ?? 0)), '%', '#39ff79', 34);
  vwKV(ctx, 300, 140, de ? 'Außenluft' : 'Outside air', f1(T.outsideC), '°C', '#e6f4ff', 34);
  vwKV(ctx, 20, 210, de ? 'Halle 1 Kaltgang / Warmgang' : 'Hall 1 cold / hot aisle', `${f1(T.h1ColdC)} / ${f1(T.h1HotC)}`, '°C', '#5ee0ff', 34);
  vwKV(ctx, 20, 280, de ? 'Halle 2 TCS Vorlauf / Rücklauf' : 'Hall 2 TCS supply / return', `${f1(T.h2LiquidInC)} / ${f1(T.h2LiquidOutC)}`, '°C', '#e07ac0', 34);
  vwKV(ctx, 20, 350, de ? 'Abwärme an Fernwärme' : 'Heat to district heating', f1(T.heatReuseMW), 'MW', '#ffb020', 34);
  ctx.font = `500 15px ${FONT}`; ctx.fillStyle = '#8fb4cc';
  ctx.fillText(de ? 'Verlauf: Kaltgang H1 · TCS-Rücklauf H2 · Kaltwasser-VL' : 'Trend: cold aisle H1 · TCS return H2 · CHW supply', 20, 430);
  spark(ctx, H.cold, k + 1, 20, 446, w - 40, 30, 18, 30, '#5ee0ff');
  spark(ctx, H.liq, k + 1, 20, 482, w - 40, 30, 35, 55, '#e07ac0');
  spark(ctx, H.chw, k + 1, 20, 518, w - 40, 30, 12, 28, '#2d9bf0');
}
function vwNetwork(ctx, w, h, t, lang, app, H) {
  const T = app.telemetry, de = lang === 'de';
  const k = H.n;
  push(H.tin, k, T.trafficInTbps ?? 3); push(H.tout, k, T.trafficOutTbps ?? 5);
  vwPanel(ctx, w, h, de ? 'NETZWERK · VERKEHR' : 'NETWORK · TRAFFIC', t);
  vwKV(ctx, 20, 70, de ? 'Eingehend' : 'Inbound', (T.trafficInTbps ?? 0).toFixed(2), 'Tbit/s', '#39ff79', 44);
  vwKV(ctx, 300, 70, de ? 'Ausgehend' : 'Outbound', (T.trafficOutTbps ?? 0).toFixed(2), 'Tbit/s', '#5ee0ff', 44);
  spark(ctx, H.tin, k + 1, 20, 140, w - 40, 60, 0, 10, '#39ff79');
  spark(ctx, H.tout, k + 1, 20, 140, w - 40, 60, 0, 10, '#5ee0ff');
  const rps = T.rps ?? 0;
  vwKV(ctx, 20, 220, de ? 'Anfragen pro Sekunde' : 'Requests per second', (rps / 1e6).toFixed(2), 'Mio.', '#e6f4ff', 38);
  vwKV(ctx, 300, 220, de ? 'Paketverlust' : 'Packet loss', String(T.packetsLost ?? 0), '', (T.packetsLost || 0) > 0 ? '#ff5a4a' : '#39ff79', 38);
  const links = ['Edge-1 ↔ DE-CIX', 'Edge-2 ↔ Carrier B', 'DCI AZ-2 (DWDM)', 'Super-Spine ↔ H1', 'Super-Spine ↔ H2', 'H2 Scale-Out Rail 3'];
  ctx.font = `600 16px ${FONT}`; ctx.fillStyle = '#8fb4cc'; ctx.fillText(de ? 'Auslastung wichtiger Verbindungen' : 'Key link utilization', 20, 300);
  links.forEach((l, i) => {
    const y = 322 + i * 40, u = 0.35 + 0.3 * Math.abs(Math.sin(t * 0.13 + i * 1.7)) + (i === 5 ? 0.25 : 0);
    ctx.font = `500 15px ${MONO}`; ctx.fillStyle = '#cfe8ff'; ctx.fillText(l, 20, y + 12);
    ctx.fillStyle = '#13283a'; ctx.fillRect(250, y, w - 330, 22);
    ctx.fillStyle = u > 0.85 ? '#ff5a4a' : u > 0.7 ? '#ffb020' : '#39ff79'; ctx.fillRect(250, y, (w - 330) * Math.min(1, u), 22);
    ctx.fillStyle = '#e6f4ff'; ctx.fillText(Math.round(u * 100) + ' %', w - 70, y + 12);
  });
}
function vwPlan(ctx, w, h, t, lang, app, ROOMS) {
  const T = app.telemetry, de = lang === 'de';
  vwPanel(ctx, w, h, de ? 'LAGEPLAN · ALARME' : 'FLOOR PLAN · ALARMS', t);
  const sx = (w - 30) / 128, ox = 15, oy = 60, sz = sx;
  const st = T.powerState || 'normal';
  const alarms = T.alarms || [];
  const blink = Math.floor(t * 2) % 2 === 0;
  for (const r of ROOMS) {
    const x = ox + (r.x0 + 64) * sx, y = oy + (r.z0 + 36) * sz, rw = (r.x1 - r.x0) * sx, rh = (r.z1 - r.z0) * sz;
    let col = '#1d4d34';
    if (r.zone === 'corridors') col = '#1b2733';
    if (st !== 'normal' && /^(elec|mv)/.test(r.zone)) col = blink ? '#8a6a12' : '#5a4510';
    if (r.zone === 'hall2' || r.zone === 'hall1') col = '#1f5a3e';
    ctx.fillStyle = col; ctx.fillRect(x + 1, y + 1, rw - 2, rh - 2);
    ctx.strokeStyle = '#3f6a85'; ctx.lineWidth = 1; ctx.strokeRect(x + 1, y + 1, rw - 2, rh - 2);
    if (rw > 40 && rh > 22 && r.zone !== 'corridors') {
      ctx.font = `500 ${rw > 90 ? 13 : 10}px ${FONT}`; ctx.fillStyle = '#cfe8ff'; ctx.textAlign = 'center';
      const nm = (r.name && (r.name[lang] || r.name.de)) || r.id;
      ctx.fillText(nm.length > 18 ? nm.slice(0, 17) + '…' : nm, x + rw / 2, y + rh / 2);
      ctx.textAlign = 'left';
    }
  }
  const py = oy + 72 * sz + 26;
  ctx.font = `700 19px ${FONT}`; ctx.fillStyle = '#e6f4ff'; ctx.fillText(de ? 'Aktive Alarme' : 'Active alarms', 16, py);
  if (!alarms.length) { ctx.font = `500 17px ${FONT}`; ctx.fillStyle = '#39ff79'; ctx.fillText(de ? '✔ Keine aktiven Alarme' : '✔ No active alarms', 16, py + 34); return; }
  const lv = { info: '#5ee0ff', warn: '#ffb020', warning: '#ffb020', crit: '#ff5a4a', critical: '#ff5a4a', alarm: '#ff5a4a' };
  alarms.slice(-6).reverse().forEach((a, i) => {
    const y = py + 30 + i * 30;
    ctx.fillStyle = lv[a.level] || '#ffb020'; ctx.fillRect(16, y - 9, 10, 18);
    ctx.font = `500 16px ${FONT}`; ctx.fillStyle = '#e6f4ff';
    const tx = typeof a.text === 'string' ? a.text : (a.text ? (a.text[lang] || a.text.de || '') : '');
    ctx.fillText(tx.length > 52 ? tx.slice(0, 51) + '…' : tx, 34, y);
  });
}

// -----------------------------------------------------------------------------
// Gemeinsame Bauteile: Rack (geteilte Kacheln aus hall2.js), Wagen, Palette
// -----------------------------------------------------------------------------
function tileOr(kit, name) { return kit.atlas.get(name) ? name : undefined; }
function rackBox(kit, x, z, rotY, front, o = {}) {
  const side = tileOr(kit, 'h2_side');
  kit.box('paint', [0.6, 2.3, 1.2], [x, (o.y ?? 0) + 1.15, z], { rotY, faces: { pz: tileOr(kit, front), nz: side, px: side, nx: side, py: side }, color: side ? 0xffffff : 0x1a1b1e, skip: ['ny'] });
}
function cart(kit, x, z, rotY = 0, L = 1.2, W = 0.6) {
  const c = Math.cos(rotY), s = Math.sin(rotY);
  const P = (lx, y, lz) => [x + lx * c + lz * s, y, z - lx * s + lz * c];
  kit.box('paint', [L, 0.04, W], P(0, 0.83, 0), { rotY, color: 0x5d6670, ao: false });
  kit.box('paint', [L, 0.03, W], P(0, 0.22, 0), { rotY, color: 0x5d6670, ao: false });
  for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    kit.cyl('metal', 0.014, 0.75, P(dx * (L / 2 - 0.03), 0.46, dz * (W / 2 - 0.03)), { seg: 6, color: 0x9aa1a8 });
    kit.cyl('rubber', 0.04, 0.03, P(dx * (L / 2 - 0.05), 0.04, dz * (W / 2 - 0.05)), { seg: 8, axis: 'x', color: 0x222428 });
  }
  kit.cable('metal', 0.013, [P(-L / 2 - 0.02, 0.85, -W / 2 + 0.05), P(-L / 2 - 0.06, 1.0, -W / 2 + 0.05), P(-L / 2 - 0.06, 1.0, W / 2 - 0.05), P(-L / 2 - 0.02, 0.85, W / 2 - 0.05)], { seg: 10, radial: 5, color: 0x2a2d31 });
  const hx = (L * Math.abs(c) + W * Math.abs(s)) / 2 + 0.05, hz = (L * Math.abs(s) + W * Math.abs(c)) / 2 + 0.05;
  kit.collider([x - hx, z - hz], [x + hx, z + hz]);
  return P;
}
function pallet(kit, x, z, rotY = 0) {
  kit.box('paint', [0.8, 0.144, 1.2], [x, 0.072, z], { rotY, faces: { px: 'sup_wood', nx: 'sup_wood', pz: 'sup_wood', nz: 'sup_wood' }, color: 0xc9a77a, skip: ['ny'], ao: false });
}
function serverStack(kit, P, n, y0) {
  for (let i = 0; i < n; i++) {
    const p = P(0, y0 + 0.045 + i * 0.09, 0);
    kit.box('metal', [0.75, 0.088, 0.44], p, { color: 0x8a9198, ao: false });
    const f = P(0.376, y0 + 0.045 + i * 0.09, 0);
    kit.box('paint', [0.004, 0.07, 0.42], f, { color: 0x1d1f22, ao: false });
  }
}

// -----------------------------------------------------------------------------
// Integration & Burn-in: Racks mit offenen Türen (Burn-in-LEDs), ESD-Werkbänke, Serverwagen,
// Kabeltrommeln, Rack-Heber. Freie Achse: Nordtür (x -23) ↔ Docktür (z 27,5)
// -----------------------------------------------------------------------------
function buildStaging(kit) {
  kit.zone('staging');
  const C = kit.COLORS;
  // ESD-Werkbänke an der Nordwand
  for (const [x0, x1] of [[-31.6, -29.6], [-29.4, -27.4]]) {
    const xc = (x0 + x1) / 2;
    kit.block('paint', [x0, 0.86, 19.2], [x1, 0.9, 20.0], { faces: { py: 'sup_esd' }, color: 0xffffff, ao: false });
    for (const x of [x0 + 0.04, x1 - 0.04]) for (const z of [19.24, 19.96]) kit.block('metal', [x - 0.025, 0, z - 0.025], [x + 0.025, 0.86, z + 0.025], { color: 0x8a9198, ao: false });
    kit.block('paint', [x1 - 0.5, 0.2, 19.3], [x1 - 0.06, 0.84, 19.95], { color: 0x5d6670 });
    for (let k = 0; k < 4; k++) kit.box('metal', [0.16, 0.015, 0.02], [x1 - 0.28, 0.32 + k * 0.15, 19.96], { color: 0xc9cdd1, ao: false });
    kit.block('metal', [x0, 0.25, 19.25], [x1 - 0.55, 0.28, 19.95], { color: 0x8a9198, ao: false });
    kit.box('paint', [2.0, 0.55, 0.02], [xc, 1.28, 19.14], { faces: { pz: 'sup_board' }, ao: false });
    kit.block('metal', [x0, 1.6, 19.13], [x1, 1.63, 19.45], { color: 0x8a9198, ao: false });
    kit.box('glow', [1.8, 0.02, 0.06], [xc, 1.595, 19.4], { color: 0xf4f8ff, ao: false });
    kit.collider([x0, 19.125], [x1, 20.05]);
    kit.cyl('metal', 0.03, 0.04, [x1 - 0.12, 0.92, 19.9], { seg: 8, color: 0xc9cdd1 });                   // Erdungsbuchse
    kit.cable('rubber', 0.005, [[x1 - 0.12, 0.93, 19.9], [x1 - 0.4, 0.92, 19.95], [x1 - 0.6, 0.91, 19.75]], { seg: 8, radial: 4, color: 0x2a2d31 });
    for (const xs of [xc - 0.5, xc + 0.5]) {
      kit.cyl('plastic', 0.19, 0.06, [xs, 0.62, 20.55], { seg: 12, color: 0x2a2d31 });
      kit.cyl('metal', 0.022, 0.6, [xs, 0.3, 20.55], { seg: 6, color: 0x8a9097 });
      kit.cyl('plastic', 0.22, 0.03, [xs, 0.02, 20.55], { seg: 10, color: 0x1a1b1d });
      kit.collider([xs - 0.2, 20.35], [xs + 0.2, 20.75]);
    }
  }
  // Bank 1: geöffneter Server + Lupenleuchte + Monitor
  kit.box('metal', [0.44, 0.044, 0.75], [-30.8, 0.925, 19.62], { rotY: PI / 2, faces: { py: tileOr(kit, 'h2_tray_top') }, color: 0xd0d4d8, ao: false });
  kit.cable('metal', 0.012, [[-29.9, 0.9, 19.35], [-29.9, 1.25, 19.4], [-30.2, 1.35, 19.65]], { seg: 8, color: 0xe8e9ea });
  kit.cyl('plastic', 0.1, 0.04, [-30.25, 1.34, 19.68], { seg: 16, color: 0xe8e9ea });
  monitor(kit, -31.3, 0.9, 19.45, 0, 'sup_mon_a', 0.5, 0.3);
  // Bank 2: Etikettendrucker, Laptop, Teilekarton
  kit.box('plastic', [0.22, 0.16, 0.28], [-28.0, 0.98, 19.5], { color: 0xe8e9ea });
  kit.box('plastic', [0.06, 0.01, 0.08], [-28.0, 1.06, 19.68], { color: 0xffffff, ao: false });
  kit.box('plastic', [0.34, 0.015, 0.24], [-28.8, 0.91, 19.7], { color: 0x2a2d31, ao: false });
  kit.box('plastic', [0.34, 0.22, 0.012], [-28.8, 1.02, 19.58], { rot: [-0.25, 0, 0], faces: { pz: 'sup_mon_b' }, ao: false });
  kit.box('paint', [0.4, 0.3, 0.3], [-27.75, 1.05, 19.75], { faces: ALL('sup_box'), color: 0xffffff });
  kit.cyl('plastic', 0.018, 0.22, [-29.1, 0.92, 19.85], { axis: 'x', seg: 6, color: C.danger });
  // EPA-Bodenmarkierung
  const fq = (w, d, x, z, col = C.safety) => kit.floorQuad('paint', [w, d], [x, 0, z], { color: col });
  fq(4.6, 0.08, -29.5, 21.4); fq(0.08, 2.2, -27.2, 20.3);
  kit.sign({ de: 'ESD-Schutzzone (EPA)', en: 'ESD protected area (EPA)' }, [-29.5, 0, 21.05], 0, { w: 1.6, h: 0.26, style: 'floor', floor: true, plate: false });
  kit.sign({ de: 'ESD-Schutzzone – Erdungsarmband anlegen', en: 'ESD area – wear a wrist strap' }, [-29.5, 2.2, 19.14], 0, { w: 2.4, h: 0.26, style: 'mandatory' });

  // Integrationsreihe: 6 Racks, Front nach Norden, Türen geöffnet, Burn-in läuft
  const fronts = ['h2_gpu_front', 'h2_gpu_front', 'h2_storage_front', 'h2_fe_front', 'h2_spine_front', 'h2_fe_front'];
  const leds = [];
  const R = kit.rng(915);
  fronts.forEach((f, i) => {
    const x = -30.7 + i * 0.6, z = 31.6;
    rackBox(kit, x, z, PI, f);
    const hx = x + 0.3, hz = 31.0, a = 1.92;                 // Scharnier links (Ost), 110° geöffnet
    const dx = -Math.cos(a), dz = -Math.sin(a);
    kit.box('cutout', [0.6, 2.0, 0.02], [hx + dx * 0.3, 1.1, hz + dz * 0.3], { rotY: Math.atan2(-dz, dx), faces: { pz: 'sup_rackdoor', nz: 'sup_rackdoor' }, skip: ['px', 'nx', 'py', 'ny'], color: 0xffffff, ao: false });
    for (let k = 0; k < 14; k++) leds.push({ p: [x - 0.26 + R() * 0.5, 0.3 + R() * 1.9, 30.994], c: R() < 0.25 ? 0xffb020 : 0x39ff79, m: R() < 0.5 ? 3 : 2, s: 0.007 });
    kit.cable('rubber', 0.012, [[x - 0.15, 0.25, 32.2], [x - 0.12, 0.03, 32.6], [-29.4 + i * 0.08, 0.03, 33.15]], { seg: 6, color: 0xf2c200 });
  });
  kit.leds(leds);
  kit.collider([-31.0, 30.35], [-27.4, 32.2]);
  kit.box('paint', [0.8, 0.45, 0.5], [-29.0, 0.225, 33.4], { color: 0xf2c200 });                   // Prüfverteiler
  kit.box('paint', [0.6, 0.2, 0.012], [-29.0, 0.32, 33.144], { color: 0x2a2d31, ao: false });
  kit.collider([-29.4, 33.15], [-28.6, 33.65]);
  kit.leds([{ p: [-28.8, 0.4, 33.14], c: 0x39ff79, m: 0, s: 0.01 }, { p: [-29.2, 0.4, 33.14], c: 0xffb020, m: 1, s: 0.01 }]);
  kit.sign({ de: 'Burn-in-Test läuft – nicht ausschalten', en: 'Burn-in test running – do not switch off' }, [-29.2, 2.62, 30.95], 0, { w: 1.8, h: 0.22, style: 'warn', double: true });
  // zwei fertig getestete Racks (Türen zu) – Freigabe für Halle 2
  rackBox(kit, -26.3, 31.6, PI, 'h2_gpu_front'); rackBox(kit, -25.7, 31.6, PI, 'h2_gpu_front');
  kit.collider([-26.6, 31.0], [-25.4, 32.2]);
  kit.sign({ de: 'Freigegeben → Halle 2', en: 'Released → Hall 2' }, [-26.0, 2.45, 30.99], PI, { w: 0.9, h: 0.16, style: 'label' });
  // Serverwagen
  for (const x of [-23.4, -21.6]) { const P = cart(kit, x, 33.4, 0); serverStack(kit, P, x < -22 ? 4 : 3, 0.85); }
  // Kabeltrommeln (liegend)
  for (const [x, z, col] of [[-16.0, 33.4, C.fiberSM], [-16.0, 34.9, C.oob]]) {
    for (const dx of [-0.3, 0.3]) kit.cyl('paint', 0.5, 0.05, [x + dx, 0.5, z], { axis: 'x', seg: 18, tile: 'sup_spool', color: 0xffffff });
    kit.cyl('rubber', 0.38, 0.55, [x, 0.5, z], { axis: 'x', seg: 18, color: col });
    kit.collider([x - 0.34, z - 0.5], [x + 0.34, z + 0.5]);
  }
  // Rack-Heber
  const lx = -19.5, lz = 34.4;
  kit.box('paint', [0.7, 0.12, 0.9], [lx, 0.1, lz], { color: C.safety });
  kit.box('metal', [0.14, 2.2, 0.14], [lx, 1.2, lz + 0.35], { color: 0x8a9198 });
  kit.box('metal', [0.62, 0.05, 0.8], [lx, 0.62, lz - 0.1], { color: 0x5d6670, ao: false });
  kit.cable('metal', 0.016, [[lx - 0.3, 1.1, lz + 0.42], [lx - 0.3, 1.2, lz + 0.6], [lx + 0.3, 1.2, lz + 0.6], [lx + 0.3, 1.1, lz + 0.42]], { seg: 10, color: 0x2a2d31 });
  for (const [dx, dz] of [[-0.3, -0.4], [0.3, -0.4], [-0.3, 0.4], [0.3, 0.4]]) kit.cyl('rubber', 0.05, 0.04, [lx + dx, 0.05, lz + dz], { axis: 'x', seg: 8, color: 0x222428 });
  kit.collider([lx - 0.38, lz - 0.48], [lx + 0.38, lz + 0.66]);
  kit.sign({ de: 'Rack-Heber · max. 1 600 kg', en: 'Rack lifter · max. 1,600 kg' }, [lx, 1.6, lz + 0.27], PI, { w: 0.5, h: 0.12, style: 'label' });
  // Wegführung
  kit.sign({ de: 'Integration & Burn-in', en: 'Integration & burn-in' }, [-27.0, 3.4, 27.5], PI / 2, { w: 2.2, h: 0.36, style: 'dark', double: true });
  kit.sign({ de: 'Rack-and-Roll → Datenhallen', en: 'Rack-and-roll → data halls' }, [-23.0, 0, 22.6], 0, { w: 1.9, h: 0.3, style: 'floor', floor: true, plate: false });
  kit.sign({ de: 'Anlieferung →', en: 'Loading dock →' }, [-16.6, 0, 27.5], -PI / 2, { w: 1.3, h: 0.3, style: 'floor', floor: true, plate: false });

  kit.hotspot('ops.staging', [-29.2, 1.7, 30.0], { box: [-31.0, 0, 31.0, -27.4, 2.3, 32.2] });
  kit.hotspot('ops.workbench', [-29.5, 1.45, 20.8], { box: [-31.6, 0, 19.2, -27.4, 1.65, 20.0] });
  kit.location('staging', { de: 'Integration & Burn-in', en: 'Integration & burn-in' }, [-23.0, 24.5], [-29.0, 31.0], 'ops');
}

// -----------------------------------------------------------------------------
// Anlieferung (Dock): Überladebrücken an den 3 Toren, foliierte Racks auf Paletten,
// Hubwagen, Wareneingangsprüfung mit Waage, Kartonpresse. Freie Achse Tor 2 ↔ Nordtür.
// -----------------------------------------------------------------------------
function buildDock(kit) {
  kit.zone('dock');
  const C = kit.COLORS;
  const fq = (w, d, x, z, col = C.safety) => kit.floorQuad('paint', [w, d], [x, 0, z], { color: col });
  [[-10, 1], [-3, 2], [4, 3]].forEach(([dx, n]) => {
    kit.box('metal', [2.2, 0.02, 2.6], [dx, 0.01, 34.5], { faces: { py: 'sup_leveler' }, color: 0xffffff, skip: ['ny'], ao: false });
    fq(3.0, 0.1, dx, 33.05);
    kit.box('paint', [0.2, 0.32, 0.1], [dx + 2.05, 1.4, 35.74], { rotY: PI, faces: { pz: 'sup_dockctl' }, ao: false });
    const open = n === 2;
    kit.leds([{ p: [dx + 2.05, 1.85, 35.68], c: open ? 0x39ff79 : 0x3a0806, m: 0, s: 0.03 }, { p: [dx + 2.05, 1.95, 35.68], c: open ? 0x2a0604 : 0xff3020, m: 0, s: 0.03 }]);
    kit.box('paint', [0.1, 0.24, 0.06], [dx + 2.05, 1.9, 35.75], { color: 0x1a1b1d, ao: false });
    kit.sign({ de: `Tor ${n}`, en: `Gate ${n}` }, [dx, 4.3, 35.78], PI, { w: 0.9, h: 0.3, style: 'dark' });
  });
  kit.box('metal', [2.0, 0.025, 0.5], [-3, 0.02, 36.0], { color: 0x7d8389, ao: false });          // ausgefahrene Lippe Tor 2
  kit.sign({ de: 'Rampe – Absturzgefahr', en: 'Dock edge – fall hazard' }, [-5.3, 1.8, 35.79], PI, { w: 0.9, h: 0.24, style: 'warn' });

  // foliierte Racks auf Paletten (Rack-and-Roll-Anlieferung)
  for (const x of [-12.9, -11.9, -10.9, -9.9]) {
    pallet(kit, x, 31.3);
    kit.box('paint', [0.64, 2.3, 1.22], [x, 0.144 + 1.15, 31.3], { faces: { pz: 'sup_wrap', nz: 'sup_wrap', px: 'sup_wrap', nx: 'sup_wrap' }, color: 0xffffff, skip: ['ny'] });
    kit.box('plastic', [0.62, 0.01, 1.2], [x, 2.449, 31.3], { color: 0xc9d2d8, ao: false });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('paint', [0.05, 2.0, 0.05], [x + sx * 0.32, 1.3, 31.3 + sz * 0.61], { color: 0x9a7448, ao: false });
    kit.collider([x - 0.42, 30.68], [x + 0.42, 31.92]);
  }
  // Hubwagen
  const jack = (x, z, rotY) => {
    const c = Math.cos(rotY), s = Math.sin(rotY);
    const P = (lx, y, lz) => [x + lx * c + lz * s, y, z - lx * s + lz * c];
    for (const fx of [-0.27, 0.27]) kit.box('metal', [0.16, 0.07, 1.15], P(fx, 0.05, 0.6), { rotY, color: 0xd0302b, ao: false });
    kit.box('metal', [0.62, 0.3, 0.25], P(0, 0.2, -0.05), { rotY, color: 0xd0302b });
    kit.cable('metal', 0.02, [P(0, 0.35, -0.1), P(0, 0.85, -0.45), P(0, 1.15, -0.6)], { seg: 8, color: 0x2a2d31 });
    kit.cable('rubber', 0.025, [P(-0.15, 1.15, -0.6), P(0.15, 1.15, -0.6)], { seg: 2, color: 0x1a1b1d });
    kit.cyl('rubber', 0.09, 0.08, P(0, 0.09, -0.05), { axis: 'x', seg: 12, rot: [0, rotY, PI / 2], color: 0x222428 });
    const hx = 0.4, hz = 0.95;
    const ex = hx * Math.abs(c) + hz * Math.abs(s), ez = hx * Math.abs(s) + hz * Math.abs(c);
    const m = P(0, 0, 0.35);
    kit.collider([m[0] - ex, m[2] - ez], [m[0] + ex, m[2] + ez]);
  };
  jack(-8.3, 31.3, -PI / 2);
  jack(6.8, 21.2, PI);
  kit.hotspot('ops.dock', [-11.4, 1.8, 30.3], { box: [-13.3, 0, 30.68, -9.5, 2.45, 31.92] });

  // Wareneingangsprüfung
  fq(6.2, 0.08, 3.7, 26.6); fq(6.2, 0.08, 3.7, 31.6); fq(0.08, 5.0, 0.6, 29.1); fq(0.08, 5.0, 6.8, 29.1);
  kit.sign({ de: 'Wareneingangsprüfung', en: 'Receiving inspection' }, [3.7, 0, 27.1], 0, { w: 2.2, h: 0.32, style: 'floor', floor: true, plate: false });
  kit.block('metal', [2.0, 0.86, 28.6], [4.0, 0.9, 29.4], { color: 0x9aa1a8, ao: false });
  for (const x of [2.05, 3.95]) for (const z of [28.65, 29.35]) kit.block('metal', [x - 0.025, 0, z - 0.025], [x + 0.025, 0.86, z + 0.025], { color: 0x5d6670, ao: false });
  kit.collider([2.0, 28.6], [4.0, 29.4]);
  kit.box('plastic', [0.34, 0.015, 0.24], [2.5, 0.91, 29.0], { color: 0x2a2d31, ao: false });
  kit.box('plastic', [0.34, 0.22, 0.012], [2.5, 1.02, 29.12], { rot: [0.25, PI, 0], faces: { pz: 'sup_mon_b' }, ao: false });
  kit.box('plastic', [0.06, 0.16, 0.05], [2.9, 0.98, 28.9], { color: 0xf2c200 });                    // Scanner
  kit.box('paint', [0.5, 0.36, 0.4], [3.5, 1.08, 29.0], { faces: ALL('sup_box'), color: 0xffffff });
  // teilweise ausgepacktes Rack in der Prüfung
  pallet(kit, 1.6, 30.6, PI / 2);
  rackBox(kit, 1.6, 30.6, -PI / 2, 'h2_storage_front', { y: 0.144 });
  kit.box('paint', [1.24, 0.5, 0.66], [1.6, 0.42, 30.6], { faces: { px: 'sup_wrap', nx: 'sup_wrap', pz: 'sup_wrap', nz: 'sup_wrap' }, color: 0xffffff, ao: false });
  kit.collider([0.98, 30.18], [2.22, 31.02]);
  // Bodenwaage mit Palette
  kit.box('metal', [1.3, 0.08, 1.3], [5.4, 0.04, 28.4], { color: 0x8a9198 });
  pallet(kit, 5.4, 28.4);
  for (let i = 0; i < 6; i++) kit.box('paint', [0.38, 0.32, 0.38], [5.2 + (i % 2) * 0.4, 0.144 + 0.16 + Math.floor(i / 4) * 0.32, 28.0 + (Math.floor(i / 2) % 2) * 0.6 + (i >= 4 ? 0.3 : 0)], { faces: ALL('sup_box'), color: 0xffffff });
  kit.box('metal', [0.06, 1.1, 0.06], [6.3, 0.55, 27.6], { color: 0x5d6670 });
  kit.box('plastic', [0.06, 0.2, 0.26], [6.28, 1.2, 27.6], { rotY: -PI / 2, faces: { pz: 'sup_scale' }, color: 0xffffff });
  kit.collider([4.7, 27.5], [6.4, 29.1]);
  // Kartonpresse + Gitterwagen an der Ostwand
  kit.box('paint', [1.4, 2.2, 0.98], [7.31, 1.1, 22.7], { rotY: -PI / 2, color: 0xe2b631, skip: ['ny'] });
  kit.box('paint', [1.4, 2.2, 0.02], [6.81, 1.1, 22.7], { rotY: -PI / 2, faces: ALL('sup_baler'), ao: false });
  kit.collider([6.8, 22.0], [7.875, 23.4]);
  kit.box('cutout', [0.8, 1.6, 0.7], [7.3, 0.85, 24.4], { faces: { px: 'sup_mesh', nx: 'sup_mesh', pz: 'sup_mesh', nz: 'sup_mesh' }, skip: ['py', 'ny'], color: 0xffffff, ao: false });
  for (let k = 0; k < 6; k++) kit.box('paint', [0.7, 0.04, 0.6], [7.3, 0.12 + k * 0.05, 24.4], { color: k % 2 ? 0xb88a55 : 0xa67a48, ao: false });
  kit.collider([6.85, 24.0], [7.75, 24.8]);
  kit.sign({ de: 'Karton & Folie – Wertstoff', en: 'Cardboard & film – recycling' }, [7.86, 2.5, 23.5], -PI / 2, { w: 1.2, h: 0.2, style: 'info' });
  // Hinweise
  kit.sign({ de: 'Anlieferung · Warenannahme', en: 'Loading dock · receiving' }, [-3.0, 4.1, 25.0], 0, { w: 2.4, h: 0.36, style: 'dark', double: true });
  kit.sign({ de: 'Sicherheitsschuhe tragen', en: 'Wear safety shoes' }, [-6.5, 2.0, 19.14], 0, { w: 1.1, h: 0.24, style: 'mandatory' });
  kit.sign({ de: 'Max. Bodenlast 2,5 t/m²', en: 'Max. floor load 2.5 t/m²' }, [0.6, 2.0, 19.14], 0, { w: 1.0, h: 0.2, style: 'info' });
  kit.sign({ de: 'Rack-and-Roll → Integration', en: 'Rack-and-roll → integration' }, [-8.5, 0, 27.5], PI / 2, { w: 2.0, h: 0.3, style: 'floor', floor: true, plate: false });
  kit.location('dock', { de: 'Anlieferung (Dock)', en: 'Loading dock' }, [-3, 24.0], [-3, 34], 'ops');
}

// -----------------------------------------------------------------------------
// Ersatzteillager & Datenträgervernichtung: Fachbodenregale mit beschrifteten Kästen,
// RMA-Ausgabe, Sicherheitskäfig mit Schredder, Degausser und verplombten Datenträgerbehältern
// -----------------------------------------------------------------------------
function buildStore(kit) {
  kit.zone('store');
  const C = kit.COLORS;
  const shelf = (x, z, rotY, tile) => kit.box('paint', [1.0, 2.0, 0.5], [x, 1.0, z], { rotY, faces: { pz: tile }, color: 0xffffff, skip: ['ny'] });
  for (let i = 0; i < 10; i++) shelf(8.45, 21.5 + i, PI / 2, i % 2 ? 'sup_bins_b' : 'sup_bins_a');
  kit.collider([8.125, 21.0], [8.7, 31.0]);
  for (let i = 0; i < 8; i++) { shelf(11.15, 22.5 + i, -PI / 2, i % 2 ? 'sup_bins_a' : 'sup_bins_b'); shelf(11.65, 22.5 + i, PI / 2, i % 2 ? 'sup_bins_b' : 'sup_bins_a'); }
  kit.collider([10.9, 22.0], [11.9, 30.0]);
  for (let i = 0; i < 6; i++) { shelf(14.15, 23.0 + i, -PI / 2, i % 2 ? 'sup_bins_b' : 'sup_bins_a'); shelf(14.65, 23.0 + i, PI / 2, i % 2 ? 'sup_bins_a' : 'sup_bins_b'); }
  kit.collider([13.9, 22.5], [14.9, 28.5]);
  kit.sign({ de: 'Festplatten · SSD · RAM', en: 'Disks · SSD · RAM' }, [11.4, 2.25, 21.98], PI, { w: 1.0, h: 0.2, style: 'dark' });
  kit.sign({ de: 'Netzteile · Lüfter · Optiken', en: 'PSUs · fans · optics' }, [14.4, 2.25, 22.48], PI, { w: 1.0, h: 0.2, style: 'dark' });
  // RMA-Ausgabe
  kit.block('paint', [16.6, 0, 20.0], [19.6, 1.0, 20.7], { color: 0xd6d4ce, skip: ['ny'] });
  kit.block('paint', [16.55, 1.0, 19.95], [19.65, 1.04, 20.75], { color: 0xb08a5a, ao: false });
  kit.collider([16.55, 19.95], [19.65, 20.75]);
  kit.box('plastic', [0.34, 0.015, 0.24], [17.2, 1.05, 20.3], { color: 0x2a2d31, ao: false });
  kit.box('plastic', [0.34, 0.22, 0.012], [17.2, 1.16, 20.2], { rot: [-0.25, 0, 0], faces: { pz: 'sup_mon_b' }, ao: false });
  for (let i = 0; i < 4; i++) kit.box('paint', [0.4, 0.3, 0.32], [18.2 + (i % 2) * 0.45, 1.19 + Math.floor(i / 2) * 0.3, 20.35], { faces: ALL('sup_box'), color: 0xffffff });
  kit.sign({ de: 'RMA · Ausgabe & Rücksendung', en: 'RMA · issue & returns' }, [18.1, 2.3, 19.14], 0, { w: 1.6, h: 0.24, style: 'dark' });

  // Sicherheitskäfig (Gitterwände 3 m hoch, Tür verschlossen)
  const meshCol = (x0, z0, x1, z1) => {
    const alongZ = x0 === x1, len = alongZ ? z1 - z0 : x1 - x0, n = Math.round(len / 1.1);
    for (let k = 0; k < n; k++) {
      const a = (alongZ ? z0 : x0) + (k + 0.5) * len / n, w = len / n - 0.05;
      for (const y of [0.78, 2.28]) {
        if (alongZ) kit.box('cutout', [0.02, 1.48, w], [x0, y, a], { faces: { px: 'sup_mesh', nx: 'sup_mesh' }, skip: ['py', 'ny', 'pz', 'nz'], color: 0xffffff, ao: false });
        else kit.box('cutout', [w, 1.48, 0.02], [a, y, z0], { faces: { pz: 'sup_mesh', nz: 'sup_mesh' }, skip: ['py', 'ny', 'px', 'nx'], color: 0xffffff, ao: false });
      }
      const p = (alongZ ? z0 : x0) + k * len / n;
      kit.box('metal', [0.05, 3.06, 0.05], alongZ ? [x0, 1.53, p] : [p, 1.53, z0], { color: 0x5d6670, ao: false });
    }
    kit.box('metal', alongZ ? [0.05, 0.05, len] : [len, 0.05, 0.05], alongZ ? [x0, 3.04, (z0 + z1) / 2] : [(x0 + x1) / 2, 3.04, z0], { color: 0x5d6670, ao: false });
  };
  meshCol(16.4, 27.0, 16.4, 35.8);
  meshCol(16.4, 27.0, 19.875, 27.0);
  kit.collider([16.35, 27.0], [16.45, 35.8]);
  kit.collider([16.4, 26.95], [19.875, 27.05]);
  kit.box('metal', [0.04, 2.1, 0.06], [16.36, 1.05, 29.25], { color: 0x3a3f45, ao: false });            // Türrahmen/Schloss
  kit.box('paint', [0.06, 0.12, 0.08], [16.33, 1.05, 29.2], { color: C.safety, ao: false });
  // Schredder, Degausser, Datenträgerbehälter
  kit.box('paint', [1.2, 1.7, 0.98], [18.71, 0.85, 31.0], { rotY: -PI / 2, color: 0x3a3f45, skip: ['ny'] });
  kit.box('paint', [1.2, 1.7, 0.02], [18.21, 0.85, 31.0], { rotY: -PI / 2, faces: ALL('sup_shredder'), ao: false });
  kit.cyl('metal', 0.26, 0.45, [18.75, 1.92, 31.0], { rTop: 0.42, seg: 4, rot: [0, PI / 4, 0], color: 0x5d6670 });
  kit.box('paint', [0.5, 0.6, 0.6], [18.95, 0.3, 32.0], { color: 0x3a3f45 });                          // Auffangbehälter
  kit.collider([18.15, 30.35], [19.3, 32.35]);
  kit.block('metal', [18.5, 0.72, 27.7], [19.3, 0.76, 28.9], { color: 0x9aa1a8, ao: false });
  for (const x of [18.55, 19.25]) for (const z of [27.75, 28.85]) kit.block('metal', [x - 0.02, 0, z - 0.02], [x + 0.02, 0.72, z + 0.02], { color: 0x5d6670, ao: false });
  kit.box('paint', [0.6, 0.25, 0.45], [18.9, 0.885, 28.3], { rotY: -PI / 2, faces: { pz: 'sup_degauss' }, color: 0xffffff });
  kit.collider([18.5, 27.7], [19.3, 28.9]);
  for (const z of [33.6, 34.4, 35.2]) {
    kit.box('paint', [0.55, 1.0, 0.58], [17.21, 0.55, z], { rotY: -PI / 2, color: 0x5d6670, skip: ['ny'] });
    kit.box('paint', [0.55, 1.0, 0.02], [16.91, 0.55, z], { rotY: -PI / 2, faces: ALL('sup_mediabin'), ao: false });
    kit.box('paint', [0.6, 0.06, 0.66], [17.2, 1.08, z], { rotY: -PI / 2, color: 0x4a525b, ao: false });
  }
  kit.collider([16.9, 33.3], [17.5, 35.5]);
  kit.cyl('paint', 0.085, 0.04, [18.1, 3.98, 31.5], { seg: 12, color: 0xf2f3f4 });
  kit.sphere('plastic', 0.065, [18.1, 3.93, 31.5], { seg: 10, color: 0x1a1c1f });
  kit.sign({ de: 'Sicherheitsbereich Datenträgervernichtung\nZutritt nur mit Begleitung', en: 'Secure area · media destruction\nEscorted access only' },
    [18.1, 2.0, 26.97], PI, { w: 1.7, h: 0.36, style: 'danger' });
  kit.sign({ de: 'Vier-Augen-Prinzip · Vernichtungsprotokoll\n(Chain of Custody) · DIN 66399', en: 'Four-eyes principle · destruction log\n(chain of custody) · DIN 66399' },
    [16.37, 1.8, 31.2], -PI / 2, { w: 1.5, h: 0.32, style: 'info' });

  kit.hotspot('ops.spares', [12.25, 1.5, 26.0], { box: [10.9, 0, 22.0, 11.9, 2.0, 30.0] });
  kit.hotspot('ops.destruction', [16.0, 1.6, 31.0], { box: [17.9, 0, 30.4, 19.5, 2.15, 31.6] });
  kit.location('store', { de: 'Ersatzteillager & Datenträgervernichtung', en: 'Spares store & media destruction' }, [12.9, 21.8], [14.4, 30], 'ops');
}

// -----------------------------------------------------------------------------
// Löschgaszentrale: Inertgas-Flaschenbatterien (IG-55, 300 bar) mit Sammelleitung, Manometern,
// Bereichsventilen und roten Verteilrohren zur Decke; BMZ + Löschsteuerzentrale, Signalgeber
// -----------------------------------------------------------------------------
function buildFire(kit) {
  kit.zone('fire');
  const C = kit.COLORS;
  const red = 0xa52019;
  const bottle = (x, z, zm, label) => {
    kit.cyl('paint', 0.135, 1.5, [x, 0.77, z], { seg: 12, open: true, color: red });
    kit.sphere('paint', 0.135, [x, 1.52, z], { seg: 8, color: red });
    kit.cyl('paint', 0.137, 0.12, [x, 1.42, z], { seg: 12, open: true, color: 0x2f5d34 });
    kit.cyl('metal', 0.03, 0.1, [x, 1.68, z], { seg: 6, color: 0xb8bec4 });
    kit.box('metal', [0.08, 0.08, 0.08], [x, 1.76, z], { color: 0xc9a24a, ao: false });
    kit.cyl('paint', 0.035, 0.07, [x, 1.835, z], { seg: 6, color: 0x1a1b1d });
    kit.cable('rubber', 0.012, [[x, 1.76, z + (zm > z ? 0.04 : -0.04)], [x, 1.95, z + (zm - z) * 0.5], [x, 2.0, zm]], { seg: 4, radial: 4, color: 0x2a2d31 });
    if (label) kit.box('paint', [0.1, 0.2, 0.004], [x, 1.05, z + (zm > z ? -0.136 : 0.136)], { faces: { pz: 'sup_cyl' }, rotY: zm > z ? PI : 0, color: 0xffffff, ao: false });
  };
  const bank = (x0, x1, zA, zB, zm, rails, labA, labB) => {
    for (let x = x0; x <= x1 + 1e-6; x += 0.3) { bottle(x, zA, zm, labA); bottle(x, zB, zm, labB); }
    for (const z of rails) for (const y of [0.5, 1.25]) kit.block('metal', [x0 - 0.2, y - 0.025, z - 0.02], [x1 + 0.2, y + 0.025, z + 0.02], { color: 0x8a9198, ao: false });
    for (let x = x0 - 0.2; x <= x1 + 0.25; x += 1.5) kit.block('metal', [x - 0.02, 0, Math.min(...rails) - 0.02], [x + 0.02, 1.3, Math.max(...rails) + 0.02], { color: 0x8a9198, ao: false });
    kit.cyl('metal', 0.045, x1 - x0 + 0.6, [(x0 + x1) / 2, 2.05, zm], { axis: 'x', seg: 10, color: red });
    for (const x of [x0 - 0.25, x1 + 0.25]) kit.cyl('metal', 0.03, 2.05, [x, 1.025, zm], { seg: 6, color: 0x5d6670 });
    for (const x of [x0 + 0.6, (x0 + x1) / 2, x1 - 0.6]) {
      kit.cyl('metal', 0.012, 0.12, [x, 2.15, zm], { seg: 6, color: 0xb8bec4 });
      kit.cyl('metal', 0.05, 0.03, [x, 2.26, zm], { axis: 'z', seg: 12, color: 0x2a2d31 });
      kit.box('paint', [0.09, 0.09, 0.004], [x, 2.26, zm + 0.017], { faces: { pz: 'sup_gauge' }, color: 0xffffff, ao: false });
      kit.box('paint', [0.09, 0.09, 0.004], [x, 2.26, zm - 0.017], { rotY: PI, faces: { pz: 'sup_gauge' }, color: 0xffffff, ao: false });
    }
    kit.collider([x0 - 0.25, Math.min(zA, zB) - 0.17], [x1 + 0.25, Math.max(zA, zB) + 0.17]);
  };
  bank(35.3, 48.8, 35.45, 35.12, 35.285, [34.95, 35.62], false, true);   // Südwand (vordere Reihe beschriftet)
  bank(37.0, 46.0, 27.35, 27.65, 27.5, [27.18, 27.82], true, true);      // Mittelinsel
  // Sammelleitung -> Bereichsventile -> Verteilrohre durch die Decke
  kit.pipe('metal', 0.06, [[35.0, 2.05, 35.285], [34.6, 2.05, 35.285], [34.6, 2.05, 27.5], [36.75, 2.05, 27.5]], { color: red, seg: 10 });
  for (const z of [34.2, 30.0]) kit.block('metal', [34.125, 2.02, z - 0.03], [34.6, 2.08, z + 0.03], { color: 0x5d6670, ao: false });
  const zones = [{ de: 'Bereich 1 → Datenhalle 1', en: 'Zone 1 → Data Hall 1' }, { de: 'Bereich 2 → Datenhalle 2', en: 'Zone 2 → Data Hall 2' }, { de: 'Bereich 3 → MMR / Kernnetz', en: 'Zone 3 → MMR / core' }];
  [33.6, 32.0, 30.4].forEach((z, i) => {
    kit.cyl('metal', 0.05, 1.93, [34.6, 3.015, z], { seg: 10, color: red });
    kit.box('metal', [0.16, 0.16, 0.16], [34.6, 2.5, z], { color: 0x8a1a14 });
    kit.cyl('paint', 0.06, 0.14, [34.6, 2.65, z], { seg: 8, color: 0x1a1b1d });
    kit.cyl('metal', 0.09, 0.03, [34.6, 3.97, z], { seg: 10, color: 0x8a9198 });
    kit.sign(zones[i], [34.72, 2.9, z], PI / 2, { w: 0.62, h: 0.12, style: 'label' });
  });
  // BMZ, Löschsteuerzentrale, Signalgeber
  kit.box('paint', [0.8, 1.15, 0.22], [36.4, 1.6, 19.235], { faces: { pz: 'sup_bmz' }, color: 0xffffff });
  kit.box('paint', [0.8, 1.15, 0.22], [37.4, 1.6, 19.235], { faces: { pz: 'sup_loesch' }, color: 0xffffff });
  kit.leds([{ p: [36.13, 1.98, 19.35], c: 0x39ff79, m: 0, s: 0.01 }, { p: [37.13, 2.01, 19.35], c: 0x39ff79, m: 0, s: 0.01 }]);
  kit.cyl('paint', 0.08, 0.12, [38.3, 2.75, 19.19], { axis: 'z', seg: 12, color: C.danger });
  kit.cyl('paint', 0.03, 0.08, [38.3, 2.75, 19.29], { axis: 'z', seg: 12, rTop: 0.09, color: C.danger });
  kit.cyl('plastic', 0.06, 0.12, [38.8, 2.75, 19.19], { seg: 12, color: 0xff8c1a });
  kit.cyl('plastic', 0.06, 0.12, [45.5, 2.75, 19.19], { seg: 12, color: 0x2d7dd2 });
  kit.cyl('paint', 0.08, 0.12, [45.0, 2.75, 19.19], { axis: 'z', seg: 12, color: C.danger });
  kit.sign({ de: 'Löschgas – bei Alarm Raum sofort verlassen', en: 'Extinguishing gas – leave the room immediately on alarm' }, [42.0, 2.95, 19.14], 0, { w: 2.0, h: 0.3, style: 'danger' });
  kit.sign({ de: 'Löschgas – bei Alarm Raum sofort verlassen', en: 'Extinguishing gas – leave the room immediately on alarm' }, [42.0, 2.65, 35.78], PI, { w: 2.2, h: 0.3, style: 'danger' });
  kit.sign({ de: 'Vor Wartungsarbeiten Löschanlage sperren', en: 'Disable the system before maintenance' }, [36.9, 2.36, 19.14], 0, { w: 1.6, h: 0.16, style: 'warn' });
  kit.sign({ de: 'Druckgasflaschen 300 bar\ngegen Umfallen gesichert', en: 'Gas cylinders 300 bar\nsecured against falling' }, [36.7, 1.65, 27.5], -PI / 2, { w: 0.9, h: 0.3, style: 'warn' });
  kit.sign({ de: 'Zutritt nur für unterwiesene Personen', en: 'Authorized and trained personnel only' }, [44.9, 1.7, 19.14], 0, { w: 1.2, h: 0.2, style: 'danger' });
  kit.sign({ de: 'Inertgas IG-55: 50 % Argon / 50 % Stickstoff', en: 'Inert gas IG-55: 50 % argon / 50 % nitrogen' }, [42.0, 2.3, 35.78], PI, { w: 1.8, h: 0.18, style: 'info' });
  // Bodenmarkierung + Feuerlöscher
  const fq = (w, d, x, z) => kit.floorQuad('paint', [w, d], [x, 0, z], { color: C.safety });
  fq(9.8, 0.08, 41.5, 26.85); fq(9.8, 0.08, 41.5, 28.15); fq(14.2, 0.08, 42.05, 34.7);
  kit.cyl('paint', 0.08, 0.55, [39.3, 0.42, 19.35], { seg: 10, color: C.danger });
  kit.cyl('paint', 0.03, 0.1, [39.3, 0.74, 19.35], { seg: 8, color: 0x1a1a1a });
  kit.collider([39.2, 19.25], [39.4, 19.45]);

  kit.hotspot('fire.gas', [41.5, 1.6, 26.8], { box: [37.0, 0, 27.18, 46.0, 2.1, 27.82] });
  kit.hotspot('fire.panel', [36.9, 1.6, 19.75], { box: [36.0, 1.0, 19.125, 37.8, 2.2, 19.35] });
  kit.location('fire', { de: 'Löschgaszentrale', en: 'Fire suppression room' }, [42.0, 23.2], [41.5, 27.5], 'ops');
}
