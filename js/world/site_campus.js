// =============================================================================
// site_campus.js — Campus & Horizont (Zone 'campus', nur draußen sichtbar):
// zwei baugleiche Nachbar-Rechenzentren (B, C), Baustelle Gebäude D mit Stahlbau
// und Turmdrehkran, sechs Windenergieanlagen mit langsam drehenden Rotoren.
// =============================================================================
import { SX, fence, lattice, part, defineTiles } from './site_common.js';

export function buildCampus(kit) {
  defineTiles(kit);
  kit.zone('campus');
  SX.neighbors.forEach((cx, i) => neighbor(kit, cx, i === 0 ? 'B' : 'C'));
  construction(kit);
  windTurbines(kit);
}

/** Nachbargebäude (128 × 72 × 10 m) mit Dachgeräten, NEA-Reihe, Trafos, Rückkühlern, eigenem Zaun */
function neighbor(kit, cx, name) {
  const side = Math.sign(cx);                       // Rückkühler auf der vom Campus abgewandten Seite
  kit.box('cladding', [128, 10.5, 72], [cx, 5.25, 0], { color: 0xd2d6da, worldUV: true, skip: ['ny'], ao: false });
  for (const [y0, y1, col] of [[7.2, 7.9, 0x3c4248], [0, 0.6, 0x50565c]]) {
    kit.block('paint', [cx - 64.03, y0, -36.03], [cx + 64.03, y1, 36.03], { color: col, ao: false, skip: ['ny', 'py'] });
  }
  kit.box('paint', [14, 5, 0.06], [cx - 50, 2.5, 36.05], { color: 0x2a3a48, ao: false });
  for (const dx of [-10, -3, 4]) kit.box('paint', [3.4, 4, 0.06], [cx + dx, 2, 36.05], { color: 0x6c747b, ao: false });
  kit.sign({ de: `RECHENZENTRUM · GEBÄUDE ${name}`, en: `DATA CENTER · BUILDING ${name}` }, [cx, 8.45, 36.08], 0, { w: 13, h: 0.8, style: 'dark', plate: false });
  for (let k = 0; k < 6; k++) for (const z of [-14, 14]) {
    kit.box('paint', [8, 2.2, 3.2], [cx - 40 + 16 * k, 11.6, z], { color: 0xb5babf, faces: { pz: 'site_louvre', nz: 'site_louvre' }, ao: false });
  }
  for (let k = 0; k < 8; k++) {
    const x = cx - 45 + 12.86 * k;
    kit.box('paint', [2.5, 2.9, 12.2], [x, 1.6, -62], { color: 0xc4c9cd, faces: { px: 'site_genset_side', nx: 'site_genset_side' }, skip: ['ny'] });
    kit.cyl('metal', 0.2, 1.6, [x, 3.85, -67.5], { seg: 8, color: 0x5e6266 });
    kit.box('paint', [2.0, 2.2, 2.2], [cx - 41.5 + 11.9 * k, 1.1, -41], { color: 0x8b949a, faces: { nz: 'site_fins', pz: 'site_fins' }, skip: ['ny'] });
  }
  for (let k = 0; k < 6; k++) kit.box('paint', [2.4, 2.6, 10], [cx + side * 68, 1.3, -30 + 12 * k], { color: 0xd5d9dc, faces: { px: 'site_coil', nx: 'site_coil' }, skip: ['ny'] });
  const [x0, x1, z0, z1] = [cx - 85, cx + 85, -80, 60];
  for (const [a, b] of [[[x0, z0], [x1, z0]], [[x0, z1], [x1, z1]], [[x0, z0], [x0, z1]], [[x1, z0], [x1, z1]]]) fence(kit, a, b, { h: 2.6, bay: 5, collide: false });
}

