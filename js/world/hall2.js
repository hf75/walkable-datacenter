// =============================================================================
// hall2.js — Datenhalle 2 · KI-Cluster (flüssigkeitsgekühlt)               [Agent M4]
//
// Raster (Meter, siehe layout.HALL2):
//  * Lüfterwände x = 6 / 46 (cooling.js) -> davor 3 m frei (x 9 … 43)
//  * Mittelgang x = 24 … 28 frei von Tür (26,-19) bis Tür (26,15)
//  * Netzwerkreihe (Scale-Out-Spine) an der Nordwand, Front nach Süden
//  * 3 GPU-Pods (je Reihe A | Warmgang | Reihe B), 1 Storage-/Frontend-Pod
//  * Showcase vor der Südtür: GPU-Rack mit offener Rücktür + Compute-Tray auf Servicewagen
// Höhen: Faserrinnen 2,75–2,9 · Reihen-Stromschienen 3,3 · Stamm-Stromschienen 4,3 ·
//        Haupt-Faserrinne 3,5 · FWS Vorlauf 3,70 / Rücklauf 3,98 · TCS 2,5 / 2,72 (im Warmgang)
//        LED-Lichtbänder 4,6 · Hallendecke 5,0 (Zone 'ceilings')
// =============================================================================

const PI = Math.PI;
const RW = 0.6, RD = 1.2, RH = 2.3;           // Rack 600 x 1200 x 2300 mm
const XW_IN = 23.4, XE_IN = 28.6;              // Reihenenden am Mittelgang
const AISLE = [24.0, 28.0];                    // Mittelgang (frei)
const PODS = [
  { id: 'P1', hot: [-13.6, -12.4], kind: 'gpu' },
  { id: 'P2', hot: [-7.6, -6.4], kind: 'gpu' },
  { id: 'P3', hot: [-1.6, -0.4], kind: 'gpu' },
  { id: 'P4', hot: [4.4, 5.6], kind: 'sto' },
];
const NETROW = { zc: -17.8 };                  // z -18.4 … -17.2, Front Süd
const OPEN_HOT = { pod: 'P3', half: 'W' };     // begehbarer Warmgang (Tür offen)
const Y = { tray: 2.85, bus: 3.3, trunk: 4.3, fiberMain: 3.5, fwsS: 3.70, fwsR: 3.98, tcsS: 2.5, tcsR: 2.72 };
const SHOW = { x: 21.9, z: 10.6 };             // Showcase-Rack (Rückseite zeigt nach Osten)

const FONT = '"Segoe UI", Roboto, Arial, sans-serif';
const MONO = 'Consolas, "DejaVu Sans Mono", monospace';

export function build(kit) {
  defineTiles(kit);
  kit.zone('hall2');
  const rows = buildRows(kit);
  buildContainment(kit);
  buildPower(kit, rows);
  buildFiber(kit, rows);
  buildLiquid(kit, rows);
  buildShowcase(kit);
  buildDetails(kit, rows);
  buildCeiling(kit);
  buildInteraction(kit);
}

// -----------------------------------------------------------------------------
// Zeichen-Helfer für Atlas-Kacheln
// -----------------------------------------------------------------------------
function fr(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function sr(c, col, lw, x, y, w, h) { c.strokeStyle = col; c.lineWidth = lw; c.strokeRect(x, y, w, h); }
function txt(c, s, x, y, px, col, align = 'left', mono = false, weight = '600') {
  c.font = `${weight} ${px}px ${mono ? MONO : FONT}`; c.fillStyle = col;
  c.textAlign = align; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function vslots(c, col, x, y, w, h, step, sw) { c.fillStyle = col; for (let i = x; i + sw <= x + w + 0.01; i += step) c.fillRect(i, y, sw, h); }
function hslots(c, col, x, y, w, h, step, sh) { c.fillStyle = col; for (let j = y; j + sh <= y + h + 0.01; j += step) c.fillRect(x, j, w, sh); }
function dot(c, col, x, y, r) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); }
function cage(c, x, y, w, h) { fr(c, '#a2a9b0', x, y, w, h); fr(c, '#1b1e21', x + 1, y + 1, w - 2, h - 2); }
/** Lochblech über bereits Gezeichnetes legen (Löcher bleiben durchsichtig) */
function meshOver(c, col, x, y, w, h, step, r) {
  c.beginPath(); c.rect(x, y, w, h);
  let row = 0;
  for (let j = y + step / 2; j < y + h; j += step * 0.866, row++) {
    for (let i = x + step / 2 + (row % 2) * step / 2; i < x + w; i += step) { c.moveTo(i + r, j); c.arc(i, j, r, 0, 6.2832); }
  }
  c.fillStyle = col; c.fill('evenodd');
}
function rackFrame(c, w, h) {
  fr(c, '#0d0e10', 0, 0, w, h);
  fr(c, '#17191c', 6, 8, w - 12, h - 16);
  for (const x of [6, w - 12]) {
    fr(c, '#2a2d31', x, 8, 6, h - 16);
    for (let y = 12; y < h - 10; y += 4.4) fr(c, '#0a0b0c', x + 2, y, 2, 2);
  }
}
/** Höheneinheiten-Raster: gibt unit(n, fn(y, hh)) zurück */
function unitStack(top, U) { let u = 0; return { unit(n, fn) { fn(top + u * U, n * U); u += n; }, get y() { return top + u * U; } }; }

