// =============================================================================
// site_ground.js — Gelände: Rasen/Felder, Straßen, Pflaster, Parkplatz mit Autos,
// PV-Carport + E-Ladesäulen, Mastleuchten, Bäume, Plätze, Andockgrube mit Sattelzug,
// Details am Gebäude (Kameras, Leuchten, Notausgang Nord, Sammelplatz) und Dach.
// =============================================================================
import * as L from './layout.js';
import { PI, HP, GY, SX, wellY, segDist, rectsMinus, surf, mark, carGeo, treeGeos,
  lightPole, cctv, signPost, defineTiles } from './site_common.js';

const W = SX.well;
const WELL = [W.x0, W.z0, W.x1, W.z1];
const MHR = (m) => [m.c[0] - m.hx, m.c[1] - m.hz, m.c[0] + m.hx, m.c[1] + m.hz];

// Befestigte Flächen [x0, z0, x1, z1], Oberkante y = 0
const ASPHALT = [
  [-86, 44, W.x0, 52], [W.x1, 44, 128, 52],                          // Ringstraße Süd (Andockgrube dazwischen)
  [-86, -86, 128, -78], [-86, -86, -78, 52], [122, -86, 128, 52],    // Ring Nord / West / Ost
  [-23.5, 52, -16.5, 102], [-25.5, 86, -14.5, 102],                  // Zufahrt + Torbereich
  [-110, 56, -30, 84], [-30, 61.5, -23.5, 67.5], [-30, 77.5, -23.5, 83.5],   // Parkplatz + Anbindung
  [-20, 52, 14, 60],                                                  // Vorfeld Andockgrube
  [66.7, -78, 72, 44],                                                // Betriebsstraße Ost
  [54, -46, 60, -38.7], [54, -78, 60, -74], [-88, -85, -86, -81],    // Kälte Nord, NEA-Hof, Umspannwerk
  [-250, 102, 250, 110],                                              // öffentliche Straße
];
const APRON = [[-66.7, -38.7, 66.7, -36], [-66.7, 36, W.x0, 38.7], [W.x1, 36, 66.7, 38.7], [-66.7, -36, -64, 36], [64, -36, 66.7, 36]];
const PLAZA = [[-66.7, 38.7, -40, 44], [-110, 52, -23.5, 56], [-30, 56, -23.5, 61.5], [-34, 84, -25.5, 94.6]];
const CONCRETE = [[-60, -74, 60, -46], [72, -40, 118, 30]];
const GRAVEL = [[-44.2, -44.6, -31.8, -38.7], [-20.2, -44.6, -7.8, -38.7], [7.8, -44.6, 20.2, -38.7], [31.8, -44.6, 44.2, -38.7], [-126, -106, -88, -80]];

export function buildGround(kit) {
  defineTiles(kit);
  buildSurfaces(kit);
  kit.zone('site');
  buildMarkings(kit);
  buildParking(kit);
  buildPoles(kit);
  buildPlazas(kit);
  buildDock(kit);
  buildFacade(kit);
  buildTrees(kit);
  buildRoof(kit);
}

// ---------------------------------------------------------------------------
// Bodenmosaik: keine überlappenden Flächen (kein Z-Fighting auf Distanz)
// ---------------------------------------------------------------------------
function buildSurfaces(kit) {
  kit.zone('site');
  const holes = [[-64, -36, 64, 36], WELL, MHR(SX.mhW), MHR(SX.mhS), ...ASPHALT, ...APRON, ...PLAZA, ...CONCRETE, ...GRAVEL];
  surf(kit, 'grass', rectsMinus([[-250, -250, 250, 250]], holes), GY, 0xf2f6ea);
  surf(kit, 'asphalt', rectsMinus(ASPHALT, [WELL]), 0, 0xf2f2f2);
  surf(kit, 'pavers', APRON, 0, 0xffffff);
  surf(kit, 'pavers', PLAZA, 0, 0xf4ece0);
  surf(kit, 'concrete', CONCRETE, 0, 0xe2e2e0);
  surf(kit, 'gravel', GRAVEL, 0, 0xffffff);
  for (const [x0, x1, z] of [[-66.7, -40, 44], [-86, -23.5, 52], [-110, -30, 56]]) {
    kit.box('concrete', [x1 - x0, 0.1, 0.15], [(x0 + x1) / 2, 0.03, z], { color: 0xd0d0cc, ao: false, skip: ['ny'] });
  }
  // Umland (Felder, Straße, Nachbar-Flächen) – nur draußen sichtbar
  kit.zone('campus');
  const E = [-1000, -750, -500, -250, 250, 500, 750, 1000], R = kit.rng(31);
  const TINT = [0xe8eecb, 0xf1e2a6, 0xc9b190, 0xd6e2bc, 0xbfd3a2, 0xf2f6ea];
  const pads = SX.neighbors.flatMap(cx => [[cx - 72, -75, cx + 72, 50], [cx - 4, 50, cx + 4, 102]]);
  const roads = [[-1000, 102, -250, 110], [250, 102, 1000, 110]];
  for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
    if (i === 3 && j === 3) continue;
    const near = Math.abs(i - 3) <= 1 && Math.abs(j - 3) <= 1;
    const tint = near ? 0xf2f6ea : TINT[Math.floor(R() * TINT.length)];
    surf(kit, 'grass', rectsMinus([[E[i], E[j], E[i + 1], E[j + 1]]], [...roads, ...pads, SX.construction]), GY, tint);
  }
  surf(kit, 'asphalt', [...roads, ...pads], 0, 0xf2f2f2);
  surf(kit, 'gravel', [SX.construction], 0, 0xd9c9b0);
  for (let x = -996; x < 996; x += 12) if (x < -252 || x > 250) mark(kit, 4, 0.14, x + 2, 106);
}

