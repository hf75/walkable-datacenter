// =============================================================================
// corenet.js — Kernnetzraum (MDA, Main Distribution Area) mit Doppelboden.
//                                                                  (Agent M2)
// Inhalt: Doppelboden (60×60-cm-Platten, Stützen, Unterflur-Kabelrinnen, offene
// Platten mit Absperrung), zwei klassische Umluft-Klimageräte (CRAH, Downflow),
// Rackreihen am Kaltgang: Edge-Router, DDoS/Firewall, L4-Load-Balancer,
// Super-Spines, OOB/Konsole, Zeitserver (GNSS/PTP), MPO-Rangierfelder;
// gelbe Trassen zur MMR A (Wand z = −4, y ≈ 3,2) und zum Hauptflur (Wand z = 15,
// y = 3,5 über der Tür).
// Gemeinsame Bauteile kommen aus mmr.js (netParts).
// =============================================================================
import { netParts } from './mmr.js';

const PI = Math.PI, E = PI / 2, WST = -PI / 2;
const SANS = '"Segoe UI", "Helvetica Neue", Roboto, Arial, sans-serif';
const MONO = '"Cascadia Mono", Consolas, "DejaVu Sans Mono", monospace';
const r6 = (v) => Math.round(v * 1e6) / 1e6;

// Raum: x −64 … −50, z −4 … 15 (Wandachsen). Plattenraster: Vielfache von 0,6 m (Welt).
const ROOM = { x0: -64, x1: -50, z0: -4, z1: 15 };
const FX = { wx0: -63.8, wx1: -50.125, wz0: -3.875, wz1: 14.875 };      // Wandinnenflächen
const OPEN_CRAH = [-63.0, -2.4, -61.8, -1.2];                           // offene Platten vor CRAH-1
const OPEN_EXPO = [-61.8, 9.0, -60.0, 10.2];                            // offene Platten (Ausstellung)
const PERF = [[-58.8, -0.6, -58.2, 7.2], [-55.8, -0.6, -55.2, 7.2]];     // Lochplatten vor den Reihen

/** Rechteck minus Löcher → Liste achsparalleler Rechtecke [x0,z0,x1,z1] */
function rectDiff(x0, z0, x1, z1, holes) {
  const xs = [...new Set([x0, x1, ...holes.flatMap(h => [h[0], h[2]])].map(r6))].filter(v => v >= x0 && v <= x1).sort((a, b) => a - b);
  const zs = [...new Set([z0, z1, ...holes.flatMap(h => [h[1], h[3]])].map(r6))].filter(v => v >= z0 && v <= z1).sort((a, b) => a - b);
  const inHole = (cx, cz) => holes.some(h => cx > h[0] && cx < h[2] && cz > h[1] && cz < h[3]);
  const out = [];
  let cur = null;
  const flush = () => { if (cur) for (const r of cur.runs) out.push([r[0], cur.z0, r[1], cur.z1]); };
  for (let j = 0; j < zs.length - 1; j++) {
    const cz = (zs[j] + zs[j + 1]) / 2, runs = [];
    let start = null;
    for (let i = 0; i < xs.length - 1; i++) {
      const filled = !inHole((xs[i] + xs[i + 1]) / 2, cz);
      if (filled && start === null) start = xs[i];
      if (!filled && start !== null) { runs.push([start, xs[i]]); start = null; }
    }
    if (start !== null) runs.push([start, xs[xs.length - 1]]);
    const key = runs.map(r => r.join(',')).join(';');
    if (cur && cur.key === key) { cur.z1 = zs[j + 1]; continue; }
    flush();
    cur = { key, runs, z0: zs[j], z1: zs[j + 1] };
  }
  flush();
  return out;
}

