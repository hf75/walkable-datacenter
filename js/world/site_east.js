// =============================================================================
// site_east.js — Rückkühlwerk Ost (Zone 'siteE'): 12 V-Trockenkühler mit
// liegenden Ventilatoren, Glykol-Rohrbrücke vom/zum Gebäude (Punktfolge =
// Fließrichtung), Sammelleitungen mit Rohrgestell, Sprühwasser-Aufbereitung,
// Zaun; Fernwärme-Leitungen (Abwärmenutzung) aus der Südwand ins Netz.
// =============================================================================
import { PI, HP, fence, gate, lightPole, signPost, defineTiles } from './site_common.js';

const XC = [82, 87.5, 93, 98.5, 104, 109.5];                       // Rückkühler-Mitten x
const ROWS = [{ cz: -25, end: -19, dir: 1 }, { cz: -7, end: -13, dir: -1 }];   // Anschlussseite zur Mittelgasse
const ZS = -16.5, ZR = -15.5, YS = 3.6, YR = 2.9;                  // Sammler: warm (zu den Kühlern) / gekühlt (zurück)

export function buildEast(kit) {
  defineTiles(kit);
  kit.zone('siteE');
  yard(kit);
  coolers(kit);
  piping(kit);
  pumpSkid(kit);
  districtHeat(kit);
}

function yard(kit) {
  fence(kit, [72, -40], [118, -40]); fence(kit, [72, 30], [118, 30]); fence(kit, [118, -40], [118, 30]);
  fence(kit, [72, -40], [72, -4]); gate(kit, [72, -4], [72, 2]); fence(kit, [72, 2], [72, 30]);
  kit.sign({ de: 'Rückkühlwerk · 12 Trockenkühler (adiabatisch)', en: 'Heat rejection · 12 dry coolers (adiabatic)' },
    [71.97, 1.7, -9.5], -HP, { w: 2.7, h: 0.4, style: 'info', double: true });
  kit.sign({ de: 'Zutritt nur für Betriebspersonal', en: 'Authorized operating staff only' }, [71.97, 1.15, -9.5], -HP, { w: 2.0, h: 0.26, style: 'warn', double: true });
  for (const z of [-22, 14]) lightPole(kit, 74.4, z, { rotY: HP, collide: false });
}

// ---------------------------------------------------------------------------
// Trockenkühler 12 × 2,4 × 2,6 m: Stützen, V-Register (Lamellen), Lüfterdeck mit Schutzgitter
// ---------------------------------------------------------------------------
function coolers(kit) {
  const fans = [], A = Math.atan(0.9 / 1.6), PL = Math.hypot(0.9, 1.6), FR = 0x9aa2a8;
  let n = 0;
  for (const r of ROWS) for (const cx of XC) {
    n++;
    const cz = r.cz;
    for (const s of [-1, 1]) {
      for (const dz of [-5.6, -1.9, 1.9, 5.6]) kit.box('metal', [0.12, 0.75, 0.12], [cx + s * 1.1, 0.375, cz + dz], { color: FR, skip: ['ny'] });
      kit.box('metal', [0.12, 0.12, 12], [cx + s * 1.1, 0.75, cz], { color: FR, ao: false });
      kit.box('metal', [0.1, 0.12, 12], [cx + s * 1.2, 2.5, cz], { color: FR, ao: false });
      kit.box('paint', [2.4, 1.7, 0.06], [cx, 1.6, cz + s * 5.99], { color: 0xd5d9dc, ao: false });
      kit.cyl('metal', 0.025, 11.8, [cx + s * 1.3, 2.32, cz], { axis: 'z', seg: 6, color: 0xc0c8ce });   // Sprühwasser
    }
    for (let m = 0; m < 6; m++) {
      const z = cz - 5 + m * 2;
      kit.box('paint', [0.12, PL, 1.96], [cx + 0.75, 1.6, z], { rot: [0, 0, -A], faces: { px: 'site_coil' }, ao: false });
      kit.box('paint', [0.12, PL, 1.96], [cx - 0.75, 1.6, z], { rot: [0, 0, A], faces: { nx: 'site_coil' }, ao: false });
      kit.box('cutout', [2.4, 0.04, 1.96], [cx, 2.56, z], { faces: { py: 'site_fan_guard' }, skip: ['ny', 'px', 'nx', 'pz', 'nz'], ao: false });
      fans.push([cx, 2.48, z]);
    }
    // Anschlussstutzen zur Mittelgasse, Typenschild
    for (const [dx, y] of [[-0.45, 2.0], [0.45, 1.2]]) kit.cyl('metal', 0.12, 0.3, [cx + dx, y, r.end + r.dir * 0.1], { axis: 'z', seg: 10, color: FR });
    kit.sign({ de: `RK ${String(n).padStart(2, '0')}`, en: `DC ${String(n).padStart(2, '0')}` }, [cx, 2.2, r.end + r.dir * 0.042], r.dir > 0 ? 0 : PI, { w: 0.55, h: 0.16, style: 'label' });
    kit.collider([cx - 1.25, cz - 6.05], [cx + 1.25, cz + 6.05]);
    kit.shadow([cx, cz], [2.6, 12.2]);
  }
  kit.fans(fans, 0.85, { axis: 'y', speed: 2.5, color: 0xb5bcc2 });
  kit.hotspot('site.dryCooler', [80.3, 2.0, -7], { box: [80.75, 0, -13.05, 83.25, 2.6, -0.95], fade: 40 });
  kit.anchor('cool.dryCooler', [80.6, 1.6, -7]);
  kit.location('coolYard', { de: 'Rückkühlwerk (Trockenkühler)', en: 'Dry cooler yard' }, [69, -6], [90, -10], 'outside');
}