function buildMarkings(kit) {
  const dash = (x0, z0, x1, z1) => {
    const ax = Math.abs(x1 - x0) > Math.abs(z1 - z0), len = ax ? x1 - x0 : z1 - z0;
    for (let s = 0; s + 3 <= len; s += 9) { if (ax) mark(kit, 3, 0.12, x0 + s + 1.5, z0); else mark(kit, 0.12, 3, x0, z0 + s + 1.5); }
  };
  dash(-76, 48, -26, 48); dash(16, 48, 64, 48); dash(74, 48, 118, 48);
  dash(-76, -82, 52, -82); dash(74, -82, 118, -82);
  dash(-82, -76, -82, 42); dash(125, -76, 125, 42); dash(69.35, -74, 69.35, 40);
  for (let x = -248; x < 246; x += 12) mark(kit, 4, 0.14, x + 2, 106);
  for (let k = 0; k < 8; k++) mark(kit, 4, 0.5, -45.5, 44.6 + k);                 // Zebrastreifen
  for (let k = 0; k <= 32; k++) { const x = -110 + 2.5 * k; mark(kit, 0.12, 5, x, 59); mark(kit, 0.12, 10, x, 72.5); }
  mark(kit, 80, 0.12, -70, 72.5);
  for (const x of [-33.75, -31.25]) mark(kit, 2.36, 4.8, x, 59, { color: 0x2b5fb3, y: -0.004 });   // barrierefrei
  for (let k = 1; k <= 7; k++) for (const dx of [-1.25, 1.25]) mark(kit, 2.36, 4.8, -95 + 7.5 * k + dx, 70, { color: 0x2f9e5a, y: -0.004 });
  mark(kit, 1.0, 2.2, -18.25, 72, { mat: 'cutout', tile: 'site_arrow' });
  mark(kit, 1.0, 2.2, -21.75, 66, { mat: 'cutout', tile: 'site_arrow', rotY: PI });
}

