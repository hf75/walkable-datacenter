// =============================================================================
// heroRack.js — Detail-Rack H1-R08-24: vollständig modelliert (19", 48 HE),
// animierte Vorder-/Rücktüren, herausziehbarer Server (HE 30) mit Explosionsansicht
// und beschrifteten Komponenten. Steuerung über app.hero.*
// =============================================================================
import * as L from './layout.js';
import { uY } from './hall1.js';
import { FONT, MONO } from './textures.js';

const H1 = L.HALL1;
const C = L.COLORS;
const UH = 12 / 624 * 2.3;            // Höhe einer HE (m), passend zur Racktextur
const UB = 24 / 624 * 2.3;            // Unterkante HE 1
const uBot = (u) => UB + (u - 1) * UH;
const RAIL = 0.2413;                  // halbe 19"-Breite
const FRONT = 0.53;                   // Frontebene der Geräte (lokal)
const DEMO_U = 30;

export function build(kit) {
  const { THREE } = kit;
  kit.zone('hall1');
  const X = H1.hero.x, Z = H1.hero.z;
  const W = (p) => [X + p[0], p[1], Z + p[2]];   // lokal -> Welt (Rack-Front zeigt nach +z)
  defineTiles(kit);

  // ---------------- statischer Teil (verschmolzen) ----------------
  // Rahmen: Pfosten, Böden, Dach
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box('metal', [0.04, 2.3, 0.04], W([sx * 0.28, 1.15, sz * 0.58]), { color: 0x1d2024 });
  kit.box('paint', [0.6, 0.06, 1.2], W([0, 0.03, 0]), { color: 0x141619 });
  kit.box('paint', [0.6, 0.04, 1.2], W([0, 2.28, 0]), { color: 0x141619, faces: { py: 'h1_top' } });
  // 19"-Profilschienen mit HE-Nummerierung
  for (const sz of [1, -1]) for (const sx of [-1, 1]) {
    kit.box('metal', [0.018, 2.14, 0.03], W([sx * RAIL, UB + 1.07, sz * 0.545]), { color: 0x9aa1a8, ao: false, faces: sz > 0 ? { pz: 'hero_ustrip' } : {} });
  }
  // Seitenwand West (geschlossen) + Ost (Glas, zur Ansicht)
  kit.box('paint', [0.015, 2.2, 1.12], W([-0.292, 1.15, 0]), { color: 0xffffff, faces: { px: 'h1_side', nx: 'h1_side' } });
  kit.box('glass', [0.01, 2.16, 1.1], W([0.296, 1.15, 0]), { color: 0xd8ecff, ao: false });
  kit.sign({ de: 'Seitenwand aus Glas –\nnur für die Ausbildung', en: 'Glass side panel –\nfor training only' }, W([0.305, 2.12, 0.25]), Math.PI / 2, { w: 0.5, h: 0.12, style: 'info' });
  // Rack-Etikett
  kit.sign('H1-R08-24', W([0, 2.205, 0.612]), 0, { w: 0.3, h: 0.06, style: 'label' });
  kit.sign('H1-R08-24', W([0, 2.205, -0.612]), Math.PI, { w: 0.3, h: 0.06, style: 'label' });

  // Geräte (außer Demo-Server)
  const dev = (u, n, tileF, tileB, color = 0xffffff, depth = 0.78) => {
    const y = uBot(u) + n * UH / 2, h = n * UH - 0.002;
    kit.box('paint', [0.44, h, depth], W([0, y, FRONT - depth / 2]), { color, faces: { pz: tileF, nz: tileB }, ao: false });
    // Montagewinkel (Ohren)
    kit.box('metal', [0.022, h, 0.004], W([-0.231, y, FRONT + 0.002]), { color: 0x9aa1a8, ao: false });
    kit.box('metal', [0.022, h, 0.004], W([0.231, y, FRONT + 0.002]), { color: 0x9aa1a8, ao: false });
  };
  dev(48, 1, 'hero_patch_front', 'hero_blank', 0xffffff, 0.3);
  dev(47, 1, 'hero_tor_front', 'hero_tor_back', 0xffffff, 0.5);
  dev(46, 1, 'hero_oob_front', 'hero_blank', 0xffffff, 0.3);
  dev(45, 1, 'hero_brush', 'hero_blank', 0xffffff, 0.05);
  dev(43, 2, 'hero_blank2', 'hero_blank2', 0xffffff, 0.02);
  for (let u = 7; u <= 42; u++) {
    if (u === DEMO_U) continue;
    dev(u, 1, 'hero_srv_front', 'hero_srv_back');
  }
  dev(1, 6, 'hero_blank6', 'hero_blank6', 0xffffff, 0.02);
  // Gleitschienen der Demo-Einheit (bleiben im Rack)
  for (const sx of [-1, 1]) kit.box('metal', [0.012, 0.03, 1.05], W([sx * 0.226, uBot(DEMO_U) + 0.012, 0.02]), { color: 0xb8bec4, ao: false });

  // LEDs (statische Geräte)
  const leds = [];
  const fz = Z + FRONT + 0.004;
  for (let u = 7; u <= 42; u++) {
    if (u === DEMO_U) continue;
    leds.push({ p: [X + 0.205, uY(u), fz], c: 0x40ff70, m: 2, s: 0.006 }, { p: [X + 0.195, uY(u), fz], c: 0x4aa8ff, m: 0, s: 0.005 });
  }
  for (let k = 0; k < 24; k++) leds.push({ p: [X - 0.19 + k * 0.0135, uY(47) + 0.009, fz], c: 0x40ff70, m: 2, s: 0.004 });
  for (let k = 0; k < 8; k++) leds.push({ p: [X + 0.12 + k * 0.012, uY(47) + 0.009, fz], c: 0x5ee0ff, m: 2, s: 0.004 });
  for (let k = 0; k < 24; k++) leds.push({ p: [X - 0.19 + k * 0.0135, uY(46) + 0.01, fz], c: 0xffb000, m: 2, s: 0.004 });
  // Rückseite: Netzteil-LEDs
  for (let u = 7; u <= 42; u++) if (u !== DEMO_U) leds.push({ p: [X + 0.16, uY(u), Z - 0.255], c: 0x40ff70, m: 0, s: 0.005 }, { p: [X - 0.16, uY(u), Z - 0.255], c: 0x40ff70, m: 0, s: 0.005 });
  kit.leds(leds);

  // Verkabelung vorne: DAC (schwarz) Server -> ToR, Management (blau) Server -> OOB
  for (let u = 7; u <= 42; u++) {
    if (u === DEMO_U) continue;
    const y = uY(u), k = u - 7;
    kit.cable('rubber', 0.0032, [W([-0.19, y, FRONT + 0.015]), W([-0.245, y + 0.01, FRONT + 0.045]), W([-0.262, (y + uY(47)) / 2, FRONT + 0.05]), W([-0.245, uY(47) - 0.03, FRONT + 0.045]), W([-0.19 + (k % 24) * 0.0135, uY(47), FRONT + 0.012])], { color: C.dac, seg: 10, radial: 4 });
    kit.cable('rubber', 0.0022, [W([0.165, y, FRONT + 0.012]), W([0.245, y + 0.01, FRONT + 0.04]), W([0.262, (y + uY(46)) / 2, FRONT + 0.045]), W([0.24, uY(46) - 0.03, FRONT + 0.04]), W([-0.19 + (k % 24) * 0.0135, uY(46), FRONT + 0.01])], { color: C.oob, seg: 10, radial: 4 });
  }
  // vertikale Kabelführungen (Bügel)
  for (const sx of [-1, 1]) for (let u = 8; u <= 46; u += 4) kit.box('metal', [0.04, 0.008, 0.06], W([sx * 0.262, uY(u), FRONT + 0.045]), { color: 0x2b2f34, ao: false });
  // Uplinks ToR -> Kassette (gelb) + Abgang in die Trasse
  for (let k = 0; k < 8; k++) kit.cable('plastic', 0.003, [W([0.12 + k * 0.012, uY(47), FRONT + 0.012]), W([0.13 + k * 0.01, uY(47) + 0.03, FRONT + 0.05]), W([-0.1 + k * 0.03, uY(48), FRONT + 0.012])], { color: C.fiberSM, seg: 6, radial: 4 });
  for (let k = 0; k < 4; k++) kit.cable('plastic', 0.006, [W([-0.15 + k * 0.1, uY(48), 0.45]), W([-0.12 + k * 0.08, 2.32, 0.35]), W([-0.05 + k * 0.03, 2.7, 0.15])], { color: C.fiberSM, seg: 6, radial: 4 });

  // Rückseite: PDUs A/B (0 HE, senkrecht) + Netzkabel zu jedem Netzteil
  for (const [sx, tile, col] of [[-1, 'hero_pdu_a', C.powerA], [1, 'hero_pdu_b', C.powerB]]) {
    kit.box('paint', [0.055, 1.9, 0.05], W([sx * 0.255, 1.12, -0.5]), { color: 0xffffff, faces: { nz: tile, px: tile, nx: tile } });
    kit.box('rubber', [0.03, 0.12, 0.03], W([sx * 0.255, 2.13, -0.5]), { color: 0x111111 });
    kit.cable('rubber', 0.012, [W([sx * 0.255, 2.18, -0.5]), W([sx * 0.25, 2.4, -0.45]), W([sx * 0.05, 2.9, -0.4]), W([sx * 0.05, H1.busY - 0.25, -0.35])], { color: 0x111111, seg: 8, radial: 5 });
  }
  for (let u = 7; u <= 42; u++) {
    if (u === DEMO_U) continue;
    const y = uY(u);
    kit.cable('rubber', 0.0028, [W([-0.16, y, -0.255]), W([-0.21, y + 0.005, -0.33]), W([-0.235, 0.35 + (u - 7) * 0.05, -0.47])], { color: 0x202020, seg: 5, radial: 4 });
    kit.cable('rubber', 0.0028, [W([0.16, y, -0.255]), W([0.21, y + 0.005, -0.33]), W([0.235, 0.35 + (u - 7) * 0.05, -0.47])], { color: 0x5a5d62, seg: 5, radial: 4 });
  }
  // Sensoren an der Front (oben/mitte/unten)
  for (const yy of [0.45, 1.2, 2.0]) kit.box('plastic', [0.05, 0.05, 0.025], W([-0.27, yy, 0.62]), { color: 0xffffff, faces: { pz: 'h1_sensor' }, ao: false });

  // ---------------- bewegliche Teile ----------------
  const root = new THREE.Group();
  root.position.set(X, 0, Z);
  root.name = 'heroRack';
  kit.add(root, 'hall1');

  // Fronttür (Scharnier rechts, öffnet in den Quergang)
  const frontDoor = new THREE.Group();
  frontDoor.position.set(0.3, 0, 0.605);
  frontDoor.add(kit.capture(() => {
    kit.box('cutout', [0.6, 2.22, 0.02], [-0.3, 1.15, 0], { color: 0xffffff, faces: { pz: 'hero_door', nz: 'hero_door' }, ao: false });
    kit.box('metal', [0.025, 0.25, 0.03], [-0.55, 1.15, 0.025], { color: 0xb8bec4, ao: false });
    kit.box('plastic', [0.03, 0.05, 0.02], [-0.55, 1.32, 0.03], { color: 0x1a1d21, ao: false });
    kit.box('glow', [0.01, 0.01, 0.005], [-0.55, 1.335, 0.042], { color: 0x3ccf7a, ao: false });
  }));
  root.add(frontDoor);
  // Rücktüren (geteilt)
  const backL = new THREE.Group(), backR = new THREE.Group();
  backL.position.set(-0.3, 0, -0.605); backR.position.set(0.3, 0, -0.605);
  backL.add(kit.capture(() => kit.box('cutout', [0.3, 2.22, 0.02], [0.15, 1.15, 0], { color: 0xffffff, faces: { pz: 'hero_door_half', nz: 'hero_door_half' }, ao: false })));
  backR.add(kit.capture(() => kit.box('cutout', [0.3, 2.22, 0.02], [-0.15, 1.15, 0], { color: 0xffffff, faces: { pz: 'hero_door_half', nz: 'hero_door_half' }, ao: false })));
  root.add(backL, backR);

  // Demo-Server (HE 30): Gruppe mit Unterteilen
  const server = new THREE.Group();
  server.position.set(0, uBot(DEMO_U), FRONT);
  root.add(server);
  const parts = buildServerParts(kit, THREE);
  for (const p of Object.values(parts)) server.add(p.obj);
  // Labels (Sprites)
  const labels = [];
  const mkLabel = (txt, part, pos, scale = 0.16) => {
    const lb = makeLabel(THREE, kit.app, txt, scale);
    lb.position.set(...pos);
    part.obj.add(lb);
    labels.push(lb);
  };
  mkLabel({ de: 'Gehäusedeckel', en: 'Lid' }, parts.lid, [0, 0.05, -0.36], 0.05);
  mkLabel({ de: '2 CPUs + Kühlkörper', en: '2 CPUs + heat sinks' }, parts.cpu, [0.36, 0.02, -0.38], 0.05);
  mkLabel({ de: '24 × DDR5-RAM (ECC)', en: '24 × DDR5 RAM (ECC)' }, parts.ram, [-0.36, 0.02, -0.38], 0.05);
  mkLabel({ de: '8 Lüfter', en: '8 fans' }, parts.fans, [-0.33, 0.02, -0.18], 0.05);
  mkLabel({ de: '8 × NVMe-SSD (E1.S)', en: '8 × NVMe SSD (E1.S)' }, parts.ssd, [-0.36, 0.0, -0.04], 0.05);
  mkLabel({ de: 'Netzwerkkarte 100G', en: '100G network card' }, parts.nic, [0.34, 0.02, -0.04], 0.05);
  mkLabel({ de: '2 Netzteile A + B', en: '2 PSUs A + B' }, parts.psu, [0.34, 0.02, -0.67], 0.05);
  mkLabel({ de: 'Mainboard · BMC · TPM', en: 'Mainboard · BMC · TPM' }, parts.board, [-0.36, 0.03, -0.62], 0.05);

  // ---------------- Steuerung ----------------
  const st = { door: 0, back: 0, slide: 0, explode: 0, tDoor: 0, tBack: 0, tSlide: 0, tExplode: 0 };
  const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const hs = kit.app.hotspots;
  const srvIds = ['srv.cpu', 'srv.ram', 'srv.ssd', 'srv.nic', 'srv.psu', 'srv.fans', 'srv.bmc', 'srv.board'];
  const srvPartOf = { 'srv.cpu': ['cpu', [0.105, 0.05, -0.38]], 'srv.ram': ['ram', [-0.17, 0.04, -0.38]], 'srv.ssd': ['ssd', [-0.06, 0.03, -0.06]], 'srv.nic': ['nic', [0.14, 0.03, -0.07]], 'srv.psu': ['psu', [0.18, 0.03, -0.67]], 'srv.fans': ['fans', [-0.12, 0.04, -0.18]], 'srv.bmc': ['board', [0.02, 0.02, -0.62]], 'srv.board': ['board', [-0.08, 0.02, -0.5]] };
  const tmpV = new THREE.Vector3();
  const update = (dt) => {
    // Abhängigkeiten: Tür vor Schublade vor Explosion
    const tSlide = st.tSlide && st.door > 0.92 ? 1 : 0;
    const tExpl = st.tExplode && st.slide > 0.97 ? 1 : 0;
    const tDoor = st.tDoor || st.slide > 0.02 ? 1 : 0;
    const tSlideEff = st.explode > 0.03 ? 1 : tSlide;
    const sp = dt * 0.9;
    const step = (k, t, speed = sp) => { const v = st[k]; if (v !== t) st[k] = t > v ? Math.min(t, v + speed) : Math.max(t, v - speed); };
    step('door', tDoor, dt * 1.2); step('back', st.tBack, dt * 1.2); step('slide', tSlideEff, dt * 0.8); step('explode', tExpl, dt * 0.7);
    frontDoor.rotation.y = ease(st.door) * 1.75;
    backL.rotation.y = ease(st.back) * 1.7;
    backR.rotation.y = -ease(st.back) * 1.7;
    server.position.z = FRONT + ease(st.slide) * 0.95;
    const e = ease(st.explode);
    for (const p of Object.values(parts)) {
      p.obj.position.set(p.d[0] * e, p.d[1] * e, p.d[2] * e);
      if (p.inner) p.obj.visible = st.slide > 0.05;
    }
    for (const lb of labels) { lb.visible = e > 0.6; lb.material.opacity = Math.min(1, (e - 0.6) * 3); }
    // Hotspots der Komponenten mitführen
    const show = e > 0.9;
    for (const id of srvIds) {
      const [pk, off] = srvPartOf[id];
      const part = parts[pk];
      tmpV.set(off[0], off[1] + 0.05, off[2]);
      part.obj.localToWorld(tmpV);
      hs.setPos(id, [tmpV.x, tmpV.y, tmpV.z]);
      hs.setHidden(id, !show);
    }
    // Server-LED-Ersatz
    const anyMoving = st.door !== tDoor || st.slide !== tSlideEff || st.explode !== tExpl || st.back !== st.tBack;
    return anyMoving;
  };
  kit.onUpdate((dt) => update(dt), { zone: 'hall1' });

  const hero = {
    state: st,
    openFront() { st.tDoor = 1; st.tSlide = 0; st.tExplode = 0; },
    openBack() { st.tBack = 1; },
    slideOut() { st.tDoor = 1; st.tSlide = 1; st.tExplode = 0; },
    explode() { st.tDoor = 1; st.tSlide = 1; st.tExplode = 1; },
    closeAll() { st.tExplode = 0; st.tSlide = 0; st.tDoor = 0; st.tBack = 0; },
    toggleFront() { if (st.tDoor && !st.tSlide) st.tDoor = 0; else { st.tDoor = 1; st.tSlide = 0; st.tExplode = 0; } },
    toggleBack() { st.tBack = st.tBack ? 0 : 1; },
    toggleExplode() { if (st.tExplode) { st.tExplode = 0; st.tSlide = 0; } else this.explode(); },
  };
  kit.app.hero = hero;

  // ---------------- Hotspots & Aktionen ----------------
  const hp = (id, p, box) => kit.hotspot(id, W(p), { fade: id === 'rack.overview' ? 14 : 5, r: 0.12, box: box ? [X + box[0], box[1], Z + box[2], X + box[3], box[4], Z + box[5]] : undefined });
  hp('rack.overview', [-0.42, 2.15, 0.75], [-0.3, 0, -0.6, 0.3, 2.3, 0.6]);
  hp('rack.tor', [0.36, uY(47) + 0.02, 0.72], [-0.22, uY(47) - 0.025, 0.03, 0.22, uY(47) + 0.025, 0.56]);
  hp('rack.oob', [0.36, uY(46) - 0.06, 0.72], [-0.22, uY(46) - 0.025, 0.23, 0.22, uY(46) + 0.025, 0.56]);
  hp('rack.patch', [-0.4, uY(48) + 0.06, 0.72], [-0.22, uY(48) - 0.025, 0.23, 0.22, uY(48) + 0.025, 0.56]);
  hp('rack.server', [-0.4, uY(36), 0.72], [-0.22, uBot(36), -0.25, 0.22, uBot(37), 0.56]);
  hp('rack.cabling', [-0.42, 1.65, 0.7], [-0.28, 0.3, 0.5, -0.22, 2.1, 0.62]);
  hp('rack.blanking', [-0.4, 0.2, 0.72], [-0.22, 0.09, 0.5, 0.22, uBot(7), 0.56]);
  hp('rack.door', [0.42, 1.0, 0.72], [-0.3, 0.05, 0.59, 0.3, 2.25, 0.63]);
  hp('rack.rails', [0.42, uY(DEMO_U) - 0.08, 0.72], [-0.24, uBot(DEMO_U), -0.5, 0.24, uBot(DEMO_U) + 0.05, 0.56]);
  hp('rack.pdu', [0.0, 1.5, -0.75], [-0.29, 0.15, -0.56, 0.29, 2.1, -0.45]);
  for (const id of srvIds) kit.hotspot(id, W([0, -50, 0]), { hidden: true, r: 0.08, fade: 4 });
  kit.clickable('hero.front', W([0.42, 1.4, 0.72]), { de: 'Fronttür öffnen/schließen', en: 'Open/close front door' }, () => hero.toggleFront(), { fade: 8 });
  kit.clickable('hero.explode', W([0.42, uY(DEMO_U) + 0.06, 0.72]), { de: 'Server herausziehen & zerlegen', en: 'Pull out & explode server' }, () => hero.toggleExplode(), { fade: 8 });
  kit.clickable('hero.back', W([0.25, 1.15, -0.75]), { de: 'Rücktüren öffnen/schließen', en: 'Open/close rear doors' }, () => hero.toggleBack(), { fade: 6 });
}