/** Baustelle Gebäude D: Bodenplatte, Stahlskelett (Westteil), Fundamente, Container, Turmdrehkran */
function construction(kit) {
  const z0 = -356, RB = 0x8a4b38;
  kit.box('concrete', [128, 0.3, 72], [0, 0.15, -320], { color: 0xc8c8c4, worldUV: true, skip: ['ny'], ao: false });
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) kit.box('paint', [0.4, 10, 0.4], [-64 + 12 * i, 5.3, z0 + 12 * j], { color: RB, skip: ['ny'], ao: false });
  for (let j = 0; j <= 6; j++) kit.box('paint', [72.4, 0.6, 0.3], [-28, 10.0, z0 + 12 * j], { color: RB, ao: false });
  for (let i = 0; i <= 6; i++) kit.box('paint', [0.3, 0.6, 72.4], [-64 + 12 * i, 10.0, -320], { color: RB, ao: false });
  for (let j = 0; j < 6; j++) kit.box('paint', [72, 0.08, 0.08], [-28, 9.2, z0 + 6 + 12 * j], { color: RB, ao: false });
  kit.box('roof', [24, 0.2, 72], [-52, 10.4, -320], { color: 0xd8d8d8, worldUV: true, ao: false });
  kit.box('cladding', [0.15, 10, 48], [-64.2, 5.3, -332], { color: 0xd2d6da, worldUV: true, ao: false });
  for (let i = 7; i <= 10; i++) for (let j = 0; j <= 6; j++) kit.box('concrete', [1.2, 0.5, 1.2], [-64 + 12 * i, 0.55, z0 + 12 * j], { color: 0xa9a9a5, skip: ['ny'], ao: false });
  for (let k = 0; k < 4; k++) kit.box('paint', [9, 0.4, 0.5], [30, 0.5 + 0.42 * (k % 2), -276 - 1.2 * k], { color: RB, ao: false });
  for (const [x, y, z] of [[66, 1.3, -300], [66, 3.9, -300], [66, 1.3, -306], [72, 1.3, -306]]) {
    kit.box('paint', [2.4, 2.6, 6], [x, y + 0.3, z], { color: 0xe6e8ea, faces: { px: 'site_window', nx: 'site_window' }, ao: false });
  }
  // Turmdrehkran (gelb): Mast, Turmspitze, Ausleger, Gegenausleger, Ballast, Kabine, Laufkatze mit Last
  const LB = lattice(kit), mx = 20, mz = -300, top = 48.5;
  kit.box('concrete', [6, 1.0, 6], [mx, 0.5, mz], { color: 0xb5b5b2, ao: false });
  LB.tower(mx, mz, 1.0, top - 1.0, 1.8, 1.8, 24);
  LB.tower(mx, mz, top + 1.2, 6.5, 1.6, 0.4, 3);
  LB.beam([mx, top + 1.5, mz], [mx - 52, top + 1.5, mz], 1.4, 1.6, 26, 0.8, 0.9);
  LB.beam([mx, top + 1.5, mz], [mx + 14, top + 1.5, mz], 1.4, 1.2, 7);
  LB.flush({ color: 0xf2c200 });
  kit.box('paint', [2.6, 1.2, 2.6], [mx, top + 0.6, mz], { color: 0xf2c200, ao: false });
  kit.box('paint', [1.8, 2.0, 2.0], [mx + 1.6, top - 0.4, mz + 1.5], { color: 0xe8e8e8, faces: { pz: 'site_window' }, ao: false });
  kit.box('concrete', [3.0, 2.4, 2.2], [mx + 12, top + 0.9, mz], { color: 0x9c9c98, ao: false });
  kit.cable('metal', 0.04, [[mx, top + 7.6, mz], [mx - 20, top + 4.4, mz], [mx - 38, top + 2.3, mz]], { color: 0x6a6f74, seg: 8, radial: 4 });
  kit.cable('metal', 0.04, [[mx, top + 7.6, mz], [mx + 13, top + 2.3, mz]], { color: 0x6a6f74, seg: 4, radial: 4 });
  kit.box('paint', [1.2, 0.6, 1.4], [mx - 30, top + 0.4, mz], { color: 0x3c4248, ao: false });
  kit.cyl('metal', 0.03, 24, [mx - 30, top - 12, mz], { seg: 4, color: 0x3c4248 });
  kit.box('paint', [0.6, 0.8, 0.6], [mx - 30, top - 24.4, mz], { color: 0xf2c200, ao: false });
  kit.box('paint', [6, 0.4, 0.6], [mx - 30, top - 25.3, mz], { color: RB, ao: false });
  kit.leds([{ p: [mx - 52, top + 2.4, mz], c: 0xff2010, m: 1, s: 0.35 }, { p: [mx, top + 8.2, mz], c: 0xff2010, m: 1, s: 0.35 }]);
  const C = SX.construction;
  for (const [a, b] of [[[C[0], C[1]], [C[2], C[1]]], [[C[0], C[3]], [C[2], C[3]]], [[C[0], C[1]], [C[0], C[3]]], [[C[2], C[1]], [C[2], C[3]]]]) {
    fence(kit, a, b, { h: 2.0, bay: 3.5, collide: false });
  }
  kit.sign({ de: 'Baustelle Gebäude D · Betreten verboten', en: 'Construction site building D · no entry' }, [0, 1.4, C[3] + 0.03], 0, { w: 3.0, h: 0.45, style: 'warn', double: true });
}

