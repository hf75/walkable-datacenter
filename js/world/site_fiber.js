// =============================================================================
// site_fiber.js — Glasfaser-Trassen (Zone 'site'): Kabelschacht West (Trasse 1) und
// Süd (Trasse 2) aus Betonfertigteilen mit offenem Deckel, Absperrung, Leiter,
// Leerrohr-Einführungen, Kabelreserven (Schlaufen) und Spleißmuffe; Leerrohr-Bänke
// (Röntgen) mit Warnband; Trassenpfähle "Achtung Glasfaser"; Carrier-Handlöcher.
// =============================================================================
import { PI, HP, SX, signPost, defineTiles } from './site_common.js';

const DUCT = [0xff7a1a, 0x2fbf4a, 0x2f86ff, 0xffd21a, 0xe8452c, 0x9b59ff];   // HDPE-Rohre (kräftige Farben)
const YEL = 0xf2c500, BLK = 0x1c1c1e;

export function buildFiber(kit) {
  defineTiles(kit);
  kit.zone('site');
  manhole(kit, SX.mhW, 'x', -1, { de: 'Kabelschacht KS-W · Trasse 1', en: 'Manhole MH-W · route 1' });
  manhole(kit, SX.mhS, 'z', 1, { de: 'Kabelschacht KS-S · Trasse 2', en: 'Manhole MH-S · route 2' });
  ducts(kit);
  const W = SX.mhW, S = SX.mhS;
  kit.hotspot('site.manholeW', [-72.6, 1.5, -10.3], { box: [W.c[0] - W.hx, -2.0, W.c[1] - W.hz, W.c[0] + W.hx, 0.3, W.c[1] + W.hz], fade: 35 });
  kit.hotspot('site.manholeS', [27.0, 1.5, 42.8], { box: [S.c[0] - S.hx, -2.0, S.c[1] - S.hz, S.c[0] + S.hx, 0.3, S.c[1] + S.hz], fade: 35 });
  kit.hotspot('site.ducts', [-67.5, 1.3, -11.5], { box: [-70.8, -1.1, -11.8, -64.3, -0.7, -11.2], fade: 30 });
  kit.anchor('fiber.manholeW', [W.c[0], -1.0, W.c[1]]);
  kit.anchor('fiber.manholeS', [S.c[0], -1.0, S.c[1]]);
  kit.location('manholeW', { de: 'Kabelschacht West (Trasse 1)', en: 'Fiber manhole west (route 1)' }, [-77, -6], [-72, -11.5], 'outside');
  kit.location('manholeS', { de: 'Kabelschacht Süd (Trasse 2)', en: 'Fiber manhole south (route 2)' }, [27, 46.5], [27, 40.5], 'outside');
}

/**
 * Kabelschacht. axis: Laufrichtung der Leerrohre ('x' | 'z'); carrier: Seite der Carrier-Trasse
 * entlang der Achse (−1 / +1). Lokale Koordinaten: a = entlang der Rohre, s = quer.
 */