// ---------------------------------------------------------------------------
// Server-Unterteile (lokale Koordinaten: Front bei z=0, Tiefe 0,78 m nach -z, Boden y=0)
// d = Verschiebung im explodierten Zustand
// ---------------------------------------------------------------------------
function buildServerParts(kit, THREE) {
  const parts = {};
  const P = (name, d, fn, inner = true) => { parts[name] = { obj: kit.capture(fn), d, inner }; parts[name].obj.name = 'srv_' + name; };
  const D = 0.78, Hh = 0.042, Wd = 0.438;
  // Chassis (Wanne + Front) – bleibt
  P('board', [0, 0, 0], () => {
    kit.box('metal', [Wd, 0.002, D], [0, 0.001, -D / 2], { color: 0x8d949b, ao: false });
    kit.box('metal', [0.002, Hh - 0.004, D], [-Wd / 2, Hh / 2, -D / 2], { color: 0x8d949b, ao: false });
    kit.box('metal', [0.002, Hh - 0.004, D], [Wd / 2, Hh / 2, -D / 2], { color: 0x8d949b, ao: false });
    kit.box('paint', [Wd, Hh - 0.002, 0.012], [0, Hh / 2, -0.006], { color: 0xffffff, faces: { pz: 'hero_srv_front' }, ao: false });
    kit.box('paint', [Wd, Hh - 0.002, 0.006], [0, Hh / 2, -D + 0.003], { color: 0xffffff, faces: { nz: 'hero_srv_back' }, ao: false });
    // Mainboard
    kit.box('paint', [Wd - 0.02, 0.0025, 0.5], [0, 0.0035, -0.5], { color: 0xffffff, faces: { py: 'hero_board' }, ao: false });
    // BMC, TPM, M.2
    kit.box('plastic', [0.02, 0.003, 0.02], [0.02, 0.006, -0.62], { color: 0x16181b, ao: false });
    kit.box('paint', [0.02, 0.006, 0.014], [0.06, 0.008, -0.63], { color: 0x2a6a3a, ao: false });
    kit.box('plastic', [0.022, 0.004, 0.08], [-0.03, 0.007, -0.53], { color: 0x1d3a6a, ao: false });
    kit.box('plastic', [0.022, 0.004, 0.08], [-0.06, 0.007, -0.53], { color: 0x1d3a6a, ao: false });
    // Front-LEDs
    kit.box('glow', [0.004, 0.004, 0.002], [0.205, Hh / 2, 0.001], { color: 0x40ff70, ao: false });
    kit.box('glow', [0.004, 0.004, 0.002], [0.195, Hh / 2, 0.001], { color: 0x4aa8ff, ao: false });
  }, false);
  // Deckel
  P('lid', [0, 0.55, -0.05], () => {
    kit.box('metal', [Wd, 0.0015, D - 0.012], [0, Hh - 0.001, -D / 2 - 0.006], { color: 0xffffff, faces: { py: 'hero_srv_lid' }, ao: false });
  }, false);
  // CPUs + Kühlkörper
  P('cpu', [0, 0.3, 0], () => {
    for (const x of [-0.105, 0.105]) {
      kit.box('paint', [0.076, 0.004, 0.076], [x, 0.007, -0.38], { color: 0x9a7b3a, ao: false });
      kit.box('metal', [0.09, 0.028, 0.11], [x, 0.024, -0.38], { color: 0xffffff, faces: { py: 'hero_heatsink', pz: 'hero_heatsink', nz: 'hero_heatsink', px: 'hero_heatsink', nx: 'hero_heatsink' }, ao: false });
    }
  });
  // RAM (24 DIMMs)
  P('ram', [0, 0.2, 0], () => {
    for (const cx of [-0.105, 0.105]) for (const side of [-1, 1]) for (let k = 0; k < 6; k++) {
      const x = cx + side * (0.058 + k * 0.0072);
      kit.box('paint', [0.0035, 0.031, 0.133], [x, 0.0205, -0.38], { color: 0xffffff, faces: { px: 'hero_dimm', nx: 'hero_dimm' }, ao: false });
    }
  });
  // Lüfter
  P('fans', [0, 0.14, 0.02], () => {
    for (let k = 0; k < 8; k++) {
      const x = -0.19 + k * 0.054;
      kit.box('plastic', [0.05, 0.038, 0.04], [x, 0.021, -0.18], { color: 0xffffff, faces: { pz: 'hero_fan', nz: 'hero_fan' }, ao: false });
    }
  });
  // NVMe-SSDs vorne
  P('ssd', [0, 0.06, 0.24], () => {
    for (let k = 0; k < 8; k++) kit.box('paint', [0.0095, 0.034, 0.118], [-0.185 + k * 0.0175, 0.021, -0.065], { color: 0xffffff, faces: { px: 'hero_e1s', nx: 'hero_e1s' }, ao: false });
  });
  // OCP-NIC vorne rechts
  P('nic', [0, 0.36, 0.05], () => {
    kit.box('paint', [0.076, 0.0025, 0.115], [0.14, 0.012, -0.065], { color: 0xffffff, faces: { py: 'hero_nic' }, ao: false });
    kit.box('metal', [0.022, 0.016, 0.05], [0.12, 0.02, -0.025], { color: 0xb8bec4, ao: false });
    kit.box('metal', [0.02, 0.014, 0.012], [0.16, 0.02, -0.006], { color: 0x8a9198, ao: false });
  });
  // Netzteile hinten
  P('psu', [0, 0.24, -0.06], () => {
    for (const [x, col] of [[-0.178, 0xf08c1a], [0.178, 0x7b5cd6]]) {
      kit.box('metal', [0.074, 0.039, 0.22], [x, 0.021, -0.67], { color: 0xffffff, faces: { py: 'hero_psu', nz: 'hero_psu_back' }, ao: false });
      kit.box('paint', [0.074, 0.005, 0.01], [x, 0.042, -0.56], { color: col, ao: false });
    }
  });
  return parts;
}

