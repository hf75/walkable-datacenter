// =============================================================================
// hall1.js — Datenhalle 1 (Cloud): 384 Rack-Positionen in 4 Pods, eingehauste
// Warmgänge (Kamin bis zur Decke), Netzwerkreihe (Spine), Stromschienen A/B,
// Glasfaser-Trassen, Decke mit Rückluftgittern, Brandmeldung, Sensoren, Schilder.
// =============================================================================
import * as L from './layout.js';
import { MONO, FONT } from './textures.js';

const H1 = L.HALL1;
const C = L.COLORS;
const RW = H1.rackW, RD = H1.rackD, RH = H1.rackH;
const TILE_W = 160, TILE_H = 624, U_PX = 12, TOP_PX = 24, BOT_PX = 24;

/** y-Mitte (m) einer Höheneinheit U (1..48) auf der Rackfront */
export function uY(u) { return (BOT_PX + (u - 0.5) * U_PX) / TILE_H * RH; }

export function build(kit) {
  kit.zone('hall1');
  defineTiles(kit);
  const plan = planRacks();
  kit.app.hall1Plan = plan;
  buildRacks(kit, plan);
  buildContainment(kit);
  buildNetworkRow(kit);
  buildPower(kit, plan);
  buildFiber(kit, plan);
  buildCeiling(kit);
  buildSafety(kit, plan);
  buildSigns(kit);
  buildHotspots(kit);
}

// ---------------------------------------------------------------------------
// Rack-Belegungsplan
// ---------------------------------------------------------------------------
export function planRacks() {
  const out = [];
  H1.pods.forEach((pod, p) => {
    for (const rowKey of ['A', 'B']) {
      const [z0, z1] = rowKey === 'A' ? pod.rowA : pod.rowB;
      const zc = (z0 + z1) / 2;
      const rotY = rowKey === 'A' ? Math.PI : 0;
      const rowNo = p * 2 + (rowKey === 'A' ? 1 : 2);
      H1.halves.forEach((half, h) => {
        for (let i = 0; i < H1.racksPerHalf; i++) {
          const x = half.x0 + RW / 2 + RW * i;
          const pos = h * 24 + i + 1;
          let type = 'compute';
          if (p === 2) type = 'storage';
          if (p === 0 && rowKey === 'A' && ((h === 0 && i >= 18) || (h === 1 && i <= 5))) type = 'frontend';
          if (p === 3 && h === 1 && i >= 14) type = 'empty';
          if (type === 'compute' && (pos % 7 === 3 || pos % 11 === 5)) type = 'compute2u';
          const hero = p === H1.hero.pod && rowKey === H1.hero.row && h === H1.hero.half && i === H1.hero.index;
          out.push({ type: hero ? 'hero' : type, x, z: zc, rotY, rowNo, pos, p, rowKey, h, i,
            front: rowKey === 'A' ? z0 : z1, back: rowKey === 'A' ? z1 : z0, dir: rowKey === 'A' ? -1 : 1 });
        }
      });
    }
  });
  return out;
}

// ---------------------------------------------------------------------------
// Texturen (Atlas-Kacheln)
// ---------------------------------------------------------------------------
function uRect(u, n) { const y = TILE_H - BOT_PX - (u - 1 + n) * U_PX; return [y, n * U_PX]; }