// ---------------------------------------------------------------------------
// Parkplatz: Autos (instanziert), PV-Carport mit Ladesäulen
// ---------------------------------------------------------------------------
function buildParking(kit) {
  const R = kit.rng(77), mats = [], cols = [], rowB = new Set();
  const PAL = [0xf2f2f2, 0x1b1c1e, 0x9da3a8, 0x5d6166, 0x24406e, 0x7d1d1d, 0xc8ccd0, 0x2e4b3a, 0x3a3f46, 0xe8e2d4, 0x8a8f94];
  const car = (x, z, ry) => {
    mats.push(kit.matrix([x, 0, z], ry, 1)); cols.push(PAL[Math.floor(R() * PAL.length)]);
    const side = Math.abs(Math.sin(ry)) > 0.5, hx = side ? 2.28 : 0.95, hz = side ? 0.95 : 2.28;
    kit.collider([x - hx, z - hz], [x + hx, z + hz]);
    kit.shadow([x, z], [hx * 2, hz * 2], { spread: 1.12 });
  };
  for (let k = 0; k < 32; k++) {
    const x = -110 + 2.5 * k + 1.25;
    if (R() < (k >= 24 ? 0.85 : 0.5)) car(x, 59, R() < 0.85 ? PI : 0);
    if (k < 30 && R() < 0.55) { car(x, 69.9, 0); rowB.add(k); }
    if (R() < 0.45) car(x, 75.1, R() < 0.85 ? PI : 0);
  }
  car(51, -49.4, HP); car(51, -52.4, -HP);                            // Servicefahrzeuge am NEA-Hof
  kit.instanced('paint', carGeo(kit), mats, { colors: cols, name: 'site_cars' });

  // PV-Carport (8 Felder à 7,5 m, Pultdach 5° nach Süden)
  const RX = [0.0873, 0, 0], tn = Math.tan(0.0873), yR = (z) => 3.62 - (z - 72.5) * tn;
  for (let k = 0; k <= 8; k++) {
    const x = -95 + 7.5 * k;
    kit.box('paint', [0.3, 3.32, 0.3], [x, 1.66, 72.5], { color: 0x9aa3aa, skip: ['ny'] });
    kit.box('paint', [0.2, 0.32, 11.1], [x, 3.36, 72.5], { rot: RX, color: 0x9aa3aa, ao: false });
    kit.collider([x - 0.22, 72.05], [x + 0.22, 72.95]);
    if (k < 1 || k > 7) continue;
    kit.box('paint', [0.36, 1.45, 0.2], [x, 0.725, 72.24], { rotY: PI, faces: { pz: 'site_ev' }, skip: ['ny'] });
    kit.box('paint', [0.36, 1.45, 0.2], [x, 0.725, 72.76], { faces: { pz: 'site_ev' }, skip: ['ny'] });
    const charging = k === 2 || k === 5 || k === 6;
    kit.leds([{ p: [x, 0.75, 72.13], c: charging ? 0x3fa9ff : 0x3cff6e, m: charging ? 4 : 0, s: 0.03 },
      { p: [x, 0.75, 72.87], c: 0x3cff6e, m: 0, s: 0.03 }]);
    if (charging && rowB.has(6 + 3 * k)) {
      kit.cable('rubber', 0.018, [[x + 0.1, 0.55, 72.12], [x + 0.45, 0.12, 71.9], [x + 0.9, 0.35, 71.75], [x + 1.0, 0.8, 72.0]], { color: 0x1d1e20, seg: 10, radial: 4 });
    }
  }
  for (const z of [68.2, 72.5, 76.8]) kit.box('paint', [60.6, 0.12, 0.12], [-65, yR(z) - 0.1, z], { color: 0x8d969d, ao: false });
  for (let b = 0; b < 16; b++) for (let j = 0; j < 3; j++) {
    const x = -95 + 3.75 * (b + 0.5), z = 67.25 + 3.5 * (j + 0.5);
    kit.box('paint', [3.72, 0.04, 3.47], [x, yR(z), z], { rot: RX, faces: { py: 'site_pv' }, skip: ['px', 'nx', 'pz', 'nz'], ao: false });
  }
  for (let b = 0; b < 8; b++) kit.box('glow', [0.14, 0.02, 6], [-91.25 + 7.5 * b, 3.12, 72.5], { color: 0xe6e2d6, ao: false });
  kit.shadow([-65, 72.5], [60, 10.5], { spread: 1.05 });
  kit.sign({ de: 'Solar-Carport · 130 kWp · E-Ladepunkte', en: 'Solar carport · 130 kWp · EV charging' }, [-34.84, 2.3, 72.5], HP, { w: 1.7, h: 0.34, style: 'info' });
  kit.hotspot('site.renewables', [-34.2, 2.6, 66.6], { box: [-95.3, 2.9, 67, -34.7, 4.2, 78], fade: 70 });
  // zweiter Punkt am Westende: von hier sind auch die Windräder im Norden frei sichtbar (vom Start verdeckt das Gebäude sie)
  kit.hotspot('site.renewables', [-95.8, 2.6, 66.6], { box: [-95.3, 2.9, 67, -34.7, 4.2, 78], fade: 70 });
}

function buildPoles(kit) {
  const P = [
    ...[-74, -44, -22, 21, 41, 56, 76, 100].map(x => [x, 42.6, 0]),
    ...[-104, -84, -64, -44].map(x => [x, 55.3, 0]),
    ...[-100, -76, -52].map(x => [x, 84.7, PI]),
    [-15.6, 66, -HP], [-15.6, 80, -HP],
    ...[-74, -46, -18, 10, 38, 90, 116].map(x => [x, -76.3, PI]),
    ...[-60, -32, 4, 24].map(z => [-76.6, z, -HP]),
    ...[-60, -30, 0, 30].map(z => [120.3, z, HP]),
    ...[-60, -32, 2, 24].map(z => [66.15, z, HP]),
  ];
  for (const [x, z, ry] of P) lightPole(kit, x, z, { rotY: ry, h: z > 52 && z < 86 && x < -30 ? 6 : 8 });
}