function computeTray(c, x, y, w, h, i) {
  fr(c, '#2a2e33', x, y + 0.5, w, h - 1); fr(c, '#3d434a', x, y + 0.5, w, 1.4);
  fr(c, '#a3aab1', x + 1, y + 2, 3, h - 4); fr(c, '#a3aab1', x + w - 4, y + 2, 3, h - 4);
  fr(c, '#5a616a', x + 7, y + 2.5, 11, h - 5); fr(c, '#5a616a', x + 20, y + 2.5, 11, h - 5);
  for (let k = 0; k < 4; k++) cage(c, x + 38 + k * 12, y + 2.8, 10, h - 5.6);
  cage(c, x + 90, y + 2.8, 9, h - 5.6); cage(c, x + 101, y + 2.8, 9, h - 5.6);
  fr(c, '#d8dde2', x + 113, y + 3, 6, h - 6);
  dot(c, '#39ff79', x + w - 10, y + h / 2, 1.5); dot(c, i % 7 === 3 ? '#4aa8ff' : '#2d6b3e', x + w - 15, y + h / 2, 1.3);
}
function switchTray(c, x, y, w, h) {
  fr(c, '#111316', x, y + 0.5, w, h - 1); fr(c, '#1f6f8b', x + 6, y + h - 3, w - 12, 1.2);
  fr(c, '#a3aab1', x + 1, y + 2, 3, h - 4); fr(c, '#a3aab1', x + w - 4, y + 2, 3, h - 4);
  vslots(c, '#2a2f35', x + 10, y + 2.5, 60, h - 6, 4, 2);
  cage(c, x + 78, y + 3, 8, h - 6); cage(c, x + 88, y + 3, 8, h - 6);
  dot(c, '#39ff79', x + w - 10, y + h / 2, 1.5); dot(c, '#39d0ff', x + w - 15, y + h / 2, 1.3);
}
function powerShelf(c, x, y, w, h) {
  fr(c, '#878e95', x, y + 0.5, w, h - 1);
  const n = 6, mw = (w - 4) / n;
  for (let k = 0; k < n; k++) {
    const mx = x + 2 + k * mw;
    fr(c, '#b4bac0', mx + 0.5, y + 1.5, mw - 1, h - 3);
    vslots(c, '#5d636a', mx + 2, y + 2.5, mw - 9, h - 5, 2.4, 1.2);
    dot(c, '#39ff79', mx + mw - 4, y + h / 2, 1.2);
  }
}
function switch1U(c, x, y, w, h, ports = 24, col = '#202326') {
  fr(c, col, x, y + 0.5, w, h - 1);
  const pw = (w - 30) / (ports / 2);
  for (let k = 0; k < ports / 2; k++) for (let r = 0; r < 2; r++) cage(c, x + 6 + k * pw, y + 1.5 + r * (h - 3) / 2, pw - 1, (h - 3) / 2 - 0.6);
  dot(c, '#39ff79', x + w - 8, y + h / 2, 1.4);
}
function fiberFall(c, x0, x1, y0, y1, n, R) {
  const cols = ['#3cc8c8', '#3cc8c8', '#f2c500', '#47d6d6'];
  c.lineWidth = 1.1;
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * R(), y = y0 + (y1 - y0) * R();
    c.strokeStyle = cols[i % cols.length];
    c.beginPath(); c.moveTo(x, y);
    const side = R() < 0.5 ? 10 : 150;
    c.bezierCurveTo(x, y + 14, side, y + 10 + R() * 20, side + (side < 80 ? -4 : 4), y + 40 + R() * 40);
    c.stroke();
  }
}
function prng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// -----------------------------------------------------------------------------
// Atlas-Kacheln (Budget M4 gesamt ≤ 2,5 M px²; hier ≈ 1,15 M)
// -----------------------------------------------------------------------------
function defineTiles(kit) {
  // ---- 640er-Höhe: Rackfronten ------------------------------------------------
  kit.tile('h2_gpu_front', 160, 640, (c, w, h) => {
    rackFrame(c, w, h);
    const x0 = 12, ww = w - 24, S = unitStack(14, (h - 28) / 46);
    S.unit(1, (y, hh) => switch1U(c, x0, y, ww, hh, 24));
    S.unit(1, (y, hh) => { fr(c, '#141618', x0, y, ww, hh); vslots(c, '#2c3035', x0 + 4, y + 2, ww - 8, hh - 4, 6, 3); });
    for (let i = 0; i < 4; i++) S.unit(1, (y, hh) => powerShelf(c, x0, y, ww, hh));
    for (let i = 0; i < 10; i++) S.unit(1, (y, hh) => computeTray(c, x0, y, ww, hh, i));
    for (let i = 0; i < 9; i++) S.unit(1, (y, hh) => switchTray(c, x0, y, ww, hh));
    for (let i = 0; i < 8; i++) S.unit(1, (y, hh) => computeTray(c, x0, y, ww, hh, i + 10));
    for (let i = 0; i < 4; i++) S.unit(1, (y, hh) => powerShelf(c, x0, y, ww, hh));
    const y = S.y, hh = h - 14 - y;
    fr(c, '#16181a', x0, y, ww, hh);
    meshOver(c, '#1d2024', x0, y, ww, hh - 28, 5, 1.3);
    fr(c, '#e9ecef', x0 + 8, y + hh - 24, ww - 16, 16);
    txt(c, 'GPU 72x · 120 kW · 1.4 t', w / 2, y + hh - 16, 8.5, '#111', 'center');
    fr(c, '#f5c400', x0 + 2, y + 4, 22, 10); txt(c, '!', x0 + 13, y + 9.5, 9, '#111', 'center', false, '800');
  });

  kit.tile('h2_gpu_rear', 160, 640, (c, w, h) => {
    fr(c, '#0d0e10', 0, 0, w, h);
    fr(c, '#1c1e21', 8, 10, w - 16, h - 20);
    fr(c, '#2ec4d6', 16, 26, 10, h - 52); fr(c, '#c0479a', w - 26, 26, 10, h - 52);
    for (let y = 36; y < h - 30; y += 13.3) { dot(c, '#dfe5ea', 21, y, 2.4); dot(c, '#dfe5ea', w - 21, y, 2.4); }
    fr(c, '#b87333', 32, 26, 6, h - 52);
    for (let i = 0; i < 24; i++) fr(c, i % 2 ? '#6d4a2c' : '#a06b3c', 44 + i * 3, 150, 2, 330);
    fr(c, '#2a2d31', 42, 140, 76, 8); fr(c, '#2a2d31', 42, 482, 76, 8);
    meshOver(c, 'rgba(14,15,17,0.86)', 8, 10, w - 16, h - 20, 5.2, 1.8);
    fr(c, '#3a3f45', w - 14, h / 2 - 40, 4, 80);
    fr(c, '#e9ecef', 40, h - 34, 80, 14); txt(c, 'REAR · LIQUID', w / 2, h - 27, 8, '#111', 'center');
  });

  kit.tile('h2_gpu_open', 160, 640, (c, w, h) => {
    // Rückseite hinter der offenen Tür: Steckverbinder der Trays, QD-Kupplungen
    fr(c, '#121417', 0, 0, w, h);
    const S = unitStack(14, (h - 28) / 46);
    const conn = (y, hh, kind) => {
      fr(c, '#1b1e22', 4, y + 0.5, w - 8, hh - 1);
      if (kind === 'psu') { fr(c, '#b87333', 30, y + 2, 100, hh - 4); return; }
      fr(c, '#2b2f34', 44, y + 1.5, 32, hh - 3); fr(c, '#2b2f34', 84, y + 1.5, 32, hh - 3);
      vslots(c, '#c9a24a', 46, y + 3, 28, hh - 6, 2.2, 1); vslots(c, '#c9a24a', 86, y + 3, 28, hh - 6, 2.2, 1);
      if (kind === 'cpu') { dot(c, '#2ec4d6', 20, y + hh / 2, 3); dot(c, '#c0479a', w - 20, y + hh / 2, 3); }
    };
    S.unit(2, (y, hh) => fr(c, '#202326', 4, y, w - 8, hh));
    for (let i = 0; i < 4; i++) S.unit(1, (y, hh) => conn(y, hh, 'psu'));
    for (let i = 0; i < 10; i++) S.unit(1, (y, hh) => conn(y, hh, 'cpu'));
    for (let i = 0; i < 9; i++) S.unit(1, (y, hh) => conn(y, hh, 'sw'));
    for (let i = 0; i < 8; i++) S.unit(1, (y, hh) => conn(y, hh, 'cpu'));
    for (let i = 0; i < 4; i++) S.unit(1, (y, hh) => conn(y, hh, 'psu'));
    fr(c, '#1a1c1f', 4, S.y, w - 8, h - 14 - S.y);
  });

  kit.tile('h2_leaf_front', 160, 640, (c, w, h) => {
    rackFrame(c, w, h);
    const R = prng(7), x0 = 12, ww = w - 24, S = unitStack(14, (h - 28) / 46);
    S.unit(2, (y, hh) => { fr(c, '#1d2024', x0, y, ww, hh); for (let k = 0; k < 12; k++) fr(c, '#3cc8c8', x0 + 6 + k * 10, y + 4, 7, hh - 8); });
    for (let s = 0; s < 8; s++) {
      S.unit(2, (y, hh) => {
        fr(c, '#24282d', x0, y + 0.5, ww, hh - 1);
        for (let k = 0; k < 16; k++) for (let r = 0; r < 2; r++) cage(c, x0 + 4 + k * 7.6, y + 2 + r * (hh - 4) / 2, 6.6, (hh - 4) / 2 - 1);
        dot(c, '#39ff79', x0 + ww - 3, y + 4, 1.3);
      });
      S.unit(1, (y, hh) => { fr(c, '#131518', x0, y, ww, hh); vslots(c, '#2c3035', x0 + 4, y + 2, ww - 8, hh - 4, 8, 4); });
    }
    fr(c, '#16181a', x0, S.y, ww, h - 14 - S.y);
    fiberFall(c, x0 + 4, x0 + ww - 4, 40, S.y - 30, 70, R);
    fr(c, '#e9ecef', x0 + 8, h - 38, ww - 16, 16); txt(c, 'RAIL LEAF 800G', w / 2, h - 30, 8.5, '#111', 'center');
  });

  kit.tile('h2_spine_front', 160, 640, (c, w, h) => {
    rackFrame(c, w, h);
    const R = prng(11), x0 = 12, ww = w - 24, S = unitStack(14, (h - 28) / 46);
    for (let p = 0; p < 2; p++) S.unit(1, (y, hh) => { fr(c, '#1d2024', x0, y, ww, hh); for (let k = 0; k < 12; k++) fr(c, p ? '#f2c500' : '#3cc8c8', x0 + 6 + k * 10, y + 3, 7, hh - 6); });
    S.unit(1, () => {});
    for (let s = 0; s < 4; s++) {
      S.unit(5, (y, hh) => {
        fr(c, '#2a2e33', x0, y + 1, ww, hh - 2); fr(c, '#3e444b', x0, y + 1, ww, 3);
        for (let r = 0; r < 4; r++) for (let k = 0; k < 18; k++) cage(c, x0 + 3 + k * 7.3, y + 7 + r * 13.5, 6.4, 11);
        fr(c, '#0f1113', x0 + 3, y + hh - 9, ww - 6, 6); dot(c, '#39ff79', x0 + 8, y + hh - 6, 1.4); dot(c, '#39d0ff', x0 + 14, y + hh - 6, 1.4);
      });
      S.unit(1, (y, hh) => { fr(c, '#131518', x0, y, ww, hh); vslots(c, '#2c3035', x0 + 4, y + 2, ww - 8, hh - 4, 8, 4); });
    }
    fr(c, '#16181a', x0, S.y, ww, h - 14 - S.y);
    fiberFall(c, x0 + 4, x0 + ww - 4, 50, S.y - 20, 120, R);
    fr(c, '#e9ecef', x0 + 8, h - 38, ww - 16, 16); txt(c, 'SCALE-OUT SPINE', w / 2, h - 30, 8.5, '#111', 'center');
  });

  kit.tile('h2_storage_front', 160, 640, (c, w, h) => {
    rackFrame(c, w, h);
    const x0 = 12, ww = w - 24, S = unitStack(14, (h - 28) / 46);
    S.unit(1, (y, hh) => switch1U(c, x0, y, ww, hh, 32));
    S.unit(1, (y, hh) => switch1U(c, x0, y, ww, hh, 32));
    S.unit(1, (y, hh) => fr(c, '#131518', x0, y, ww, hh));
    for (let s = 0; s < 20; s++) {
      S.unit(2, (y, hh) => {
        fr(c, '#2b2f34', x0, y + 0.5, ww, hh - 1);
        for (let k = 0; k < 24; k++) {
          const bx = x0 + 4 + k * 5.1;
          fr(c, '#474d55', bx, y + 2, 4.2, hh - 4); fr(c, '#9aa1a8', bx + 0.6, y + 2.5, 3, 1.5);
          dot(c, (k * 7 + s) % 11 === 0 ? '#4aa8ff' : '#39ff79', bx + 2.1, y + hh - 4, 0.9);
        }
      });
    }
    fr(c, '#16181a', x0, S.y, ww, h - 14 - S.y);
    fr(c, '#e9ecef', x0 + 8, h - 36, ww - 16, 14); txt(c, 'NVMe-oF · PFS', w / 2, h - 29, 8.5, '#111', 'center');
  });

  kit.tile('h2_fe_front', 160, 640, (c, w, h) => {
    rackFrame(c, w, h);
    const x0 = 12, ww = w - 24, S = unitStack(14, (h - 28) / 46);
    S.unit(1, (y, hh) => switch1U(c, x0, y, ww, hh, 48, '#e2e4e6'));
    S.unit(1, (y, hh) => switch1U(c, x0, y, ww, hh, 48, '#e2e4e6'));
    S.unit(1, (y, hh) => switch1U(c, x0, y, ww, hh, 24, '#1f6fdb'));
    S.unit(1, (y, hh) => fr(c, '#131518', x0, y, ww, hh));
    for (let s = 0; s < 32; s++) {
      S.unit(1, (y, hh) => {
        fr(c, '#c9cdd1', x0, y + 0.5, ww, hh - 1);
        vslots(c, '#7d848b', x0 + 6, y + 2.5, 56, hh - 5, 3, 1.6);
        for (let k = 0; k < 4; k++) fr(c, '#5a616a', x0 + 68 + k * 12, y + 2.5, 10, hh - 5);
        dot(c, '#39ff79', x0 + ww - 6, y + hh / 2, 1.3);
      });
    }
    fr(c, '#16181a', x0, S.y, ww, h - 14 - S.y);
    fr(c, '#e9ecef', x0 + 8, h - 36, ww - 16, 14); txt(c, 'FRONT-END · CPU', w / 2, h - 29, 8.5, '#111', 'center');
  });

  kit.tile('h2_cdu_front', 224, 640, (c, w, h) => {
    fr(c, '#cfd3d7', 0, 0, w, h); fr(c, '#e1e4e7', 6, 6, w - 12, h - 12);
    fr(c, '#b9bec3', 10, 12, w - 20, 70); hslots(c, '#5b6168', 16, 18, w - 32, 60, 6, 3);
    fr(c, '#39ff79', 30, 96, w - 60, 5);
    fr(c, '#1a1d21', 34, 114, w - 68, 116); fr(c, '#07131c', 40, 120, w - 80, 104);
    txt(c, 'CDU-01  RUN', 48, 132, 10, '#5ee0ff', 'left', true);
    txt(c, 'TCS  32.0°C ▸', 48, 152, 10, '#2ec4d6', 'left', true);
    txt(c, 'TCS  44.5°C ◂', 48, 168, 10, '#e07ac0', 'left', true);
    txt(c, 'FLOW 1420 l/min', 48, 186, 10, '#cfe8ff', 'left', true);
    txt(c, 'ΔP 1.8 bar  P1+P2', 48, 204, 10, '#cfe8ff', 'left', true);
    fr(c, '#2a7a3a', w - 74, 210, 30, 8); fr(c, '#2a7a3a', w - 74, 196, 22, 8);
    txt(c, 'CDU 1500 kW', w / 2, 252, 15, '#1b1f24', 'center', false, '800');
    txt(c, 'LIQUID-TO-LIQUID', w / 2, 270, 10, '#3b4148', 'center');
    fr(c, '#2ec4d6', 30, 284, 70, 6); fr(c, '#c0479a', w - 100, 284, 70, 6);
    // Türen
    sr(c, '#9aa0a6', 2, 12, 300, w / 2 - 14, 320); sr(c, '#9aa0a6', 2, w / 2 + 2, 300, w / 2 - 14, 320);
    fr(c, '#8d939a', w / 2 - 16, 430, 5, 50); fr(c, '#8d939a', w / 2 + 11, 430, 5, 50);
    hslots(c, '#9aa0a6', 24, 520, w / 2 - 38, 80, 6, 3); hslots(c, '#9aa0a6', w / 2 + 14, 520, w / 2 - 38, 80, 6, 3);
    fr(c, '#f5c400', 26, 316, 34, 30); c.fillStyle = '#111'; c.beginPath(); c.moveTo(43, 320); c.lineTo(57, 342); c.lineTo(29, 342); c.closePath(); c.fill();
    fr(c, '#f5c400', 41, 327, 4, 9); fr(c, '#f5c400', 41, 338, 4, 3);
    txt(c, 'P1', 30, 360, 10, '#3b4148'); txt(c, 'P2', w / 2 + 16, 360, 10, '#3b4148');
    fr(c, '#5a6068', 0, h - 18, w, 18);
  });

  // ---- 512er-Höhe ---------------------------------------------------------------
  kit.tile('h2_tray_top', 256, 512, (c, w, h) => {
    // geöffnetes Compute-Tray von oben (Front unten): 2 CPUs, 4 GPUs, Kühlplatten-Schläuche
    fr(c, '#6f767d', 0, 0, w, h); fr(c, '#1f4a33', 10, 10, w - 20, h - 20);
    for (let i = 0; i < 40; i++) fr(c, 'rgba(160,200,150,0.18)', 14 + (i * 37) % (w - 30), 14, 1, h - 28);
    const chip = (x, y, s, col, lab) => { fr(c, '#0f1112', x - 4, y - 4, s + 8, s + 8); fr(c, col, x, y, s, s); txt(c, lab, x + s / 2, y + s + 12, 10, '#e8f0e8', 'center', true); };
    chip(28, 60, 72, '#2a2d31', 'GPU 0'); chip(w - 100, 60, 72, '#2a2d31', 'GPU 1');
    chip(28, 300, 72, '#2a2d31', 'GPU 2'); chip(w - 100, 300, 72, '#2a2d31', 'GPU 3');
    chip(48, 192, 52, '#34383d', 'CPU 0'); chip(w - 100, 192, 52, '#34383d', 'CPU 1');
    for (let k = 0; k < 6; k++) fr(c, '#1b1d20', w / 2 - 18 + k * 6, 170, 4, 96);
    // Front: E1.S, NICs, OSFP
    fr(c, '#2a2d31', 10, h - 58, w - 20, 44);
    for (let k = 0; k < 4; k++) fr(c, '#8e959c', 18 + k * 24, h - 52, 20, 34);
    for (let k = 0; k < 4; k++) cage(c, 120 + k * 30, h - 50, 26, 26);
    // Rückseite: Steckverbinder + QD
    fr(c, '#2b2f34', 40, 10, w - 80, 20); vslots(c, '#c9a24a', 44, 14, w - 88, 12, 3, 1.4);
    dot(c, '#2ec4d6', 24, 22, 8); dot(c, '#c0479a', w - 24, 22, 8);
    txt(c, 'COMPUTE TRAY · 1U', w / 2, h - 66, 10, '#e8f0e8', 'center', true);
  });

  // ---- 256/128er-Höhe ------------------------------------------------------------
  kit.tile('h2_side', 64, 256, (c, w, h) => {
    fr(c, '#16171a', 0, 0, w, h);
    fr(c, '#1d1f22', 3, 3, w - 6, h - 6);
    fr(c, '#0c0d0e', 0, h / 2 - 1, w, 2);
    for (let i = 0; i < 6; i++) fr(c, 'rgba(255,255,255,0.025)', 0, i * 43, w, 20);
  });
  kit.tile('h2_cdu_side', 128, 256, (c, w, h) => {
    fr(c, '#d5d9dd', 0, 0, w, h); sr(c, '#a4aab0', 3, 4, 4, w - 8, h - 8);
    fr(c, '#1d2b3a', 14, 18, w - 28, 26); txt(c, 'CDU', w / 2, 31, 15, '#fff', 'center', false, '800');
    // Prinzipschema FWS <-> Wärmetauscher <-> TCS
    fr(c, '#2d7dd2', 18, 70, 8, 70); fr(c, '#d2452d', 34, 70, 8, 70);
    fr(c, '#8d939a', 48, 76, 30, 58); hslots(c, '#c9cdd1', 52, 80, 22, 50, 6, 2);
    fr(c, '#2ec4d6', 86, 70, 8, 70); fr(c, '#c0479a', 102, 70, 8, 70);
    txt(c, 'FWS', 30, 152, 10, '#222', 'center'); txt(c, 'TCS', 98, 152, 10, '#222', 'center');
    txt(c, 'HX', 63, 64, 10, '#222', 'center');
    fr(c, '#f5c400', 18, 176, w - 36, 34); txt(c, 'LECKAGE?', w / 2, 187, 10, '#111', 'center', false, '800');
    txt(c, '→ NOC 1100', w / 2, 201, 9, '#111', 'center');
  });
  kit.tile('h2_vesda', 128, 128, (c, w, h) => {
    fr(c, '#e9ebed', 0, 0, w, h); fr(c, '#c62828', 0, 0, w, 22); txt(c, 'ASD / VESDA', w / 2, 12, 11, '#fff', 'center', false, '700');
    const cols = ['#39ff79', '#39ff79', '#9be22d', '#f5c400', '#f08c1a', '#d0302b'];
    for (let i = 0; i < 6; i++) fr(c, i < 2 ? cols[i] : '#3a3f45', 18 + i * 16, 40, 12, 22);
    txt(c, 'ALERT  ACTION  FIRE1  FIRE2', w / 2, 74, 7, '#333', 'center');
    fr(c, '#2a2f35', 20, 88, w - 40, 22); txt(c, '0.002 %obs/m', w / 2, 99, 9, '#5ee0ff', 'center', true);
  });
  kit.tile('h2_grille', 64, 128, (c, w, h) => {
    fr(c, '#d7dadc', 0, 0, w, h); fr(c, '#2a2d30', 4, 4, w - 8, h - 8);
    for (let x = 4; x < w - 4; x += 6) fr(c, '#9da2a6', x, 4, 1.5, h - 8);
    for (let y = 4; y < h - 4; y += 6) fr(c, '#9da2a6', 4, y, w - 8, 1.5);
  });
  kit.tile('h2_sensor', 64, 64, (c, w, h) => {
    fr(c, '#f2f3f4', 0, 0, w, h); fr(c, '#06131c', 8, 10, w - 16, 26);
    txt(c, '24.6°C', w / 2, 23, 11, '#5ee0ff', 'center', true); txt(c, '41 %rF', w / 2, 47, 10, '#333', 'center', true);
    vslots(c, '#b8bcc0', 10, 54, w - 20, 6, 4, 2);
  });
}