function dServer1U(c, x, y, w, h, v = 0) {
  c.fillStyle = v ? '#33373c' : '#2b2f34'; c.fillRect(x, y + 0.5, w, h - 1);
  c.fillStyle = '#4a5058'; c.fillRect(x, y + 0.5, w, 1.2);
  const bays = 8, bw = w * 0.07;
  for (let i = 0; i < bays; i++) { c.fillStyle = '#16181b'; c.fillRect(x + 6 + i * (bw + 1.5), y + 2.5, bw, h - 5); c.fillStyle = '#5c636b'; c.fillRect(x + 6 + i * (bw + 1.5), y + 2.5, bw, 1); }
  c.fillStyle = '#1c1f22';
  for (let i = 0; i < 9; i++) c.fillRect(x + w * 0.66 + i * 3.2, y + 3, 1.6, h - 6);
  c.fillStyle = '#c9ced3'; c.fillRect(x + w - 9, y + 3, 4, h - 6);
}
function dServer2U(c, x, y, w, h) {
  c.fillStyle = '#30353a'; c.fillRect(x, y + 0.5, w, h - 1);
  c.fillStyle = '#50565e'; c.fillRect(x, y + 0.5, w, 1.4);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) {
    c.fillStyle = '#17191c'; c.fillRect(x + 5 + i * 9.6, y + 3 + r * (h / 2 - 1), 8, h / 2 - 4);
    c.fillStyle = '#6a7179'; c.fillRect(x + 5 + i * 9.6, y + 3 + r * (h / 2 - 1), 8, 1);
  }
}
function dBlank(c, x, y, w, h) {
  c.fillStyle = '#111316'; c.fillRect(x, y, w, h);
  c.fillStyle = '#1d2024'; for (let k = 0; k < h; k += U_PX) c.fillRect(x, y + k, w, 1);
}
function dToR(c, x, y, w, h) {
  c.fillStyle = '#121417'; c.fillRect(x, y + 0.5, w, h - 1);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 24; i++) {
    c.fillStyle = '#05060a'; c.fillRect(x + 4 + i * 4.1, y + 2 + r * 4.6, 3.3, 3.6);
  }
  for (let i = 0; i < 8; i++) { c.fillStyle = '#05060a'; c.fillRect(x + 104 + i * 6.2, y + 2, 5.2, 8); c.fillStyle = '#8a6d00'; c.fillRect(x + 104 + i * 6.2, y + 2, 5.2, 1); }
}
function dOOB(c, x, y, w, h) {
  c.fillStyle = '#1d2a3a'; c.fillRect(x, y + 0.5, w, h - 1);
  for (let i = 0; i < 24; i++) { c.fillStyle = '#0a0f15'; c.fillRect(x + 6 + i * 4.3, y + 2.5, 3.4, h - 5); }
}
function dPatch(c, x, y, w, h) {
  c.fillStyle = '#0d0f12'; c.fillRect(x, y + 0.5, w, h - 1);
  for (let i = 0; i < 12; i++) { c.fillStyle = '#e8c400'; c.fillRect(x + 8 + i * 12, y + 3, 3, h - 6); c.fillStyle = '#3cc8c8'; c.fillRect(x + 12 + i * 12, y + 3, 3, h - 6); }
}
function dJBOD(c, x, y, w, h) {
  c.fillStyle = '#25292e'; c.fillRect(x, y + 0.5, w, h - 1);
  c.fillStyle = '#3c4249'; c.fillRect(x, y + 0.5, w, 2);
  for (let i = 0; i < 14; i++) { c.fillStyle = '#121417'; c.fillRect(x + 8 + i * 9.6, y + 6, 6, h - 14); }
  c.fillStyle = '#9aa2aa'; c.fillRect(x + 4, y + h / 2 - 3, 3, 6); c.fillRect(x + w - 7, y + h / 2 - 3, 3, 6);
}
function dChassis(c, x, y, w, h) {
  c.fillStyle = '#16191d'; c.fillRect(x, y, w, h);
  const cards = 8, ch = (h - 28) / cards;
  for (let k = 0; k < cards; k++) {
    const yy = y + 4 + k * ch;
    c.fillStyle = '#23272c'; c.fillRect(x + 3, yy, w - 6, ch - 2);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 18; i++) {
      c.fillStyle = '#050608'; c.fillRect(x + 7 + i * 7.9, yy + 3 + r * (ch / 2 - 1), 6.2, ch / 2 - 5);
    }
    c.fillStyle = '#b0b6bc'; c.fillRect(x + 3, yy + ch / 2 - 3, 2, 6); c.fillRect(x + w - 5, yy + ch / 2 - 3, 2, 6);
  }
  c.fillStyle = '#0d0f12'; c.fillRect(x + 3, y + h - 22, w - 6, 18);
  for (let i = 0; i < 6; i++) { c.fillStyle = '#2d3238'; c.beginPath(); c.arc(x + 16 + i * 25, y + h - 13, 7, 0, Math.PI * 2); c.fill(); }
}
function doorOverlay(c, w, h, light) {
  // Perforierte Tür: Rahmen, Lochblech, Griff
  c.fillStyle = light ? 'rgba(230,232,235,0.16)' : 'rgba(8,9,11,0.30)'; c.fillRect(0, 0, w, h);
  c.fillStyle = light ? 'rgba(200,204,208,0.35)' : 'rgba(0,0,0,0.38)';
  for (let yy = TOP_PX; yy < h - BOT_PX; yy += 4) for (let xx = 8 + ((yy / 4) % 2) * 2; xx < w - 8; xx += 4) c.fillRect(xx, yy, 1.6, 1.6);
  c.strokeStyle = light ? '#cfd3d7' : '#0b0c0e'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
  c.fillStyle = light ? '#e1e4e7' : '#16181b'; c.fillRect(0, 0, w, TOP_PX); c.fillRect(0, h - BOT_PX, w, BOT_PX);
  c.fillStyle = '#9aa1a8'; c.fillRect(w - 14, h * 0.42, 5, 70);
  c.fillStyle = '#2a2d31'; c.fillRect(w - 13, h * 0.42 + 26, 3, 10);
}
function rackFront(type) {
  return (c, w, h) => {
    const light = type === 'spine' || type === 'netpatch' || type === 'oob';
    c.fillStyle = light ? '#cfd3d7' : '#0f1113'; c.fillRect(0, 0, w, h);
    const ix = 10, iw = w - 20;
    const put = (u, n, fn) => { const [y, hh] = uRect(u, n); fn(c, ix, y, iw, hh); };
    if (type === 'compute' || type === 'frontend') {
      put(48, 1, dPatch); put(47, 1, dToR); put(46, 1, dOOB); put(43, 3, dBlank);
      for (let u = 7; u <= 42; u++) put(u, 1, (cc, x, y, ww, hh) => dServer1U(cc, x, y, ww, hh, u % 2));
      put(1, 6, dBlank);
    } else if (type === 'compute2u') {
      put(48, 1, dPatch); put(47, 1, dToR); put(46, 1, dOOB); put(43, 3, dBlank);
      for (let u = 7; u <= 41; u += 2) put(u, 2, dServer2U);
      put(1, 6, dBlank);
    } else if (type === 'storage') {
      put(48, 1, dPatch); put(47, 1, dToR); put(46, 1, dOOB); put(45, 1, dBlank);
      put(43, 1, (cc, x, y, ww, hh) => dServer1U(cc, x, y, ww, hh, 1)); put(44, 1, (cc, x, y, ww, hh) => dServer1U(cc, x, y, ww, hh, 0));
      for (let k = 0; k < 8; k++) put(9 + k * 4, 4, dJBOD);
      put(1, 8, dBlank);
    } else if (type === 'empty') {
      put(1, 48, dBlank);
    } else if (type === 'spine') {
      put(48, 1, dPatch); put(47, 1, dPatch); put(44, 2, dBlank);
      put(20, 24, dChassis);
      put(17, 3, dBlank); put(1, 16, dBlank);
    } else if (type === 'netpatch') {
      for (let u = 4; u <= 46; u += 2) put(u, 1, dPatch);
      for (let u = 5; u <= 47; u += 2) put(u, 1, (cc, x, y, ww, hh) => { cc.fillStyle = '#20242a'; cc.fillRect(x, y, ww, hh); for (let i = 0; i < 6; i++) { cc.strokeStyle = 'rgba(242,197,0,0.9)'; cc.lineWidth = 1.4; cc.beginPath(); cc.moveTo(x + 10 + i * 22, y); cc.quadraticCurveTo(x + 20 + i * 22, y + hh * 1.6, x + 30 + i * 22, y); cc.stroke(); } });
      put(1, 3, dBlank);
    } else if (type === 'oob') {
      for (let k = 0; k < 6; k++) put(40 - k * 2, 1, dOOB);
      put(26, 1, dToR); put(24, 2, dServer2U); put(20, 2, dServer2U);
      put(1, 18, dBlank);
      for (let k = 0; k < 14; k++) { c.strokeStyle = 'rgba(47,111,219,0.85)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(ix + 8 + k * 9, uRect(40, 1)[0] + 6); c.lineTo(ix + 4 + k * 3, h - BOT_PX - 30); c.stroke(); }
    }
    doorOverlay(c, w, h, light);
    // Beschriftungsfeld oben
    c.fillStyle = light ? '#1d2b3a' : '#e8e8e8'; c.fillRect(w * 0.18, 6, w * 0.64, 12);
    c.fillStyle = light ? '#ffffff' : '#111111'; c.font = `700 9px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const lbl = { compute: 'COMPUTE', compute2u: 'COMPUTE-M', frontend: 'FRONTEND L7', storage: 'STORAGE', empty: 'RESERVE', spine: 'SPINE', netpatch: 'FIBER PATCH', oob: 'OOB / MGMT' }[type] || '';
    c.fillText(lbl, w / 2, 12.5);
  };
}
function rackBack(type) {
  return (c, w, h) => {
    const light = type === 'spine' || type === 'netpatch' || type === 'oob';
    c.fillStyle = light ? '#c9cdd1' : '#0c0d0f'; c.fillRect(0, 0, w, h);
    // PDUs links/rechts
    c.fillStyle = '#20232a'; c.fillRect(10, TOP_PX + 6, 12, h - TOP_PX - BOT_PX - 12); c.fillRect(w - 22, TOP_PX + 6, 12, h - TOP_PX - BOT_PX - 12);
    c.fillStyle = '#f08c1a'; c.fillRect(10, TOP_PX + 6, 12, 10);
    c.fillStyle = '#7b5cd6'; c.fillRect(w - 22, TOP_PX + 6, 12, 10);
    for (let k = 0; k < 24; k++) { c.fillStyle = '#05060a'; c.fillRect(13, TOP_PX + 26 + k * 22, 6, 9); c.fillRect(w - 19, TOP_PX + 26 + k * 22, 6, 9); }
    const ix = 26, iw = w - 52;
    if (type === 'spine') {
      const [y, hh] = uRect(20, 24);
      c.fillStyle = '#1a1d21'; c.fillRect(ix, y, iw, hh);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { c.fillStyle = '#2c3137'; c.beginPath(); c.arc(ix + 18 + i * 36, y + 30 + r * 70, 15, 0, Math.PI * 2); c.fill(); c.fillStyle = '#0d0f11'; c.beginPath(); c.arc(ix + 18 + i * 36, y + 30 + r * 70, 4, 0, Math.PI * 2); c.fill(); }
    } else if (type === 'netpatch') {
      for (let k = 0; k < 16; k++) { c.strokeStyle = k % 3 ? 'rgba(242,197,0,0.85)' : 'rgba(60,200,200,0.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(ix + 10 + k * 6, TOP_PX); c.lineTo(ix + 8 + k * 6, h - BOT_PX); c.stroke(); }
    } else if (type !== 'empty') {
      const top = type === 'storage' ? 44 : 42, bottom = type === 'storage' ? 9 : 7, step = type === 'compute2u' ? 2 : 1;
      for (let u = bottom; u <= top; u += step) {
        const [y, hh] = uRect(u, step);
        c.fillStyle = '#1b1e22'; c.fillRect(ix, y + 0.5, iw, hh - 1);
        c.fillStyle = '#2f343a'; c.fillRect(ix + iw - 34, y + 1.5, 15, hh - 3); c.fillRect(ix + iw - 17, y + 1.5, 15, hh - 3);
        c.fillStyle = '#0a0b0d'; c.fillRect(ix + 4, y + 2, 10, hh - 4);
      }
      // Kabelbündel (DAC schwarz, Management blau)
      c.strokeStyle = 'rgba(0,0,0,0.85)'; c.lineWidth = 2;
      for (let k = 0; k < 10; k++) { c.beginPath(); c.moveTo(ix + 9, uRect(bottom + k * 3.5, 1)[0] + 6); c.quadraticCurveTo(ix + 30 + k, TOP_PX + 60, ix + 40 + k * 2, TOP_PX + 8); c.stroke(); }
      c.strokeStyle = 'rgba(47,111,219,0.8)'; c.lineWidth = 1.2;
      for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(ix + 20, uRect(bottom + k * 4.4, 1)[0] + 6); c.quadraticCurveTo(ix + 55, TOP_PX + 80, ix + 70 + k, TOP_PX + 8); c.stroke(); }
      c.strokeStyle = 'rgba(15,15,15,0.9)'; c.lineWidth = 1.4;
      for (let k = 0; k < 12; k++) { const yy = uRect(bottom + k * 3, 1)[0] + 6; c.beginPath(); c.moveTo(ix + iw - 26, yy); c.quadraticCurveTo(ix + iw + 4, yy + 4, w - 18, yy + 12); c.stroke(); c.beginPath(); c.moveTo(ix + iw - 10, yy); c.quadraticCurveTo(14, yy + 30, 16, yy + 18); c.stroke(); }
    }
    // geteilte Rücktür
    c.fillStyle = light ? 'rgba(230,232,235,0.16)' : 'rgba(8,9,11,0.28)'; c.fillRect(0, 0, w, h);
    c.fillStyle = light ? 'rgba(200,204,208,0.35)' : 'rgba(0,0,0,0.35)';
    for (let yy = TOP_PX; yy < h - BOT_PX; yy += 4) for (let xx = 8; xx < w - 8; xx += 4) c.fillRect(xx, yy, 1.5, 1.5);
    c.strokeStyle = light ? '#cfd3d7' : '#0b0c0e'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8);
    c.lineWidth = 4; c.beginPath(); c.moveTo(w / 2, 6); c.lineTo(w / 2, h - 6); c.stroke();
    c.fillStyle = light ? '#e1e4e7' : '#16181b'; c.fillRect(0, 0, w, TOP_PX); c.fillRect(0, h - BOT_PX, w, BOT_PX);
  };
}

function defineTiles(kit) {
  const types = ['compute', 'compute2u', 'frontend', 'storage', 'empty', 'spine', 'netpatch', 'oob'];
  for (const t of types) kit.tile('h1_front_' + t, TILE_W, TILE_H, rackFront(t));
  for (const t of types) kit.tile('h1_back_' + t, TILE_W, TILE_H, rackBack(t));
  kit.tile('h1_side', 128, 256, (c, w, h) => {
    c.fillStyle = '#14161a'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1d2024'; c.fillRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#0c0d0f'; c.fillRect(w / 2 - 1, 6, 2, h - 12);
  });
  kit.tile('h1_side_light', 128, 256, (c, w, h) => {
    c.fillStyle = '#c5c9cd'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#d3d6da'; c.fillRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#b4b9be'; c.fillRect(w / 2 - 1, 6, 2, h - 12);
  });
  kit.tile('h1_top', 128, 256, (c, w, h) => {
    c.fillStyle = '#121417'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#060708';
    c.fillRect(12, 20, w - 24, 24); c.fillRect(12, h - 44, w - 24, 24);
    c.fillStyle = '#2a2d31'; for (let x = 12; x < w - 12; x += 3) { c.fillRect(x, 31, 1.5, 2); c.fillRect(x, h - 33, 1.5, 2); }
  });
  kit.tile('h1_hotdoor', 128, 256, (c, w, h) => {
    c.fillStyle = '#8f979e'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3c4a55'; c.fillRect(10, 10, w - 20, h * 0.72);
    c.fillStyle = 'rgba(170,200,220,0.35)'; c.fillRect(14, 14, (w - 28) * 0.45, h * 0.72 - 8);
    c.fillStyle = '#d2452d'; c.fillRect(10, h * 0.78, w - 20, 22);
    c.fillStyle = '#fff'; c.font = `700 15px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HOT AISLE', w / 2, h * 0.78 + 11);
    c.fillStyle = '#c8cdd2'; c.fillRect(w - 18, h * 0.5, 6, 40);
  });
  kit.tile('h1_feedbox', 128, 128, (c, w, h) => {
    c.fillStyle = '#9ea5ab'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f5c400'; c.fillRect(w * 0.3, h * 0.12, w * 0.4, h * 0.3);
    c.fillStyle = '#111'; c.beginPath(); c.moveTo(w * 0.5, h * 0.15); c.lineTo(w * 0.64, h * 0.39); c.lineTo(w * 0.36, h * 0.39); c.closePath(); c.fill();
    c.fillStyle = '#2b2f34'; c.fillRect(w * 0.2, h * 0.55, w * 0.6, h * 0.3);
    c.fillStyle = '#5ee07a'; c.fillRect(w * 0.26, h * 0.62, w * 0.14, h * 0.14);
  });
  kit.tile('h1_vesda', 128, 160, (c, w, h) => {
    c.fillStyle = '#e8e8e6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#c62828'; c.fillRect(0, 0, w, 22);
    c.fillStyle = '#fff'; c.font = `700 13px ${FONT}`; c.textAlign = 'center'; c.fillText('VESDA', w / 2, 15);
    c.fillStyle = '#1a1f24'; c.fillRect(14, 34, w - 28, 60);
    const cols = ['#3ccf7a', '#3ccf7a', '#3ccf7a', '#f5c400', '#ff8a00', '#ff3b30'];
    for (let i = 0; i < 6; i++) { c.fillStyle = i < 2 ? cols[i] : '#2a3036'; c.fillRect(20 + i * 15, 44, 11, 40); }
    c.fillStyle = '#555'; for (let i = 0; i < 4; i++) c.fillRect(20 + i * 24, 110, 16, 10);
  });
  kit.tile('h1_sensor', 64, 64, (c, w, h) => {
    c.fillStyle = '#f2f2f0'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1b1f24'; c.fillRect(8, 10, w - 16, 24);
    c.fillStyle = '#5ee0ff'; c.font = `700 14px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('24°', w / 2, 22);
    c.fillStyle = '#bbb'; for (let i = 0; i < 5; i++) c.fillRect(10 + i * 9, 44, 5, 10);
  });
  kit.tile('h1_camera', 64, 64, (c, w, h) => { c.fillStyle = '#e9eaeb'; c.fillRect(0, 0, w, h); c.fillStyle = '#20252a'; c.beginPath(); c.arc(w / 2, h / 2, 18, 0, Math.PI * 2); c.fill(); });
  kit.tile('h1_board', 512, 320, (c, w, h) => {
    c.fillStyle = '#f4f5f6'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1d2b3a'; c.fillRect(0, 0, w, 44);
    c.fillStyle = '#fff'; c.font = `700 24px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('DATA HALL 1 · LAYOUT', 18, 23);
    // Mini-Grundriss
    const ox = 30, oy = 70, sx = 11, sz = 6.6;
    c.fillStyle = '#dfe3e7'; c.fillRect(ox, oy, 40 * sx, 34 * sz);
    c.fillStyle = '#7fd1ff'; c.fillRect(ox, oy, 5, 34 * sz); c.fillRect(ox + 40 * sx - 5, oy, 5, 34 * sz);
    for (const pod of H1.pods) for (const half of H1.halves) {
      for (const [a, b, col] of [[pod.rowA[0], pod.rowA[1], '#30363d'], [pod.hot[0], pod.hot[1], '#d2452d'], [pod.rowB[0], pod.rowB[1], '#30363d']]) {
        c.fillStyle = col; c.fillRect(ox + (half.x0 + 46) * sx, oy + (a + 19) * sz, (half.x1 - half.x0) * sx, (b - a) * sz);
      }
    }
    c.fillStyle = '#e6e9ec'; c.fillRect(ox + (H1.networkRow.x0 + 46) * sx, oy + (H1.networkRow.z0 + 19) * sz, (H1.networkRow.x1 - H1.networkRow.x0) * sx, 1.2 * sz);
    c.strokeStyle = '#1d2b3a'; c.lineWidth = 2; c.strokeRect(ox + (H1.networkRow.x0 + 46) * sx, oy + (H1.networkRow.z0 + 19) * sz, (H1.networkRow.x1 - H1.networkRow.x0) * sx, 1.2 * sz);
    c.fillStyle = '#3ccf7a'; c.beginPath(); c.arc(ox + 20 * sx, oy + 34 * sz - 4, 7, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1b1f24'; c.font = `600 14px ${FONT}`;
    c.fillText('▲ N', ox + 40 * sx + 10, oy + 10);
    c.fillStyle = '#d2452d'; c.fillRect(ox + 40 * sx + 10, oy + 40, 14, 10); c.fillStyle = '#1b1f24'; c.fillText('HOT', ox + 40 * sx + 28, oy + 46);
    c.fillStyle = '#7fd1ff'; c.fillRect(ox + 40 * sx + 10, oy + 64, 14, 10); c.fillStyle = '#1b1f24'; c.fillText('FAN', ox + 40 * sx + 28, oy + 70);
    c.fillStyle = '#3ccf7a'; c.fillRect(ox + 40 * sx + 10, oy + 88, 14, 10); c.fillStyle = '#1b1f24'; c.fillText('YOU', ox + 40 * sx + 28, oy + 94);
  });
}

// ---------------------------------------------------------------------------
// Racks (instanziert) + LEDs + Kollision
// ---------------------------------------------------------------------------
function buildRacks(kit, plan) {
  const { THREE } = kit;
  const byType = {};
  for (const r of plan) { if (r.type === 'hero') continue; (byType[r.type] ||= []).push(r); }
  for (const [type, list] of Object.entries(byType)) {
    const geo = kit.makeBoxGeometry([RW, RH, RD], {
      faces: { pz: 'h1_front_' + type, nz: 'h1_back_' + type, px: 'h1_side', nx: 'h1_side', py: 'h1_top' }, ao: 0.72, skip: ['ny'],
    });
    const mats = list.map(r => kit.matrix([r.x, RH / 2, r.z], r.rotY));
    kit.instanced('paint', geo, mats, { name: 'h1racks_' + type });
  }
  // LEDs
  const R = kit.rng(7);
  const leds = [];
  for (const r of plan) {
    if (r.type === 'hero') continue;
    const fz = r.front + r.dir * 0.006, bz = r.back - r.dir * 0.006;
    const sx = r.rotY ? -1 : 1; // lokales +x
    const add = (u, y, z, c, m, s = 0.011) => leds.push({ p: [r.x + u * sx, y, z], c, m, s });
    if (r.type === 'empty') { add(0.2, 2.18, fz, 0x3ccf7a, 1, 0.01); continue; }
    // ToR-Ports
    for (let k = 0; k < 10; k++) add(-0.2 + k * 0.032, uY(47), fz, 0x40ff70, 2, 0.008);
    add(0.22, uY(46), fz, 0xffb000, 2, 0.008);
    if (r.type === 'storage') {
      for (let k = 0; k < 8; k++) for (let j = 0; j < 3; j++) add(-0.18 + j * 0.18, uY(9 + k * 4 + 2), fz, 0x4aa8ff, 2, 0.01);
    } else {
      const step = r.type === 'compute2u' ? 2 : 1;
      for (let u = 7; u <= 42; u += step) add(0.235, uY(u), fz, R() < 0.8 ? 0x40ff70 : 0x4aa8ff, R() < 0.7 ? 2 : 0, 0.009);
    }
    // Rückseite: Netzteile + PDU-Anzeigen
    for (let u = 8; u <= 42; u += 4) add(-0.19, uY(u), bz, 0x40ff70, 0, 0.008);
    add(-0.27, 2.0, bz, 0xf08c1a, 0, 0.012); add(0.27, 2.0, bz, 0x7b5cd6, 0, 0.012);
  }
  kit.leds(leds);
  // Kollision: je Halbreihe ein Rechteck
  for (const pod of H1.pods) for (const half of H1.halves) {
    kit.collider([half.x0, pod.rowA[0]], [half.x1, pod.rowA[1]]);
    kit.collider([half.x0, pod.rowB[0]], [half.x1, pod.rowB[1]]);
  }
  // Rackfüße / Sockel-Schatten (dunkler Streifen am Boden)
  for (const pod of H1.pods) for (const half of H1.halves) for (const [z0, z1] of [pod.rowA, pod.rowB]) {
    kit.floorQuad('paint', [half.x1 - half.x0 + 0.1, z1 - z0 + 0.1], [(half.x0 + half.x1) / 2, 0.001, (z0 + z1) / 2], { color: 0x2b2f33 });
  }
}

// ---------------------------------------------------------------------------
// Warmgang-Einhausung (Kamin bis Decke) + Schiebetüren an den Enden
// ---------------------------------------------------------------------------
function buildContainment(kit) {
  const { THREE } = kit;
  const app = kit.app;
  const top = H1.ceil;
  const doors = [];
  H1.pods.forEach((pod, p) => {
    const [h0, h1] = pod.hot;
    H1.halves.forEach((half, h) => {
      // Kaminwände über den Racks
      kit.block('contain', [half.x0, RH, h0 - 0.02], [half.x1, top, h0 + 0.02], { worldUV: true, color: 0xffffff, ao: false });
      kit.block('contain', [half.x0, RH, h1 - 0.02], [half.x1, top, h1 + 0.02], { worldUV: true, color: 0xffffff, ao: false });
      // Abschlussprofile oben auf den Racks
      kit.block('metal', [half.x0, RH, h0 - 0.05], [half.x1, RH + 0.05, h0 + 0.05], { color: 0x8a9198, ao: false });
      kit.block('metal', [half.x0, RH, h1 - 0.05], [half.x1, RH + 0.05, h1 + 0.05], { color: 0x8a9198, ao: false });
      // Enden: Türrahmen + Paneel darüber
      for (const [ex, side] of [[half.x0 - 0.07, -1], [half.x1 + 0.07, +1]]) {
        kit.block('metal', [ex - 0.03, 0, h0 - 0.06], [ex + 0.03, RH, h0 + 0.02], { color: 0x7d858c });
        kit.block('metal', [ex - 0.03, 0, h1 - 0.02], [ex + 0.03, RH, h1 + 0.06], { color: 0x7d858c });
        kit.block('metal', [ex - 0.03, RH - 0.08, h0 - 0.06], [ex + 0.03, RH, h1 + 0.06], { color: 0x7d858c, ao: false });
        kit.block('contain', [ex - 0.02, RH, h0 - 0.02], [ex + 0.02, top, h1 + 0.02], { worldUV: true, color: 0xffffff, ao: false });
        // Schild über der Tür (außen)
        const label = { de: `Warmgang ${p + 1}${h ? 'O' : 'W'} · Reihen ${pad(p * 2 + 1)}|${pad(p * 2 + 2)}`, en: `Hot aisle ${p + 1}${h ? 'E' : 'W'} · rows ${pad(p * 2 + 1)}|${pad(p * 2 + 2)}` };
        kit.sign(label, [ex + side * 0.035, RH + 0.18, (h0 + h1) / 2], side > 0 ? Math.PI / 2 : -Math.PI / 2, { w: 1.1, h: 0.17, style: 'hot' });
        doors.push({ x: ex + side * 0.045, z0: h0, z1: h1, open: 0, idx: doors.length * 2 });
      }
    });
  });
  // Türflügel (instanziert)
  const n = doors.length * 2;
  const geo = kit.makeBoxGeometry([1, 1, 1], { faces: { px: 'h1_hotdoor', nx: 'h1_hotdoor' }, color: 0xffffff });
  const mats = [];
  for (let i = 0; i < n; i++) mats.push(new THREE.Matrix4());
  const im = kit.instanced('metal', geo, mats, { name: 'h1_hotdoors', dynamic: true });
  im.frustumCulled = false;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
  const apply = (d) => {
    const w = (d.z1 - d.z0) / 2;
    for (let k = 0; k < 2; k++) {
      const s = k ? 1 : -1;
      const zc = (d.z0 + d.z1) / 2 + s * (w / 2 + w * 0.95 * d.open);
      M.compose(V.set(d.x, (RH - 0.08) / 2, zc), Q, S.set(0.03, RH - 0.1, w));
      im.setMatrixAt(d.idx + k, M);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  doors.forEach(apply);
  kit.onUpdate((dt) => {
    const [px, pz] = app.playerXZ();
    for (const d of doors) {
      const dx = px - d.x, dz = pz - (d.z0 + d.z1) / 2;
      const near = dx * dx + dz * dz < 2.3 * 2.3;
      const target = near || d.forceOpen ? 1 : 0;
      if (d.open !== target) { d.open = target > d.open ? Math.min(1, d.open + dt * 1.8) : Math.max(0, d.open - dt * 1.8); apply(d); }
    }
  }, { zone: 'hall1' });
  app.h1HotDoors = doors;
}
const pad = (n) => String(n).padStart(2, '0');

// ---------------------------------------------------------------------------
// Netzwerkreihe an der Nordwand (Spine-Ebene)
// ---------------------------------------------------------------------------
function buildNetworkRow(kit) {
  const NR = H1.networkRow;
  const zc = (NR.z0 + NR.z1) / 2;
  const types = ['netpatch', 'netpatch', 'spine', 'spine', 'spine', 'spine', 'spine', 'spine', 'spine', 'spine', 'oob', 'oob', 'netpatch', 'netpatch', 'empty', 'empty'];
  const byType = {};
  types.forEach((t, i) => (byType[t] ||= []).push({ x: NR.x0 + RW / 2 + RW * i, i }));
  for (const [type, list] of Object.entries(byType)) {
    const light = type !== 'empty';
    const geo = kit.makeBoxGeometry([RW, RH, RD], {
      faces: { pz: 'h1_front_' + type, nz: 'h1_back_' + type, px: light ? 'h1_side_light' : 'h1_side', nx: light ? 'h1_side_light' : 'h1_side', py: 'h1_top' }, ao: 0.75, skip: ['ny'],
    });
    kit.instanced('paint', geo, list.map(r => kit.matrix([r.x, RH / 2, zc], 0)), { name: 'h1net_' + type });
  }
  kit.collider([NR.x0, NR.z0], [NR.x0 + RW * types.length, NR.z1]);
  // LEDs: Spine-Chassis mit vielen Ports
  const leds = [];
  const fz = NR.z1 + 0.006;
  types.forEach((t, i) => {
    const x = NR.x0 + RW / 2 + RW * i;
    if (t === 'spine') {
      for (let k = 0; k < 8; k++) for (let j = 0; j < 9; j++) leds.push({ p: [x - 0.21 + j * 0.052, uY(21) + k * 0.122 + 0.04, fz], c: 0x40ff70, m: 2, s: 0.008 });
      leds.push({ p: [x + 0.24, uY(46), fz], c: 0x4aa8ff, m: 0, s: 0.012 });
    } else if (t === 'oob') {
      for (let k = 0; k < 6; k++) for (let j = 0; j < 6; j++) leds.push({ p: [x - 0.2 + j * 0.06, uY(40 - k * 2), fz], c: 0xffb000, m: 2, s: 0.008 });
    }
  });
  kit.leds(leds);
  // Reservefläche mit Bodenmarkierung
  const rx0 = NR.x0 + RW * types.length, rx1 = NR.x1;
  kit.floorQuad('paint', [rx1 - rx0, 0.06], [(rx0 + rx1) / 2, 0.001, NR.z1], { color: 0xf2c200 });
  kit.floorQuad('paint', [0.06, RD], [rx0 + 0.03, 0.001, zc], { color: 0xf2c200 });
  kit.floorQuad('paint', [0.06, RD], [rx1 - 0.03, 0.001, zc], { color: 0xf2c200 });
  kit.sign({ de: 'Reserve Netzwerk', en: 'Network reserve' }, [(rx0 + rx1) / 2, 0.002, zc], 0, { w: 1.8, h: 0.3, style: 'floor', floor: true });
  // Hängeschild
  kit.sign({ de: 'Netzwerkreihe · Spine-Ebene (8 Spines)', en: 'Network row · spine layer (8 spines)' }, [-26, 3.55, NR.z1 + 0.7], 0, { w: 3.6, h: 0.32, style: 'room', double: true });
  kit.box('metal', [0.015, 1.1, 0.015], [-27.6, 4.27, NR.z1 + 0.7], { color: 0x888888, ao: false });
  kit.box('metal', [0.015, 1.1, 0.015], [-24.4, 4.27, NR.z1 + 0.7], { color: 0x888888, ao: false });
  // Glasfaser-Kaskaden in die Patchrahmen
  for (const i of [0, 1, 12, 13]) {
    const x = NR.x0 + RW / 2 + RW * i;
    for (let k = 0; k < 4; k++) kit.cable('plastic', 0.012, [[x - 0.15 + k * 0.1, 2.75, zc - 0.1], [x - 0.12 + k * 0.08, 2.5, zc + 0.05], [x - 0.1 + k * 0.07, RH + 0.02, zc + 0.1]], { color: C.fiberSM, seg: 6, radial: 4 });
  }
}

// ---------------------------------------------------------------------------
// Energie: Einspeisung, Stromschienen A/B, Abgangskästen, Zuleitungen
// ---------------------------------------------------------------------------
function buildPower(kit, plan) {
  const yA = 4.45, yB = 4.15, busY = H1.busY;
  const xFA = H1.feedA[0], xFB = H1.feedB[0];
  const lastZ = H1.pods[3].rowB[1] - 0.2;
  const zN = H1.z0 + 0.15;
  // Hauptschienen entlang des Quergangs
  kit.block('metal', [xFA - 0.13, yA - 0.08, zN], [xFA + 0.13, yA + 0.08, lastZ], { color: 0x9ba2a9, ao: false });
  kit.block('paint', [xFA - 0.135, yA - 0.02, zN], [xFA + 0.135, yA + 0.02, lastZ], { color: C.powerA, ao: false });
  kit.block('metal', [xFB - 0.13, yB - 0.08, zN], [xFB + 0.13, yB + 0.08, lastZ], { color: 0x9ba2a9, ao: false });
  kit.block('paint', [xFB - 0.135, yB - 0.02, zN], [xFB + 0.135, yB + 0.02, lastZ], { color: C.powerB, ao: false });
  for (let z = zN + 1; z < lastZ; z += 3) {
    kit.box('metal', [0.012, 5 - yA, 0.012], [xFA, (5 + yA) / 2, z], { color: 0x777777, ao: false });
    kit.box('metal', [0.012, 5 - yB, 0.012], [xFB, (5 + yB) / 2, z], { color: 0x777777, ao: false });
  }
  kit.sign({ de: 'Hauptschiene A · 4000 A', en: 'Main busway A · 4000 A' }, [xFA - 0.14, yA, -16], -Math.PI / 2, { w: 0.9, h: 0.13, style: 'power' });
  kit.sign({ de: 'Hauptschiene B · 4000 A', en: 'Main busway B · 4000 A' }, [xFB + 0.14, yB, -16], Math.PI / 2, { w: 0.9, h: 0.13, style: 'powerB' });

  // Reihen-Stromschienen
  const rows = [];
  for (const pod of H1.pods) for (const rk of ['A', 'B']) {
    const [z0, z1] = rk === 'A' ? pod.rowA : pod.rowB;
    const front = rk === 'A' ? z0 : z1, s = rk === 'A' ? 1 : -1;
    rows.push({ zA: front + s * 0.25, zB: front + s * 0.5 });
  }
  const NR = H1.networkRow;
  rows.push({ zA: NR.z1 - 0.25, zB: NR.z1 - 0.5, net: true });
  for (const r of rows) {
    const halves = r.net ? [{ x0: NR.x0, x1: NR.x0 + RW * 16 }] : H1.halves;
    halves.forEach((half, h) => {
      for (const [z, col, yF, xF] of [[r.zA, C.powerA, yA, xFA], [r.zB, C.powerB, yB, xFB]]) {
        kit.block('metal', [half.x0, busY - 0.06, z - 0.08], [half.x1, busY + 0.06, z + 0.08], { color: 0x9aa1a8, ao: false });
        kit.block('paint', [half.x0, busY - 0.015, z - 0.083], [half.x1, busY + 0.015, z + 0.083], { color: col, ao: false });
        // Aufhängung
        for (let x = half.x0 + 0.6; x < half.x1; x += 2.4) kit.box('metal', [0.01, 5 - busY - 0.06, 0.01], [x, (5 + busY + 0.06) / 2, z], { color: 0x777777, ao: false });
        // Einspeisung vom Quergang
        const xEnd = r.net ? half.x1 : (h === 0 ? half.x1 : half.x0);
        const xr = r.net ? xF : (h === 0 ? xEnd + 0.1 : xEnd - 0.1);
        if (!r.net) {
          kit.block('metal', [Math.min(xF, xr) - 0.07, yF - 0.06, z - 0.07], [Math.max(xF, xr) + 0.07, yF + 0.06, z + 0.07], { color: 0x9aa1a8, ao: false });
          kit.box('metal', [0.14, yF - busY, 0.14], [xr, (yF + busY) / 2, z], { color: 0x9aa1a8, ao: false });
          kit.box('paint', [0.36, 0.42, 0.26], [xr, busY - 0.1, z], { color: 0xffffff, faces: { px: 'h1_feedbox', nx: 'h1_feedbox' }, ao: false });
        } else {
          kit.box('metal', [0.14, yF - busY, 0.14], [xF, (yF + busY) / 2, z], { color: 0x9aa1a8, ao: false });
        }
      }
    });
  }
  // Abgangskästen + Zuleitungen zu jedem Rack
  for (const r of plan) {
    if (r.type === 'empty') continue;
    const s = r.dir === -1 ? 1 : -1; // Front-Richtung -> nach innen
    const zA = r.front + s * 0.25, zB = r.front + s * 0.5;
    for (const [z, col] of [[zA, C.powerA], [zB, C.powerB]]) {
      kit.box('paint', [0.2, 0.16, 0.13], [r.x, busY - 0.14, z], { color: col, ao: false });
      kit.box('rubber', [0.024, busY - 0.22 - RH, 0.024], [r.x + (col === C.powerA ? -0.05 : 0.05), (busY - 0.22 + RH) / 2, z], { color: 0x1a1a1a, ao: false });
    }
  }
}

// ---------------------------------------------------------------------------
// Glasfaser: gelbe Trassen über den Reihen, Haupttrasse im Quergang, Abgänge
// ---------------------------------------------------------------------------
function tray(kit, x0, x1, z, y, w = 0.3, alongZ = false) {
  const col = C.trayYellow;
  if (!alongZ) {
    kit.block('plastic', [x0, y - 0.05, z - w / 2], [x1, y - 0.035, z + w / 2], { color: col, ao: false });
    kit.block('plastic', [x0, y - 0.05, z - w / 2], [x1, y + 0.05, z - w / 2 + 0.012], { color: col, ao: false });
    kit.block('plastic', [x0, y - 0.05, z + w / 2 - 0.012], [x1, y + 0.05, z + w / 2], { color: col, ao: false });
    kit.block('plastic', [x0, y - 0.035, z - w / 2 + 0.03], [x1, y - 0.0, z + w / 2 - 0.03], { color: 0xd9b100, ao: false });
  } else {
    kit.block('plastic', [z - w / 2, y - 0.05, x0], [z + w / 2, y - 0.035, x1], { color: col, ao: false });
    kit.block('plastic', [z - w / 2, y - 0.05, x0], [z - w / 2 + 0.012, y + 0.05, x1], { color: col, ao: false });
    kit.block('plastic', [z + w / 2 - 0.012, y - 0.05, x0], [z + w / 2, y + 0.05, x1], { color: col, ao: false });
    kit.block('plastic', [z - w / 2 + 0.03, y - 0.035, x0], [z + w / 2 - 0.03, y, x1], { color: 0xd9b100, ao: false });
  }
}
function buildFiber(kit, plan) {
  const ty = H1.trayY;
  const xT = (H1.crossAisle[0] + H1.crossAisle[1]) / 2; // -26
  // Trassen je Reihe
  for (const pod of H1.pods) for (const rk of ['A', 'B']) {
    const [z0, z1] = rk === 'A' ? pod.rowA : pod.rowB;
    const front = rk === 'A' ? z0 : z1, s = rk === 'A' ? 1 : -1;
    const zt = front + s * 0.75;
    for (const [h, half] of H1.halves.entries()) {
      const xa = h === 0 ? half.x0 + 0.1 : xT + 0.3, xb = h === 0 ? xT - 0.3 : half.x1 - 0.1;
      tray(kit, xa, xb, zt, ty);
      for (let x = half.x0 + 1.0; x < half.x1; x += 1.8) {
        kit.box('metal', [0.012, 5 - ty - 0.05, 0.012], [x, (5 + ty + 0.05) / 2, zt - 0.17], { color: 0x777777, ao: false });
        kit.box('metal', [0.012, 5 - ty - 0.05, 0.012], [x, (5 + ty + 0.05) / 2, zt + 0.17], { color: 0x777777, ao: false });
        kit.box('metal', [0.04, 0.03, 0.38], [x, ty - 0.07, zt], { color: 0x777777, ao: false });
      }
    }
    // Übergang zur Haupttrasse (Stufe)
    kit.block('plastic', [xT - 0.32, ty - 0.05, zt - 0.15], [xT + 0.32, 3.0 - 0.05, zt + 0.15], { color: C.trayYellow, ao: false });
  }
  // Abgänge (Wasserfälle) zu jedem Rack
  for (const r of plan) {
    if (r.type === 'empty') continue;
    const s = r.dir === -1 ? 1 : -1;
    const zt = r.front + s * 0.75;
    kit.box('plastic', [0.07, ty - 0.05 - RH, 0.07], [r.x, (ty - 0.05 + RH) / 2, zt], { color: C.trayYellow, ao: false });
  }
  // Haupttrasse im Quergang (0,6 m breit) von der Netzwerkreihe bis zur Südwand
  const NR = H1.networkRow;
  tray(kit, NR.z1 - 0.6, H1.z1 - 0.15, xT, 3.0, 0.6, true);
  for (let z = NR.z1; z < H1.z1 - 0.5; z += 2.0) {
    kit.box('metal', [0.012, 2.0, 0.012], [xT - 0.32, 4.0, z], { color: 0x777777, ao: false });
    kit.box('metal', [0.012, 2.0, 0.012], [xT + 0.32, 4.0, z], { color: 0x777777, ao: false });
    kit.box('metal', [0.7, 0.03, 0.04], [xT, 2.92, z], { color: 0x777777, ao: false });
  }
  // Querstück über der Netzwerkreihe
  tray(kit, NR.x0, NR.x0 + RW * 16, (NR.z0 + NR.z1) / 2 + 0.25, 3.0, 0.4);
  // Einführung vom Hauptflur (über der Tür)
  kit.block('plastic', [xT - 0.15, 2.95, H1.z1 - 0.3], [xT + 0.15, 3.55, H1.z1 - 0.1], { color: C.trayYellow, ao: false });
  // Kabelbündel in der Haupttrasse (sichtbar von unten als Kanten)
  for (let k = 0; k < 5; k++) kit.block('rubber', [xT - 0.25 + k * 0.1, 3.0, NR.z1 - 0.5], [xT - 0.2 + k * 0.1, 3.04, H1.z1 - 0.3], { color: k % 2 ? C.fiberSM : C.fiberMM, ao: false });
}

// ---------------------------------------------------------------------------
// Decke mit Rückluftgittern über den Warmgängen, Leuchtenbänder
// ---------------------------------------------------------------------------
function buildCeiling(kit) {
  kit.zone('ceilings');
  const y = H1.ceil, X0 = H1.x0 + 0.125, X1 = H1.x1 - 0.125;
  const zs = [H1.z0 + 0.125];
  for (const pod of H1.pods) zs.push(pod.hot[0], pod.hot[1]);
  zs.push(H1.z1 - 0.125);
  // Bänder ohne Warmgang
  for (let i = 0; i < zs.length - 1; i++) {
    const a = zs[i], b = zs[i + 1];
    const isHot = i % 2 === 1;
    if (!isHot) {
      kit.block('ceiling', [X0, y, a], [X1, y + 0.06, b], { color: 0xf0f1f2, ao: false, worldUV: true, skip: ['py'] });
    } else {
      // Warmgang-Streifen: Decke außerhalb der Halbreihen, Gitter innerhalb
      const segs = [[X0, H1.halves[0].x0, false], [H1.halves[0].x0, H1.halves[0].x1, true], [H1.halves[0].x1, H1.halves[1].x0, false], [H1.halves[1].x0, H1.halves[1].x1, true], [H1.halves[1].x1, X1, false]];
      for (const [s0, s1, grille] of segs) {
        if (!grille) { kit.block('ceiling', [s0, y, a], [s1, y + 0.06, b], { color: 0xf0f1f2, ao: false, worldUV: true, skip: ['py'] }); continue; }
        kit.block('paint', [s0, y + 0.04, a], [s1, y + 0.06, b], { color: 0x1b1e22, ao: false });
        for (let x = s0 + 0.1; x < s1; x += 0.25) kit.box('metal', [0.025, 0.05, b - a], [x, y + 0.02, (a + b) / 2], { color: 0x8e959c, ao: false });
      }
    }
  }
  // Leuchtenbänder über Kaltgängen (je Halbreihe) und im Quergang
  const light = (x0, x1, z) => {
    kit.box('metal', [x1 - x0, 0.05, 0.09], [(x0 + x1) / 2, H1.lightY + 0.03, z], { color: 0xd6d9dc, ao: false });
    kit.box('glow', [x1 - x0 - 0.04, 0.012, 0.06], [(x0 + x1) / 2, H1.lightY, z], { color: 0xf3f7ff, ao: false });
    for (const x of [x0 + 0.3, x1 - 0.3]) kit.box('metal', [0.006, y - H1.lightY - 0.05, 0.006], [x, (y + H1.lightY + 0.05) / 2, z], { color: 0x999999, ao: false });
  };
  for (const [a, b] of H1.coldAisles) for (const half of H1.halves) light(half.x0 + 0.4, half.x1 - 0.4, (a + b) / 2);
  light(H1.halves[0].x0, H1.halves[1].x1, 13.2);
  light(H1.halves[0].x0, H1.halves[1].x1, -16.0);
  for (let z = -14; z < 12; z += 4.2) { kit.box('metal', [0.09, 0.05, 2.6], [-26, H1.lightY + 0.03, z], { color: 0xd6d9dc, ao: false }); kit.box('glow', [0.06, 0.012, 2.56], [-26, H1.lightY, z], { color: 0xf3f7ff, ao: false }); }
  kit.zone('hall1');
}

// ---------------------------------------------------------------------------
// Brandmeldung (VESDA), Löschdüsen, Sensoren, Kameras
// ---------------------------------------------------------------------------
function buildSafety(kit, plan) {
  const y = 4.86, X0 = H1.x0 + 0.5, X1 = H1.x1 - 0.5;
  // VESDA-Ansaugrohre (rot) über den Kaltgängen + Sammelrohr an der Nordwand
  for (const [a, b] of H1.coldAisles) kit.cyl('plastic', 0.0125, X1 - X0, [(X0 + X1) / 2, y, (a + b) / 2], { axis: 'x', color: 0xc62828, seg: 6, open: true });
  kit.cyl('plastic', 0.0125, H1.coldAisles[4][0] + 4 - (-18.7), [-44.5, y, (-18.7 + H1.coldAisles[4][0]) / 2 + 2], { axis: 'z', color: 0xc62828, seg: 6, open: true });
  kit.cyl('plastic', 0.0125, 8.5, [-40.25, y, -18.74], { axis: 'x', color: 0xc62828, seg: 6, open: true });
  kit.cyl('plastic', 0.0125, y - 1.8, [-36, (y + 1.8) / 2, -18.74], { color: 0xc62828, seg: 6, open: true });
  kit.box('paint', [0.36, 0.46, 0.14], [-36, 1.55, -18.8], { color: 0xffffff, faces: { pz: 'h1_vesda' } });
  kit.leds([{ p: [-36.1, 1.72, -18.72], c: 0x3ccf7a, m: 1, s: 0.012 }]);
  // Löschgas-Verteilrohre (rot) und Düsen
  for (const z of [-12, -3, 6.5]) {
    kit.cyl('metal', 0.035, X1 - X0, [(X0 + X1) / 2, 4.93, z], { axis: 'x', color: 0xb71c1c, seg: 8, open: true });
    for (let x = X0 + 2; x < X1; x += 6) {
      kit.cyl('metal', 0.03, 0.08, [x, 4.86, z], { color: 0xd8dde2, seg: 8 });
      kit.cyl('metal', 0.045, 0.03, [x, 4.81, z], { color: 0xd8dde2, seg: 8 });
    }
  }
  // Temperatursensoren an jeder 4. Rackfront (oben/mitte/unten)
  for (const r of plan) {
    if (r.type === 'hero' || r.i % 4 !== 1) continue;
    const fz = r.front + r.dir * 0.03;
    for (const yy of [0.5, 1.2, 1.95]) kit.box('plastic', [0.06, 0.06, 0.03], [r.x - 0.18 * (r.rotY ? -1 : 1), yy, fz], { color: 0xffffff, faces: { pz: 'h1_sensor', nz: 'h1_sensor' }, ao: false });
  }
  // Sensoren im Warmgang (Decke)
  for (const pod of H1.pods) for (const half of H1.halves) kit.box('plastic', [0.08, 0.08, 0.04], [(half.x0 + half.x1) / 2, 4.85, (pod.hot[0] + pod.hot[1]) / 2], { color: 0xffffff, faces: { ny: 'h1_sensor' } });
  // Kuppelkameras
  for (const [x, z] of [[-26, 14.2], [-26, -15.5], [-44.6, 13.4], [-7.4, 13.4], [-44.6, -15.5], [-7.4, -15.5], [-26, 2.4]]) {
    kit.cyl('plastic', 0.07, 0.03, [x, 4.96, z], { color: 0xe9eaeb, seg: 12 });
    kit.sphere('plastic', 0.06, [x, 4.93, z], { color: 0x22272c, seg: 10 });
  }
}

// ---------------------------------------------------------------------------
// Beschilderung
// ---------------------------------------------------------------------------
function buildSigns(kit) {
  // Reihen-Endschilder (auf den Seitenwänden der End-Racks)
  H1.pods.forEach((pod, p) => {
    for (const rk of ['A', 'B']) {
      const [z0, z1] = rk === 'A' ? pod.rowA : pod.rowB;
      const zc = (z0 + z1) / 2, row = p * 2 + (rk === 'A' ? 1 : 2);
      H1.halves.forEach((half, h) => {
        const from = h * 24 + 1, to = h * 24 + 24;
        const txt = { de: `Reihe ${pad(row)}\nRack ${pad(from)}–${pad(to)}`, en: `Row ${pad(row)}\nRacks ${pad(from)}–${pad(to)}` };
        kit.sign(txt, [half.x0 - 0.011, 1.95, zc], -Math.PI / 2, { w: 0.7, h: 0.3, style: 'rack' });
        kit.sign(txt, [half.x1 + 0.011, 1.95, zc], Math.PI / 2, { w: 0.7, h: 0.3, style: 'rack' });
      });
    }
  });
  // Kaltgang-Schilder an den Gangmündungen (Quergang)
  H1.coldAisles.forEach(([a, b], k) => {
    const zc = (a + b) / 2;
    const rows = k === 0 ? '01' : k === 4 ? '08' : `${pad(k * 2)}|${pad(k * 2 + 1)}`;
    const txt = { de: `Kaltgang K${k + 1} · Reihe ${rows}`, en: `Cold aisle C${k + 1} · row ${rows}` };
    kit.sign(txt, [H1.halves[0].x1 + 0.05, 2.95, zc], Math.PI / 2, { w: 1.4, h: 0.22, style: 'cold', double: true });
    kit.sign(txt, [H1.halves[1].x0 - 0.05, 2.95, zc], -Math.PI / 2, { w: 1.4, h: 0.22, style: 'cold', double: true });
  });
  // Halle: Infotafel + Pflichtzeichen innen am Südeingang
  const zS = H1.z1 - 0.135;
  kit.box('paint', [2.2, 1.4, 0.04], [-21.4, 1.55, zS - 0.02], { rotY: Math.PI, color: 0xffffff, faces: { pz: 'h1_board' } });
  kit.sign({ de: 'Datenhalle 1 · 1.360 m² · 384 Rack-Positionen · ca. 4,6 MW IT-Last', en: 'Data Hall 1 · 1,360 m² · 384 rack positions · approx. 4.6 MW IT load' }, [-21.4, 2.45, zS - 0.012], Math.PI, { w: 2.6, h: 0.22, style: 'room' });
  kit.sign({ de: 'Gehörschutz\nempfohlen', en: 'Hearing protection\nrecommended' }, [-29.0, 1.75, zS - 0.012], Math.PI, { w: 0.8, h: 0.28, style: 'mandatory' });
  kit.sign({ de: 'ESD-Schutz\nbeachten', en: 'Observe ESD\nprotection' }, [-29.9, 1.75, zS - 0.012], Math.PI, { w: 0.8, h: 0.28, style: 'mandatory' });
  kit.sign({ de: 'Keine Speisen\nund Getränke', en: 'No food\nor drinks' }, [-30.8, 1.75, zS - 0.012], Math.PI, { w: 0.8, h: 0.28, style: 'danger' });
  kit.sign({ de: 'Kaltgang ≈ 24 °C  ·  Warmgang ≈ 38 °C', en: 'Cold aisle ≈ 24 °C  ·  hot aisle ≈ 38 °C' }, [-29.9, 1.32, zS - 0.012], Math.PI, { w: 2.6, h: 0.16, style: 'info' });
  // Bodenpfeile Fluchtweg im Quergang
  for (let z = -12; z <= 12; z += 6) kit.sign({ de: '↓ Ausgang', en: '↓ Exit' }, [-26, 0.002, z], 0, { w: 0.9, h: 0.3, style: 'floor', floor: true });
}

// ---------------------------------------------------------------------------
// Hotspots, Anker, Orte
// ---------------------------------------------------------------------------
function buildHotspots(kit) {
  const P = H1.pods;
  kit.hotspot('h1.overview', [-24.6, 2.2, 13.4], { box: [-26.5, 1.0, 13.9, -21.2, 2.6, 14.9] });
  kit.hotspot('h1.coldAisle', [-36, 1.8, 10.2], { box: [-42.7, 0, 9.0, -28.3, 2.3, 11.4] });
  kit.hotspot('h1.hotAisle', [-37, 1.9, 7.2], { box: [-42.7, 0, 6.6, -28.3, 5.0, 7.8] });
  kit.hotspot('h1.busway', [-34.5, 2.95, 10.0], { box: [-42.7, 2.9, 8.2, -28.3, 3.3, 8.85] });
  kit.hotspot('h1.fiberTray', [-31.2, 2.55, 9.8], { box: [-42.6, 2.65, 7.9, -28.3, 2.85, 8.25] });
  kit.hotspot('h1.networkRow', [-28.2, 2.0, -16.6], { box: [-32, 0, -18.4, -22.4, 2.3, -17.2] });
  kit.hotspot('h1.leafSpine', [-24.6, 2.25, -16.4], { box: [-30.8, 0, -18.4, -26, 2.3, -17.2] });
  kit.hotspot('h1.computeRow', [-38.5, 1.7, 4.8], { box: [-42.7, 0, 5.4, -30, 2.3, 6.6] });
  kit.hotspot('h1.storageRow', [-35, 1.7, -1.5], { box: [-42.7, 0, -0.6, -28.3, 2.3, 0.6] });
  kit.hotspot('h1.frontend', [-30.1, 1.7, -13.4], { box: [-31.9, 0, -12.6, -28.3, 2.3, -11.4] });
  kit.hotspot('h1.reserve', [-12.0, 1.6, 4.6], { box: [-15.1, 0, 5.4, -9.3, 2.3, 6.6] });
  kit.hotspot('h1.sensors', [-32.0, 1.4, 9.5], { box: [-32.3, 0.4, 9.0, -31.9, 2.05, 9.1] });
  kit.hotspot('h1.fire', [-36, 1.95, -18.3], { box: [-36.2, 1.3, -18.9, -35.8, 1.8, -18.7] });
  kit.hotspot('h1.labels', [-27.9, 2.25, 8.9], { box: [-28.32, 1.8, 7.8, -28.25, 2.1, 9.0] });
  kit.hotspot('h1.safety', [-29.9, 2.2, 14.3], { box: [-31.3, 1.2, 14.8, -28.5, 1.95, 14.9] });
  // Anker
  kit.anchor('net.h1Spine', [-27.5, 1.4, H1.networkRow.z1 + 0.02]);
  kit.anchor('net.h1Proxy', [-30.1, 1.4, -12.6]);
  kit.anchor('net.h1Tor', [-28.6, uY(47), 9.02]);
  kit.anchor('net.h1Server', [-28.6, uY(30), 9.02]);
  kit.anchor('net.h1Storage', [-34.0, 1.4, -0.62]);
  kit.anchor('pwr.h1FeedA', [H1.feedA[0], H1.feedA[1], H1.feedA[2]]);
  // Orte
  kit.location('hall1', { de: 'Datenhalle 1 · Eingang', en: 'Data Hall 1 · entrance' }, [-26, 13.4], [-26, 0], 'halls');
  kit.location('hall1net', { de: 'Datenhalle 1 · Netzwerkreihe', en: 'Data Hall 1 · network row' }, [-26, -15.4], [-26, -18], 'halls');
  kit.location('hall1hot', { de: 'Datenhalle 1 · im Warmgang', en: 'Data Hall 1 · inside hot aisle' }, [-37, 7.2], [-29, 7.2], 'halls');
  kit.location('hall1hero', { de: 'Datenhalle 1 · Detail-Rack', en: 'Data Hall 1 · detail rack' }, [-28.6, 10.9], [-28.6, 8.4], 'halls');
}
