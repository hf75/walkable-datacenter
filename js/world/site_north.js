// =============================================================================
// site_north.js — Energie Nord (Zone 'siteN'): 8 Transformatoren 20/0,4 kV (je 2 pro
// Elektroraum) mit Ölauffangwanne, Einhausung und Stromschiene in die Nordwand;
// NEA-Hof mit 8 Container-Dieselaggregaten, doppelwandigen Tanks, Kabelkanälen
// (Röntgen) und Wand-Kabelkanälen; Umspannwerk 110/20 kV, 110-kV-Freileitung,
// Mittelspannungskabel (Röntgen) zum MS-Raum und zu den Trafos.
// =============================================================================
import * as L from './layout.js';
import { PI, HP, SX, fence, gate, lattice, lightPole, signPost, defineTiles } from './site_common.js';

// Elektroraum-Paare: Trafos x, Stromschienen-Einführung x, NEA x, NEA-Kabeleinführung x, Tank x
const PAIRS = [
  { id: 'A1', tr: [-41.5, -34.5], bus: -37.8, gen: [-45, -33], cable: -49, tank: -39 },
  { id: 'B1', tr: [-17.5, -10.5], bus: -14.2, gen: [-21, -9], cable: -3, tank: -15 },
  { id: 'A2', tr: [10.5, 17.5], bus: 14.2, gen: [9, 21], cable: 3, tank: 15 },
  { id: 'B2', tr: [34.5, 41.5], bus: 37.8, gen: [33, 45], cable: 49, tank: 39 },
];
const ZT = -41, ZG = -62;                 // Trafo-Mitte z, NEA-Mitte z
const ONLY_PZ = ['px', 'nx', 'py', 'ny', 'nz'];
const BUS = 0x9aa0a6;

export function buildNorth(kit) {
  defineTiles(kit);
  kit.zone('siteN');
  PAIRS.forEach(p => transformers(kit, p));
  gensets(kit);
  substation(kit);
  hvLine(kit);
  cables(kit);
  signPost(kit, { de: 'Netzersatzanlage (NEA) · 8 × 3,0 MW', en: 'Standby power plant · 8 × 3.0 MW' }, 0, -47.6, 0, { y: 1.9, w: 2.4, h: 0.4, style: 'info' });
  for (const x of [-27, 27]) lightPole(kit, x, -47.2, { rotY: PI });
}