// -----------------------------------------------------------------------------
// Reihen & Racks
// -----------------------------------------------------------------------------
const RACK_FACES = {
  gpu: { pz: 'h2_gpu_front', nz: 'h2_gpu_rear', px: 'h2_side', nx: 'h2_side', py: 'h2_side' },
  leaf: { pz: 'h2_leaf_front', nz: 'h2_side', px: 'h2_side', nx: 'h2_side', py: 'h2_side' },
  spine: { pz: 'h2_spine_front', nz: 'h2_side', px: 'h2_side', nx: 'h2_side', py: 'h2_side' },
  sto: { pz: 'h2_storage_front', nz: 'h2_side', px: 'h2_side', nx: 'h2_side', py: 'h2_side' },
  fe: { pz: 'h2_fe_front', nz: 'h2_side', px: 'h2_side', nx: 'h2_side', py: 'h2_side' },
  cdu: { pz: 'h2_cdu_front', nz: 'h2_cdu_side', px: 'h2_cdu_side', nx: 'h2_cdu_side' },
};
const SEQ = {
  gpu: ['cdu', 'gpu', 'gpu', 'gpu', 'gpu', 'gpu', 'leaf', 'gpu', 'gpu', 'gpu', 'gpu', 'gpu'],
  sto: Array(12).fill('sto'), fe: Array(12).fill('fe'), net: Array(12).fill('spine'),
};
/** Punkt im Rack-Koordinatensystem (lx rechts von vorn gesehen, lz + = Front) -> Welt */
function rp(r, lx, y, lz) {
  return r.rot === 0 ? [r.x + lx, y, r.z + lz] : [r.x - lx, y, r.z - lz];
}
/** Welt-z einer Reihe für lokales lz (lz + = Richtung Front) */
function wz(row, lz) { return row.rot === 0 ? row.zc + lz : row.zc - lz; }
/** Weltposition aus Kachel-Koordinaten (Front, Kachel 160 x 640 = 0,6 x 2,3 m) */
function tileY(ty) { return (1 - ty / 640) * RH; }
const U_PX = (640 - 28) / 46;
function uY(u) { return tileY(14 + (u + 0.5) * U_PX); }