// ---------------------------------------------------------------------------
// Doppelboden: Platten (Oberkante y = 0, 4 cm), Rohdecke y = −0,6, Stützenraster,
// Unterflur-Kabelrinnen (Daten / Strom A+B), Kaltwasser zum CRAH, Leckagekabel
// ---------------------------------------------------------------------------
function raisedFloor(kit, P) {
  const { COLORS } = kit;
  const holes = [OPEN_CRAH, OPEN_EXPO, ...PERF];
  for (const [x0, z0, x1, z1] of rectDiff(ROOM.x0, ROOM.z0, ROOM.x1, ROOM.z1, holes)) {
    kit.box('raised', [x1 - x0, 0.04, z1 - z0], [(x0 + x1) / 2, -0.02, (z0 + z1) / 2], { worldUV: true, skip: ['ny'], ao: false });
  }
  for (const [x0, z0, x1, z1] of PERF) {                    // Lochplatten (durchsichtig, cutout)
    for (let z = z0; z < z1 - 0.01; z += 0.6) {
      kit.box('cutout', [0.6, 0.004, 0.6], [(x0 + x1) / 2, -0.002, r6(z + 0.3)], { faces: { py: 'core_perf' }, skip: ['ny', 'px', 'nx', 'pz', 'nz'], ao: false });
    }
  }
  // Rohdecke und Plenum-Wände (nur durch die Öffnungen sichtbar) – leicht bläulich ("kalt")
  kit.box('concrete', [ROOM.x1 - ROOM.x0, 0.2, ROOM.z1 - ROOM.z0], [(ROOM.x0 + ROOM.x1) / 2, -0.7, (ROOM.z0 + ROOM.z1) / 2], { color: 0x76838f, skip: ['ny'], worldUV: true, ao: false });
  const vy = -0.32, vh = 0.56, vc = 0x7d8892;
  kit.box('concrete', [0.06, vh, ROOM.z1 - ROOM.z0], [FX.wx0 - 0.03, vy, 5.5], { color: vc, ao: false, worldUV: true });
  kit.box('concrete', [0.06, vh, ROOM.z1 - ROOM.z0], [FX.wx1 + 0.03, vy, 5.5], { color: vc, ao: false, worldUV: true });
  kit.box('concrete', [ROOM.x1 - ROOM.x0, vh, 0.06], [-57, vy, FX.wz0 - 0.03], { color: vc, ao: false, worldUV: true });
  kit.box('concrete', [ROOM.x1 - ROOM.x0, vh, 0.06], [-57, vy, FX.wz1 + 0.03], { color: vc, ao: false, worldUV: true });
  // Stützen (Pedestals) im 0,6-m-Raster
  for (let ix = -106; ix <= -84; ix++) for (let iz = -6; iz <= 24; iz++) {
    const x = r6(ix * 0.6), z = r6(iz * 0.6);
    kit.box('metal', [0.022, 0.55, 0.022], [x, -0.325, z], { color: 0x9aa1a8, skip: ['py', 'ny'], ao: false });
    kit.box('metal', [0.09, 0.006, 0.09], [x, -0.044, z], { color: 0xb3b9be, skip: ['ny', 'px', 'nx', 'pz', 'nz'], ao: false });
  }
  // Unterflur-Gitterrinnen: Daten (x −61,2) und Strom A/B (x −60,45), entlang z
  const basket = (x, z0, z1, y) => {
    for (let z = z0; z < z1 - 0.01; z += 1.2) {
      const l = Math.min(1.2, z1 - z), zc = z + l / 2;
      kit.box('cutout', [0.3, 0.004, l - 0.01], [x, y, zc], { faces: { py: 'core_basket' }, skip: ['ny', 'px', 'nx', 'pz', 'nz'], ao: false });
      for (const s of [-1, 1]) kit.box('cutout', [0.004, 0.1, l - 0.01], [x + s * 0.15, y + 0.05, zc], { faces: { px: 'core_basket' }, skip: ['ny', 'py', 'nx', 'pz', 'nz'], ao: false });
      kit.box('metal', [0.42, 0.02, 0.03], [x, y - 0.012, zc], { color: 0x8d949a, ao: false });
    }
  };
  basket(-61.2, -3.4, 14.4, -0.45);
  basket(-60.45, -3.4, 14.4, -0.45);
  const run = (x, y, col, r) => kit.cyl('rubber', r, 17.8, [x, y, 5.5], { axis: 'z', seg: 6, open: true, color: col });
  [[-61.3, 0x1c1d1f, 0.014], [-61.25, 0x2f6fdb, 0.01], [-61.18, COLORS.fiberSM, 0.012], [-61.11, 0x1c1d1f, 0.016], [-61.24, 0x2f6fdb, 0.01]]
    .forEach(([x, col, r], i) => run(x, -0.43 + (i > 3 ? 0.025 : 0), col, r));
  [[-60.55, COLORS.powerA, 0.017], [-60.5, COLORS.powerA, 0.017], [-60.4, COLORS.powerB, 0.017], [-60.35, COLORS.powerB, 0.017]]
    .forEach(([x, col, r]) => run(x, -0.43, col, r));
  // Kaltwasser zum CRAH-1 (Vorlauf blau, Rücklauf rot) und Leckage-Sensorkabel
  kit.pipe('pipe', 0.04, [[FX.wx0, -0.35, -3.05], [-62.75, -0.35, -3.05], [-62.75, -0.08, -3.05]], { color: COLORS.chwSupply });
  kit.pipe('pipe', 0.04, [[-62.05, -0.08, -3.05], [-62.05, -0.42, -3.05], [FX.wx0, -0.42, -3.05]], { color: COLORS.chwReturn });
  P.cable(0.004, [[-63.7, -0.594, -3.75], [-60.9, -0.594, -3.75], [-60.9, -0.594, -1.5], [-63.7, -0.594, -1.5], [-63.7, -0.594, -3.7]], 0xf5c400, { radial: 4, tension: 0.1 });
  kit.sign({ de: 'Kaltluft → Lochplatten', en: 'Cold air → perforated tiles' }, [-60.9, -0.6, 9.6], E, { style: 'cold', floor: true, w: 1.0, h: 0.17 });
  kit.sign({ de: 'Leckage-Sensorkabel', en: 'Leak detection cable' }, [-62.4, -0.6, -1.65], 0, { style: 'warn', floor: true, w: 0.7, h: 0.12 });
}