function manhole(kit, M, axis, carrier, label) {
  const [cx, cz] = M.c, D = SX.mhDepth, t = SX.mhWall, CC = 0xb7b7b3;
  const ha = axis === 'x' ? M.hx : M.hz, hs = axis === 'x' ? M.hz : M.hx;
  const P = (a, y, s) => (axis === 'x' ? [cx + a, y, cz + s] : [cx + s, y, cz + a]);
  const blk = (a0, y0, s0, a1, y1, s1, o) => {
    const p = P(a0, y0, s0), q = P(a1, y1, s1);
    kit.block(o.mat || 'concrete', [Math.min(p[0], q[0]), y0, Math.min(p[2], q[2])], [Math.max(p[0], q[0]), y1, Math.max(p[2], q[2])], { ao: false, ...o });
  };
  // Schachtwände, Sohle, Stahlzarge, Wasser
  blk(-ha - t, -D - 0.2, -hs - t, -ha, 0.06, hs + t, { color: CC });
  blk(ha, -D - 0.2, -hs - t, ha + t, 0.06, hs + t, { color: CC });
  blk(-ha, -D - 0.2, -hs - t, ha, 0.06, -hs, { color: CC });
  blk(-ha, -D - 0.2, hs, ha, 0.06, hs + t, { color: CC });
  blk(-ha, -D - 0.2, -hs, ha, -D, hs, { color: 0x8f8f8b });
  blk(-ha + 0.15, -D, -hs + 0.15, ha - 0.15, -D + 0.006, hs - 0.15, { mat: 'paint', color: 0x2a3a44 });
  for (const s of [-1, 1]) {
    blk(-ha - 0.08, 0.06, s * hs, ha + 0.08, 0.09, s * (hs + 0.08), { mat: 'metal', color: 0x5b6066 });
    blk(s * ha, 0.06, -hs, s * (ha + 0.08), 0.09, hs, { mat: 'metal', color: 0x5b6066 });
  }
  // Leerrohr-Einführungen in beiden Stirnwänden (2 Reihen × 3), belegte mit Kabel, freie mit Stopfen
  const cyl = (r, h, p, col) => kit.cyl('plastic', r, h, p, { axis, seg: 10, color: col });
  let i = 0;
  for (const side of [-1, 1]) for (const y of [-0.98, -0.82]) for (const s of [-0.16, 0, 0.16]) {
    cyl(0.055, 0.16, P(side * (ha - 0.04), y, s), DUCT[i % 6]);
    if (!(y > -0.9 && s !== 0.16)) cyl(0.05, 0.03, P(side * (ha - 0.125), y, s), 0xc62828);
    i++;
  }
  // Kabelreserve (2 Schlaufen) an der Seitenwand, Spleißmuffe, Kabelhalter
  const sw = -hs + 0.12, yc = -1.15;
  for (const a of [-0.5, 0.5]) blk(a - 0.03, -1.75, -hs, a + 0.03, -0.35, -hs + 0.05, { mat: 'metal', color: 0x8d959b });
  [[YEL, 0.62, 0.38, 0], [BLK, 0.55, 0.32, 0.05]].forEach(([col, rx, ry, ds], k) => {
    const pts = [P(carrier * (ha - 0.1), -0.82, k ? -0.16 : 0), P(carrier * (ha - 0.35), -0.95, sw + 0.1), P(carrier * rx * 0.95, yc + 0.1, sw + ds)];
    for (let j = 0; j <= 40; j++) {
      const th = j / 20 * Math.PI * 2;
      pts.push(P(carrier * rx * Math.cos(th), yc + ry * Math.sin(th), sw + ds + 0.03 * j / 20));
    }
    pts.push(P(carrier * 0.5, -0.7, sw + 0.03 + k * 0.03), P(carrier * 0.31, -0.56, sw + 0.03 + k * 0.03));
    kit.cable('rubber', 0.018, pts, { color: col, seg: 90, radial: 5 });
    kit.cable('rubber', 0.018, [P(-carrier * 0.31, -0.56, sw + 0.03 + k * 0.03), P(-carrier * 0.6, -0.66, sw + 0.12),
      P(-carrier * (ha - 0.4), -0.85, -0.1 + k * 0.05), P(-carrier * (ha - 0.1), -0.82, k ? -0.16 : 0)], { color: col, seg: 24, radial: 5 });
  });
  kit.cyl('rubber', 0.11, 0.62, P(0, -0.56, sw + 0.04), { axis, seg: 12, color: 0x16181a });
  // Steigleiter an der gegenüberliegenden Wand
  for (const a of [-0.2, 0.2]) blk(a - 0.02, -D, hs - 0.08, a + 0.02, 0.5, hs - 0.04, { mat: 'metal', color: 0xb9c0c5 });
  for (let k = 0; k < 8; k++) blk(-0.2, -D + 0.25 + k * 0.28, hs - 0.1, 0.2, -D + 0.28 + k * 0.28, hs - 0.06, { mat: 'metal', color: 0xb9c0c5 });
  // Deckel (2 Platten) liegt geöffnet neben dem Schacht
  for (const a of [-0.52, 0.52]) {
    const p = P(a, 0.015, -(hs + t + 0.95));
    kit.box('paint', axis === 'x' ? [1.0, 0.07, 1.5] : [1.5, 0.07, 1.0], p, { faces: { py: 'site_lid' }, ao: false });
  }
  // Absperrung (rot-weiß) rund um Öffnung und Deckel, Warnleuchte, Kollision
  const c0 = P(-ha - t - 0.7, 0, -hs - t - 2.15), c1 = P(ha + t + 0.7, 0, hs + t + 0.7);
  const x0 = Math.min(c0[0], c1[0]), x1 = Math.max(c0[0], c1[0]), z0 = Math.min(c0[2], c1[2]), z1 = Math.max(c0[2], c1[2]);
  const st = 'site_stripes_rw';
  for (const [ax, bx, az, bz] of [[x0, x1, z0, z0], [x0, x1, z1, z1], [x0, x0, z0, z1], [x1, x1, z0, z1]]) {
    const alongX = az === bz, len = alongX ? bx - ax : bz - az, mx = (ax + bx) / 2, mz = (az + bz) / 2;
    for (const y of [1.0, 0.55]) kit.box('plastic', alongX ? [len, 0.11, 0.03] : [0.03, 0.11, len], [mx, y, mz], { faces: { pz: st, nz: st, px: st, nx: st }, ao: false });
    const n = Math.ceil(len / 1.3);
    for (let k = 0; k <= n; k++) {
      const px = alongX ? ax + len * k / n : ax, pz = alongX ? az : az + len * k / n;
      kit.box('metal', [0.04, 1.05, 0.04], [px, 0.525, pz], { color: 0xd8dcdf, ao: false });
      kit.box('rubber', alongX ? [0.06, 0.05, 0.5] : [0.5, 0.05, 0.06], [px, 0.025, pz], { color: 0x2a2c2e, ao: false });
    }
  }
  kit.box('paint', [0.14, 0.14, 0.1], [x0, 1.15, z1], { color: 0x2a2c2e, ao: false });
  kit.leds([{ p: [x0, 1.25, z1], c: 0xffb000, m: 3, s: 0.05 }]);
  kit.sign({ de: 'Achtung – offener Kabelschacht', en: 'Caution – open cable manhole' }, [(x0 + x1) / 2, 0.78, z1 + 0.03], 0, { w: 1.6, h: 0.3, style: 'warn' });
  kit.collider([x0 - 0.05, z0 - 0.05], [x1 + 0.05, z1 + 0.05]);
  signPost(kit, label, x1 + 0.55, z0 - 0.45, axis === 'x' ? PI : HP, { y: 1.5, w: 1.6, h: 0.3, style: 'label', double: true });
}