function buildRows(kit) {
  const rows = [];
  const defRow = (id, zc, rot, kW, kE, pod) => rows.push({ id, zc, rot, pod, seq: { W: SEQ[kW], E: SEQ[kE] }, racks: [] });
  defRow('N', NETROW.zc, 0, 'net', 'net', null);
  for (const p of PODS) {
    if (p.kind === 'gpu') {
      defRow(p.id + 'A', p.hot[0] - RD / 2, PI, 'gpu', 'gpu', p.id);
      defRow(p.id + 'B', p.hot[1] + RD / 2, 0, 'gpu', 'gpu', p.id);
    } else {
      defRow(p.id + 'A', p.hot[0] - RD / 2, PI, 'sto', 'fe', p.id);
      defRow(p.id + 'B', p.hot[1] + RD / 2, 0, 'sto', 'sto', p.id);
    }
  }
  const leds = [];
  const R = kit.rng(2207);
  for (const row of rows) {
    for (const half of ['W', 'E']) {
      const dir = half === 'W' ? -1 : 1;
      const start = half === 'W' ? XW_IN : XE_IN;
      let cur = start;
      row.seq[half].forEach((type, i) => {
        const w = type === 'cdu' ? 0.8 : RW;
        const r = { type, x: cur + dir * w / 2, z: row.zc, rot: row.rot, w, half, row, i };
        cur += dir * w;
        row.racks.push(r);
        kit.box('paint', [w, RH, RD], [r.x, RH / 2, r.z], { rotY: r.rot, faces: RACK_FACES[type], skip: ['ny'] });
        rackLeds(r, leds, R);
      });
      row['x' + half] = [Math.min(start, cur), Math.max(start, cur)];
      kit.collider([Math.min(start, cur), row.zc - RD / 2], [Math.max(start, cur), row.zc + RD / 2]);
    }
  }
  kit.leds(leds);
  return rows;
}

function rackLeds(r, leds, R) {
  const f = RD / 2 + 0.006;
  const add = (lx, y, c, m, s = 0.007) => leds.push({ p: rp(r, lx, y, f), c, m, s });
  if (r.type === 'gpu') {
    for (let k = 0; k < 18; k += 3) add(0.262, uY(6 + k + (k >= 10 ? 9 : 0)), 0x39ff79, 2);
    add(0.243, uY(16 + (r.i % 9)), 0x39d0ff, 0);
    add(0.262, uY(3), 0x39ff79, 0); add(0.262, uY(34), 0x39ff79, 0);
  } else if (r.type === 'leaf' || r.type === 'spine') {
    for (let k = 0; k < 6; k++) add(-0.21 + R() * 0.42, 0.7 + R() * 1.4, k % 3 ? 0x39ff79 : 0xffb020, 2, 0.006);
  } else if (r.type === 'sto' || r.type === 'fe') {
    for (let k = 0; k < 7; k++) add(-0.22 + R() * 0.44, 0.25 + R() * 1.85, R() < 0.15 ? 0x4aa8ff : 0x39ff79, 2, 0.006);
  } else if (r.type === 'cdu') {
    add(-0.2, tileY(98), 0x39ff79, 0, 0.012); add(0.2, tileY(98), 0x39ff79, 0, 0.012);
    add(0.27, tileY(214), 0x39ff79, 1, 0.008);
  }
}

// -----------------------------------------------------------------------------
// Warmgang-Einhausung (Kamin bis zur Decke, Glas-Schiebetüren an den Enden)
// -----------------------------------------------------------------------------
function buildContainment(kit) {
  const frame = 0x3a3f45;
  for (const p of PODS) {
    const len = p.kind === 'gpu' ? 7.4 : 7.2;
    const [h0, h1] = p.hot, hc = (h0 + h1) / 2;
    for (const half of ['W', 'E']) {
      const xin = half === 'W' ? XW_IN : XE_IN;
      const xout = half === 'W' ? XW_IN - len : XE_IN + len;
      const xc = (xin + xout) / 2;
      // Kaminwände auf den Rack-Rückkanten
      for (const zf of [h0, h1]) {
        kit.box('glass', [len, 2.66, 0.012], [xc, 3.65, zf], { color: 0xd8e4ea });
        kit.box('metal', [len, 0.05, 0.05], [xc, 2.325, zf], { color: frame });
        kit.box('metal', [len, 0.05, 0.05], [xc, 4.975, zf], { color: frame });
        for (let k = 0; k <= Math.round(len / 1.2); k++) {
          const x = Math.min(xin, xout) + Math.min(len, k * 1.2);
          kit.box('metal', [0.04, 2.66, 0.05], [x, 3.65, zf], { color: frame, ao: false });
        }
      }
      // Stirnseiten: innen (Mittelgang) und außen
      for (const end of ['in', 'out']) {
        const xe = end === 'in' ? xin : xout;
        const out = (xe > xc) ? 1 : -1;                  // Normale nach außen
        const xs = xe + out * 0.04;
        for (const zz of [h0 + 0.03, h1 - 0.03]) kit.box('metal', [0.06, 5.0, 0.06], [xs, 2.5, zz], { color: frame, ao: false });
        kit.box('metal', [0.07, 0.1, RD], [xs, 2.25, hc], { color: frame, ao: false });
        kit.box('glass', [0.012, 2.66, RD - 0.08], [xs, 3.65, hc], { color: 0xd8e4ea });
        const isOpen = end === 'in' && p.id === OPEN_HOT.pod && half === OPEN_HOT.half;
        const dz = isOpen ? 1.12 : 0;                     // offene Tür: vor Reihe B geschoben
        const lx = xs + out * 0.05;
        const zl = hc + dz;
        kit.box('glass', [0.014, 2.1, 1.06], [lx, 1.11, zl], { color: 0xd8e4ea });
        kit.box('metal', [0.03, 2.16, 0.04], [lx, 1.1, zl - 0.53], { color: frame, ao: false });
        kit.box('metal', [0.03, 2.16, 0.04], [lx, 1.1, zl + 0.53], { color: frame, ao: false });
        kit.box('metal', [0.03, 0.08, 1.06], [lx, 0.06, zl], { color: frame, ao: false });
        kit.box('metal', [0.03, 0.06, 1.06], [lx, 2.15, zl], { color: frame, ao: false });
        kit.box('metal', [0.05, 0.6, 0.03], [lx + out * 0.03, 1.05, zl + (isOpen ? -0.45 : 0.45)], { color: 0xb8bec4, ao: false });
        kit.box('paint', [0.04, 0.04, 1.2], [xs, 2.3, hc], { color: 0x2a2d31, ao: false });
        if (!isOpen) kit.collider([xe - out * 0.03, h0], [xe + out * 0.11, h1]);
        kit.sign({ de: `Warmgang ${p.id}-${half}`, en: `Hot aisle ${p.id}-${half}` }, [lx + out * 0.02, 1.72, zl], out > 0 ? PI / 2 : -PI / 2,
          { w: 0.62, h: 0.15, style: 'hot' });
      }
    }
  }
}

// -----------------------------------------------------------------------------
// Strom: Stamm-Stromschienen A/B (Einspeisung Nordwand, y 4,3), Reihen-Stromschienen (y 3,3),
// Abgangskästen je Rack mit Zuleitung zu den Power-Shelves
// -----------------------------------------------------------------------------
function hanger(kit, x, y0, z, y1 = 5.0) {
  kit.cyl('metal', 0.007, y1 - y0, [x, (y0 + y1) / 2, z], { seg: 4, open: true, color: 0x8a9097 });
}

function buildPower(kit, rows) {
  const { COLORS: C, L } = kit;
  const H = L.HALL2;
  const zWall = H.z0 + 0.125;
  const lanes = [
    { key: 'A', lz: -0.1, x: H.feedA[0], col: C.powerA },
    { key: 'B', lz: -0.4, x: H.feedB[0], col: C.powerB },
  ];
  for (const ln of lanes) {
    const zMax = Math.max(...rows.map(r => wz(r, ln.lz)));
    kit.block('metal', [ln.x - 0.11, Y.trunk - 0.1, zWall], [ln.x + 0.11, Y.trunk + 0.1, zMax + 0.15], { color: ln.col });
    for (let z = zWall + 1.6; z < zMax; z += 3.2) hanger(kit, ln.x, Y.trunk + 0.1, z);
    for (const row of rows) {
      const z = wz(row, ln.lz);
      const net = row.id === 'N';
      const x0 = net ? 15.6 : 9.6, x1 = net ? 36.4 : 42.4;
      kit.block('metal', [x0, Y.bus - 0.08, z - 0.07], [x1, Y.bus + 0.08, z + 0.07], { color: ln.col });
      kit.block('metal', [ln.x - 0.1, Y.bus + 0.08, z - 0.08], [ln.x + 0.1, Y.trunk - 0.1, z + 0.08], { color: ln.col });
      kit.box('paint', [0.3, 0.3, 0.26], [ln.x, Y.trunk, z], { color: 0x8d949b });
      kit.box('paint', [0.05, 0.2, 0.18], [x0, Y.bus, z], { color: 0x5d636a, ao: false });
      kit.box('paint', [0.05, 0.2, 0.18], [x1, Y.bus, z], { color: 0x5d636a, ao: false });
      for (let x = x0 + 1.1; x < x1; x += 3.0) hanger(kit, x, Y.bus + 0.08, z);
      for (const r of row.racks) {
        if (r.type === 'cdu' && ln.key === 'B') continue;
        const p = rp(r, 0, 0, ln.lz);
        kit.box('paint', [0.26, 0.26, 0.17], [p[0], Y.bus - 0.21, p[2]], { color: 0x9aa1a8, ao: false });
        kit.box('paint', [0.264, 0.05, 0.174], [p[0], Y.bus - 0.12, p[2]], { color: ln.col, ao: false });
        const len = Y.bus - 0.34 - RH;
        kit.cyl('rubber', r.type === 'gpu' ? 0.024 : 0.016, len, [p[0] + 0.07, RH + len / 2, p[2]], { seg: 6, open: true, color: 0x1a1b1d });
      }
    }
  }
  kit.sign({ de: 'Stromschiene A · 2500 A', en: 'Busway A · 2500 A' }, [H.feedA[0], Y.trunk - 0.24, -15.2], 0, { w: 0.62, h: 0.13, style: 'power', double: true });
  kit.sign({ de: 'Stromschiene B · 2500 A', en: 'Busway B · 2500 A' }, [H.feedB[0], Y.trunk - 0.24, -15.2], 0, { w: 0.62, h: 0.13, style: 'powerB', double: true });
}