/** Sechs Windenergieanlagen (Nabe 120 m, Rotor Ø 120 m); Rotorblätter als animierte Instanzen */
function windTurbines(kit) {
  const { THREE } = kit;
  const T = [[-520, -760], [-300, -860], [-80, -720], [140, -840], [360, -740], [560, -880]];
  const H = 120, yaw = -0.52, sY = Math.sin(yaw), cY = Math.cos(yaw);   // Rotor blickt nach Südwesten
  const r = (y) => 2.3 - 0.0072 * y;
  for (const [x, z] of T) {
    kit.cyl('paint', r(0), H - 2, [x, (H - 2) / 2, z], { rTop: r(H - 2), seg: 14, open: true, color: 0xeef0f1 });
    [[0, 0x2e7d4f], [4, 0x4f9a6b], [8, 0x86bf98]].forEach(([y, col]) => kit.cyl('paint', r(y) + 0.02, 4, [x, y + 2, z], { rTop: r(y + 4) + 0.02, seg: 14, open: true, color: col }));
    kit.box('paint', [3.6, 3.8, 11], [x - sY * 4.2, H, z - cY * 4.2], { rotY: yaw, color: 0xeef0f1, ao: false });
    kit.sphere('paint', 1.8, [x + sY * 1.6, H, z + cY * 1.6], { seg: 12, color: 0xf2f3f4 });
    kit.leds([{ p: [x - sY * 7, H + 2.1, z - cY * 7], c: 0xff2010, m: 1, s: 0.9 }]);
  }
  // Rotorblatt (Wurzel an der Nabe, Spitze bei 58 m), verjüngt
  const g = new THREE.BoxGeometry(1, 1, 1);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i);
    p.setXYZ(i, p.getX(i) * (3.2 - 2.8 * t), 1.6 + t * 56.4, p.getZ(i) * (0.7 - 0.55 * t));
  }
  g.computeVertexNormals();
  const blade = part(kit, g, { color: 0xf2f3f4 });
  const mats = T.flatMap(() => [new THREE.Matrix4(), new THREE.Matrix4(), new THREE.Matrix4()]);
  const im = kit.instanced('paint', blade, mats, { dynamic: true, name: 'site_wind_blades' });
  if (!im || !im.isInstancedMesh) return;
  const hubs = T.map(([x, z], i) => ({ p: new THREE.Vector3(x + sY * 2.6, H, z + cY * 2.6), ph: i * 0.9, w: 1.15 + 0.1 * (i % 3) }));   // ≈ 11–13 U/min
  const qy = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
  const qr = new THREE.Quaternion(), q = new THREE.Quaternion(), m = new THREE.Matrix4(), one = new THREE.Vector3(1, 1, 1), Z = new THREE.Vector3(0, 0, 1);
  const update = (t) => {
    let k = 0;
    for (const h of hubs) for (let b = 0; b < 3; b++) {
      qr.setFromAxisAngle(Z, h.ph + t * h.w + b * 2.0944);
      q.multiplyQuaternions(qy, qr);
      im.setMatrixAt(k++, m.compose(h.p, q, one));
    }
    im.instanceMatrix.needsUpdate = true;
  };
  update(0);
  im.computeBoundingSphere();
  kit.onUpdate((dt, t) => update(t), { zone: 'campus' });
}