// ---------------------------------------------------------------------------
// Röntgen: Leerrohr-Bänke (6 × HDPE Ø 110 mm, ~0,9 m tief) + Warnband; Pfähle; Handlöcher
// ---------------------------------------------------------------------------
function ducts(kit) {
  const bank = (a, b) => {
    const alongX = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]);
    let i = 0;
    for (const dy of [-0.08, 0.08]) for (const ds of [-0.16, 0, 0.16]) {
      const off = (p) => (alongX ? [p[0], p[1] + dy, p[2] + ds] : [p[0] + ds, p[1] + dy, p[2]]);
      kit.pipe('plastic', 0.055, [off(a), off(b)], { color: DUCT[i++], xray: true, seg: 8 });
    }
    const len = alongX ? Math.abs(b[0] - a[0]) : Math.abs(b[2] - a[2]);
    kit.box('paint', alongX ? [len, 0.006, 0.3] : [0.3, 0.006, len], [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 0.45, (a[2] + b[2]) / 2],
      { faces: { py: 'site_stripes_rw' }, xray: true, ao: false, skip: ['ny', 'px', 'nx', 'pz', 'nz'] });
  };
  const W = SX.mhW, S = SX.mhS, t = SX.mhWall;
  bank([W.c[0] + W.hx + t, -0.9, W.c[1]], [-64.3, -0.9, W.c[1]]);                 // Schacht W -> Gebäude (MMR A)
  bank([W.c[0] - W.hx - t, -0.9, W.c[1]], [-190, -1.0, W.c[1]]);                  // Trasse 1 -> Carrier (Westen)
  bank([S.c[0], -0.9, S.c[1] - S.hz - t], [S.c[0], -0.9, 36.2]);                  // Schacht S -> Gebäude (MMR B)
  bank([S.c[0], -0.9, S.c[1] + S.hz + t], [S.c[0], -1.0, 155]);                   // Trasse 2 -> Carrier (Süden)
  // Carrier-Handlöcher am Ende der sichtbaren Trassen (geschlossen)
  for (const [x, z] of [[-190, W.c[1]], [S.c[0], 155]]) {
    kit.box('concrete', [1.5, 0.12, 1.5], [x, 0.02, z], { color: 0xa9aaa6, skip: ['ny'], ao: false });
    kit.box('paint', [1.0, 0.02, 1.0], [x, 0.09, z], { faces: { py: 'site_lid' }, ao: false });
    kit.box('concrete', [1.3, 1.3, 1.3], [x, -0.75, z], { color: 0x9c9c98, xray: true, ao: false });
  }
  // Trassenpfähle "Achtung Glasfaser" (orange)
  const post = (x, z) => {
    const T = 'site_marker';
    kit.box('plastic', [0.1, 1.2, 0.1], [x, 0.6, z], { color: 0xffffff, faces: { pz: T, nz: T, px: T, nx: T }, skip: ['ny'] });
    kit.box('plastic', [0.14, 0.06, 0.14], [x, 1.23, z], { color: 0xd8650f, ao: false });
    if (x > -128 && x < 128 && z > -108 && z < 93) kit.collider([x - 0.12, z - 0.12], [x + 0.12, z + 0.12]);
  };
  for (const x of [-76, -95, -110, -124, -136, -160, -185]) post(x, W.c[1] + 0.6);
  for (const z of [54, 66, 78, 90, 98.5, 116, 135, 152]) post(S.c[0] + 0.6, z);
  post(-66.2, W.c[1] + 0.6);
}