// -----------------------------------------------------------------------------
// Glasfaser: Haupttrasse vom Hauptflur (x 26, y 3,5), Doppelrinne über der Spine-Reihe,
// zwei Stamm-Rinnen am Mittelgang, Reihenrinnen über jeder Reihe ("rail-optimized")
// -----------------------------------------------------------------------------
function buildFiber(kit, rows) {
  const { COLORS: C, L } = kit;
  const H = L.HALL2;
  const cols = [C.fiberMM, C.fiberSM, C.fiberMM, C.fiberMM, C.fiberSM, C.fiberMM];
  const tray = (axis, a0, a1, c, y, w, n, r = 0.022) => {
    const len = a1 - a0, m = (a0 + a1) / 2, h = 0.1;
    const P = (u, yy, v) => (axis === 'x' ? [u, yy, v] : [v, yy, u]);
    const S = (su, sy, sv) => (axis === 'x' ? [su, sy, sv] : [sv, sy, su]);
    kit.box('plastic', S(len, 0.012, w), P(m, y - h / 2, c), { color: C.trayYellow, ao: false });
    kit.box('plastic', S(len, h, 0.012), P(m, y, c - w / 2), { color: C.trayYellow, ao: false });
    kit.box('plastic', S(len, h, 0.012), P(m, y, c + w / 2), { color: C.trayYellow, ao: false });
    const step = (w - 2 * r - 0.03) / Math.max(1, n - 1);
    for (let i = 0; i < n; i++) {
      const v = c - w / 2 + r + 0.015 + i * step;
      kit.cyl('rubber', r, len - 0.02, P(m, y - h / 2 + r + 0.008 + (i % 2) * r * 1.1, v), { axis, seg: 6, open: true, color: cols[i % cols.length] });
    }
    for (let u = a0 + 0.7; u < a1 - 0.3; u += 2.4) {
      kit.box('metal', S(0.04, 0.03, w + 0.1), P(u, y - h / 2 - 0.02, c), { color: 0x8a9097, ao: false });
      for (const s of [-1, 1]) { const p = P(u, 0, c + s * (w / 2 + 0.035)); hanger(kit, p[0], y - h / 2 - 0.02, p[2]); }
    }
  };
  const zDeck = -17.45;
  // Haupttrasse vom Hauptflur (HALL2.fiberIn) bis über die Spine-Reihe
  tray('z', zDeck, H.fiberIn[2] - 0.13, H.fiberIn[0], H.fiberIn[1], 0.3, 4, 0.026);
  tray('x', 16.2, 35.8, zDeck, 3.5, 0.6, 12, 0.026);                 // obere Etage
  tray('x', 16.2, 24.65, zDeck, Y.tray, 0.6, 12, 0.026);             // untere Etage West
  tray('x', 27.35, 35.8, zDeck, Y.tray, 0.6, 12, 0.026);             // untere Etage Ost
  const zEnd = Math.max(...rows.map(r => wz(r, 0.42))) + 0.2;
  tray('z', zDeck + 0.3, zEnd, 24.4, Y.tray, 0.5, 9, 0.024);         // Stamm West
  tray('z', zDeck + 0.3, zEnd, 27.6, Y.tray, 0.5, 9, 0.024);         // Stamm Ost
  for (const row of rows) {
    if (row.id === 'N') continue;
    const z = wz(row, 0.42);
    tray('x', row.xW[0], 24.65, z, Y.tray, 0.36, 5);
    tray('x', 27.35, row.xE[1], z, Y.tray, 0.36, 5);
  }
  // Abgänge ("Wasserfälle") in die Racks
  const drop = (r, lx, lz, rad, col) => {
    const y0 = Y.tray - 0.05, len = y0 - RH;
    kit.cyl('rubber', rad, len, rp(r, lx, RH + len / 2, lz), { seg: 6, open: true, color: col });
  };
  for (const row of rows) {
    for (const r of row.racks) {
      if (r.type === 'gpu') { drop(r, -0.12, 0.42, 0.026, C.fiberMM); drop(r, 0.1, 0.42, 0.016, C.oob); }
      else if (r.type === 'leaf') { drop(r, -0.16, 0.42, 0.04, C.fiberMM); drop(r, 0, 0.42, 0.04, C.fiberSM); drop(r, 0.16, 0.42, 0.04, C.fiberMM); }
      else if (r.type === 'spine') { for (const lx of [-0.18, -0.06, 0.06, 0.18]) drop(r, lx, 0.35, 0.036, lx > 0.1 ? C.fiberSM : C.fiberMM); }
      else if (r.type === 'sto' || r.type === 'fe') drop(r, 0, 0.42, 0.024, C.fiberMM);
    }
  }
}

// -----------------------------------------------------------------------------
// Flüssigkühlung: Facility Water (FWS) Nordwand -> CDUs; TCS-Sekundärkreis im Warmgang
// -----------------------------------------------------------------------------
function buildLiquid(kit, rows) {
  const { COLORS: C, L } = kit;
  const H = L.HALL2;
  const RS = 0.085, RB = 0.05, RT = 0.045;
  const cdus = [];
  for (const row of rows) for (const r of row.racks) if (r.type === 'cdu') cdus.push(r);
  const hdr = { W: { s: 23.65, r: 23.95 }, E: { s: 28.35, r: 28.05 } };
  const zEnd = (half, lz) => Math.max(...cdus.filter(c => c.half === half).map(c => wz(c.row, lz))) + 0.12;
  const [sx, sy, sz] = H.fwsSupply, [rx, ry, rz] = H.fwsReturn;
  const yS = Y.fwsS, yR = Y.fwsR, z1 = -16.3, z2 = -16.6, zr = -18.7;
  const sup = { color: C.chwSupply }, ret = { color: C.chwReturn };
  kit.pipe('pipe', RS, [[sx, sy, sz], [sx, sy, zr], [sx, yS, zr], [sx, yS, z1], [hdr.W.s, yS, z1], [hdr.W.s, yS, zEnd('W', 0.05)]], sup);
  kit.pipe('pipe', RS, [[hdr.W.s, yS, z1], [hdr.E.s, yS, z1], [hdr.E.s, yS, zEnd('E', 0.05)]], sup);
  kit.pipe('pipe', RS, [[hdr.E.r, yR, zEnd('E', -0.25)], [hdr.E.r, yR, z2], [hdr.W.r, yR, z2]], ret);
  kit.pipe('pipe', RS, [[hdr.W.r, yR, zEnd('W', -0.25)], [hdr.W.r, yR, z2], [rx, yR, z2], [rx, yR, zr], [rx, ry, zr], [rx, ry, rz]], ret);
  for (const [x, y, z, col] of [[hdr.W.s, yS, zEnd('W', 0.05), C.chwSupply], [hdr.E.s, yS, zEnd('E', 0.05), C.chwSupply],
    [hdr.W.r, yR, zEnd('W', -0.25), C.chwReturn], [hdr.E.r, yR, zEnd('E', -0.25), C.chwReturn]]) {
    kit.cyl('metal', RS * 1.15, 0.05, [x, y, z], { axis: 'z', seg: 12, color: col });
  }
  for (const [x, y, z] of [[sx, yS, -17.6], [rx, yR, -17.6], [21.6, yS, z1], [22.6, yR, z2], [26, yS, z1], [26, yR, z2]]) {
    hanger(kit, x, y + 0.09, z);
  }
  // Stichleitungen zu jeder CDU (mit Flansch und Absperrklappe)
  for (const c of cdus) {
    const hd = hdr[c.half], inner = c.half === 'W' ? 1 : -1;
    const zs = wz(c.row, 0.05), zq = wz(c.row, -0.25);
    const xs = c.x - inner * 0.1, xq = c.x + inner * 0.15;
    kit.pipe('pipe', RB, [[hd.s, yS, zs], [xs, yS, zs], [xs, RH + 0.02, zs]], sup);
    kit.pipe('pipe', RB, [[xq, RH + 0.02, zq], [xq, yR, zq], [hd.r, yR, zq]], ret);
    for (const [x, z, hc] of [[xs, zs, 0x1f5fb0], [xq, zq, 0xc0392b]]) {
      kit.cyl('metal', RB + 0.025, 0.05, [x, RH + 0.045, z], { seg: 10, color: 0x9aa1a8 });
      kit.cyl('metal', RB + 0.022, 0.1, [x, 2.95, z], { seg: 10, color: 0x6b7178 });
      kit.box('paint', [0.2, 0.024, 0.04], [x + inner * 0.09, 2.95, z], { color: hc, ao: false });
    }
  }
  // TCS (Technology Cooling System): CDU -> Rohre im Warmgang -> Schläuche zu den Rack-Manifolds
  for (const row of rows) {
    const pod = PODS.find(p => p.id === row.pod);
    if (!pod || pod.kind !== 'gpu') continue;
    for (const half of ['W', 'E']) {
      const rk = row.racks.filter(r => r.half === half);
      const cdu = rk.find(r => r.type === 'cdu');
      const inner = half === 'W' ? 1 : -1;
      const zt = wz(row, -0.75), zf = wz(row, -0.6), zh = wz(row, -0.63);
      const xo = half === 'W' ? row.xW[0] + 0.25 : row.xE[1] - 0.25;
      const cs = cdu.x - inner * 0.1, cq = cdu.x + inner * 0.15;
      kit.pipe('pipe', RT, [[cs, 2.0, zf], [cs, 2.0, zt], [cs, Y.tcsS, zt], [xo, Y.tcsS, zt]], { color: C.tcsSupply });
      kit.pipe('pipe', RT, [[xo, Y.tcsR, zt], [cq, Y.tcsR, zt], [cq, 2.15, zt], [cq, 2.15, zf]], { color: C.tcsReturn });
      kit.cyl('metal', RT * 1.2, 0.04, [xo - inner * 0.02, Y.tcsS, zt], { axis: 'x', seg: 10, color: C.tcsSupply });
      kit.cyl('metal', RT * 1.2, 0.04, [xo - inner * 0.02, Y.tcsR, zt], { axis: 'x', seg: 10, color: C.tcsReturn });
      for (const r of rk) {
        if (r.type !== 'gpu') continue;
        const x1 = r.x - 0.1, x2 = r.x + 0.1;
        kit.cable('rubber', 0.017, [[x1, Y.tcsS - 0.03, zt], [x1, 2.36, wz(row, -0.69)], [x1, 2.22, zh]], { seg: 6, radial: 5, color: C.tcsSupply });
        kit.cable('rubber', 0.017, [[x2, 2.22, zh], [x2, 2.52, wz(row, -0.65)], [x2, Y.tcsR - 0.03, zt]], { seg: 6, radial: 5, color: C.tcsReturn });
      }
      for (let x = Math.min(xo, cdu.x) + 0.9; x < Math.max(xo, cdu.x); x += 2.4) hanger(kit, x, Y.tcsR + 0.045, zt);
      kit.block('rubber', [Math.min(xo, cdu.x), 0, zt - 0.006], [Math.max(xo, cdu.x), 0.008, zt + 0.006], { color: 0xf2c200, ao: false });
      // Leckage-Sensor rund um den CDU-Sockel
      const cz0 = row.zc - RD / 2 - 0.03, cz1 = row.zc + RD / 2 + 0.03;
      kit.block('rubber', [cdu.x - 0.43, 0, cz0 - 0.006], [cdu.x + 0.43, 0.008, cz0 + 0.006], { color: 0xf2c200, ao: false });
      kit.block('rubber', [cdu.x - 0.43, 0, cz1 - 0.006], [cdu.x + 0.43, 0.008, cz1 + 0.006], { color: 0xf2c200, ao: false });
    }
  }
  // Beschriftung
  kit.sign({ de: 'Facility Water Vorlauf → CDU', en: 'Facility water supply → CDU' }, [21.6, yS - 0.21, z1], 0, { w: 0.78, h: 0.13, style: 'cold', double: true });
  kit.sign({ de: 'Facility Water Rücklauf', en: 'Facility water return' }, [22.4, yR - 0.21, z2], 0, { w: 0.66, h: 0.13, style: 'hot', double: true });
  kit.sign({ de: 'TCS Vorlauf 32 °C', en: 'TCS supply 32 °C' }, [20.2, 2.32, -1.44], 0, { w: 0.36, h: 0.09, style: 'cold' });
  kit.sign({ de: 'TCS Rücklauf 45 °C', en: 'TCS return 45 °C' }, [20.2, 2.61, -1.43], 0, { w: 0.36, h: 0.09, style: 'hot' });
}