// Schwebendes Beschriftungsetikett (Sprite, zweisprachig)
function makeLabel(THREE, app, txt, scale) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const draw = () => {
    ctx.clearRect(0, 0, 512, 96);
    const s = app.i18n.t(txt);
    ctx.font = `600 34px ${FONT}`;
    const w = Math.min(500, ctx.measureText(s).width + 40);
    ctx.fillStyle = 'rgba(12,20,28,0.88)'; roundRect(ctx, (512 - w) / 2, 14, w, 62, 14); ctx.fill();
    ctx.strokeStyle = '#5fd4ff'; ctx.lineWidth = 3; roundRect(ctx, (512 - w) / 2, 14, w, 62, 14); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 256, 46, 480);
    tex.needsUpdate = true;
  };
  draw();
  app.i18n.onChange(draw);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(scale * 5.33, scale, 1);
  sp.renderOrder = 12;
  sp.visible = false;
  return sp;
}
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

// ---------------------------------------------------------------------------
// Kacheln
// ---------------------------------------------------------------------------
function defineTiles(kit) {
  kit.tile('hero_srv_front', 480, 48, (c, w, h) => {
    c.fillStyle = '#2b2f34'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#4a5058'; c.fillRect(0, 0, w, 3);
    for (let i = 0; i < 8; i++) { const x = 16 + i * 19; c.fillStyle = '#121417'; c.fillRect(x, 7, 15, h - 14); c.fillStyle = '#6a7179'; c.fillRect(x, 7, 15, 2); c.fillStyle = '#3ccf7a'; c.fillRect(x + 6, h - 11, 3, 3); }
    c.fillStyle = '#1b1e22'; for (let i = 0; i < 14; i++) c.fillRect(180 + i * 6, 8, 3, h - 16);
    c.fillStyle = '#0a0b0d'; c.fillRect(300, 12, 34, 22); c.fillStyle = '#b8bec4'; c.fillRect(302, 14, 30, 2);
    c.fillStyle = '#0a0b0d'; c.fillRect(342, 13, 18, 16); c.fillStyle = '#2f6fdb'; c.fillRect(344, 15, 14, 2);
    c.fillStyle = '#1b1e22'; c.fillRect(366, 15, 10, 8);
    c.fillStyle = '#c9ced3'; c.beginPath(); c.arc(395, h / 2, 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#9aa1a8'; c.fillRect(w - 30, 6, 10, h - 12); c.fillRect(6, 6, 8, h - 12);
  });
  kit.tile('hero_srv_back', 480, 48, (c, w, h) => {
    c.fillStyle = '#1b1e22'; c.fillRect(0, 0, w, h);
    for (const x of [10, w - 90]) { c.fillStyle = '#2f343a'; c.fillRect(x, 4, 80, h - 8); c.fillStyle = '#0a0b0d'; for (let i = 0; i < 8; i++) c.fillRect(x + 6 + i * 6, 10, 3, h - 20); c.fillStyle = '#111'; c.fillRect(x + 58, 12, 16, 22); }
    c.fillStyle = '#0a0b0d'; for (let i = 0; i < 26; i++) c.fillRect(110 + i * 10, 10, 5, h - 20);
  });
  kit.tile('hero_tor_front', 480, 48, (c, w, h) => {
    c.fillStyle = '#121417'; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 24; i++) { c.fillStyle = '#05060a'; c.fillRect(22 + i * 13, 5 + r * 20, 11, 16); c.fillStyle = '#3a3f45'; c.fillRect(22 + i * 13, 5 + r * 20, 11, 1.5); }
    for (let i = 0; i < 8; i++) { c.fillStyle = '#05060a'; c.fillRect(342 + i * 16, 8, 14, 30); c.fillStyle = '#c9a400'; c.fillRect(342 + i * 16, 8, 14, 2); }
    c.fillStyle = '#e8e8e8'; c.font = `700 9px ${MONO}`; c.fillText('ToR', 4, 28);
  });
  kit.tile('hero_tor_back', 480, 48, (c, w, h) => { c.fillStyle = '#1b1e22'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.fillStyle = '#2c3137'; c.beginPath(); c.arc(40 + i * 60, h / 2, 16, 0, Math.PI * 2); c.fill(); } });
  kit.tile('hero_oob_front', 480, 48, (c, w, h) => {
    c.fillStyle = '#1d2a3a'; c.fillRect(0, 0, w, h);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 24; i++) { c.fillStyle = '#0a0f15'; c.fillRect(22 + i * 13, 5 + r * 20, 11, 16); c.fillStyle = '#c9a400'; c.fillRect(24 + i * 13, 6 + r * 20, 2, 2); }
    c.fillStyle = '#e8e8e8'; c.font = `700 9px ${MONO}`; c.fillText('OOB', 3, 28);
  });
  kit.tile('hero_patch_front', 480, 48, (c, w, h) => {
    c.fillStyle = '#0d0f12'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 24; i++) { c.fillStyle = '#1e2228'; c.fillRect(18 + i * 18, 10, 14, 26); c.fillStyle = '#e8c400'; c.fillRect(20 + i * 18, 14, 4, 10); c.fillRect(26 + i * 18, 14, 4, 10); }
  });
  kit.tile('hero_blank', 240, 24, (c, w, h) => { c.fillStyle = '#111316'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d2024'; c.fillRect(0, 0, w, 1); });
  kit.tile('hero_blank2', 240, 48, (c, w, h) => { c.fillStyle = '#111316'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d2024'; c.fillRect(0, h / 2, w, 1); c.fillStyle = '#2a2d31'; c.fillRect(8, 8, 6, h - 16); c.fillRect(w - 14, 8, 6, h - 16); });
  kit.tile('hero_blank6', 240, 144, (c, w, h) => { c.fillStyle = '#111316'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d2024'; for (let k = 1; k < 6; k++) c.fillRect(0, k * 24, w, 1); });
  kit.tile('hero_brush', 480, 48, (c, w, h) => { c.fillStyle = '#16181b'; c.fillRect(0, 0, w, h); c.fillStyle = '#050607'; c.fillRect(20, 16, w - 40, 16); c.fillStyle = '#2b2e32'; for (let x = 20; x < w - 20; x += 3) c.fillRect(x, 16, 1, 16); });
  kit.tile('hero_ustrip', 16, 624, (c, w, h) => {
    c.fillStyle = '#c4cad0'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#20252a'; c.font = `600 7px ${MONO}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let u = 1; u <= 48; u++) { const y = 624 - 24 - (u - 0.5) * 12; c.fillText(String(u), w / 2, y); c.fillRect(2, 624 - 24 - u * 12, w - 4, 0.6); }
  });
  for (const [name, col, lbl] of [['hero_pdu_a', '#f08c1a', 'A'], ['hero_pdu_b', '#7b5cd6', 'B']]) {
    kit.tile(name, 48, 480, (c, w, h) => {
      c.fillStyle = '#1d2024'; c.fillRect(0, 0, w, h);
      c.fillStyle = col; c.fillRect(0, 0, w, 40);
      c.fillStyle = '#111'; c.font = `800 22px ${FONT}`; c.textAlign = 'center'; c.fillText(lbl, w / 2, 30);
      c.fillStyle = '#0b1a12'; c.fillRect(8, 48, w - 16, 26); c.fillStyle = '#5ee07a'; c.font = `700 11px ${MONO}`; c.fillText('6.8kW', w / 2, 65);
      for (let k = 0; k < 24; k++) { c.fillStyle = '#0a0b0d'; c.fillRect(12, 86 + k * 16, w - 24, 11); c.fillStyle = '#3a3f45'; c.fillRect(16, 89 + k * 16, 4, 5); c.fillRect(w - 20, 89 + k * 16, 4, 5); }
    });
  }
  kit.tile('hero_door', 160, 624, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#16181b';
    c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); c.fillRect(0, 0, 12, h); c.fillRect(w - 12, 0, 12, h);
    // Lochblech: Stege, dazwischen transparent
    for (let y = 14; y < h - 14; y += 6) c.fillRect(12, y, w - 24, 2.2);
    for (let x = 12; x < w - 12; x += 6) c.fillRect(x, 14, 2.2, h - 28);
  });
  kit.tile('hero_door_half', 80, 624, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#16181b';
    c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); c.fillRect(0, 0, 10, h); c.fillRect(w - 10, 0, 10, h);
    for (let y = 14; y < h - 14; y += 6) c.fillRect(10, y, w - 20, 2.2);
    for (let x = 10; x < w - 10; x += 6) c.fillRect(x, 14, 2.2, h - 28);
  });
  kit.tile('hero_board', 256, 256, (c, w, h) => {
    c.fillStyle = '#1f5f3a'; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(200,170,80,0.35)'; c.lineWidth = 1;
    for (let i = 0; i < 60; i++) { c.beginPath(); const x = (i * 37) % w, y = (i * 53) % h; c.moveTo(x, y); c.lineTo(x + 30, y); c.lineTo(x + 30, y + 20); c.stroke(); }
    c.fillStyle = '#d9d9d9'; c.fillRect(20, 60, 40, 40); c.fillRect(w - 60, 60, 40, 40);
    c.fillStyle = '#111'; for (let k = 0; k < 6; k++) { c.fillRect(8 + k * 3, 50, 2, 60); c.fillRect(62 + k * 3, 50, 2, 60); c.fillRect(w - 70 + k * 3, 50, 2, 60); c.fillRect(w - 16 + k * 3, 50, 2, 60); }
    c.fillStyle = '#0c0c0c'; c.fillRect(w / 2 - 6, 190, 12, 12);
    c.fillStyle = '#e8e8e8'; c.font = `600 9px ${MONO}`; c.fillText('BMC', w / 2 - 9, 214);
  });
  kit.tile('hero_srv_lid', 256, 256, (c, w, h) => {
    c.fillStyle = '#a7aeb5'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f2f2f0'; c.fillRect(30, 30, w - 60, h - 60);
    c.strokeStyle = '#333'; c.lineWidth = 2; c.strokeRect(30, 30, w - 60, h - 60);
    c.fillStyle = '#333'; c.font = `700 14px ${FONT}`; c.fillText('SERVICE', 46, 54);
    c.fillStyle = '#c9ced3'; c.fillRect(46, 70, w - 92, 30); c.fillStyle = '#9ba3ab'; c.fillRect(56, 120, 50, 50); c.fillRect(w - 106, 120, 50, 50);
    c.fillStyle = '#7d858c'; for (let k = 0; k < 8; k++) c.fillRect(48 + k * 20, 186, 14, 30);
  });
  kit.tile('hero_heatsink', 128, 64, (c, w, h) => { c.fillStyle = '#c8cdd2'; c.fillRect(0, 0, w, h); c.fillStyle = '#8e959c'; for (let x = 0; x < w; x += 5) c.fillRect(x, 0, 1.5, h); });
  kit.tile('hero_dimm', 128, 32, (c, w, h) => { c.fillStyle = '#1e6b3e'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; for (let k = 0; k < 8; k++) c.fillRect(6 + k * 15, 8, 11, 14); c.fillStyle = '#d4af37'; c.fillRect(0, h - 4, w, 4); });
  kit.tile('hero_fan', 64, 64, (c, w, h) => { c.fillStyle = '#16181b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3d4248'; c.lineWidth = 3; c.beginPath(); c.arc(w / 2, h / 2, 24, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.moveTo(8, h / 2); c.lineTo(w - 8, h / 2); c.moveTo(w / 2, 8); c.lineTo(w / 2, h - 8); c.stroke(); });
  kit.tile('hero_e1s', 128, 32, (c, w, h) => { c.fillStyle = '#2a2e34'; c.fillRect(0, 0, w, h); c.fillStyle = '#5b6168'; c.fillRect(0, 0, 10, h); c.fillStyle = '#e8e8e8'; c.font = `700 9px ${MONO}`; c.fillText('E1.S NVMe', 16, 20); });
  kit.tile('hero_nic', 128, 192, (c, w, h) => { c.fillStyle = '#1f5f3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8cdd2'; c.fillRect(30, 40, 60, 60); c.fillStyle = '#111'; c.fillRect(40, 120, 30, 30); c.fillStyle = '#d4af37'; c.fillRect(0, h - 10, w, 10); });
  kit.tile('hero_psu', 128, 256, (c, w, h) => { c.fillStyle = '#9aa1a8'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2f2f0'; c.fillRect(14, 30, w - 28, 80); c.fillStyle = '#333'; c.font = `700 14px ${FONT}`; c.fillText('1200 W', 26, 60); c.font = `600 11px ${FONT}`; c.fillText('80+ TITANIUM', 18, 84); c.fillStyle = '#777'; for (let k = 0; k < 10; k++) c.fillRect(14, 130 + k * 10, w - 28, 4); });
  kit.tile('hero_psu_back', 128, 64, (c, w, h) => { c.fillStyle = '#2f343a'; c.fillRect(0, 0, w, h); c.fillStyle = '#0a0b0d'; c.fillRect(70, 16, 30, 26); c.fillStyle = '#40ff70'; c.fillRect(20, 20, 6, 6); for (let k = 0; k < 6; k++) { c.fillStyle = '#16181b'; c.fillRect(10 + k * 8, 36, 4, 20); } });
}
