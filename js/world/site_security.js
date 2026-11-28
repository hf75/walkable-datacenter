// =============================================================================
// site_security.js — Perimeterschutz: Zaun (2,6 m, Übersteigschutz), CCTV-Masten,
// Hinweisschilder, Zufahrt mit Schiebetor, Schranken, Pollern, Drehkreuz und Pforte.
// =============================================================================
import * as L from './layout.js';
import { PI, HP, SX, fence, lightPole, cctv, bollard, mark, boxPart, merge, defineTiles } from './site_common.js';

const ONLY_PZ = ['px', 'nx', 'py', 'ny', 'nz'];

export function buildSecurity(kit) {
  defineTiles(kit);
  kit.zone('site');
  buildPerimeter(kit);
  buildGate(kit);
  buildGuardHouse(kit);
}

// ---------------------------------------------------------------------------
// Außenzaun mit Übersteigschutz (Ausleger nach außen, 3 Stacheldrähte, NATO-Draht)
// ---------------------------------------------------------------------------
function buildPerimeter(kit) {
  const F = L.SITE.fence, G = SX.gate, TS = SX.turnstile, posts = [];
  const runs = [
    [[F.x0, F.z1], [TS[0], F.z1], 0], [[TS[1], F.z1], [G.x0, F.z1], 0], [[G.x1, F.z1], [F.x1, F.z1], 0],   // Süd (außen = +z)
    [[F.x0, F.z0], [F.x1, F.z0], PI], [[F.x0, F.z0], [F.x0, F.z1], -HP], [[F.x1, F.z0], [F.x1, F.z1], HP],
  ];
  for (const [a, b, ry] of runs) {
    const p = [];
    const r = fence(kit, a, b, { h: 2.45, bay: 2.5, posts: p, collide: false });
    for (const [x, z] of p) posts.push(kit.matrix([x, 0, z], ry, 1));
    const ox = Math.sin(ry), oz = Math.cos(ry), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    for (const [h, d] of [[2.73, 0.13], [2.86, 0.26], [2.99, 0.39]]) {
      kit.box('metal', [r.len, 0.012, 0.012], [mx + ox * d, h, mz + oz * d], { rotY: r.ry, color: 0x9aa1a7, ao: false });
    }
    const n = Math.max(1, Math.round(r.len / 2.5)), bw = r.len / n;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * bw;
      kit.box('cutout', [bw, 0.42, 0.02], [a[0] + r.ux * s + ox * 0.22, 2.84, a[1] + r.uz * s + oz * 0.22], { rotY: r.ry, faces: { pz: 'site_razor' }, skip: ONLY_PZ, ao: false });
    }
  }
  // Pfosten (instanziert): Pfosten + 45°-Ausleger nach außen (lokal +z)
  const geo = merge(kit, [
    boxPart(kit, [0.06, 2.6, 0.08], [0, 1.3, 0], { color: 0x8f979e, skip: ['ny'] }),
    boxPart(kit, [0.04, 0.58, 0.04], [0, 2.805, 0.205], { rx: Math.PI / 4, color: 0x8f979e }),
  ]);
  kit.instanced('paint', geo, posts, { name: 'site_fence_posts' });

  // CCTV-Masten (je 2 Kameras entlang des Zauns), ca. alle 40 m, 1,8 m innen
  const mast = (x, z, ryA, ryB) => {
    kit.cyl('metal', 0.08, 6, [x, 3, z], { rTop: 0.06, seg: 8, open: true, color: 0x9aa2a8 });
    kit.box('metal', [0.3, 0.05, 0.3], [x, 6.0, z], { color: 0x8a9298, ao: false });
    kit.box('paint', [0.3, 0.42, 0.18], [x, 1.35, z], { color: 0xc9ced2, ao: false });
    cctv(kit, x, 5.75, z, ryA); cctv(kit, x, 5.75, z, ryB);
    kit.leds([{ p: [x, 5.55, z], c: 0x8a1010, m: 0, s: 0.02 }]);
  };
  for (let x = -120; x <= 120; x += 40) { mast(x, F.z1 - 1.8, HP, -HP); mast(x, F.z0 + 1.8, HP, -HP); }
  for (let z = -95; z <= 85; z += 36) { mast(F.x0 + 1.8, z, 0, PI); mast(F.x1 - 1.8, z, 0, PI); }

  // Hinweisschilder am Zaun (beidseitig lesbar)
  const cctvTxt = { de: 'Videoüberwachter Bereich', en: 'CCTV surveillance area' };
  const keepOut = { de: 'Privatgelände – Betreten verboten', en: 'Private property – no trespassing' };
  const onFence = (txt, x, z, ry, style) => kit.sign(txt, [x, 1.7, z], ry, { w: 1.05, h: 0.36, style, double: true });
  for (const x of [-100, -60, 20, 60, 100]) onFence(cctvTxt, x, F.z1, 0, 'warn');
  for (const x of [-80, 0, 80]) onFence(cctvTxt, x, F.z0, PI, 'warn');
  for (const z of [-60, 20]) { onFence(cctvTxt, F.x0, z, -HP, 'warn'); onFence(cctvTxt, F.x1, z, HP, 'warn'); }
  onFence(keepOut, -8, F.z1, 0, 'danger'); onFence(keepOut, 40, F.z0, PI, 'danger');
  onFence(keepOut, F.x0, -30, -HP, 'danger'); onFence(keepOut, F.x1, 50, HP, 'danger');
  kit.hotspot('site.fence', [-40, 2.0, 94.2], { box: [-46, 0, 94.7, -34, 3.1, 95.3], fade: 40 });
}