// -----------------------------------------------------------------------------
// Showcase vor der Südtür: GPU-Rack (Rücktür offen: NVLink-Spine, Manifolds, DC-Busbar)
// + Compute-Tray auf ESD-Servicewagen (Kühlplatten, Schläuche, Schnellkupplungen)
// -----------------------------------------------------------------------------
function buildShowcase(kit) {
  const { COLORS: C } = kit;
  const sx = SHOW.x, sz = SHOW.z;
  const xF = sx - RD / 2, xB = sx + RD / 2, z0 = sz - RW / 2, z1 = sz + RW / 2;
  const steel = 0xc9ced3, copper = 0xb87333;
  // Gehäuse aus Einzelteilen (Rückseite offen)
  const DK = { px: 'h2_side', nx: 'h2_side', py: 'h2_side', ny: 'h2_side', pz: 'h2_side', nz: 'h2_side' };
  kit.box('paint', [RW, RH, 0.03], [xF + 0.015, RH / 2, sz], { rotY: -PI / 2, faces: { ...DK, pz: 'h2_gpu_front' }, skip: ['ny'] });
  for (const z of [z0 + 0.01, z1 - 0.01]) kit.box('paint', [RD - 0.03, RH, 0.02], [sx + 0.015, RH / 2, z], { faces: DK, skip: ['ny'] });
  kit.box('paint', [RD, 0.03, RW], [sx, RH - 0.015, sz], { faces: DK, ao: false });
  kit.box('paint', [RD, 0.08, RW], [sx, 0.04, sz], { color: 0x16171a, ao: false });
  kit.box('paint', [RW - 0.04, RH - 0.12, 0.01], [xB - 0.2, RH / 2, sz], { rotY: PI / 2, faces: { ...DK, pz: 'h2_gpu_open' } });
  kit.collider([xF, z0], [xB, z1]);
  // Kühlmittel-Verteiler (Manifolds): Süd = Vorlauf (cyan), Nord = Rücklauf (magenta)
  const trays = [];
  for (let i = 0; i < 10; i++) trays.push(uY(6 + i));
  for (let i = 0; i < 8; i++) trays.push(uY(25 + i));
  for (const [dz, col] of [[0.23, C.tcsSupply], [-0.23, C.tcsReturn]]) {
    const z = sz + dz;
    kit.cyl('metal', 0.024, 1.9, [22.41, 1.2, z], { seg: 10, color: steel });
    for (const y of [0.3, 2.1]) kit.cyl('metal', 0.03, 0.05, [22.41, y, z], { seg: 10, color: col });
    kit.cable('rubber', 0.02, [[22.41, 2.15, z], [22.41, 2.32, z], [22.3, 2.45, z]], { seg: 6, color: col });
    kit.cyl('metal', 0.026, 0.07, [22.25, 2.45, z], { axis: 'x', seg: 10, color: 0x9aa1a8 });
    for (const y of trays) {
      kit.cyl('metal', 0.011, 0.05, [22.375, y, z], { axis: 'x', seg: 8, color: 0xdfe5ea });
      kit.cyl('metal', 0.013, 0.012, [22.355, y, z], { axis: 'x', seg: 8, color: col });
      kit.cyl('rubber', 0.008, 0.05, [22.33, y, z], { axis: 'x', seg: 6, open: true, color: 0x222428 });
    }
  }
  // NVLink-Kupfer-Spine: 4 Kartuschen + Kabelbänder zu Switch- und Compute-Trays
  for (let k = 0; k < 4; k++) {
    const z = sz - 0.12 + k * 0.08;
    kit.box('paint', [0.07, 1.36, 0.06], [22.43, 1.32, z], { color: 0x1d1f22, ao: false });
    for (let j = 0; j < 8; j++) kit.cyl('metal', 0.0045, 1.3, [22.468, 1.32, z - 0.026 + j * 0.0075], { seg: 5, open: true, color: j % 2 ? 0x9c6236 : copper });
  }
  for (let i = 0; i < 9; i++) kit.box('metal', [0.1, 0.012, 0.3], [22.35, uY(16 + i), sz], { color: copper, ao: false });
  for (const y of trays) for (const dz of [-0.1, 0.1]) kit.box('metal', [0.1, 0.009, 0.07], [22.35, y + 0.012, sz + dz], { color: 0x9c6236, ao: false });
  // 48–54-V-DC-Busbar (Stromschiene im Rack) + Power-Shelf-Abgriffe
  kit.box('metal', [0.02, 2.0, 0.03], [22.34, 1.2, sz - 0.175], { color: copper, ao: false });
  for (const u of [2, 3, 4, 5, 33, 34, 35, 36]) kit.box('metal', [0.05, 0.02, 0.05], [22.33, uY(u), sz - 0.175], { color: 0xd09050, ao: false });
  // Geöffnete Rücktür (100° um Scharnier bei z0)
  kit.box('paint', [RW, 2.2, 0.035], [22.795, 1.15, 10.248], { rotY: 0.1745, faces: DK });
  kit.box('metal', [0.03, 0.45, 0.03], [22.99, 1.15, 10.18], { color: 0xb8bec4, ao: false });
  kit.collider([xB, 10.12], [23.14, 10.34]);
  const leds = [];
  for (let k = 0; k < 18; k += 2) leds.push({ p: [xF - 0.007, trays[k], sz + 0.262], c: 0x39ff79, m: 2, s: 0.007 });
  for (const u of [2, 3, 4, 5, 33, 34, 35, 36]) leds.push({ p: [xF - 0.007, uY(u), sz + 0.25], c: 0x39ff79, m: 0, s: 0.006 });
  kit.leds(leds);
  kit.sign({ de: 'Rack-Scale-GPU-System\n72 GPUs · 36 CPUs · ca. 120 kW · ca. 1,4 t\nRückseite offen: NVLink-Spine & Manifolds',
    en: 'Rack-scale GPU system\n72 GPUs · 36 CPUs · approx. 120 kW · approx. 1.4 t\nRear open: NVLink spine & manifolds' },
  [sx, 1.45, z1 + 0.012], 0, { w: 1.08, h: 0.42, style: 'info' });

  // ESD-Servicewagen mit geöffnetem Compute-Tray
  const cx = 21.85, cz = 11.85, top = 0.9;
  kit.box('paint', [1.4, 0.04, 0.8], [cx, top - 0.02, cz], { color: 0x5d6670, ao: false });
  kit.box('rubber', [1.3, 0.004, 0.72], [cx, top + 0.002, cz], { color: 0x3b4f63, ao: false });
  kit.box('paint', [1.4, 0.03, 0.8], [cx, 0.25, cz], { color: 0x5d6670, ao: false });
  for (const [dx, dz] of [[-0.67, -0.37], [0.67, -0.37], [-0.67, 0.37], [0.67, 0.37]]) {
    kit.cyl('metal', 0.016, top - 0.1, [cx + dx, 0.08 + (top - 0.1) / 2, cz + dz], { seg: 6, color: 0x9aa1a8 });
    kit.cyl('rubber', 0.045, 0.035, [cx + dx, 0.05, cz + dz], { axis: 'z', seg: 10, color: 0x222428 });
  }
  for (const dz of [-0.32, 0.32]) kit.cyl('metal', 0.014, 0.22, [cx - 0.74, top + 0.1, cz + dz], { seg: 6, color: 0x9aa1a8 });
  kit.cyl('metal', 0.016, 0.7, [cx - 0.74, top + 0.21, cz], { axis: 'z', seg: 8, color: 0x2a2d31 });
  kit.box('paint', [0.86, 0.004, 0.44], [cx - 0.1, 0.27, cz], { color: 0x8a9198, ao: false });   // abgenommener Deckel
  kit.collider([cx - 0.8, cz - 0.42], [cx + 0.72, cz + 0.42]);
  // Tray (Front nach Osten), Oberseite = Platine
  const tx = 21.98, tz = cz, ty = top + 0.004 + 0.022;
  kit.box('paint', [0.44, 0.044, 0.86], [tx, ty, tz], { rotY: PI / 2, faces: { py: 'h2_tray_top', px: 'h2_side', nx: 'h2_side', nz: 'h2_side', pz: 'h2_side' }, ao: false });
  const T = (px, py) => [tx + (py / 512 - 0.5) * 0.86, tz - (px / 256 - 0.5) * 0.44];   // Kachelpixel -> Welt (x,z)
  const yT = ty + 0.022;
  const qIn = T(24, 22), qOut = T(232, 22);
  for (const [q, col] of [[qIn, C.tcsSupply], [qOut, C.tcsReturn]]) {
    kit.cyl('metal', 0.012, 0.06, [q[0] - 0.03, yT + 0.012, q[1]], { axis: 'x', seg: 8, color: 0xdfe5ea });
    kit.cyl('metal', 0.015, 0.014, [q[0] - 0.065, yT + 0.012, q[1]], { axis: 'x', seg: 8, color: col });
  }
  const plates = [[64, 96, 0.115], [192, 96, 0.115], [64, 336, 0.115], [192, 336, 0.115], [74, 218, 0.085], [182, 218, 0.085]];
  for (const [px, py, s] of plates) {
    const [x, z] = T(px, py);
    kit.box('metal', [s, 0.005, s], [x, yT + 0.0025, z], { color: copper, ao: false });
    kit.box('metal', [s - 0.01, 0.014, s - 0.01], [x, yT + 0.012, z], { color: steel, ao: false });
    const bi = [x - s * 0.3, z - s * 0.25], bo = [x - s * 0.3, z + s * 0.25];
    for (const b of [bi, bo]) kit.cyl('metal', 0.006, 0.02, [b[0], yT + 0.027, b[1]], { seg: 6, color: 0xdfe5ea });
    kit.cable('rubber', 0.0065, [[qIn[0] + 0.01, yT + 0.012, qIn[1]], [(qIn[0] + bi[0]) / 2, yT + 0.07, (qIn[1] + bi[1]) / 2], [bi[0], yT + 0.036, bi[1]]], { seg: 8, radial: 5, color: C.tcsSupply });
    kit.cable('rubber', 0.0065, [[bo[0], yT + 0.036, bo[1]], [(qOut[0] + bo[0]) / 2, yT + 0.08, (qOut[1] + bo[1]) / 2], [qOut[0] + 0.01, yT + 0.012, qOut[1]]], { seg: 8, radial: 5, color: C.tcsReturn });
  }
  kit.sign({ de: 'Compute-Tray geöffnet: Kühlplatten auf GPUs & CPUs', en: 'Compute tray opened: cold plates on GPUs & CPUs' },
    [cx - 0.76, top + 0.42, cz], PI / 2, { w: 0.66, h: 0.2, style: 'info' });
  // Bodenmarkierung Lehrbereich
  const fq = (w, d, x, z) => kit.floorQuad('paint', [w, d], [x, 0, z], { color: 0x2d7dd2 });
  fq(3.0, 0.06, 22.1, 9.7); fq(3.0, 0.06, 22.1, 12.9); fq(0.06, 3.2, 20.6, 11.3); fq(0.06, 3.2, 23.6, 11.3);
  kit.sign({ de: 'Lehrbereich KI-Rack', en: 'AI rack learning area' }, [22.1, 0, 13.25], 0, { w: 1.3, h: 0.24, style: 'floor', floor: true, plate: false });
}