// ---------------------------------------------------------------------------
// Glykol: Rohrbrücke über die Betriebsstraße, Sammler auf Rohrgestell, Abzweige
// ---------------------------------------------------------------------------
function piping(kit) {
  const G = kit.COLORS.glycol, ST = 0x8d959b;
  const P = (r, pts) => kit.pipe('pipe', r, pts, { color: G, seg: 12 });
  P(0.22, [[64.2, 6.0, ZS], [74.5, 6.0, ZS], [74.5, YS, ZS], [111.2, YS, ZS]]);     // warm -> Kühler
  P(0.22, [[111.2, YR, ZR], [75.5, YR, ZR], [75.5, 6.0, ZR], [64.2, 6.0, ZR]]);     // gekühlt -> Gebäude
  for (const [y, z] of [[YS, ZS], [YR, ZR]]) kit.cyl('paint', 0.23, 0.05, [111.22, y, z], { axis: 'x', seg: 12, color: G });
  for (const r of ROWS) for (const cx of XC) {
    const e = r.end, near = e + r.dir * 0.6;
    P(0.11, [[cx - 0.45, YS, ZS], [cx - 0.45, YS, near], [cx - 0.45, 2.0, near], [cx - 0.45, 2.0, e + r.dir * 0.25]]);
    P(0.11, [[cx + 0.45, 1.2, e + r.dir * 0.25], [cx + 0.45, 1.2, ZR], [cx + 0.45, YR, ZR]]);
    kit.cyl('paint', 0.17, 0.22, [cx - 0.45, 2.75, near], { seg: 10, color: 0x3d4247 });                  // Absperrklappe
    kit.cyl('paint', 0.16, 0.03, [cx - 0.2, 2.75, near], { axis: 'x', seg: 10, color: 0x2e8b3a });
  }
  // Rohrbrücke: Wandkonsole, Längsträger, Querriegel, Portale
  kit.box('metal', [0.5, 0.25, 2.6], [64.45, 5.65, -16.0], { color: ST, ao: false });
  for (const z of [-17.0, -15.0]) kit.box('metal', [0.1, 1.2, 0.1], [64.55, 5.0, z], { rot: [0, 0, -0.6], color: ST, ao: false });
  for (const z of [-17.2, -14.8]) kit.box('metal', [8.9, 0.3, 0.16], [68.75, 5.62, z], { color: ST, ao: false });
  for (let x = 65.5; x < 73; x += 2) kit.box('metal', [0.12, 0.1, 2.6], [x, 5.72, -16.0], { color: ST, ao: false });
  for (const z of [-17.4, -14.6]) kit.box('metal', [0.25, 5.5, 0.25], [73.0, 2.75, z], { color: ST, skip: ['ny'] });
  kit.box('metal', [0.25, 0.25, 3.2], [73.0, 5.6, -16.0], { color: ST, ao: false });
  // Rohrgestell in der Mittelgasse (zwei Ebenen)
  for (const x of [76.6, 79.0, 84.75, 90.25, 95.75, 101.25, 106.75, 110.6]) {
    for (const z of [-17.4, -14.6]) kit.box('metal', [0.2, 3.4, 0.2], [x, 1.7, z], { color: ST, skip: ['ny'] });
    kit.box('metal', [0.2, 0.18, 3.2], [x, 3.3, -16.0], { color: ST, ao: false });
    kit.box('metal', [0.2, 0.18, 3.2], [x, 2.6, -16.0], { color: ST, ao: false });
  }
  kit.sign({ de: 'Glykol warm → Rückkühler', en: 'Glycol (warm) → dry coolers' }, [68.5, 6.45, ZS], 0, { w: 1.7, h: 0.2, style: 'label', double: true });
  kit.sign({ de: 'Glykol gekühlt → Gebäude', en: 'Glycol (cooled) → building' }, [68.5, 6.45, ZR], 0, { w: 1.7, h: 0.2, style: 'label', double: true });
}