// ---------------------------------------------------------------------------
// Eingangsplatz (Lobby), Ankunftsplatz mit Lageplan, Sammelplatz
// ---------------------------------------------------------------------------
function buildPlazas(kit) {
  for (const x of [-49.5, -41.8]) {
    kit.box('concrete', [1.9, 0.55, 1.9], [x, 0.275, 41.6], { color: 0xb8b6b0, skip: ['ny'], collide: true });
    kit.box('paint', [1.7, 0.02, 1.7], [x, 0.555, 41.6], { color: 0x4a3a2c, ao: false });
    kit.box('paint', [1.8, 0.06, 0.48], [x, 0.45, 39.35], { color: 0x8a6a4a, ao: false });
    for (const dx of [-0.7, 0.7]) kit.box('metal', [0.08, 0.42, 0.4], [x + dx, 0.21, 39.35], { color: 0x5b6168, ao: false });
    kit.collider([x - 0.95, 39.1], [x + 0.95, 39.6]);
  }
  for (let i = 0; i < 6; i++) {                                         // Fahrradbügel
    const x = -66.1 + i * 0.6;
    for (const dz of [-0.35, 0.35]) kit.box('metal', [0.05, 0.8, 0.05], [x, 0.4, 42.6 + dz], { color: 0x9aa2a8, ao: false });
    kit.box('metal', [0.05, 0.05, 0.75], [x, 0.8, 42.6], { color: 0x9aa2a8, ao: false });
  }
  kit.collider([-66.3, 42.15], [-62.9, 43.05]);
  // Ankunftsplatz: Lageplan-Tafel (Hotspot site.campus)
  for (const x of [-26.5, -24.7]) kit.box('metal', [0.08, 2.0, 0.08], [x, 1.0, 57.2], { color: 0x5b6168, skip: ['ny'] });
  kit.box('paint', [1.72, 1.2, 0.06], [-25.6, 1.42, 57.2], { faces: { pz: 'site_plan' }, color: 0xffffff, ao: false });
  kit.sign({ de: 'Lageplan Campus', en: 'Campus site plan' }, [-25.6, 2.2, 57.24], 0, { w: 1.72, h: 0.28, style: 'room' });
  kit.collider([-26.6, 57.05], [-24.6, 57.35]);
  kit.hotspot('site.campus', [-25.6, 1.9, 57.65], { box: [-26.55, 0.8, 57.1, -24.65, 2.4, 57.35], fade: 45 });
  signPost(kit, { de: 'Sammelplatz', en: 'Assembly point' }, -29.2, 55.2, 0, { y: 2.1, w: 0.95, h: 0.42, style: 'exit' });
  // Überflurhydranten an der Ringstraße, Feuerwehrzufahrt + Tempolimit an der Zufahrt
  for (const [x, z] of [[-61.8, 43.6], [31.5, 43.2], [-76.8, -20], [-76.8, 30], [121, -45], [62, -76.5], [-20, -76.5]]) {
    kit.cyl('paint', 0.11, 0.85, [x, 0.425, z], { seg: 10, color: 0xc62828 });
    kit.cyl('paint', 0.14, 0.1, [x, 0.9, z], { seg: 10, color: 0xb71c1c });
    kit.cyl('metal', 0.045, 0.34, [x, 0.6, z], { axis: 'x', seg: 8, color: 0x9aa2a8 });
    kit.collider([x - 0.17, z - 0.17], [x + 0.17, z + 0.17]);
  }
  signPost(kit, { de: 'Feuerwehrzufahrt – freihalten', en: 'Fire brigade access – keep clear' }, -15.3, 81.0, 0, { y: 2.15, w: 1.3, h: 0.36, style: 'danger' });
  kit.sign({ de: 'Werksgelände · max. 20 km/h', en: 'Site traffic · max. 20 km/h' }, [-15.3, 1.62, 81.045], 0, { w: 1.3, h: 0.32, style: 'info' });
}