// ---------------------------------------------------------------------------
// Zufahrt: Schiebetor (offen), Schranken auf Mittelinsel, Poller, Drehkreuz, Schild
// ---------------------------------------------------------------------------
function buildGate(kit) {
  const G = SX.gate, z = G.z, MC = 0x6f777e;
  for (const x of [G.x0 - 0.12, G.x1 + 0.12]) kit.box('paint', [0.22, 2.9, 0.22], [x, 1.45, z], { color: 0x5b6168, skip: ['ny'] });
  // Freitragendes Schiebetor, geöffnet (hinter dem Zaun nach Osten geschoben)
  const gz = z - 0.45, x0 = G.x1;
  kit.box('metal', [14, 0.24, 0.14], [x0 + 7, 0.32, gz], { color: MC, ao: false });
  kit.box('metal', [10, 0.08, 0.08], [x0 + 5, 2.38, gz], { color: MC, ao: false });
  for (let i = 0; i <= 5; i++) kit.box('metal', [0.08, 2.0, 0.08], [x0 + i * 2, 1.4, gz], { color: MC, ao: false });
  for (let i = 0; i < 5; i++) kit.box('cutout', [1.94, 1.9, 0.02], [x0 + 1 + i * 2, 1.4, gz], { faces: { pz: 'site_fence_mesh' }, skip: ONLY_PZ, ao: false });
  kit.box('metal', [4.4, 0.08, 0.08], [x0 + 12, 1.35, gz], { rot: [0, 0, 0.48], color: MC, ao: false });
  for (const x of [x0 + 1.4, x0 + 6]) kit.box('metal', [0.5, 0.2, 0.3], [x, 0.1, gz], { color: 0x3c4248 });
  kit.box('paint', [0.45, 0.6, 0.35], [x0 + 0.7, 0.3, gz - 0.45], { color: 0x5b6168 });
  kit.box('metal', [0.16, 2.7, 0.16], [x0 + 0.25, 1.35, z + 0.25], { color: 0x5b6168 });
  // Mittelinsel mit zwei Schranken (Einfahrt Ostspur, Ausfahrt Westspur)
  kit.box('concrete', [1.2, 0.15, 8], [-20, 0.075, 88.5], { color: 0xcfcfcb, skip: ['ny'] });
  for (const zz of [84.7, 92.3]) kit.box('paint', [0.4, 0.012, 1.2], [-20, 0.156, zz], { rotY: HP, faces: { py: 'site_hazard' }, skip: ['ny', 'px', 'nx', 'pz', 'nz'], ao: false });
  kit.collider([-20.65, 84.45], [-19.35, 92.55]);
  const barrier = (x, zb, dir) => {
    kit.box('paint', [0.36, 1.05, 0.36], [x, 0.675, zb], { color: 0xf2f2f2 });
    kit.box('paint', [0.38, 0.12, 0.38], [x, 1.26, zb], { color: 0xd0202a, ao: false });
    const st = 'site_stripes_rw';
    kit.box('paint', [3.4, 0.09, 0.09], [x + dir * 1.88, 1.0, zb], { faces: { pz: st, nz: st, py: st }, ao: false });
    kit.box('metal', [0.08, 0.95, 0.08], [x + dir * 3.75, 0.475, zb], { color: 0x9aa2a8 });
    kit.box('metal', [0.22, 0.05, 0.12], [x + dir * 3.75, 0.97, zb], { color: 0x9aa2a8, ao: false });
    kit.collider([x + dir * 3.75 - 0.1, zb - 0.1], [x + dir * 3.75 + 0.1, zb + 0.1]);
    kit.leds([{ p: [x + dir * 0.19, 1.15, zb], c: 0xff2a1a, m: 1, s: 0.03 }]);
  };
  barrier(-19.65, 89.0, 1);
  barrier(-20.35, 88.0, -1);
  // Ausweisleser / Gegensprechstelle für die Einfahrt
  kit.box('paint', [0.25, 1.35, 0.2], [-19.55, 0.825, 91.3], { color: 0x3c4248 });
  kit.box('glow', [0.012, 0.16, 0.12], [-19.42, 1.3, 91.3], { color: 0x4fb8ff, ao: false });
  kit.leds([{ p: [-19.41, 1.12, 91.3], c: 0x3cff6e, m: 1, s: 0.012 }]);
  // Haltelinien + STOP
  mark(kit, 3.4, 0.3, -18.25, 89.6); mark(kit, 2.6, 1.6, -18.25, 91.2, { mat: 'cutout', tile: 'site_stop' });
  mark(kit, 3.4, 0.3, -21.75, 87.4); mark(kit, 2.6, 1.6, -21.75, 85.8, { mat: 'cutout', tile: 'site_stop', rotY: PI });
  for (const [x, zz] of [[-20.3, 92.8], [-19.7, 92.8], [-25.4, 93.6], [-14.6, 93.6], [-28.2, 86.1], [-28.2, 91.9]]) bollard(kit, x, zz);
  // Drehkreuz (Vollhöhe) im Zaun für Fußgänger
  const [ta, tb] = SX.turnstile, tc = (ta + tb) / 2;
  for (const x of [ta + 0.05, tb - 0.05]) for (const zz of [z - 0.75, z + 0.75]) kit.box('metal', [0.08, 2.3, 0.08], [x, 1.15, zz], { color: 0x8d959b });
  kit.box('metal', [1.7, 0.08, 1.7], [tc, 2.34, z], { color: 0x6f777e, ao: false });
  for (const x of [ta + 0.05, tb - 0.05]) for (let k = 0; k < 6; k++) kit.box('metal', [0.03, 2.2, 0.03], [x, 1.1, z - 0.6 + k * 0.24], { color: 0xa9b0b6, ao: false });
  kit.cyl('metal', 0.06, 2.2, [tc, 1.1, z], { seg: 8, color: 0xa9b0b6 });
  for (let k = 0; k < 6; k++) kit.box('metal', [0.62, 0.03, 0.03], [tc + 0.31, 0.25 + k * 0.36, z], { rotY: k * 2.1, color: 0xa9b0b6, ao: false });
  kit.box('paint', [0.12, 0.2, 0.08], [ta - 0.2, 1.2, z - 0.9], { color: 0x2a2f35 });
  kit.leds([{ p: [ta - 0.2, 1.24, z - 0.945], c: 0xff2a1a, m: 0, s: 0.012 }]);
  // Eingangsschild außen (zur öffentlichen Straße) + Rückseite
  const camp = { de: 'Rechenzentrums-Campus · Gebäude A', en: 'Data Center Campus · Building A' };
  kit.box('paint', [4.2, 1.7, 0.45], [-31.5, 0.85, 99.3], { color: 0x2a2f35, skip: ['ny'] });
  kit.sign(camp, [-31.5, 1.12, 99.535], 0, { w: 3.9, h: 0.55, style: 'dark', plate: false });
  kit.sign(camp, [-31.5, 1.12, 99.065], PI, { w: 3.9, h: 0.55, style: 'dark', plate: false });
  kit.sign({ de: 'Zufahrt nur mit Berechtigung · Anmeldung an der Pforte', en: 'Authorized vehicles only · register at the gatehouse' },
    [-31.5, 0.5, 99.535], 0, { w: 3.9, h: 0.26, style: 'dark', plate: false });
  kit.shadow([-31.5, 99.3], [4.4, 0.8]);
  lightPole(kit, -26.6, 84.8, { rotY: HP, h: 7 });
  lightPole(kit, -13.2, 93.0, { rotY: -HP, h: 7 });
  kit.hotspot('site.gate', [-21.6, 1.9, 88.4], { box: [-33.2, 0, 84.4, -14.4, 3.3, 95.9], fade: 40 });
  kit.location('gate', { de: 'Zufahrt & Pforte', en: 'Gate & gatehouse' }, [-24.5, 83.5], [-20, 95], 'outside');
}