/** Sprühwasser-Aufbereitung für die adiabatische Vorkühlung */
function pumpSkid(kit) {
  kit.box('metal', [5, 0.15, 4], [77, 0.075, 4.5], { color: 0x5b6168, skip: ['ny'] });
  kit.cyl('plastic', 0.6, 1.6, [75.6, 0.95, 5.5], { seg: 14, color: 0xe8ecef });
  for (const z of [3.6, 5.0]) {
    kit.cyl('paint', 0.18, 0.5, [77.9, 0.55, z], { axis: 'x', seg: 10, color: 0x2e6fb0 });
    kit.cyl('paint', 0.22, 0.16, [77.5, 0.55, z], { axis: 'x', seg: 10, color: 0x2e6fb0 });
    kit.pipe('metal', 0.04, [[76.2, 0.55, z], [77.4, 0.55, z]], { seg: 8, color: 0xc0c8ce });
  }
  kit.pipe('metal', 0.04, [[77.4, 0.55, 3.0], [77.4, 0.55, 2.4], [77.4, -0.4, 2.4]], { seg: 8, color: 0xc0c8ce });
  kit.box('paint', [0.8, 1.6, 0.4], [79.0, 0.95, 3.0], { rotY: -HP, faces: { pz: 'site_pump_panel' }, skip: ['ny'] });
  kit.leds([{ p: [78.79, 1.45, 3.0], c: 0x3cff6e, m: 0, s: 0.015 }, { p: [78.79, 1.45, 3.17], c: 0x3cff6e, m: 1, s: 0.015 }]);
  kit.sign({ de: 'Sprühwasser-Aufbereitung (adiabatisch)', en: 'Spray water treatment (adiabatic)' }, [78.78, 1.98, 3.0], -HP, { w: 1.5, h: 0.22, style: 'label' });
  kit.collider([74.4, 2.4], [79.6, 6.6]);
  kit.shadow([77, 4.5], [5.2, 4.2]);
}

// ---------------------------------------------------------------------------
// Fernwärme: Vorlauf ins Netz (x 60,0) und Rücklauf vom Netz (x 60,8) aus der Südwand,
// senkrecht in den Boden, unterirdisch (Röntgen) nach Süden durch den Zaun
// ---------------------------------------------------------------------------
function districtHeat(kit) {
  const HC = kit.COLORS.heatReuse, r = 0.15;
  kit.pipe('pipe', r, [[60.0, 2.9, 36.2], [60.0, 2.9, 37.0], [60.0, 0.08, 37.0]], { color: HC, seg: 12 });
  kit.pipe('pipe', r, [[60.8, 0.08, 37.0], [60.8, 2.9, 37.0], [60.8, 2.9, 36.2]], { color: HC, seg: 12 });
  kit.pipe('pipe', r, [[60.0, 0.08, 37.0], [60.0, -1.3, 37.0], [60.0, -1.3, 95], [60.0, -1.3, 125]], { color: HC, seg: 10, xray: true });
  kit.pipe('pipe', r, [[60.8, -1.3, 125], [60.8, -1.3, 95], [60.8, -1.3, 37.0], [60.8, 0.08, 37.0]], { color: HC, seg: 10, xray: true });
  for (const x of [60.0, 60.8]) {
    kit.cyl('paint', 0.24, 0.1, [x, 2.9, 36.25], { axis: 'z', seg: 14, color: 0x8d959b });
    kit.cyl('paint', 0.2, 0.3, [x, 1.5, 37.0], { seg: 10, color: 0x5b6168 });
    kit.cyl('paint', 0.18, 0.03, [x, 1.5, 37.27], { axis: 'z', seg: 10, color: 0xc62828 });
  }
  kit.box('metal', [1.5, 0.08, 1.0], [60.4, 2.7, 36.7], { color: 0x8d959b, ao: false });
  kit.box('concrete', [2.0, 0.1, 1.1], [60.4, 0.03, 37.0], { color: 0xb5b5b2, skip: ['ny'] });
  kit.collider([59.4, 36.45], [61.4, 37.55]);
  signPost(kit, { de: 'Fernwärmenetz Stadtwerke', en: 'District heating network (municipal utility)' }, 62.4, 37.6, 0, { y: 1.6, w: 1.8, h: 0.36, style: 'info' });
  kit.sign({ de: 'Fernwärmeleitung (unterirdisch)', en: 'District heating pipeline (underground)' }, [60.4, 1.45, 94.96], PI, { w: 1.7, h: 0.3, style: 'warn', double: true });
}