// ---------------------------------------------------------------------------
// Transformatoren 20/0,4 kV (2500 kVA) in Einhausung an der Nordwand
// ---------------------------------------------------------------------------
function transformers(kit, p) {
  const cx = (p.tr[0] + p.tr[1]) / 2, x0 = cx - 6.2, x1 = cx + 6.2, zN = -44.6, zW = -36.2;
  fence(kit, [x0, zN], [x0, zW]); fence(kit, [x1, zN], [x1, zW]);
  fence(kit, [x0, zN], [cx - 1.6, zN]); fence(kit, [cx + 1.6, zN], [x1, zN]);
  gate(kit, [cx - 1.6, zN], [cx + 1.6, zN]);
  kit.sign({ de: `Trafostation ${p.id} · 2 × 2500 kVA`, en: `Transformer bay ${p.id} · 2 × 2,500 kVA` }, [cx - 3.7, 1.65, zN - 0.03], PI, { w: 2.4, h: 0.32, style: 'label', double: true });
  kit.sign({ de: 'Hochspannung – Lebensgefahr', en: 'High voltage – danger to life' }, [cx + 3.7, 1.65, zN - 0.03], PI, { w: 1.9, h: 0.32, style: 'danger', double: true });
  p.tr.forEach((xt, j) => {
    // Ölauffangwanne (Betonrand) mit Schotterbett und Stahlträgern
    for (const s of [-1, 1]) {
      kit.block('concrete', [xt - 1.75, 0, ZT + s * 1.45 - 0.1], [xt + 1.75, 0.22, ZT + s * 1.45 + 0.1], { color: 0xbdbdb9, ao: false });
      kit.block('concrete', [xt + s * 1.65 - 0.1, 0, ZT - 1.35], [xt + s * 1.65 + 0.1, 0.22, ZT + 1.35], { color: 0xbdbdb9, ao: false });
      kit.box('metal', [2.9, 0.16, 0.14], [xt, 0.17, ZT + s * 0.45], { color: 0x50575d, ao: false });
    }
    kit.box('gravel', [3.1, 0.02, 2.7], [xt, 0.06, ZT], { color: 0xa9a49a, worldUV: true, ao: false, skip: ['ny', 'px', 'nx', 'pz', 'nz'] });
    // Kessel mit Leistungsschild (Front nach Norden), Radiatoren, Deckel
    kit.box('paint', [1.3, 1.85, 2.1], [xt, 1.175, ZT], { rotY: PI, faces: { pz: 'site_trafo_front' }, color: 0xffffff });
    for (const s of [-1, 1]) kit.box('paint', [0.36, 1.45, 1.8], [xt + s * 0.83, 1.2, ZT], { faces: { px: 'site_fins', nx: 'site_fins' }, color: 0xc5ccd1 });
    kit.box('paint', [1.45, 0.08, 2.25], [xt, 2.14, ZT], { color: 0x7f888e, ao: false });
    // MS-Kabelanschlusskasten (Nord) mit 3 Kabeln aus dem Boden
    kit.box('paint', [1.0, 0.45, 0.45], [xt, 2.4, ZT - 0.75], { color: 0x6f777e });
    for (const dx of [-0.25, 0, 0.25]) {
      kit.cable('rubber', 0.04, [[xt + dx, 0.0, ZT - 1.45], [xt + dx, 0.6, ZT - 1.36], [xt + dx, 2.0, ZT - 1.13], [xt + dx, 2.3, ZT - 0.98]], { color: 0x161718, seg: 10, radial: 5 });
    }
    kit.sign(`T-${p.id}.${j + 1}`, [xt, 2.4, ZT - 0.985], PI, { w: 0.55, h: 0.16, style: 'label' });
    // NS-Durchführungen, Flanschkasten, Stromschiene (0,46 × 0,30 m) hoch und zur Einführung
    for (let k = 0; k < 4; k++) kit.cyl('plastic', 0.055, 0.3, [xt - 0.45 + k * 0.3, 2.33, ZT + 0.65], { seg: 8, color: 0x8a5a3a });
    kit.box('paint', [1.4, 0.32, 0.5], [xt, 2.64, ZT + 0.65], { color: BUS, ao: false });
    kit.box('paint', [0.46, 0.95, 0.3], [xt, 3.275, ZT + 0.65], { color: BUS, ao: false });
    const len = Math.abs(p.bus - xt);
    kit.box('paint', [len + 0.23, 0.3, 0.46], [(xt + p.bus) / 2 + Math.sign(xt - p.bus) * 0.115, 3.6, ZT + 0.65], { color: BUS, ao: false });
    kit.collider([xt - 1.8, ZT - 1.6], [xt + 1.8, ZT + 1.6]);
    kit.shadow([xt, ZT], [2.6, 2.7]);
  });
  // Stromschiene zur Wand (Einführung y 3,45–3,75), Abzweigkasten, Wandflansch, Stütze
  kit.box('paint', [0.62, 0.42, 0.62], [p.bus, 3.6, ZT + 0.65], { color: 0x8a9096, ao: false });
  kit.box('paint', [0.46, 0.3, 4.38], [p.bus, 3.6, -38.39], { color: BUS, ao: false });
  kit.box('paint', [0.62, 0.44, 0.05], [p.bus, 3.6, -36.23], { color: 0x7c838a, ao: false });
  for (const s of [-0.42, 0.42]) { kit.box('metal', [0.1, 3.43, 0.1], [p.bus + s, 1.715, -38.3], { color: 0x8d959b }); kit.collider([p.bus + s - 0.08, -38.38], [p.bus + s + 0.08, -38.22]); }
  kit.box('metal', [0.94, 0.08, 0.14], [p.bus, 3.41, -38.3], { color: 0x8d959b, ao: false });
  if (p.id === 'A1') {
    kit.hotspot('site.transformer', [-41.5, 2.0, -43.1], { box: [-42.65, 0, -42.15, -40.35, 2.85, -39.85], fade: 35 });
    kit.anchor('pwr.trafoA1', [-41.5, 1.6, -42.12]);
  }
}