// ---------------------------------------------------------------------------
// Andockgrube (abgesenkt, Rampe), Torabdichtungen, Puffer, Ampeln, Sattelzug
// ---------------------------------------------------------------------------
function buildDock(kit) {
  const { COLORS } = kit;
  const A = Math.atan(W.depth / (W.z1 - W.zw)), Lr = Math.hypot(W.depth, W.z1 - W.zw), xc = (W.x0 + W.x1) / 2;
  kit.box('concrete', [W.x1 - W.x0 - 0.6, 0.12, Lr], [xc, -W.depth / 2 - 0.06 * Math.cos(A), (W.zw + W.z1) / 2 + 0.06 * Math.sin(A)],
    { rot: [-A, 0, 0], color: 0xc4c4c2, worldUV: true, ao: false, skip: ['ny'] });
  for (const x of [W.x0, W.x1 - 0.3]) kit.block('concrete', [x, -1.3, W.zw], [x + 0.3, 0.06, W.z1], { color: 0xb9b9b6, ao: false });
  kit.block('concrete', [W.x0 + 0.3, -1.3, 36.0], [W.x1 - 0.3, 0.0, W.zw], { color: 0xb2b2ae, ao: false });
  kit.box('metal', [26, 0.02, 0.3], [xc, wellY(36.45) + 0.015, 36.45], { color: 0x3a3d40, ao: false });
  for (const x of [W.x0 + 0.15, W.x1 - 0.15]) {
    for (let i = 0; i < 10; i++) kit.box('paint', [1.96, 0.012, 0.3], [x, 0.066, W.zw + 1 + 1.98 * i], { rotY: HP, faces: { py: 'site_hazard' }, skip: ['ny', 'px', 'nx', 'pz', 'nz'], ao: false });
    for (let z = 36.6; z <= 50.4; z += 2.3) kit.box('paint', [0.06, 1.1, 0.06], [x, 0.61, z], { color: COLORS.safety, ao: false });
    for (const y of [0.6, 1.12]) kit.box('paint', [0.05, 0.05, 14.0], [x, y, 43.5], { color: COLORS.safety, ao: false });
    kit.sign({ de: 'Andockgrube – Absturzgefahr', en: 'Dock well – fall hazard' }, [x + (x < 0 ? -0.04 : 0.04), 0.9, 44.6], x < 0 ? -HP : HP, { w: 1.3, h: 0.3, style: 'warn' });
  }
  kit.collider([W.x0 - 0.1, W.zw], [W.x1 + 0.1, 54]);
  // Leitlinien auf der Rampe (gelb)
  const zm = (W.zw + 0.8 + W.z1 - 1) / 2, ln = W.z1 - 1 - W.zw - 0.8;
  for (const dx of [-10, -3, 4]) for (const s of [-1.75, 1.75]) {
    kit.box('paint', [0.1, 0.006, ln], [dx + s, wellY(zm) + 0.012, zm], { rot: [-A, 0, 0], color: COLORS.safety, ao: false, skip: ['ny', 'px', 'nx', 'pz', 'nz'] });
  }
  // je Tor: Abdichtung, Puffer, Ampel, Tornummer
  [[-10, 1], [-3, 2], [4, 3]].forEach(([dx, n]) => {
    for (const s of [-1, 1]) {
      kit.box('rubber', [0.28, 4.4, 0.55], [dx + s * 1.86, 1.95, 36.475], { color: 0x232528, ao: false });
      kit.box('rubber', [0.26, 0.42, 0.14], [dx + s * 1.35, -0.24, 36.27], { color: 0x161718, ao: false });
    }
    kit.box('rubber', [4.0, 0.5, 0.55], [dx, 4.3, 36.475], { color: 0x232528, ao: false });
    kit.box('paint', [0.22, 0.5, 0.12], [dx + 2.35, 1.45, 36.27], { color: 0x1c1e20, ao: false });
    const busy = n === 2;
    kit.leds([{ p: [dx + 2.35, 1.57, 36.34], c: busy ? 0xff2a1a : 0x3a0806, m: 0, s: 0.05 },
      { p: [dx + 2.35, 1.33, 36.34], c: busy ? 0x0a2a10 : 0x39ff79, m: 0, s: 0.05 }]);
    kit.sign({ de: `Tor ${n}`, en: `Dock ${n}` }, [dx, 4.85, 36.215], 0, { w: 0.9, h: 0.3, style: 'dark' });
  });
  buildTruck(kit, SX.well.door, 36.36, A);
  kit.hotspot('site.truck', [0.2, 2.3, 49.5], { box: [-4.4, -1.2, 36.3, -1.6, 3.9, 53.0], fade: 40 });
  kit.location('dockApron', { de: 'Andockgrube (außen)', en: 'Loading dock apron' }, [4, 58], [-3, 40], 'outside');
}