// ---------------------------------------------------------------------------
// Umluft-Klimagerät (CRAH, Downflow): saugt oben warme Luft an, bläst über
// EC-Ventilatoren unter dem Gerät kalte Luft in den Doppelboden.
// ---------------------------------------------------------------------------
function crah(kit, P, x, z, name, idx, withFans) {
  const T = P.xf([x, 0, z], 0), W = 2.4, Dp = 0.9, H = 1.95;
  kit.box('paint', [W, H, Dp], T(0, H / 2, 0), { color: 0xe1e4e7, skip: ['ny'] });
  for (const lx of [-0.8, 0, 0.8]) P.quad(T, 0, 'paint', 0.78, 1.86, [lx, 0.97, Dp / 2 + 0.002], { tile: 'core_crah' });
  kit.box('paint', [W - 0.1, 0.004, Dp - 0.1], T(0, H + 0.002, 0), { faces: { py: 'core_crah_top' }, skip: ['ny', 'px', 'nx', 'pz', 'nz'], ao: false });
  for (const s of [-1, 1]) kit.box('metal', [W, 0.05, 0.04], T(0, H + 0.02, s * (Dp / 2 - 0.02)), { color: 0xc4c9cd, ao: false });
  kit.box('plastic', [0.27, 0.18, 0.012], T(0, 1.46, Dp / 2 + 0.008), { color: 0x1b1d20, ao: false });
  kit.screen([0.24, 0.15], T(0, 1.46, Dp / 2 + 0.0145), 0, makeCrahDraw(name, idx), { px: [192, 120], fps: 1 });
  kit.leds([{ p: T(0.2, 1.46, Dp / 2 + 0.012), c: 0x30ff60, m: 0, s: 0.006 }, { p: T(0.2, 1.42, Dp / 2 + 0.012), c: 0x3a9bff, m: 1, s: 0.005 }]);
  kit.sign(name, T(0, 1.75, Dp / 2 + 0.004), 0, { style: 'rack', w: 0.5, h: 0.075, plate: false });
  // Bodenständer im Plenum + EC-Ventilatoren (unter dem Gerät, blasen nach Süden in den Boden)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('metal', [0.05, 0.56, 0.05], T(sx * (W / 2 - 0.05), -0.32, sz * (Dp / 2 - 0.05)), { color: 0x4a5057, ao: false });
  kit.box('paint', [W - 0.1, 0.5, Dp - 0.2], T(0, -0.32, -0.08), { color: 0x2a2e33, ao: false });
  if (withFans) {
    const centers = [-0.75, 0, 0.75].map(lx => T(lx, -0.32, Dp / 2 - 0.04));
    for (const c of centers) {
      kit.box('cutout', [0.48, 0.48, 0.004], [c[0], c[1], c[2] + 0.025], { faces: { pz: 'core_fanguard' }, skip: ['nz', 'px', 'nx', 'py', 'ny'], ao: false });
      kit.cyl('paint', 0.235, 0.06, [c[0], c[1], c[2] - 0.01], { axis: 'z', seg: 16, open: true, color: 0x1d2024 });
    }
    kit.fans(centers, 0.21, { rotY: 0, speed: 3.2, color: 0x9aa3ab });
  }
  P.footprint(x, z, 0, W, Dp, 0.02);
}

function makeCrahDraw(name, idx) {
  return (ctx, W, H, t, lang, app) => {
    const de = lang !== 'en', tel = (app && app.telemetry) || {};
    const ret = 33.8 + idx * 0.9 + Math.sin(t * 0.3 + idx) * 0.3, sup = 22.0 + idx * 0.4 + Math.sin(t * 0.2) * 0.15;
    ctx.fillStyle = '#071018'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#123049'; ctx.fillRect(0, 0, W, 22);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.font = `700 13px ${SANS}`; ctx.fillStyle = '#e6f2ff'; ctx.fillText(name, 6, 11);
    ctx.textAlign = 'right'; ctx.fillStyle = '#7dff9c'; ctx.fillText('AUTO', W - 6, 11);
    ctx.textAlign = 'left'; ctx.font = `600 12px ${MONO}`;
    const rows = [[de ? 'Rückluft' : 'Return', ret.toFixed(1) + ' °C', '#ffb38a'], [de ? 'Zuluft' : 'Supply', sup.toFixed(1) + ' °C', '#8fd0ff'],
      [de ? 'Lüfter' : 'Fans', (58 + idx * 6) + ' %', '#d6e2ee'],
      [de ? 'Kaltwasser' : 'Chilled w.', `${(tel.chwSupplyC ?? 20).toFixed(0)}/${(tel.chwReturnC ?? 30).toFixed(0)} °C`, '#d6e2ee']];
    rows.forEach(([a, b, col], i) => { ctx.fillStyle = '#9fb3c6'; ctx.fillText(a, 6, 36 + i * 21); ctx.fillStyle = col; ctx.textAlign = 'right'; ctx.fillText(b, W - 6, 36 + i * 21); ctx.textAlign = 'left'; });
  };
}