// ---------------------------------------------------------------------------
// NEA-Hof: 8 Container-Aggregate (12,2 × 2,5 × 2,9 m), Tanks, Befüllstationen
// ---------------------------------------------------------------------------
function gensets(kit) {
  const fans = [];
  for (const p of PAIRS) {
    p.gen.forEach((x, j) => {
      const zs = ZG + 6.1;   // Südende (Kühlerseite)
      kit.box('concrete', [2.9, 0.15, 12.6], [x, 0.075, ZG], { color: 0xbdbdba, skip: ['ny'] });
      kit.box('paint', [2.5, 2.9, 12.2], [x, 1.6, ZG], { faces: { px: 'site_genset_side', nx: 'site_genset_side', nz: 'site_genset_end' }, flip: ['nx'], skip: ['ny', 'pz'] });
      // Kühler-Ausblas: Gitter, Rahmen, Lüfter, dunkler Innenraum
      kit.box('cutout', [2.3, 2.4, 0.02], [x, 1.6, zs - 0.02], { faces: { pz: 'site_genset_grille' }, skip: ONLY_PZ, ao: false });
      for (const y of [0.275, 2.925]) kit.box('paint', [2.5, 0.25, 0.06], [x, y, zs - 0.03], { color: 0xb9bec2, ao: false });
      for (const s of [-1.2, 1.2]) { kit.box('paint', [0.1, 2.9, 0.06], [x + s, 1.6, zs - 0.03], { color: 0xb9bec2, ao: false }); kit.box('paint', [0.02, 2.8, 0.85], [x + s * 1.016, 1.6, zs - 0.43], { color: 0x2a2e33, ao: false }); }
      kit.box('paint', [2.4, 2.8, 0.02], [x, 1.6, zs - 0.85], { color: 0x1d2024, skip: ONLY_PZ, ao: false });
      kit.box('paint', [2.44, 0.02, 0.85], [x, 2.99, zs - 0.43], { color: 0x2a2e33, ao: false });
      fans.push([x, 1.6, zs - 0.4]);
      kit.sign({ de: `NEA ${p.id}-${j + 1}`, en: `GEN ${p.id}-${j + 1}` }, [x, 2.925, zs + 0.012], 0, { w: 1.2, h: 0.22, style: 'dark', plate: false });
      // Dach: Schalldämpfer + Abgasrohr (Mündung y 4,6 bei z −67,5)
      kit.cyl('metal', 0.42, 3.2, [x, 3.55, -64.6], { axis: 'z', seg: 14, color: 0x5e6266 });
      for (const z of [-63.5, -65.7]) kit.box('paint', [0.8, 0.12, 0.2], [x, 3.11, z], { color: 0x3e4246, ao: false });
      kit.pipe('metal', 0.2, [[x, 3.55, -66.2], [x, 3.55, -67.5], [x, 4.6, -67.5]], { seg: 10, color: 0x5e6266 });
      kit.cyl('metal', 0.24, 0.08, [x, 4.56, -67.5], { seg: 10, open: true, color: 0x3e4246 });
      // Anschlusskasten, Status-LED
      const sd = j === 0 ? 1 : -1;
      kit.box('paint', [0.06, 0.5, 0.6], [x + sd * 1.28, 0.6, zs - 1.3], { color: 0x3e4246, ao: false });
      kit.leds([{ p: [x + sd * 1.27, 2.2, zs - 0.9], c: 0x3cff6e, m: 0, s: 0.02 }]);
      kit.collider([x - 1.4, ZG - 6.3], [x + 1.4, ZG + 6.3]);
      kit.shadow([x, ZG], [3.0, 12.8]);
    });
    tank(kit, p);
  }
  kit.fans(fans, 0.95, { rotY: 0, speed: 3, color: 0xaab0b5 });
  kit.hotspot('site.generator', [-45, 2.2, -55.4], { box: [-46.3, 0, -68.1, -43.7, 4.7, -55.9], fade: 35 });
  kit.anchor('pwr.genA1', [-45, 1.6, -55.85]);
  kit.location('genYard', { de: 'NEA-Hof (Dieselgeneratoren)', en: 'Generator yard' }, [-39, -50], [-39, -62], 'outside');
}