/** Sattelzug (13,6-m-Auflieger, Hecktüren offen), rückwärts an Tor 2, geneigt auf der Rampe */
function buildTruck(kit, x0, z0, A) {
  const c = Math.cos(A), s = Math.sin(A), y0 = wellY(z0);
  const P = (lx, ly, lz) => [x0 + lx, y0 + ly * c + lz * s, z0 + lz * c - ly * s];
  const B = (m, size, lp, o = {}) => kit.box(m, size, P(...lp), { ao: false, ...o, rot: [-A, 0, 0] });
  const wheel = (lx, lz, wd) => {
    kit.cyl('rubber', 0.53, wd, P(lx, 0.53, lz), { axis: 'x', seg: 14, color: 0x1c1d1f });
    kit.cyl('metal', 0.3, wd + 0.02, P(lx, 0.53, lz), { axis: 'x', seg: 10, color: 0xb4bbc1 });
  };
  const CAB = 0x2d4f8f, DK = 0x2a2c2f;
  // Auflieger (lz 0 = Heck an der Rampe)
  B('paint', [2.5, 0.12, 13.6], [0, 1.19, 6.8], { color: 0x6d7378 });
  B('paint', [0.05, 2.7, 13.6], [-1.25, 2.6, 6.8], { faces: { nx: 'site_trailer' } });
  B('paint', [0.05, 2.7, 13.6], [1.25, 2.6, 6.8], { faces: { px: 'site_trailer' } });
  B('paint', [2.55, 0.06, 13.6], [0, 3.97, 6.8], { color: 0xf1f3f4 });
  B('paint', [2.55, 2.75, 0.06], [0, 2.62, 13.57], { color: 0xf1f3f4 });
  for (const sx of [-1, 1]) {
    B('metal', [0.1, 2.8, 0.1], [sx * 1.25, 2.62, 0.05], { color: 0xa9b0b6 });
    B('paint', [0.04, 2.6, 1.25], [sx * 1.31, 2.6, 0.68], { color: 0xe6e9eb });             // Hecktüren (aufgeklappt)
    B('metal', [0.12, 0.25, 12.6], [sx * 0.5, 0.98, 7.2], { color: DK });
    B('paint', [0.04, 0.3, 5.2], [sx * 1.22, 0.75, 8.4], { color: 0x9aa1a7 });             // Seitenschutz
    B('paint', [0.4, 0.05, 3.9], [sx * 1.06, 1.12, 3.0], { color: 0x1d1e20 });
    B('metal', [0.12, 0.85, 0.12], [sx * 0.85, 0.62, 11.2], { color: DK });                // Stützbeine
    B('glow', [0.26, 0.09, 0.02], [sx * 1.0, 0.72, 0.15], { color: 0xff2a20 });
    for (const lz of [1.7, 3.01, 4.32]) wheel(sx * 1.06, lz, 0.38);
  }
  B('metal', [2.55, 0.14, 0.1], [0, 3.92, 0.05], { color: 0xa9b0b6 });
  B('metal', [2.4, 0.12, 0.1], [0, 0.5, 0.2], { color: 0x5d646a });                         // Unterfahrschutz
  for (const [lx, lz] of [[-0.5, 1.2], [0.35, 1.3], [-0.45, 2.7]]) {                        // Racks auf Paletten
    B('paint', [0.8, 0.14, 1.2], [lx, 1.32, lz], { color: 0xb08a5a });
    B('plastic', [0.64, 2.05, 1.18], [lx, 2.42, lz], { color: 0xc7cdd2 });
  }
  // Zugmaschine (Frontlenker, Front bei lz 16,5)
  B('paint', [2.48, 2.8, 2.3], [0, 2.45, 15.35], { color: CAB });
  B('paint', [2.46, 2.75, 0.02], [0, 2.45, 16.51], { faces: { pz: 'site_truck_front' } });
  B('paint', [2.3, 0.55, 1.6], [0, 4.12, 15.2], { color: CAB });
  B('paint', [2.5, 0.4, 0.2], [0, 0.8, 16.45], { color: DK });
  B('paint', [1.5, 0.12, 1.3], [0, 1.1, 12.0], { color: DK });
  for (const sx of [-1, 1]) {
    B('metal', [0.12, 0.3, 5.7], [sx * 0.45, 0.85, 13.65], { color: DK });
    B('paint', [0.02, 0.75, 0.9], [sx * 1.245, 3.05, 15.95], { color: 0x1e2833 });
    B('paint', [0.32, 0.04, 0.04], [sx * 1.4, 3.2, 16.35], { color: DK });
    B('paint', [0.07, 0.45, 0.2], [sx * 1.55, 2.95, 16.35], { color: DK });
    B('paint', [0.08, 0.5, 0.55], [sx * 1.2, 0.95, 15.6], { color: DK });
    B('paint', [0.65, 0.05, 1.15], [sx * 0.95, 1.12, 11.5], { color: 0x1d1e20 });
    wheel(sx * 1.08, 15.1, 0.32);
    wheel(sx * 0.95, 11.5, 0.62);
  }
  kit.cyl('metal', 0.33, 1.3, P(-1.0, 0.75, 13.4), { axis: 'z', seg: 12, color: 0xbfc5ca });
  B('paint', [0.04, 0.5, 1.8], [1.18, 0.8, 13.3], { color: CAB });
  for (let i = 0; i < 4; i++) kit.shadow([x0, z0 + 2 + i * 4], [2.8, 4.4], { y: wellY(z0 + 2 + i * 4), spread: 1.1 });
}

// ---------------------------------------------------------------------------
// Am Gebäude: Kameras, Wandleuchten, Notausgang Nord mit Podest
// ---------------------------------------------------------------------------
function buildFacade(kit) {
  const B = L.BUILDING, cy = 6.9;
  for (const [cx, cz] of [[B.x0, B.z0], [B.x1, B.z0], [B.x0, B.z1], [B.x1, B.z1]]) {
    const sx = Math.sign(cx), sz = Math.sign(cz);
    cctv(kit, cx - sx * 0.6, cy, cz + sz * 0.24, sx > 0 ? -HP : HP);
    cctv(kit, cx + sx * 0.24, cy, cz - sz * 0.6, sz > 0 ? PI : 0);
  }
  cctv(kit, 7.2, 5.6, 36.24, -HP); cctv(kit, -49.2, 5.6, 36.24, -HP); cctv(kit, 2.6, 3.4, -36.24, -HP); cctv(kit, 64.24, 5.4, -14.5, 0);
  const lamp = (x, z, ry) => {
    const s = Math.sin(ry), c = Math.cos(ry);
    kit.box('paint', [0.36, 0.22, 0.2], [x + s * 0.1, 6.3, z + c * 0.1], { rotY: ry, color: 0x3c4248, ao: false });
    kit.box('glow', [0.28, 0.01, 0.13], [x + s * 0.12, 6.185, z + c * 0.12], { rotY: ry, color: 0xe9e6dc, ao: false });
  };
  for (const x of [-44, -28, 16, 32, 48]) lamp(x, B.z1 + 0.22, 0);
  for (const x of [-56, -24, -6, 6, 24, 50]) lamp(x, B.z0 - 0.22, PI);
  for (const z of [-28, -12, 6]) lamp(B.x0 - 0.22, z, -HP);
  for (const z of [-28, 0, 16, 28]) lamp(B.x1 + 0.22, z, HP);
  // Notausgang Nord (x = 0): Podest, Vordach, Leuchte, Schilder
  kit.block('concrete', [-1.5, -0.02, -38.2], [1.5, 0.06, -36.0], { color: 0xb5b5b2, ao: false });
  kit.box('metal', [3.0, 0.12, 1.4], [0, 2.92, -36.9], { color: 0x6b7178, ao: false });
  for (const x of [-1.3, 1.3]) kit.box('metal', [0.03, 0.03, 1.35], [x, 3.35, -36.85], { rot: [0.55, 0, 0], color: 0x6b7178, ao: false });
  kit.box('glow', [0.5, 0.01, 0.2], [0, 2.855, -36.9], { color: 0xe9e6dc, ao: false });
  kit.sign({ de: 'Notausgang', en: 'Emergency exit' }, [0, 2.62, -36.215], PI, { w: 0.9, h: 0.26, style: 'exit' });
  kit.sign({ de: 'Sammelplatz → Parkplatz Süd', en: 'Assembly point → south car park' }, [-2.8, 1.75, -36.215], PI, { w: 1.6, h: 0.32, style: 'exit' });
}