// Live-Anzeige Internet-Edge (Verkehr aus Telemetrie, BGP-Sitzungen)
function makeEdgeDraw() {
  const hist = new Float32Array(64);
  let n = 0;
  return (ctx, W, H, t, lang, app) => {
    const de = lang !== 'en', tel = (app && app.telemetry) || {};
    const tin = (tel.trafficInTbps ?? 3.4) * (1 + Math.sin(t * 0.7) * 0.03), tout = (tel.trafficOutTbps ?? 5.1) * (1 + Math.sin(t * 0.5 + 1) * 0.03);
    hist[n % 64] = tin + tout; n++;
    ctx.fillStyle = '#050b12'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#0e2438'; ctx.fillRect(0, 0, W, 36);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = `700 18px ${SANS}`; ctx.fillStyle = '#e8f3ff';
    ctx.fillText(de ? 'Internet-Edge · BGP · AS 64512' : 'Internet edge · BGP · AS 64512', 12, 18);
    ctx.font = `700 30px ${SANS}`; ctx.fillStyle = '#7fd4ff'; ctx.fillText(`↓ ${tin.toFixed(2)} Tbit/s`, 12, 66);
    ctx.fillStyle = '#ffc38a'; ctx.fillText(`↑ ${tout.toFixed(2)} Tbit/s`, 262, 66);
    const x0 = 12, x1 = W - 12, y0 = 92, y1 = 142;
    ctx.strokeStyle = 'rgba(120,160,200,0.25)'; ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    ctx.beginPath();
    const m = Math.min(n, 64);
    for (let i = 0; i < m; i++) {
      const v = hist[(n - m + i) % 64], x = x0 + (x1 - x0) * i / 63, y = y1 - (y1 - y0) * Math.min(1, v / 12);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = '#5ee0ff'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
    const rows = [['IX-FRA (Peering)', '214 k'], ['Transit A', '1.02 M'], ['Transit B', '1.02 M'], ['PNI CDN', '38 k'], ['AZ-2 (iBGP)', '1.06 M']];
    ctx.font = `600 14px ${MONO}`;
    rows.forEach(([a, b], i) => {
      const y = 164 + i * 21;
      ctx.fillStyle = '#cfe3f5'; ctx.textAlign = 'left'; ctx.fillText(a, 12, y);
      ctx.fillStyle = '#7dff9c'; ctx.fillText('Established', 210, y);
      ctx.fillStyle = '#cfe3f5'; ctx.textAlign = 'right'; ctx.fillText(b + (de ? ' Präfixe' : ' prefixes'), W - 12, y);
    });
    ctx.textAlign = 'left'; ctx.font = `700 14px ${SANS}`;
    const alarm = tel.powerState && tel.powerState !== 'normal';
    ctx.fillStyle = alarm ? '#ffd24d' : '#7dff9c';
    ctx.fillText(alarm ? (de ? '⚠ Stromereignis – Netz läuft über USV/NEA' : '⚠ Power event – network on UPS/generator')
      : (de ? 'DDoS-Schutz: aktiv · keine Angriffe' : 'DDoS protection: active · no attacks'), 12, H - 14);
  };
}

// ---------------------------------------------------------------------------
// Rack-Inhalte und geordnete Rangierung (P.cableRack in mmr.js):
// Ports → Lage → Kabelmanager bzw. Führungsbügel → Bündel → Rangierfeld / Trassenauslass / Doppelboden.
// Farbcode: gelb = Singlemode-LWL, blau = Kupfer (OOB-Management), grau = Konsole (seriell).
// ---------------------------------------------------------------------------
const SM = 0xf2c500, CAT = 0x2f6fdb, CONS = 0x8c96a1;

function fillRack(kit, P, Rk, type, idx, vcm) {
  const st = (list) => P.stack(Rk, 46, list);
  const by = (d, t) => d.filter(x => x.tile === t);
  const both = (d) => ({ [-1]: { d, row: 0 }, [1]: { d, row: 0 } });
  switch (type) {
    case 'pp': {                                              // MPO-Rangierfeld: Trunks (hinten) von MMR / Hallen
      const list = [];
      for (let b = 0; b < 5; b++) list.push(['m2_mpo1u', 1], ['m2_mpo1u', 1], ['m2_mpo1u', 1], ['m2_mpo1u', 1], ['m2_hcm1u', 1]);
      list.push([null, 4], ['m2_lc1u', 1], ['m2_lc1u', 1], ['m2_hcm1u', 1], ['m2_lc1u', 1]);
      const d = st(list), jobs = [];
      // vorne: Brücken zu den Geräte-Racks, über das Rack-Dach in die gelbe Trasse
      by(d, 'm2_mpo1u').forEach((x, n) => {
        if (n % 4 === idx % 2) jobs.push({ d: x, row: 0, ports: [0], dir: -1, color: SM }, { d: x, row: 1, ports: [11], dir: -1, color: SM, r: 0.0028 });
      });
      P.cableRack(Rk, jobs, { vcm, end: 'top' });
      break;
    }
    case 'er': {                                              // modularer Edge-Router (30 HE)
      const list = [['m2_lc1u', 1], ['m2_hcm1u', 1], ['m2_fan2u', 2], ['m2_rp2u', 2]];
      for (let i = 0; i < 10; i++) list.push(['m2_lc2u', 2]);
      list.push(['m2_fan2u', 2], ['m2_psu2u', 2], ['m2_psu2u', 2]);
      const d = st(list);
      const top = d[2].cy + d[2].fh / 2, bot = d[d.length - 1].cy - d[d.length - 1].fh / 2;
      for (const s of [-1, 1]) kit.box('metal', [0.012, top - bot + 0.02, 0.05], Rk.T(s * 0.247, (top + bot) / 2, Rk.zf + 0.02), { rotY: Rk.rotY, color: 0xaab1b8, ao: false });
      // je Linecard 3 Optiken links + 3 rechts → Kabelmanager → über das Dach in die Trasse (zum MDA-Feld MMR A)
      const jobs = by(d, 'm2_lc2u').map((x, i) => { const o = i % 3; return { d: x, row: 0, ports: [o, o + 1, o + 2, 33 - o, 34 - o, 35 - o], dir: -1, color: SM, r: 0.0023 }; });
      P.cableRack(Rk, jobs, { vcm, end: 'top' });
      break;
    }
    case 'ddos': {
      const d = st([['m2_lc1u', 1], ['m2_hcm1u', 1], ['m2_ddos2u', 2, { lcd: ['m2_lcd', 320, 64, 13, 9, 83, 37] }], ['m2_hcm1u', 1],
        ['m2_ddos2u', 2, { lcd: ['m2_lcd', 320, 64, 13, 9, 83, 37] }], [null, 2], ['m2_ddos2u', 2, { lcd: ['m2_lcd', 320, 64, 13, 9, 83, 37] }], ['m2_hcm1u', 1],
        [null, 6], ['m2_srv1u', 1], ['m2_srv1u', 1], [null, 2], ['m2_oob1u', 1]]);
      const jobs = [];
      for (const x of by(d, 'm2_ddos2u')) jobs.push({ d: x, row: 0, ports: [0, 7], dir: 1, color: SM }, { d: x, row: 1, ports: [1, 6], dir: -1, color: SM });
      P.cableRack(Rk, jobs, { vcm, end: 'panel', panel: both(d[0]) });
      break;
    }
    case 'fw': {
      const d = st([['m2_lc1u', 1], ['m2_hcm1u', 1], ['m2_fw2u', 2, { lcd: ['m2_lcd', 320, 64, 236, 9, 306, 35] }], ['m2_fw2u', 2, { lcd: ['m2_lcd', 320, 64, 236, 9, 306, 35] }],
        ['m2_hcm1u', 1], ['m2_fw2u', 2, { lcd: ['m2_lcd', 320, 64, 236, 9, 306, 35] }], ['m2_fw2u', 2, { lcd: ['m2_lcd', 320, 64, 236, 9, 306, 35] }], [null, 4],
        ['m2_srv1u', 1], ['m2_srv1u', 1], [null, 1], ['m2_oob1u', 1]]);
      const fws = by(d, 'm2_fw2u'), jobs = [];
      for (const x of fws) jobs.push({ d: x, row: 0, ports: [0], dir: -1, color: SM }, { d: x, row: 2, ports: [11], dir: -1, color: SM });
      P.cableRack(Rk, jobs, { vcm, end: 'panel', panel: both(d[0]) });
      // HA-Verbindung (Heartbeat/Sync) je Firewall-Paar: kurze gelbe RJ45-Kabel direkt von Gerät zu Gerät
      for (const [a, b] of [[fws[0], fws[1]], [fws[2], fws[3]]]) for (const i of [0, 1]) P.jumper(Rk, P.portXY(a, 1, i), P.portXY(b, 1, i), 0xf5c400, { r: 0.0026, bow: 0.022 + i * 0.012 });
      break;
    }
    case 'lb': {                                              // L4-Load-Balancer: 18 Server + 2 Leaf-Switches
      const list = [['m2_leaf1u', 1], ['m2_leaf1u', 1], ['m2_hcm1u', 1]];
      for (let i = 0; i < 18; i++) list.push(['m2_srv1u', 1]);
      list.push([null, 4], ['m2_oob1u', 1]);
      const d = st(list);
      // vorne nur die Uplinks der Leafs (die Netzwerkkarten der Server sind auf der Rückseite verkabelt)
      P.cableRack(Rk, [{ d: d[0], row: 0, ports: [0, 1, 30, 31], dir: 1, color: SM }, { d: d[1], row: 0, ports: [0, 1, 30, 31], dir: -1, color: SM }], { vcm, end: 'top' });
      break;
    }
    case 'ss': {                                              // Super-Spine: 4 × 2 HE 64×800G (OSFP, MPO-16)
      const d = st([['m2_mpo1u', 1], ['m2_mpo1u', 1], ['m2_hcm1u', 1], ['m2_ss800', 2], ['m2_hcm1u', 1], ['m2_ss800', 2], ['m2_hcm1u', 1],
        ['m2_ss800', 2], ['m2_hcm1u', 1], ['m2_ss800', 2], [null, 6], ['m2_oob1u', 1]]);
      const jobs = [];
      for (const x of by(d, 'm2_ss800')) jobs.push({ d: x, row: 0, ports: [0, 1, 30, 31], dir: 1, color: SM, r: 0.0027 }, { d: x, row: 1, ports: [0, 1, 30, 31], dir: -1, color: SM, r: 0.0027 });
      P.cableRack(Rk, jobs, { vcm, end: 'top' });
      break;
    }
    case 'oob': {                                             // Out-of-Band: Konsolenserver + Mgmt-Switches (Kupfer → Doppelboden)
      const d = st([['m2_cons1u', 1], ['m2_cons1u', 1], ['m2_hcm1u', 1], ['m2_oob1u', 1], ['m2_oob1u', 1], ['m2_hcm1u', 1], ['m2_cons1u', 1], ['m2_oob1u', 1],
        [null, 3], ['m2_srv1u', 1], ['m2_srv1u', 1], [null, 2], ['m2_lc1u', 1]]);
      const jobs = [];
      for (const x of d) if (x.tile === 'm2_cons1u' || x.tile === 'm2_oob1u') {
        const color = x.tile === 'm2_cons1u' ? CONS : CAT;
        jobs.push({ d: x, row: 0, ports: [0, 23], dir: -1, color, r: 0.0027, gap: 0.0065 }, { d: x, row: 1, ports: [1, 22], dir: -1, color, r: 0.0027, gap: 0.0065 });
      }
      P.cableRack(Rk, jobs, { vcm, end: 'floor', bundleColor: CAT });
      break;
    }
    case 'time': {                                            // GNSS/PTP-Grandmaster + Boundary-Clock-Switch
      const d = st([['m2_time1u', 1, { lcd: ['m2_tlcd', 320, 32, 13, 4.5, 113, 27.5] }], ['m2_hcm1u', 1], ['m2_time1u', 1, { lcd: ['m2_tlcd', 320, 32, 13, 4.5, 113, 27.5] }],
        [null, 2], ['m2_leaf1u', 1], ['m2_hcm1u', 1], ['m2_lc1u', 1], [null, 6], ['m2_oob1u', 1]]);
      const jobs = by(d, 'm2_time1u').map(x => ({ d: x, row: 0, ports: [0, 1], dir: -1, color: SM }));
      jobs.push({ d: by(d, 'm2_leaf1u')[0], row: 0, ports: [0, 31], dir: -1, color: SM });
      P.cableRack(Rk, jobs, { vcm, end: 'panel', panel: both(by(d, 'm2_lc1u')[0]) });
      break;
    }
    default: break;                                           // Reserve: leeres Rack (Blindplatten)
  }
}

// ---------------------------------------------------------------------------
// Rackreihen am Kaltgang
// ---------------------------------------------------------------------------
function rows(kit, P) {
  const rowW = [['pp', 'MDA-W01 MMR-A'], ['pp', 'MDA-W02 MMR-B'], ['vcm'], ['er', 'ER-01 EDGE-A'], ['vcm'], ['er', 'ER-02 EDGE-B'], ['vcm'],
    ['ddos', 'DDOS-01'], ['ddos', 'DDOS-02'], ['fw', 'FW-01'], ['fw', 'FW-02'], ['lb', 'LB-01'], ['lb', 'LB-02'], ['lb', 'LB-03'], ['lb', 'LB-04']];
  const rowE = [['pp', 'MDA-E01 HALL-1'], ['pp', 'MDA-E02 HALL-2'], ['vcm'], ['ss', 'SSP-01'], ['vcm'], ['ss', 'SSP-02'], ['vcm'], ['ss', 'SSP-03'], ['vcm'],
    ['ss', 'SSP-04'], ['vcm'], ['oob', 'OOB-01'], ['oob', 'OOB-02'], ['time', 'TIME-01'], ['res', 'RES-E15'], ['res', 'RES-E16']];
  const out = {};
  const place = (list, xc, rotY, key) => {
    let z = -0.6;
    const pos = [];
    list.forEach(([type, label], i) => {
      const w = type === 'vcm' ? 0.25 : 0.6, zc = r6(z + w / 2);
      if (type === 'vcm') P.vcm(xc, zc, rotY, { w });
      else {
        const Rk = P.rack(xc, zc, rotY, { label, rear: true, color: type === 'pp' || type === 'ss' ? 0x202226 : kit.COLORS.rack });
        // Kabelmanager links/rechts (lokal ±x): in Reihe W zeigt +x zum vorherigen Listenelement, in Reihe E zum nächsten
        const prev = !!(list[i - 1] && list[i - 1][0] === 'vcm'), next = !!(list[i + 1] && list[i + 1][0] === 'vcm');
        fillRack(kit, P, Rk, type, i, key === 'W' ? { 1: prev, [-1]: next } : { 1: next, [-1]: prev });
        if (type === 'res') kit.sign({ de: 'Reserve', en: 'Spare' }, Rk.T(0, 1.4, Rk.zf + 0.004), rotY, { style: 'label', w: 0.3, h: 0.08 });
      }
      pos.push({ type, label, z0: z, z1: z + w, zc });
      z += w;
    });
    out[key] = { pos, z1: z };
  };
  place(rowW, -59.4, E, 'W');
  place(rowE, -54.6, WST, 'E');
  kit.collider([-60.0, -0.6], [-58.8, out.W.z1]);
  kit.collider([-55.2, -0.6], [-54.0, out.E.z1]);
  // Schilder Kalt-/Warmgang
  kit.sign({ de: 'Kaltgang', en: 'Cold aisle' }, [-57.0, 2.6, -0.7], 0, { style: 'cold', w: 0.7, h: 0.15, double: true });
  kit.sign({ de: 'Warmgang', en: 'Hot aisle' }, [-61.9, 2.6, -0.7], 0, { style: 'hot', w: 0.7, h: 0.15, double: true });
  kit.sign({ de: 'Warmgang', en: 'Hot aisle' }, [-52.1, 2.6, -0.7], 0, { style: 'hot', w: 0.7, h: 0.15, double: true });
  return out;
}

// ---------------------------------------------------------------------------
// Trassen im Kernnetzraum (y 3,14): MMR A (Nordwand) → Reihen → Hauptflur (Südwand)
// ---------------------------------------------------------------------------
function raceways(kit, P, R) {
  const Y = 3.14, ro = { ceil: 4.0, spacing: 1.5 };
  P.route([[-59.4, Y, -4.0], [-59.4, Y, 8.0]], ro);
  P.route([[-54.6, Y, -2.0], [-54.6, Y, 8.0]], ro);
  P.route([[-59.4, Y, -2.0], [-54.6, Y, -2.0]], ro);
  P.route([[-59.4, Y, 8.0], [-54.6, Y, 8.0]], ro);
  P.route([[-57.0, Y, 8.0], [-57.0, Y, 13.4], [-57.0, 3.45, 13.95], [-57.0, 3.45, 15.0]], ro);
  for (const p of [[-59.4, -2.0], [-54.6, -2.0], [-59.4, 8.0], [-54.6, 8.0], [-57.0, 8.0]]) P.joint([p[0], Y, p[1]]);
  // Auslässe über jedem Rack (Trunks zum Rangierfeld) und über jedem Kabelmanager (Patchkabel-Bündel)
  for (const [key, x] of [['W', -59.4], ['E', -54.6]]) for (const it of R[key].pos) if (it.type !== 'res') P.drop(x, it.zc, Y, 2.3);
  P.collar(-59.4, Y, -3.875, 0);
  P.collar(-57.0, 3.45, 14.875, PI, 0.3, 0.12, { label: false });
  kit.sign({ de: 'Trunks von MMR A', en: 'Trunks from MMR A' }, [-60.35, 3.2, -3.865], 0, { style: 'info', w: 0.55, h: 0.1 });
  kit.sign({ de: 'Trasse → Hauptflur → Hallen / MMR B', en: 'Raceway → main corridor → halls / MMR B' }, [-57.0, 3.22, 14.865], PI, { style: 'info', w: 0.9, h: 0.1 });
  kit.sign({ de: 'LWL-Trasse (gelb)', en: 'Fiber raceway (yellow)' }, [-57.0, 2.9, -2.0], 0, { style: 'label', w: 0.55, h: 0.09, double: true });
}

// ---------------------------------------------------------------------------
// Offene Doppelbodenplatten (Ausstellung), abgelegte Platten, Zeitserver-Antenne
// ---------------------------------------------------------------------------
function exhibits(kit, P, R) {
  const [ex0, ez0, ex1, ez1] = OPEN_EXPO, [cx0, cz0, cx1, cz1] = OPEN_CRAH;
  P.stand(ex0 - 0.1, ez0 - 0.1, ex1 + 0.1, ez1 + 0.1);
  P.stand(cx0 - 0.1, cz0 - 0.1, cx1 + 0.1, cz1 + 0.1);
  kit.sign({ de: 'Achtung: Bodenöffnung', en: 'Caution: floor opening' }, [(ex0 + ex1) / 2, 0.86, ez1 + 0.12], 0, { style: 'warn', w: 0.6, h: 0.13 });
  kit.sign({ de: 'Achtung: Bodenöffnung', en: 'Caution: floor opening' }, [(cx0 + cx1) / 2, 0.86, cz1 + 0.12], 0, { style: 'warn', w: 0.6, h: 0.13 });
  // drei Platten an das Reihenende von Reihe W gelehnt
  const zEnd = R.W.z1, beta = 0.21;
  for (let k = 0; k < 3; k++) {
    const zb = zEnd + 0.04 + 0.6 * Math.sin(beta) + 0.02 + k * 0.05;
    kit.box('raised', [0.6, 0.6, 0.04], [-59.4, 0.3 * Math.cos(beta) + 0.005, zb - 0.3 * Math.sin(beta)], { rot: [-beta, 0, 0], ao: false });
  }
  kit.collider([-60.0, zEnd], [-58.8, zEnd + 0.42]);
  // Stapel abgelegter Platten + Plattenheber (Saugheber)
  for (let k = 0; k < 3; k++) kit.box('raised', [0.6, 0.04, 0.6], [-63.2, 0.02 + k * 0.041, 10.8], { ao: false });
  for (const s of [-1, 1]) kit.cyl('rubber', 0.055, 0.025, [-63.2 + s * 0.1, 0.136, 10.8], { seg: 12, color: 0x2b2b2b });
  kit.box('plastic', [0.3, 0.03, 0.05], [-63.2, 0.175, 10.8], { color: 0xd23a2a, ao: false });
  kit.collider([-63.52, 10.48], [-62.88, 11.12]);
  // GNSS-Antennenkabel vom Zeitserver zur Decke (Antenne auf dem Dach)
  const t = R.E.pos.find(p => p.type === 'time');
  const ax = -54.2, az = t.zc;
  P.cable(0.0055, [[ax, 2.3, az - 0.1], [ax, 2.45, az], [ax, 3.9, az], [ax, 4.0, az]], 0x111214, { radial: 6 });
  for (let y = 2.6; y < 3.95; y += 0.45) kit.box('metal', [0.03, 0.02, 0.03], [ax, y, az], { color: 0x9aa1a8, ao: false });
  kit.box('metal', [0.14, 0.012, 0.14], [ax, 3.995, az], { color: 0xc8ccd0, ao: false });
  kit.sign({ de: 'GNSS-Antenne (Dach)', en: 'GNSS antenna (roof)' }, [ax + 0.005, 3.78, az + 0.35], 0, { style: 'label', w: 0.42, h: 0.08, double: true });
}

// =============================================================================
// Weltmodul
// =============================================================================
export function build(kit) {
  const P = netParts(kit);
  kit.zone('core');
  raisedFloor(kit, P);
  crah(kit, P, -62.4, -3.25, 'CRAH-K01', 0, true);
  crah(kit, P, -52.2, -3.25, 'CRAH-K02', 1, false);
  const R = rows(kit, P);
  raceways(kit, P, R);
  exhibits(kit, P, R);

  // Live-Anzeige Internet-Edge (Südwand) + Ausstattung
  {
    const T = P.xf([-61.4, 0, FX.wz1], PI);
    kit.box('plastic', [1.38, 0.81, 0.04], T(0, 1.75, 0.02), { rotY: PI, color: 0x101113, ao: false });
    kit.screen([1.3, 0.73], T(0, 1.75, 0.043), PI, makeEdgeDraw(), { px: [520, 292], fps: 2 });
    kit.sign({ de: 'Internet-Edge · live', en: 'Internet edge · live' }, T(0, 2.29, 0.012), PI, { style: 'screen', w: 0.8, h: 0.1 });
  }
  P.extinguisher(-54.2, FX.wz0, 0);
  kit.sign({ de: 'Zutritt nur für\nberechtigtes Personal', en: 'Authorized\npersonnel only' }, [-59.7, 1.2, FX.wz0 + 0.01], 0, { style: 'danger', w: 0.62, h: 0.22 });
  P.reader(-58.95, 1.05, FX.wz0, 0);
  kit.sign({ de: 'Fluchtweg freihalten', en: 'Keep escape route clear' }, [-57.0, 0.004, 12.6], 0, { style: 'floor', floor: true, w: 1.4, h: 0.22 });
  kit.zone('corridors');
  P.reader(-54.65, 1.05, 15.125, 0);
  kit.sign({ de: 'Zutritt nur für\nberechtigtes Personal', en: 'Authorized\npersonnel only' }, [-54.0, 1.22, 15.135], 0, { style: 'danger', w: 0.62, h: 0.22 });
  kit.zone('core');

  // Hotspots
  const W = R.W.pos, Ep = R.E.pos;
  const span = (list, type) => { const a = list.filter(p => p.type === type); return [a[0].z0, a[a.length - 1].z1]; };
  const hsW = (id, type, y = 1.8) => { const [z0, z1] = span(W, type); kit.hotspot(id, [-58.5, y, (z0 + z1) / 2], { box: [-60.0, 0, z0, -58.8, 2.35, z1] }); return (z0 + z1) / 2; };
  const hsE = (id, type, y = 1.8, y1 = 2.35) => { const [z0, z1] = span(Ep, type); kit.hotspot(id, [-55.5, y, (z0 + z1) / 2], { box: [-55.2, 0, z0, -54.0, y1, z1] }); return (z0 + z1) / 2; };
  const zEdge = hsW('core.edge', 'er');
  const zSec = (span(W, 'ddos')[0] + span(W, 'fw')[1]) / 2;
  kit.hotspot('core.security', [-58.5, 1.8, zSec], { box: [-60.0, 0, span(W, 'ddos')[0], -58.8, 2.35, span(W, 'fw')[1]] });
  const zLb = hsW('core.lb', 'lb');
  const zSs = hsE('core.superSpine', 'ss');
  const zOob = hsE('core.oob', 'oob');
  hsE('core.time', 'time', 1.8, 4.0);
  const [pz0, pz1] = span(W, 'pp');
  kit.hotspot('core.cabling', [-58.5, 1.8, (pz0 + pz1) / 2], { box: [-60.0, 0, pz0, -58.8, 3.3, pz1] });
  kit.hotspot('core.crac', [-62.4, 1.65, -2.6], { box: [-63.6, -0.6, -3.7, -61.2, 2.0, -2.8] });
  kit.hotspot('core.raisedFloor', [-59.7, 1.45, (OPEN_EXPO[1] + OPEN_EXPO[3]) / 2], { box: [OPEN_EXPO[0] - 0.1, -0.6, OPEN_EXPO[1] - 0.1, OPEN_EXPO[2] + 0.1, 1.0, OPEN_EXPO[3] + 0.1] });
  kit.hotspot('core.overview', [-57.0, 2.2, 12.4], { box: [FX.wx0, -0.6, FX.wz0, FX.wx1, 3.4, FX.wz1] });

  // Anker (Frontmitte, ~1,4 m)
  const zFw = (span(W, 'fw')[0] + span(W, 'fw')[1]) / 2;
  kit.anchor('net.edge', [-58.8, 1.4, zEdge]);
  kit.anchor('net.firewall', [-58.8, 1.4, zFw]);
  kit.anchor('net.lb', [-58.8, 1.4, zLb]);
  kit.anchor('net.superSpine', [-55.2, 1.4, zSs]);
  kit.anchor('net.oob', [-55.2, 1.4, zOob]);

  // Teleport-Ziele
  kit.location('coreEntrance', { de: 'Kernnetzraum – Eingang', en: 'Core network room – entrance' }, [-57.0, 13.2], [-57.0, 2.0], 'network');
  kit.location('coreFloor', { de: 'Doppelboden (offene Platten)', en: 'Raised floor (open tiles)' }, [-58.4, 9.6], [-60.9, 9.6], 'network');
}