/** Doppelwandiger liegender Tank (≈ 60 m³) zwischen den beiden Aggregaten eines Paares */
function tank(kit, p) {
  const x = p.tank, C = 0xd5d8da;
  kit.box('concrete', [3.0, 0.15, 11.4], [x, 0.075, ZG], { color: 0xbdbdba, skip: ['ny'] });
  for (const z of [-66, -62, -58]) kit.box('paint', [2.3, 0.55, 0.3], [x, 0.42, z], { color: 0x6d757c, ao: false });
  kit.cyl('paint', 1.35, 10, [x, 2.0, ZG], { axis: 'z', seg: 20, color: C });
  for (const s of [-1, 1]) kit.sphere('paint', 1.35, [x, 2.0, ZG + s * 5], { scale: [1, 1, 0.26], seg: 16, color: C });
  kit.cyl('paint', 0.38, 0.3, [x, 3.45, ZG + 2], { seg: 12, color: 0xc7cbce });
  kit.cyl('metal', 0.42, 0.05, [x, 3.62, ZG + 2], { seg: 12, color: 0x8d959b });
  kit.box('paint', [0.3, 0.4, 0.18], [x + 0.6, 3.55, ZG + 2], { color: 0xf2f2f2 });
  kit.leds([{ p: [x + 0.6, 3.62, ZG + 2.095], c: 0x3cff6e, m: 0, s: 0.015 }]);
  kit.cyl('metal', 0.04, 1.6, [x - 0.5, 4.1, ZG - 3], { seg: 6, color: 0x9aa2a8 });
  kit.cyl('metal', 0.09, 0.12, [x - 0.5, 4.96, ZG - 3], { seg: 8, color: 0x6d757c });
  for (const dz of [-0.22, 0.22]) kit.box('metal', [0.04, 3.4, 0.04], [x + 1.42, 1.85, -60 + dz], { color: 0x9aa2a8, ao: false });
  for (let k = 0; k < 10; k++) kit.box('metal', [0.04, 0.03, 0.44], [x + 1.42, 0.45 + k * 0.32, -60], { color: 0x9aa2a8, ao: false });
  // Befüllleitung zur Befüllstation an der Ringstraße Nord, Versorgungsleitungen zu den Aggregaten
  kit.pipe('metal', 0.05, [[x, 0.9, ZG - 5.3], [x, 0.9, -71.6], [x, 0.6, -72.5]], { seg: 8, color: 0x8a6d3b });
  kit.box('paint', [0.9, 1.3, 0.5], [x, 0.65, -73.0], { rotY: PI, faces: { pz: 'site_fill_cab' }, skip: ['ny'] });
  kit.collider([x - 0.55, -73.35], [x + 0.55, -72.65]);
  for (const s of [-1, 1]) kit.pipe('metal', 0.035, [[x + s * 1.3, 0.35, -60], [x + s * 4.72, 0.35, -60]], { seg: 6, color: 0x8a6d3b });
  // Beschilderung am Pfosten
  kit.cyl('metal', 0.03, 2.1, [x - 0.8, 1.05, -55.9], { seg: 6, color: 0x9aa2a8 });
  kit.sign({ de: 'Dieseltank 60 m³ (HVO) · doppelwandig', en: 'Diesel tank 60 m³ (HVO) · double-walled' }, [x - 0.8, 1.85, -55.85], 0, { w: 1.7, h: 0.34, style: 'label' });
  kit.sign({ de: 'Rauchen und offenes Feuer verboten', en: 'No smoking or open flames' }, [x - 0.8, 1.38, -55.85], 0, { w: 1.7, h: 0.3, style: 'danger' });
  kit.collider([x - 0.95, -56.05], [x - 0.65, -55.75]);
  kit.collider([x - 1.5, ZG - 5.6], [x + 1.5, ZG + 5.6]);
  kit.shadow([x, ZG], [3.0, 11.6]);
  if (p.id === 'A1') kit.hotspot('site.fuel', [x, 2.4, -56.0], { box: [x - 1.4, 0, -67.4, x + 1.4, 3.7, -56.6], fade: 35 });
}