// ---------------------------------------------------------------------------
// Bäume (deterministisch): innen Zone 'site', außerhalb des Zauns Zone 'campus'
// ---------------------------------------------------------------------------
function buildTrees(kit) {
  const R = kit.rng(4711), { decid, conifer } = treeGeos(kit);
  const inner = [], outD = [], outC = [];
  const TC = [0xffffff, 0xe9f0df, 0xf4f0d8, 0xdfe8d4, 0xd4dec6];
  const add = (list, x, z) => list.push({ x, z, s: 0.8 + R() * 0.45, r: R() * 6.28, c: TC[Math.floor(R() * TC.length)] });
  for (let x = -106; x <= -40; x += 8.25) add(inner, x + (R() - 0.5), 88.6 + (R() - 0.5));
  for (let z = 59; z <= 82; z += 7.6) add(inner, -114.2, z);
  for (const x of [-98, -78, -58]) add(inner, x, 54.2);
  for (let z = 64; z <= 84; z += 6.7) add(inner, -12.6, z);
  for (const [x, z] of [[-49.5, 41.6], [-41.8, 41.6], [14, 41.6], [34, 41.6], [48, 41.6]]) add(inner, x, z);
  for (let x = -74; x <= 122; x += 12) if (Math.abs(x + 54.6) > 4 && Math.abs(x - 57) > 4) add(inner, x, -94 + (R() - 0.5) * 2);
  for (let n = 0; n < 60 && inner.length < 70; n++) {
    const x = -124 + R() * 32, z = -70 + R() * 110;
    if (Math.abs(z + 11.5) > 4.5 && Math.abs(z + 32.9) > 3) add(inner, x, z);
  }
  const free = (x, z) => {
    if (SX.hv.some((p, i) => i < 2 && segDist(x, z, p, SX.hv[i + 1]) < 24)) return false;
    if (x < -130 && Math.abs(z + 11.5) < 6) return false;              // Glasfasertrasse 1
    if (z > 95 && (Math.abs(x - 27) < 6 || Math.abs(x - 60.4) < 6)) return false;   // Trasse 2, Fernwärme
    if (z > 98 && z < 114) return false;                               // Straße
    return true;
  };
  const belt = (n, x0, z0, x1, z1) => {
    for (let i = 0, k = 0; i < n * 3 && k < n; i++) {
      const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0);
      if (!free(x, z)) continue;
      add(R() < 0.35 ? outC : outD, x, z); k++;
    }
  };
  belt(42, -205, -120, -138, 98); belt(42, 138, -120, 205, 98);
  belt(36, -130, -175, 130, -118); belt(64, -240, 116, 240, 175);
  const mk = (list, geo, zone, name) => {
    if (!list.length) return;
    const mats = list.map(t => kit.matrix([t.x, GY, t.z], t.r, [t.s, t.s * (0.9 + 0.2 * ((t.r * 7) % 1)), t.s]));
    kit.instanced('paint', geo, mats, { colors: list.map(t => t.c), zone, name });
  };
  mk(inner, decid, 'site', 'site_trees');
  mk(outD, decid, 'campus', 'site_trees_out');
  mk(outC, conifer, 'campus', 'site_conifers_out');
  for (const t of inner) { kit.collider([t.x - 0.3, t.z - 0.3], [t.x + 0.3, t.z + 0.3]); kit.shadow([t.x, t.z], [4.4 * t.s, 4.4 * t.s], { y: GY }); }
}