// ---------------------------------------------------------------------------
// Pforte (Pförtnerhaus) mit Rundum-Verglasung, Tür, Durchreiche, Klimagerät
// ---------------------------------------------------------------------------
function buildGuardHouse(kit) {
  const [x0, z0, x1, z1] = SX.guard, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  const WIN = 'site_guard_win';
  kit.box('paint', [w, 1.0, d], [cx, 0.5, cz], { color: 0x8d949a, skip: ['ny'] });
  kit.box('paint', [w - 0.02, 1.5, d - 0.02], [cx, 1.75, cz], { faces: { pz: WIN, nz: WIN, px: WIN, nx: WIN }, ao: false });
  kit.box('paint', [w, 0.5, d], [cx, 2.75, cz], { color: 0xdfe2e4, ao: false });
  kit.box('paint', [w + 1.0, 0.25, d + 1.0], [cx, 3.125, cz], { color: 0x3c4248, ao: false });
  kit.box('glow', [0.8, 0.01, 0.2], [x1 + 0.25, 2.995, cz - 1.4], { color: 0xe9e6dc, ao: false });
  kit.box('paint', [0.06, 2.15, 1.0], [x1 + 0.03, 1.075, cz - 1.4], { color: 0x5b6168, ao: false });
  kit.box('metal', [0.05, 0.05, 0.25], [x1 + 0.08, 1.05, cz - 1.05], { color: 0xc9ced2, ao: false });
  kit.box('metal', [0.35, 0.05, 1.2], [x1 + 0.15, 1.0, cz + 0.8], { color: 0x9aa2a8, ao: false });
  kit.box('paint', [0.3, 0.6, 0.85], [x0 - 0.16, 1.9, cz], { faces: { nx: 'site_louvre' }, color: 0xe6e8ea, ao: false });
  kit.cyl('metal', 0.015, 1.4, [x0 + 0.5, 3.95, z0 + 0.5], { seg: 4, color: 0x9aa2a8 });
  cctv(kit, x1 + 0.3, 3.0, z1 + 0.3, 0);
  kit.sign({ de: 'Pforte · Anmeldung', en: 'Gatehouse · registration' }, [x1 + 0.011, 2.75, cz + 0.4], HP, { w: 2.4, h: 0.36, style: 'room' });
  kit.sign({ de: 'Werkschutz 24/7', en: 'Security 24/7' }, [cx, 2.75, z1 + 0.011], 0, { w: 1.8, h: 0.32, style: 'dark' });
  kit.collider([x0 - 0.2, z0 - 0.1], [x1 + 0.1, z1 + 0.1]);
  kit.shadow([cx, cz], [w + 0.8, d + 0.8]);
}