// ---------------------------------------------------------------------------
// Umspannwerk 110/20 kV (Zaun, Portal, Felder, 2 Trafos, Brandwand, Schaltgebäude)
// ---------------------------------------------------------------------------
function substation(kit) {
  const S = L.SITE.substation, PH = [-101, -99, -97, -89, -87, -85];
  fence(kit, [S.x0, S.z0], [S.x1, S.z0], { h: 2.4 }); fence(kit, [S.x0, S.z1], [S.x1, S.z1], { h: 2.4 });
  fence(kit, [S.x0, S.z0], [S.x0, S.z1], { h: 2.4 });
  fence(kit, [S.x1, S.z0], [S.x1, -85], { h: 2.4 }); fence(kit, [S.x1, -81], [S.x1, S.z1], { h: 2.4 });
  gate(kit, [S.x1, -85], [S.x1, -81], { h: 2.4 });
  kit.sign({ de: 'Umspannwerk 110/20 kV', en: 'Substation 110/20 kV' }, [S.x1 + 0.03, 1.8, -87.2], HP, { w: 2.2, h: 0.36, style: 'info', double: true });
  for (const [x, z, ry] of [[S.x1 + 0.03, -79.1 - 12, HP], [-107, S.z1 + 0.03, 0], [-107, S.z0 - 0.03, PI]]) {
    kit.sign({ de: 'Hochspannung – Lebensgefahr', en: 'High voltage – danger to life' }, [x, 1.75, z], ry, { w: 1.9, h: 0.32, style: 'danger', double: true });
  }
  // 110-kV-Portal (Gittermasten + Traverse) mit Abspann-Isolatoren
  const LB = lattice(kit);
  for (const z of [-103, -83]) { LB.tower(-123, z, 0, 15, 1.1, 0.9, 8); LB.tower(-123, z, 15, 3, 0.8, 0.15, 2); kit.box('concrete', [1.6, 0.3, 1.6], [-123, 0.15, z], { color: 0xb5b5b2 }); }
  LB.beam([-123, 14.55, -103.45], [-123, 14.55, -82.55], 0.9, 0.9, 21);
  LB.flush({ color: 0xb4bcc2 });
  const IC = 0x9aa1a6, WC = 0xb0b6bb;
  for (const z of PH) {
    kit.cyl('plastic', 0.09, 1.8, [-123, 13.2, z], { seg: 6, color: IC });
    // Feld: Überspannungsableiter, Trenner, Wandler, Leistungsschalter (je Phase)
    for (const [x, head] of [[-120.2, 'arr'], [-118.0, 'dis'], [-115.8, 'ct'], [-113.4, 'cb']]) {
      kit.box('metal', [0.25, 2.6, 0.25], [x, 1.3, z], { color: 0x9aa2a8, skip: ['ny'] });
      kit.cyl('plastic', 0.11, 1.4, [x, 3.3, z], { seg: 8, color: IC });
      if (head === 'dis') kit.box('metal', [0.9, 0.06, 0.06], [x, 4.15, z], { color: WC });
      if (head === 'ct') kit.cyl('paint', 0.25, 0.6, [x, 4.3, z], { seg: 10, color: 0x5d646a });
      if (head === 'cb') kit.box('paint', [0.9, 0.3, 0.3], [x, 4.2, z], { color: 0x7d858c });
    }
    const T = z < -93 ? -99 : -87, zb = T + (z - (T - 0)) * 0.4;
    kit.cable('metal', 0.03, [[-123, 12.3, z], [-121.6, 7.2, z], [-120.2, 4.05, z]], { color: WC, seg: 12, radial: 4 });
    kit.cable('metal', 0.03, [[-120.2, 4.05, z], [-118.0, 4.25, z], [-115.8, 4.62, z], [-113.4, 4.4, z]], { color: WC, seg: 14, radial: 4 });
    kit.cable('metal', 0.03, [[-113.4, 4.4, z], [-110.8, 5.3, (z + zb) / 2], [-107.6, 6.4, zb]], { color: WC, seg: 12, radial: 4 });
    const xt = [-112.4, -111.8, -111.2][PH.indexOf(z) % 3];   // Abzweig von der Sammelschiene
    kit.cable('metal', 0.025, [[xt, 6.14, z], [xt + 0.3, 5.7, z], [-110.8, 5.3, (z + zb) / 2]], { color: WC, seg: 8, radial: 4 });
  }
  // 110-kV-Sammelschiene: 3 Rohrleiter auf Stützisolatoren und Stahlgerüst (koppelt beide Einspeisungen)
  for (const z of [-101.5, -95, -91, -84.5]) {
    kit.box('metal', [0.3, 4.55, 0.3], [-111.8, 2.275, z], { color: 0x9aa2a8, skip: ['ny'] });
    kit.box('metal', [1.6, 0.2, 0.25], [-111.8, 4.65, z], { color: 0x9aa2a8, ao: false });
  }
  for (const x of [-112.4, -111.8, -111.2]) {
    kit.cyl('metal', 0.06, 18.4, [x, 6.2, -93], { axis: 'z', seg: 8, color: WC });
    for (const z of [-101.5, -95, -91, -84.5]) kit.cyl('plastic', 0.09, 1.4, [x, 5.45, z], { seg: 8, color: IC });
  }
  // Transformatoren T1/T2 110/20 kV, 40 MVA
  [-99, -87].forEach((zT, i) => {
    for (const s of [-1, 1]) {
      kit.block('concrete', [-110.5, 0, zT + s * 3.3 - 0.15], [-100.5, 0.3, zT + s * 3.3 + 0.15], { color: 0xbdbdb9, ao: false });
      kit.block('concrete', [-105.5 + s * 5 - 0.15, 0, zT - 3.15], [-105.5 + s * 5 + 0.15, 0.3, zT + 3.15], { color: 0xbdbdb9, ao: false });
    }
    kit.box('paint', [5.4, 3.6, 2.7], [-106, 2.1, zT], { color: 0x7d877f });
    for (const x of [-107.3, -104.7]) for (const s of [-1, 1]) kit.box('paint', [2.2, 3.0, 0.9], [x, 2.1, zT + s * 1.8], { faces: { pz: 'site_fins', nz: 'site_fins' }, color: 0xc0c7cc });
    kit.box('paint', [5.6, 0.1, 2.9], [-106, 3.95, zT], { color: 0x6d776f, ao: false });
    kit.cyl('paint', 0.45, 2.6, [-105.8, 5.0, zT], { axis: 'z', seg: 12, color: 0x7d877f });
    for (const s of [-1, 1]) kit.box('metal', [0.12, 0.6, 0.12], [-105.8, 4.3, zT + s * 1.0], { color: 0x6d776f });
    for (let k = 0; k < 3; k++) {
      const zb = zT + (k - 1) * 0.8, z2 = zT + (k - 1) * 0.6;
      kit.cyl('plastic', 0.17, 2.4, [-107.6, 5.2, zb], { rTop: 0.1, seg: 10, color: IC });
      kit.cyl('metal', 0.08, 0.2, [-107.6, 6.5, zb], { seg: 8, color: WC });
      kit.cyl('plastic', 0.1, 0.9, [-103.9, 4.45, z2], { seg: 8, color: IC });
      kit.cable('rubber', 0.05, [[-103.9, 4.9, z2], [-103.2, 4.6, z2], [-102.9, 2.5, z2], [-102.9, 0.0, z2]], { color: 0x161718, seg: 10, radial: 5 });
    }
    kit.box('paint', [0.4, 1.2, 0.8], [-103.1, 1.0, zT + 0.8], { color: 0x9aa1a6 });
    kit.sign({ de: `T${i + 1} · 110/20 kV · 40 MVA`, en: `T${i + 1} · 110/20 kV · 40 MVA` }, [-103.28, 3.2, zT - 0.6], HP, { w: 1.6, h: 0.3, style: 'label' });
    kit.shadow([-106, zT], [6.2, 5.0]);
  });
  kit.block('concrete', [-110.5, 0, -93.2], [-101.5, 6.5, -92.8], { color: 0xb8b6b0 });
  // Schaltgebäude 20 kV / Netzleitstelle
  kit.box('paint', [9, 4.2, 7], [-94.5, 2.1, -100], { color: 0xd6d2c8, skip: ['ny'] });
  kit.box('paint', [9.4, 0.25, 7.4], [-94.5, 4.325, -100], { color: 0x4a5056, ao: false });
  kit.box('paint', [0.04, 1.2, 2.6], [-89.98, 2.4, -101.6], { faces: { px: 'site_window' }, ao: false });
  kit.box('paint', [0.06, 2.2, 1.2], [-89.97, 1.1, -97.7], { color: 0x5b6168, ao: false });
  kit.box('paint', [1.4, 0.9, 0.04], [-94.5, 3.1, -103.52], { faces: { nz: 'site_louvre' }, ao: false });
  kit.sign({ de: 'Schaltanlage 20 kV · Netzleitstelle', en: '20 kV switchgear · grid control' }, [-89.97, 3.55, -100.6], HP, { w: 2.6, h: 0.32, style: 'label' });
  kit.collider([-99.1, -103.6], [-89.9, -96.4]);
  kit.shadow([-94.5, -100], [9.6, 7.6]);
  lightPole(kit, -100, -83.5, { rotY: PI, collide: false });
  kit.hotspot('site.substation', [-87.0, 2.4, -92.0], { box: [S.x0, 0, S.z0, S.x1, 17.5, S.z1], fade: 90 });
  kit.anchor('pwr.substation', [-103.9, 3.6, -99]);
  kit.location('substation', { de: 'Umspannwerk 110/20 kV', en: 'Substation 110/20 kV' }, [-84, -93], [-106, -93], 'outside');
}