// ---------------------------------------------------------------------------
// Dach (Zone 'roof', Oberkante 9,4 m): GPS-Antennen, Blitzschutz, Luken, Wege, Lüfter
// ---------------------------------------------------------------------------
function buildRoof(kit) {
  kit.zone('roof');
  const Y = 9.4, B = L.BUILDING, top = Y + B.parapet + 0.06;
  for (const [x, z] of [[-60.8, 5.2], [-59.2, 5.2]]) {
    kit.box('concrete', [0.5, 0.18, 0.5], [x, Y + 0.09, z], { color: 0xa9aba9, ao: false });
    kit.cyl('metal', 0.03, 1.6, [x, Y + 0.98, z], { seg: 8, color: 0xb8bfc4 });
    kit.cyl('plastic', 0.09, 0.07, [x, Y + 1.815, z], { seg: 12, color: 0xf2f2f0 });
    kit.sphere('plastic', 0.06, [x, Y + 1.85, z], { seg: 10, color: 0xf2f2f0 });
  }
  kit.box('metal', [0.12, 0.08, 1.9], [-60, Y + 0.04, 6.3], { color: 0x8c9399, ao: false });
  kit.box('metal', [0.35, 0.35, 0.35], [-60, Y + 0.175, 7.4], { color: 0x8c9399 });
  kit.box('metal', [0.04, 0.9, 0.04], [-60, Y + 0.45, 4.4], { color: 0x9aa2a8, ao: false });
  kit.sign({ de: 'GPS-Antennen · Zeitserver', en: 'GPS antennas · time servers' }, [-60, Y + 0.95, 4.4], PI, { w: 1.1, h: 0.2, style: 'label', double: true });
  // Blitzschutz: Fangleitung auf der Attika + Fangstangen + Ableitungen an den Ecken
  const ex = B.x1 + 0.05, ez = B.z1 + 0.05;
  for (const z of [-ez, ez]) kit.box('metal', [2 * ex, 0.014, 0.014], [0, top + 0.02, z], { color: 0xb9c0c5, ao: false });
  for (const x of [-ex, ex]) kit.box('metal', [0.014, 0.014, 2 * ez], [x, top + 0.02, 0], { color: 0xb9c0c5, ao: false });
  for (let x = B.x0; x <= B.x1 + 0.01; x += 16) for (const z of [-ez, ez]) kit.cyl('metal', 0.012, 1.5, [x, top + 0.75, z], { seg: 4, open: true, color: 0xb9c0c5 });
  for (let z = B.z0 + 18; z < B.z1; z += 18) for (const x of [-ex, ex]) kit.cyl('metal', 0.012, 1.5, [x, top + 0.75, z], { seg: 4, open: true, color: 0xb9c0c5 });
  for (const x of [B.x0 - 0.23, B.x1 + 0.23]) for (const z of [B.z0 + 0.6, B.z1 - 0.6]) kit.box('metal', [0.014, top, 0.014], [x, top / 2, z], { color: 0xb9c0c5, ao: false });
  // Dachluken mit Geländer, Laufwege, Abluftventilatoren, Lüftungsgeräte
  for (const [x, z] of [[-57, -10], [55, 26]]) {
    kit.box('paint', [1.4, 0.45, 1.4], [x, Y + 0.225, z], { color: 0x9da3a8 });
    kit.box('metal', [1.5, 0.06, 1.5], [x, Y + 0.48, z], { color: 0x7d858c, ao: false });
    for (const [dx, dz] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) kit.box('paint', [0.05, 1.1, 0.05], [x + dx, Y + 0.55, z + dz], { color: 0xf5c400, ao: false });
    for (const s of [-1.2, 1.2]) { kit.box('paint', [2.4, 0.05, 0.05], [x, Y + 1.1, z + s], { color: 0xf5c400, ao: false }); kit.box('paint', [0.05, 0.05, 2.4], [x + s, Y + 1.1, z], { color: 0xf5c400, ao: false }); }
  }
  for (let z = -8.4; z <= 3.8; z += 1.05) kit.box('rubber', [0.62, 0.03, 0.85], [-57.6, Y + 0.015, z], { color: 0x5c5f62, ao: false });
  for (let x = 53.4; x >= 38; x -= 1.05) kit.box('rubber', [0.85, 0.03, 0.62], [x, Y + 0.015, 26.8], { color: 0x5c5f62, ao: false });
  for (const [x, z] of [[-36, -30], [-12, -30], [12, -30], [36, -30], [40, 24.6], [26, 24.6]]) {
    kit.cyl('paint', 0.32, 0.55, [x, Y + 0.275, z], { seg: 12, color: 0xb7bdc2 });
    kit.cyl('paint', 0.5, 0.3, [x, Y + 0.7, z], { rTop: 0.14, seg: 12, color: 0xa9b0b6 });
  }
  for (const x of [-45, -22]) kit.box('paint', [3.2, 1.5, 1.8], [x, Y + 0.75, 27.5], { color: 0xc9ced2, faces: { pz: 'site_louvre', nz: 'site_louvre' } });
}