// -----------------------------------------------------------------------------
// Details: Bodenmarkierungen, Sensoren, VESDA, Löschgas, Kameras, Schilder, Status-Bildschirm
// -----------------------------------------------------------------------------
function buildDetails(kit, rows) {
  const { COLORS: C } = kit;
  const fq = (w, d, x, z, col = C.safety) => kit.floorQuad('paint', [w, d], [x, 0, z], { color: col });
  // Mittelgang (Tür zu Tür) und 3-m-Freihaltezonen vor den Lüfterwänden
  fq(0.08, 33.5, AISLE[0], -2.0); fq(0.08, 33.5, AISLE[1], -2.0);
  for (const x of [9.0, 43.0]) {
    fq(0.1, 33.5, x, -2.0);
    for (let z = -18.4; z < 14.6; z += 0.8) kit.floorQuad('paint', [0.36, 0.1], [x + (x < 26 ? -0.25 : 0.25), 0, z], { color: 0x111111, rotY: 0.6 * (x < 26 ? 1 : -1) });
  }
  for (const z of [-8.0, 6.0]) {
    kit.sign({ de: 'Freihalten · Zuluft', en: 'Keep clear · supply air' }, [7.6, 0, z], PI / 2, { w: 1.6, h: 0.3, style: 'floor', floor: true, plate: false });
    kit.sign({ de: 'Freihalten · Zuluft', en: 'Keep clear · supply air' }, [44.4, 0, z], -PI / 2, { w: 1.6, h: 0.3, style: 'floor', floor: true, plate: false });
  }
  // Ausbaufläche Phase 2: gestrichelte Rack-Grundrisse in Verlängerung der Reihen
  for (const row of rows) {
    if (row.id === 'N') continue;
    for (const [xa, xb] of [[row.xW[0] - 6.0, row.xW[0] - 0.2], [row.xE[1] + 0.2, row.xE[1] + 6.0]]) {
      for (let x = xa; x < xb - 0.1; x += 0.5) {
        const w = Math.min(0.3, xb - x);
        fq(w, 0.05, x + w / 2, row.zc - RD / 2 + 0.03, 0xd9b400); fq(w, 0.05, x + w / 2, row.zc + RD / 2 - 0.03, 0xd9b400);
      }
      for (const x of [xa, xb]) fq(0.05, RD, x, row.zc, 0xd9b400);
    }
  }
  kit.sign({ de: 'Ausbaufläche Phase 2', en: 'Expansion area phase 2' }, [12.9, 0, 2.0], PI / 2, { w: 2.2, h: 0.36, style: 'floor', floor: true, plate: false });
  kit.sign({ de: 'Ausbaufläche Phase 2', en: 'Expansion area phase 2' }, [39.1, 0, 2.0], -PI / 2, { w: 2.2, h: 0.36, style: 'floor', floor: true, plate: false });

  // Reihen-Beschriftung am Mittelgang + Temperatur-/Feuchtesensoren an den Rackfronten
  const kindTxt = { gpu: 'GPU · CDU', sto: 'STORAGE', fe: 'FRONT-END', spine: 'SPINE' };
  for (const row of rows) {
    for (const half of ['W', 'E']) {
      const rk = row.racks.filter(r => r.half === half);
      const kind = rk.some(r => r.type === 'gpu') ? 'gpu' : rk[0].type;
      const x = half === 'W' ? XW_IN + 0.012 : XE_IN - 0.012;
      kit.sign(`H2-${row.id}-${half}\n${kindTxt[kind]}`, [x, 2.22, row.zc], half === 'W' ? PI / 2 : -PI / 2, { w: 0.5, h: 0.13, style: 'rack' });
      if (kind === 'gpu') {
        const r = rk[1];
        for (const y of [0.45, 1.25, 2.05]) kit.box('paint', [0.07, 0.07, 0.02], rp(r, -0.23, y, RD / 2 + 0.01), { rotY: r.rot, faces: { pz: 'h2_sensor' }, ao: false });
      }
    }
  }

  // VESDA-Ansaugrohre (rot) über den Kaltgängen, Sammelleitung, Detektor an der Südwand
  const vy = 4.82;
  const coldZ = [-16.0, -10.0, -4.0, 2.0, 8.6];
  for (const z of coldZ) {
    kit.cyl('plastic', 0.013, 33.0, [26.0, vy, z + 0.3], { axis: 'x', seg: 6, open: true, color: C.danger });
    for (let x = 10.5; x < 42.5; x += 3.0) kit.cyl('plastic', 0.012, 0.06, [x, vy - 0.04, z + 0.3], { seg: 6, rTop: 0.006, color: C.danger });
  }
  kit.cyl('plastic', 0.016, 30.6, [23.8, vy, -0.95], { axis: 'z', seg: 6, open: true, color: C.danger });
  kit.cyl('plastic', 0.016, 0.8, [23.4, vy, 14.35], { axis: 'x', seg: 6, open: true, color: C.danger });
  kit.cyl('plastic', 0.016, vy - 1.98, [23.0, (vy + 1.98) / 2, 14.35], { seg: 6, open: true, color: C.danger });
  kit.box('paint', [0.4, 0.45, 0.14], [23.0, 1.75, 14.8], { rotY: PI, faces: { pz: 'h2_vesda' }, ao: false });
  kit.leds([{ p: [23.0, 1.88, 14.725], c: 0x39ff79, m: 1, s: 0.01 }]);

  // Löschgas-Verteilleitungen (Inertgas) mit Düsen
  for (const x of [12.0, 40.0]) {
    kit.cyl('metal', 0.045, 33.4, [x, 4.72, -2.0], { axis: 'z', seg: 10, open: true, color: C.danger });
    for (let z = -15.5; z < 14; z += 6.0) {
      kit.cyl('metal', 0.02, 0.14, [x, 4.6, z], { seg: 8, color: C.danger });
      kit.sphere('metal', 0.035, [x, 4.52, z], { seg: 8, color: 0xb8bec4 });
    }
  }
  // Kameras (Kuppel)
  for (const [x, z] of [[26, -17.6], [26, 13.6], [9.6, -18.3], [42.4, -18.3], [9.6, 14.3], [42.4, 14.3]]) {
    kit.cyl('paint', 0.085, 0.04, [x, 4.975, z], { seg: 12, color: 0xf2f3f4 });
    kit.sphere('plastic', 0.065, [x, 4.93, z], { seg: 10, color: 0x1a1c1f });
  }
  // CO2-Handfeuerlöscher an den Türen
  for (const [x, z, ry] of [[23.9, -18.62, 0], [31.0, 14.62, PI]]) {
    kit.cyl('paint', 0.08, 0.55, [x, 0.42, z], { seg: 10, color: C.danger });
    kit.cyl('paint', 0.03, 0.1, [x, 0.74, z], { seg: 8, color: 0x1a1a1a });
    kit.cable('rubber', 0.012, [[x + 0.02, 0.76, z], [x + 0.12, 0.6, z], [x + 0.1, 0.3, z]], { seg: 6, color: 0x1a1a1a });
    kit.sign({ de: 'CO₂-Feuerlöscher', en: 'CO₂ extinguisher' }, [x, 1.45, z + (ry === 0 ? -0.24 : 0.24)], ry, { w: 0.4, h: 0.15, style: 'danger' });
  }

  // Schilder
  kit.sign({ de: 'Gehörschutz empfohlen · > 85 dB(A)', en: 'Hearing protection recommended · > 85 dB(A)' }, [26, 2.75, 13.7], 0, { w: 1.3, h: 0.22, style: 'mandatory', double: true });
  kit.sign({ de: 'Gehörschutz empfohlen · > 85 dB(A)', en: 'Hearing protection recommended · > 85 dB(A)' }, [26, 2.75, -17.95], 0, { w: 1.3, h: 0.22, style: 'mandatory', double: true });
  kit.sign({ de: 'Notausgang', en: 'Emergency exit' }, [26, 3.31, 14.86], PI, { w: 0.8, h: 0.18, style: 'exit' });
  kit.sign({ de: 'Notausgang', en: 'Emergency exit' }, [26, 3.31, -18.86], 0, { w: 0.8, h: 0.18, style: 'exit' });
  kit.sign({ de: 'Scale-Out-Netz · Spine (InfiniBand / Ethernet-RoCE)', en: 'Scale-out network · spine (InfiniBand / Ethernet RoCE)' },
    [19.8, 2.55, -16.75], 0, { w: 1.7, h: 0.18, style: 'dark', double: true });
  kit.sign({ de: 'Flüssigkeitskühlung – Leckage sofort der Leitwarte melden', en: 'Liquid cooling – report leaks to the NOC immediately' },
    [18.4, 2.75, -18.865], 0, { w: 1.2, h: 0.2, style: 'warn' });
  kit.sign({ de: 'GPU-Racks bis 1,4 t – nur mit Rackheber bewegen', en: 'GPU racks up to 1.4 t – move only with a rack lifter' },
    [21.0, 1.6, 14.865], PI, { w: 1.0, h: 0.24, style: 'warn' });
  const kN = ['K1', 'K2', 'K3', 'K4', 'K5'];
  coldZ.forEach((z, i) => kit.sign({ de: `Kaltgang ${kN[i]}`, en: `Cold aisle ${kN[i]}` }, [26, 2.5, z], 0, { w: 0.7, h: 0.16, style: 'cold', double: true }));

  // Live-Status des KI-Clusters an der Südwand
  kit.box('paint', [1.6, 0.95, 0.04], [29.8, 1.8, 14.855], { color: 0x16171a, ao: false });
  const hist = new Float32Array(64);
  let hi = 0;
  kit.screen([1.5, 0.85], [29.8, 1.8, 14.83], PI, (ctx, w, h, t, lang, app) => {
    const T = app.telemetry, de = lang === 'de';
    const load = T.itMW ? T.itMW.h2 : 8.3;
    hist[hi % 64] = load; hi++;
    ctx.fillStyle = '#05101a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f2a3d'; ctx.fillRect(0, 0, w, 34);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.font = `700 20px ${FONT}`; ctx.fillStyle = '#e6f4ff';
    ctx.fillText(de ? 'KI-CLUSTER · HALLE 2' : 'AI CLUSTER · HALL 2', 14, 18);
    ctx.textAlign = 'right'; ctx.font = `500 15px ${MONO}`; ctx.fillStyle = '#7fc8ff';
    const ps = T.powerState || 'normal';
    ctx.fillStyle = ps === 'normal' ? '#39ff79' : '#ffb020';
    ctx.fillText((de ? 'Strom: ' : 'Power: ') + ps, w - 12, 18);
    ctx.textAlign = 'left';
    const kv = (label, val, unit, x, y, col) => {
      ctx.font = `500 14px ${FONT}`; ctx.fillStyle = '#8fb4cc'; ctx.fillText(label, x, y);
      ctx.font = `700 30px ${MONO}`; ctx.fillStyle = col; ctx.fillText(val, x, y + 30);
      ctx.font = `500 14px ${FONT}`; ctx.fillStyle = '#8fb4cc'; ctx.fillText(unit, x, y + 56);
    };
    const util = 88 + 6 * Math.sin(t * 0.21) + 2 * Math.sin(t * 1.3);
    kv(de ? 'IT-Last' : 'IT load', load.toFixed(2), 'MW', 14, 58, '#5ee0ff');
    kv(de ? 'GPU-Auslastung' : 'GPU utilization', util.toFixed(1), '%', 140, 58, '#39ff79');
    kv(de ? 'TCS Vorlauf' : 'TCS supply', (T.h2LiquidInC ?? 32).toFixed(1), '°C', 290, 58, '#2ec4d6');
    kv(de ? 'TCS Rücklauf' : 'TCS return', (T.h2LiquidOutC ?? 44.5).toFixed(1), '°C', 400, 58, '#e07ac0');
    ctx.font = `500 15px ${FONT}`; ctx.fillStyle = '#cfe8ff';
    ctx.fillText(de ? '120 GPU-Racks · 8.640 GPUs · 12 CDUs in Betrieb' : '120 GPU racks · 8,640 GPUs · 12 CDUs running', 14, 150);
    const gx = 14, gy = 168, gw = w - 28, gh = h - gy - 12;
    ctx.strokeStyle = '#1f3b52'; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, gw, gh);
    ctx.strokeStyle = '#5ee0ff'; ctx.lineWidth = 2; ctx.beginPath();
    const n = Math.min(hi, 64);
    for (let i = 0; i < n; i++) {
      const v = hist[(hi - n + i) % 64];
      const px = gx + (i / 63) * gw, py = gy + gh - ((v - 6) / 4) * gh;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    const al = (T.alarms || []).length;
    ctx.textAlign = 'right'; ctx.font = `600 14px ${FONT}`; ctx.fillStyle = al ? '#ff5a4a' : '#39ff79';
    ctx.fillText(al ? (de ? `${al} Alarm(e)` : `${al} alarm(s)`) : (de ? 'Keine Alarme' : 'No alarms'), w - 18, gy + 14);
  }, { px: [512, 290], fps: 2 });
}