// ---------------------------------------------------------------------------
// 110-kV-Freileitung (Doppelleitung, Donaumast) nach Nordwesten
// ---------------------------------------------------------------------------
function hvLine(kit) {
  const hv = SX.hv, ry = Math.atan2(0.8, 0.6), c = Math.cos(ry), s = Math.sin(ry);
  const LB = lattice(kit);
  const ARM = [[8.0, 23.3], [4.5, 23.3], [5.0, 30.3], [-4.5, 23.3], [-8.0, 23.3], [-5.0, 30.3]];   // [lx, y] Leiterseile
  const W = (px, pz, lx, y) => [px + lx * c, y, pz - lx * s];
  for (let i = 1; i < hv.length; i++) {
    const [px, pz] = hv[i];
    LB.tower(px, pz, 0, 27, 6.0, 2.4, 9, ry); LB.tower(px, pz, 27, 12, 2.4, 1.4, 4, ry); LB.tower(px, pz, 39, 4.5, 1.4, 0.3, 2, ry);
    for (const sg of [-1, 1]) {
      LB.beam(W(px, pz, 0, 26), W(px, pz, sg * 8.6, 26), 2.0, 1.4, 6, 0.6, 0.5);
      LB.beam(W(px, pz, 0, 33), W(px, pz, sg * 5.6, 33), 1.6, 1.1, 4, 0.5, 0.4);
    }
    for (const [lx, y] of ARM) kit.cyl('plastic', 0.09, 2.2, W(px, pz, lx, y + 1.1), { seg: 6, color: 0x9aa1a6 });
    for (const [dx, dz] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) kit.box('concrete', [0.9, 0.4, 0.9], [px + dx * c + dz * s, 0.18, pz - dx * s + dz * c], { color: 0xb5b5b2 });
  }
  LB.flush({ color: 0xaab2b8 });
  // Leiterseile mit Durchhang
  const span = (A, B) => {
    const len = Math.hypot(B[0] - A[0], B[2] - A[2]), sag = 0.03 * len, pts = [];
    for (let k = 0; k <= 10; k++) { const t = k / 10; pts.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - 4 * sag * t * (1 - t), A[2] + (B[2] - A[2]) * t]); }
    kit.cable('metal', 0.05, pts, { color: 0x8f969b, seg: 24, radial: 4 });
  };
  const G = [-101, -99, -97, -89, -87, -85];
  ARM.forEach(([lx, y], k) => {
    span([-123, 12.3, G[k]], W(hv[1][0], hv[1][1], lx, y));
    for (let i = 1; i < hv.length - 1; i++) span(W(hv[i][0], hv[i][1], lx, y), W(hv[i + 1][0], hv[i + 1][1], lx, y));
  });
  span([-123, 18, -103], W(hv[1][0], hv[1][1], 0, 43.5));
  for (let i = 1; i < hv.length - 1; i++) span(W(hv[i][0], hv[i][1], 0, 43.5), W(hv[i + 1][0], hv[i + 1][1], 0, 43.5));
}

// ---------------------------------------------------------------------------
// Röntgen: MS-Kabel (Einspeisung A/B, Trafo-Abgänge), NEA-Kabelkanäle; Wand-Kabelkanäle
// ---------------------------------------------------------------------------
function cables(kit) {
  const { COLORS } = kit, o = { color: COLORS.mv, xray: true, seg: 6 };
  for (const d of [-0.12, 0, 0.12]) {
    kit.pipe('rubber', 0.045, [[-90.5, -0.9, -101 + d], [-74 + d, -0.9, -101 + d], [-74 + d, -0.9, -32.9 + d], [-64.0, -0.6, -32.9 + d]], o);
    kit.pipe('rubber', 0.045, [[-90.5, -0.9, -98.6 + d], [-54.6 + d, -0.9, -98.6 + d], [-54.6 + d, -0.9, -38], [-54.6 + d, -0.6, -36.0]], o);
  }
  PAIRS.forEach((p, k) => {
    const zk = -43.6 - 0.15 * k, xs = -54.75 + 0.08 * k;
    kit.pipe('rubber', 0.05, [[xs, -0.6, -36.6], [xs, -0.75, zk], [p.tr[1], -0.75, zk]], o);
    for (const xt of p.tr) kit.pipe('rubber', 0.04, [[xt, -0.75, zk], [xt, -0.75, ZT - 1.45], [xt, 0.0, ZT - 1.45]], o);
    // NEA-Kabelkanal: U-Profil (Röntgen) + Kabel A orange / B violett; Abdeckplatten sichtbar
    const col = p.id[0] === 'A' ? COLORS.powerA : COLORS.powerB, xc = p.cable, xr = [Math.min(xc, ...p.gen), Math.max(xc, ...p.gen)];
    const trench = (a, b) => {
      const cxm = (a[0] + b[0]) / 2, czm = (a[1] + b[1]) / 2, lx = Math.abs(b[0] - a[0]) + 0.8, lz = Math.abs(b[1] - a[1]) + 0.8;
      kit.box('concrete', [lx, 0.08, lz], [cxm, -1.0, czm], { color: 0x9c9c98, xray: true, ao: false });
      kit.box('concrete', [lx, 0.05, lz], [cxm, 0.005, czm], { color: 0x9fa2a4, ao: false, skip: ['ny'] });
    };
    trench([xr[0], -52.5], [xr[1], -52.5]);
    trench([xc, -52.5], [xc, -37.0]);
    for (const xg of p.gen) {
      trench([xg, -55.9], [xg, -52.5]);
      kit.pipe('rubber', 0.08, [[xg, -0.2, -56.2], [xg, -0.75, -55.6], [xg, -0.75, -52.5], [xc, -0.75, -52.5], [xc, -0.75, -36.7], [xc, 0.2, -36.55]], { color: col, xray: true, seg: 6 });
    }
    // Wandkabelkanal bis zur Einführung (y ≈ 3,55)
    kit.box('concrete', [0.7, 0.3, 0.55], [xc, 0.15, -36.5], { color: 0xb5b5b2 });
    kit.box('metal', [0.42, 3.75, 0.16], [xc, 1.875, -36.3], { color: 0x8d9399, ao: false });
    kit.box('metal', [0.5, 0.06, 0.2], [xc, 3.78, -36.3], { color: 0x7c838a, ao: false });
    kit.sign({ de: `NEA-Kabel ${p.id}`, en: `Genset cables ${p.id}` }, [xc, 2.2, -36.39], PI, { w: 0.4, h: 0.14, style: 'label' });
  });
}