// -----------------------------------------------------------------------------
// Hallendecke y = 5,0 (Zone 'ceilings'): Rasterdecke, Rückluftgitter über Warmgängen, LED-Lichtbänder
// -----------------------------------------------------------------------------
function buildCeiling(kit) {
  kit.zone('ceilings');
  const yC = 5.0;
  kit.block('ceiling', [6.125, yC, -18.875], [45.875, yC + 0.05, 14.875], { skip: ['py', 'px', 'nx', 'pz', 'nz'], ao: false });
  for (const p of PODS) {
    const n = Math.round((p.kind === 'gpu' ? 7.4 : 7.2) / 0.6);
    const hc = (p.hot[0] + p.hot[1]) / 2;
    for (const [xa, dir] of [[XW_IN, -1], [XE_IN, 1]]) {
      for (let k = 0; k < n; k++) {
        kit.box('paint', [0.58, 0.01, 1.14], [xa + dir * (0.3 + k * 0.6), yC - 0.006, hc], { faces: { ny: 'h2_grille' }, skip: ['py', 'px', 'nx', 'pz', 'nz'], ao: false });
      }
    }
  }
  const line = (x0, x1, z0, z1) => {
    const w = Math.max(0.08, x1 - x0), d = Math.max(0.08, z1 - z0);
    kit.ceilingLight([(x0 + x1) / 2, 4.6, (z0 + z1) / 2], [w, d]);
    const along = w > d;
    const len = along ? w : d;
    for (let s = 0.3; s < len; s += 3.0) {
      const x = along ? x0 + s : (x0 + x1) / 2, z = along ? (z0 + z1) / 2 : z0 + s;
      kit.cyl('metal', 0.004, yC - 4.665, [x, (yC + 4.665) / 2, z], { seg: 4, open: true, color: 0x9aa1a8 });
    }
  };
  for (const z of [-16.0, -10.0, -4.0, 2.0, 8.6, 12.2]) { line(9.3, 23.3, z, z); line(28.7, 42.7, z, z); }
  for (const p of PODS) {
    const hc = (p.hot[0] + p.hot[1]) / 2;
    line(16.3, 23.2, hc, hc); line(28.8, 35.7, hc, hc);
  }
  line(26, 26, -18.0, 14.0);
  kit.zone('hall2');
}

// -----------------------------------------------------------------------------
// Hotspots, Anker, Teleport-Ziele
// -----------------------------------------------------------------------------
function buildInteraction(kit) {
  kit.zone('hall2');
  const sx = SHOW.x, sz = SHOW.z;
  kit.hotspot('h2.overview', [26.0, 2.1, 11.4]);
  kit.hotspot('h2.gpuRack', [sx - RD / 2 - 0.35, 1.6, sz], { box: [sx - RD / 2, 0, sz - RW / 2, sx + RD / 2, RH, sz + RW / 2] });
  kit.hotspot('h2.gpuRack', [22.3, 1.6, 1.15], { box: [22.0, 0, -0.4, 22.6, RH, 0.8] });
  kit.hotspot('h2.nvlink', [22.85, 1.55, 10.66], { box: [22.3, 0.6, 10.42, 22.5, 2.0, 10.78] });
  kit.hotspot('h2.power', [22.85, 0.9, 10.38], { box: [22.31, 0.2, 10.4, 22.36, 2.2, 10.45] });
  kit.hotspot('h2.power', [25.0, 2.2, -2.1], { box: [24.88, 3.2, -2.18, 25.12, 4.42, -2.02] });
  kit.hotspot('h2.coldPlate', [22.2, 1.3, 12.5], { box: [21.55, 0.9, 11.63, 22.41, 0.97, 12.07] });
  kit.hotspot('h2.cdu', [23.0, 1.55, 1.15], { box: [22.6, 0, -0.4, 23.4, RH, 0.8] });
  kit.hotspot('h2.scaleOut', [23.1, 1.7, -16.85], { box: [22.8, 0, -18.4, 23.4, RH, -17.2] });
  kit.hotspot('h2.scaleOut', [19.3, 1.6, -4.85], { box: [19.0, 0, -6.4, 19.6, RH, -5.2] });
  kit.hotspot('h2.storage', [23.1, 1.6, 7.15], { box: [22.8, 0, 5.6, 23.4, RH, 6.8] });
  kit.anchor('net.h2Spine', [23.1, 1.4, -17.2]);
  kit.anchor('cool.cdu', [23.0, 1.2, 0.8]);
  kit.location('h2Entrance', { de: 'Halle 2 · KI-Cluster (Eingang)', en: 'Hall 2 · AI cluster (entrance)' }, [26, 13.0], [26, -6], 'halls');
  kit.location('h2Showcase', { de: 'KI-Showcase: offenes GPU-Rack', en: 'AI showcase: open GPU rack' }, [24.1, 11.0], [22.4, 10.7], 'halls');
}
