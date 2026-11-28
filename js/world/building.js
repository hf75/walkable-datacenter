// =============================================================================
// building.js — Gebäudehülle: Außen-/Innenwände, Türen (automatisch), Böden,
// Decken mit Licht, Dach, Glasfassade, Raum- und Fluchtwegbeschilderung
// =============================================================================
import * as L from './layout.js';

const H = L.BUILDING.height;          // Wandhöhe 9 m
const EXT = L.BUILDING.extT;          // 0,4 m
const INT = L.BUILDING.intT;          // 0,25 m

// Haupteingang (Lobby, Südfassade): automatische Glas-Schiebetür in der Pfosten-Riegel-Fassade.
// Durchgang (lichte Öffnung) 3,0 × 2,8 m; Türanlage 6,0 m breit = 2 feste Seitenteile + 2 Schiebeflügel.
// Die Flügel laufen innen (leafZ) hinter den Seitenteilen; darüber sitzt der Antriebskasten.
const ENTRY = { x: -57, z: L.BUILDING.z1, ow: 3.0, oh: 2.8, uw: 6.0, top: 3.05, leafZ: -0.13, AL: 0xc3c9ce };

export function build(kit) {
  const { THREE } = kit;
  defineTiles(kit);
  buildFloors(kit);
  buildWalls(kit);
  buildRoof(kit);
  buildCeilings(kit);
  buildDoorsAndSigns(kit);
  buildEntrance(kit);
}

// ---------------------------------------------------------------------------
function defineTiles(kit) {
  kit.tile('bld_door_steel', 128, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#9aa2a9'); g.addColorStop(0.5, '#b4bbc1'); g.addColorStop(1, '#99a1a8');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(40,45,50,0.6)'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4);
    // Sichtfenster
    c.fillStyle = '#26323b'; c.fillRect(w * 0.28, h * 0.16, w * 0.44, h * 0.22);
    c.fillStyle = 'rgba(150,190,220,0.35)'; c.fillRect(w * 0.3, h * 0.17, w * 0.18, h * 0.2);
    c.strokeStyle = '#6b737a'; c.lineWidth = 3; c.strokeRect(w * 0.28, h * 0.16, w * 0.44, h * 0.22);
    // Griffleiste
    c.fillStyle = '#d8dde1'; c.fillRect(w * 0.12, h * 0.5, w * 0.76, h * 0.03);
    c.fillStyle = '#5d656c'; c.fillRect(w * 0.12, h * 0.53, w * 0.76, h * 0.008);
    // Schmutzkante unten
    c.fillStyle = 'rgba(60,60,60,0.25)'; c.fillRect(0, h * 0.94, w, h * 0.06);
  });
  kit.tile('bld_door_roll', 256, 256, (c, w, h) => {
    c.fillStyle = '#a9b1b8'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 10) {
      const g = c.createLinearGradient(0, y, 0, y + 10);
      g.addColorStop(0, '#c4cbd1'); g.addColorStop(0.6, '#9aa2a9'); g.addColorStop(1, '#7c848b');
      c.fillStyle = g; c.fillRect(0, y, w, 10);
    }
    c.fillStyle = '#f5c400'; c.fillRect(0, h - 14, w, 14);
    c.fillStyle = '#111'; for (let x = -14; x < w; x += 28) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 14, h - 14); c.lineTo(x + 28, h - 14); c.lineTo(x + 14, h); c.fill(); }
  });
  kit.tile('bld_callpoint', 64, 64, (c, w, h) => {
    c.fillStyle = '#c62828'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#f3f3f3'; c.fillRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6);
    c.strokeStyle = '#c62828'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(w * 0.3, h * 0.7); c.lineTo(w * 0.42, h * 0.35); c.lineTo(w * 0.5, h * 0.55); c.lineTo(w * 0.6, h * 0.3); c.stroke();
  });
  kit.tile('bld_extinguisher', 64, 128, (c, w, h) => {
    c.fillStyle = '#b71c1c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e8e8e8'; c.fillRect(w * 0.15, h * 0.35, w * 0.7, h * 0.3);
    c.fillStyle = '#222'; c.font = `700 ${h * 0.12}px Arial`; c.textAlign = 'center'; c.fillText('CO2', w / 2, h * 0.55);
  });
  // Sicherheitsmarkierung für Glastüren (ASR A1.7, DIN 18040-1): hell/dunkel wechselnd über die ganze Breite
  kit.tile('bld_glass_mark', 256, 20, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let x = 1, i = 0; x < w - 2; x += 19, i++) {
      c.fillStyle = i % 2 ? '#2b3035' : '#f4f6f7';
      c.fillRect(x, 2, Math.min(16, w - 1 - x), h - 4);
    }
  });
  // Aufkleber „Automatische Schiebetür“ (Piktogramm, ohne Text)
  kit.tile('bld_autodoor', 64, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.48, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1565c0'; c.beginPath(); c.arc(w / 2, h / 2, w * 0.43, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#ffffff';
    c.fillRect(w * 0.33, h * 0.27, w * 0.13, h * 0.46);
    c.fillRect(w * 0.54, h * 0.27, w * 0.13, h * 0.46);
    const arrow = (tip, base) => { c.beginPath(); c.moveTo(tip, h / 2); c.lineTo(base, h * 0.39); c.lineTo(base, h * 0.61); c.closePath(); c.fill(); };
    arrow(w * 0.12, w * 0.28); arrow(w * 0.88, w * 0.72);
  });
  // Sauberlaufmatte außen: Rippenprofil mit Alu-Einfassung (Rippen quer zur Laufrichtung)
  kit.tile('bld_mat_out', 256, 128, (c, w, h) => {
    c.fillStyle = '#8f969c'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#25282b'; c.fillRect(5, 5, w - 10, h - 10);
    c.fillStyle = '#383c40';
    for (let y = 8; y < h - 8; y += 5) c.fillRect(8, y, w - 16, 2);
  });
  // Edelstahl-Stele: Kamera, Lautsprecher, Display, Klingeltaster, Ausweisleser (oben = 1,45 m)
  kit.tile('bld_intercom', 48, 320, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#a7aeb4'); g.addColorStop(0.5, '#ced4d9'); g.addColorStop(1, '#a1a8ae');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#15181b'; c.beginPath(); c.arc(w / 2, 16, 7, 0, Math.PI * 2); c.fill();          // Kamera
    c.fillStyle = '#3b5a78'; c.beginPath(); c.arc(w / 2, 16, 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2a2e32';                                                                      // Lautsprecher
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(12 + k * 6, 34 + r * 6, 1.4, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = '#0d1a24'; c.fillRect(8, 62, w - 16, 22);                                       // Display
    c.fillStyle = '#5ee0ff'; c.fillRect(12, 68, w - 24, 2); c.fillRect(12, 74, (w - 24) * 0.6, 2);
    c.fillStyle = '#3d8bfd'; c.beginPath(); c.arc(w / 2, 102, 11, 0, Math.PI * 2); c.fill();         // Klingeltaster mit Leuchtring
    c.fillStyle = '#dde2e6'; c.beginPath(); c.arc(w / 2, 102, 9, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#3a4046';                                                                      // Glocke
    c.beginPath(); c.moveTo(w / 2 - 5, 106); c.quadraticCurveTo(w / 2 - 5, 95, w / 2, 95); c.quadraticCurveTo(w / 2 + 5, 95, w / 2 + 5, 106); c.closePath(); c.fill();
    c.fillRect(w / 2 - 6, 106, 12, 1.5); c.beginPath(); c.arc(w / 2, 108.5, 1.6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#121518'; c.fillRect(7, 124, w - 14, 40);                                       // Ausweisleser (RFID)
    c.strokeStyle = '#cfd6dc'; c.lineWidth = 1.5;
    for (const r of [4, 8, 12]) { c.beginPath(); c.arc(w / 2 - 6, 143, r, -0.75, 0.75); c.stroke(); }
    c.fillStyle = '#39ff79'; c.fillRect(w / 2 - 6, 157, 12, 2);
  });
}

// ---------------------------------------------------------------------------
// Böden
// ---------------------------------------------------------------------------
const FLOOR_TINT = {
  hall1: 0xc6cacf, hall2: 0xc4c8cd, corridors: 0xc6cbd0, mmrA: 0xd2d5d8, mmrB: 0xd2d5d8, noc: 0x9aa3ad,
  lobby: 0xffffff, staging: 0xcfd3d6, store: 0xcfd3d6, fire: 0xcdd0d3,
};
function buildFloors(kit) {
  for (const r of L.ROOMS) {
    if (r.floor === 'module') continue;
    kit.zone(r.zone);  // Boden gehört zum Raum (eigene Lightmap, wird mit dem Raum ein-/ausgeblendet)
    const mat = r.floor === 'concrete' ? 'concrete' : r.floor === 'terrazzo' ? 'terrazzo' : 'epoxy';
    const tint = FLOOR_TINT[r.zone] ?? (mat === 'concrete' ? 0xbfc1c3 : 0xd0d3d6);
    kit.block(mat, [r.x0, -0.12, r.z0], [r.x1, 0, r.z1], { color: tint, ao: false, worldUV: true, skip: ['ny'] });
  }
  // Wegeleitung im Hauptflur (Bodenmarkierung)
  kit.zone('corridors');
  // in 8-m-Stücken (lange, dünne Flächen würden die Lightmap-Auflösung des Flurs verderben)
  const line = (xa, xb, z) => { for (let x = xa; x < xb - 1e-6; x += 8) { const x1 = Math.min(xb, x + 8); kit.floorQuad('paint', [x1 - x, 0.08], [(x + x1) / 2, 0, z], { color: 0xf2c200 }); } };
  line(-63, 63, 16.0); line(-63, 63, 18.0);
  line(-63, 49, -21.6); line(-63, 49, -19.4);
}

// ---------------------------------------------------------------------------
// Wände
// ---------------------------------------------------------------------------
const CORR_BANDS = [
  { axis: 'x', at: 15, side: +1, color: 0x2b6cb0 },   // Hauptflur Nordseite (Netz/IT: blau)
  { axis: 'x', at: 19, side: -1, color: 0x2b6cb0 },
  { axis: 'x', at: -22, side: +1, color: 0xe07a10 },  // Versorgungsflur (Energie/Kälte: orange)
  { axis: 'x', at: -19, side: -1, color: 0xe07a10 },
];

function wallPieces(w) {
  const doors = (w.doors || []).slice().sort((a, b) => a.at - b.at);
  const pieces = [];
  let cur = w.from;
  for (const d of doors) {
    const a = d.at - d.w / 2, b = d.at + d.w / 2;
    if (a > cur + 0.01) pieces.push([cur, a]);
    cur = Math.max(cur, b);
  }
  if (w.to > cur + 0.01) pieces.push([cur, w.to]);
  return { pieces, doors };
}

function buildWalls(kit) {
  const C = kit.app.collision;
  for (const w of L.WALLS) {
    const t = w.ext ? EXT : INT;
    if (w.kind === 'fanwall') {
      // Nur Kollision (Optik baut cooling.js)
      if (w.axis === 'z') kit.collider([w.at - 0.3, w.from], [w.at + 0.3, w.to]);
      continue;
    }
    const { pieces, doors } = wallPieces(w);
    const ext = !!w.ext;
    const pad = ext ? t / 2 : 0;
    const add = (a, b, y0, y1) => {
      // a..b entlang der Wand; Wandmitte bei w.at
      if (ext) {
        // Außen Fassade (Paneel), innen Putz
        const outerSign = (w.axis === 'x') ? (w.at > 0 ? 1 : -1) : (w.at > 0 ? 1 : -1);
        const outerT = 0.12, innerT = t - outerT;
        const cOut = w.at + outerSign * (t / 2 - outerT / 2);
        const cIn = w.at - outerSign * (t / 2 - innerT / 2);
        if (w.axis === 'x') {
          kit.block('cladding', [a - pad, y0, cOut - outerT / 2], [b + pad, y1, cOut + outerT / 2], { zone: 'shell', color: 0xd2d6da, ao: false, worldUV: true });
          kit.block('wall', [a, y0, cIn - innerT / 2], [b, y1, cIn + innerT / 2], { zone: 'interior', color: 0xeceae5, ao: false, worldUV: true });
        } else {
          kit.block('cladding', [cOut - outerT / 2, y0, a - pad], [cOut + outerT / 2, y1, b + pad], { zone: 'shell', color: 0xd2d6da, ao: false, worldUV: true });
          kit.block('wall', [cIn - innerT / 2, y0, a], [cIn + innerT / 2, y1, b], { zone: 'interior', color: 0xeceae5, ao: false, worldUV: true });
        }
      } else {
        if (w.axis === 'x') kit.block('wall', [a, y0, w.at - t / 2], [b, y1, w.at + t / 2], { zone: 'interior', color: 0xeceae5, ao: false, worldUV: true });
        else kit.block('wall', [w.at - t / 2, y0, a], [w.at + t / 2, y1, b], { zone: 'interior', color: 0xeceae5, ao: false, worldUV: true });
      }
      // Kollision + Sichtlinien
      if (y0 < 1.8) {
        if (w.axis === 'x') kit.collider([a, w.at - t / 2], [b, w.at + t / 2]);
        else kit.collider([w.at - t / 2, a], [w.at + t / 2, b]);
      }
      if (w.axis === 'x') C.addWall(a, y0, w.at - t / 2, b, y1, w.at + t / 2);
      else C.addWall(w.at - t / 2, y0, a, w.at + t / 2, y1, b);
    };
    for (const [a, b] of pieces) add(a, b, 0, H);
    for (const d of doors) {
      const a = d.at - d.w / 2, b = d.at + d.w / 2;
      add(a, b, d.h, H);  // Sturz
      if (d.type === 'roll' && !d.open) {
        // geschlossenes Rolltor = Hindernis
        if (w.axis === 'x') kit.collider([a, w.at - t / 2], [b, w.at + t / 2]);
        else kit.collider([w.at - t / 2, a], [w.at + t / 2, b]);
      }
    }
    // Sockelleiste innen (dunkel) – nur Innenwände, beidseitig
    if (!ext) {
      for (const [a, b] of pieces) {
        for (const s of [-1, 1]) {
          const c = w.at + s * (t / 2 + 0.006);
          if (w.axis === 'x') kit.block('paint', [a, 0, c - 0.006], [b, 0.1, c + 0.006], { color: 0x4a4f55, ao: false, zone: 'interior' });
          else kit.block('paint', [c - 0.006, 0, a], [c + 0.006, 0.1, b], { color: 0x4a4f55, ao: false, zone: 'interior' });
        }
      }
    }
    // Farbbänder in den Fluren
    for (const band of CORR_BANDS) {
      if (band.axis !== w.axis || band.at !== w.at) continue;
      for (const [a, b] of pieces) {
        const c = w.at + band.side * (t / 2 + 0.006);
        kit.block('paint', [a, 1.05, c - 0.006], [b, 1.2, c + 0.006], { color: band.color, ao: false, zone: 'interior' });
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Dach, Attika, Sockel
// ---------------------------------------------------------------------------
function buildRoof(kit) {
  const B = L.BUILDING;
  L.ZONES.roofSlab = { always: true, ceiling: true };
  kit.zone('roofSlab');
  kit.block('concrete', [B.x0 - 0.2, H, B.z0 - 0.2], [B.x1 + 0.2, H + 0.32, B.z1 + 0.2], { color: 0x9a9da0, ao: false, worldUV: true });
  kit.block('roof', [B.x0 - 0.2, H + 0.32, B.z0 - 0.2], [B.x1 + 0.2, H + 0.4, B.z1 + 0.2], { color: 0xffffff, ao: false, worldUV: true, skip: ['ny'] });
  // Attika
  kit.zone('shell');
  const top = H + 0.4, ph = B.parapet, pt = 0.3;
  const edges = [
    [[B.x0 - 0.2, top, B.z0 - 0.2], [B.x1 + 0.2, top + ph, B.z0 + 0.1]],
    [[B.x0 - 0.2, top, B.z1 - 0.1], [B.x1 + 0.2, top + ph, B.z1 + 0.2]],
    [[B.x0 - 0.2, top, B.z0 - 0.2], [B.x0 + 0.1, top + ph, B.z1 + 0.2]],
    [[B.x1 - 0.1, top, B.z0 - 0.2], [B.x1 + 0.2, top + ph, B.z1 + 0.2]],
  ];
  for (const [a, b] of edges) {
    kit.block('cladding', a, b, { color: 0xc4c9ce, ao: false, worldUV: true });
    kit.block('metal', [a[0] - 0.03, b[1], a[2] - 0.03], [b[0] + 0.03, b[1] + 0.06, b[2] + 0.03], { color: 0x8c9399, ao: false });
  }
  // dunkler Sockel (2 cm vor der Außenwand) – ausgespart an Türen, Toren und Glasfassaden
  const plinth = (a, b) => kit.block('paint', a, b, { color: 0x50565c, ao: false });
  for (const w of L.WALLS) {
    if (!w.ext) continue;
    const out = w.at > 0 ? 1 : -1;
    const f0 = w.at + out * EXT / 2, f1 = f0 + out * 0.02;
    const q0 = Math.min(f0, f1), q1 = Math.max(f0, f1);
    const gaps = (w.doors || []).map((d) => { const m = d.type === 'facade' ? 0 : 0.07; return [d.at - d.w / 2 - m, d.at + d.w / 2 + m]; })
      .sort((p, q) => p[0] - q[0]);
    let s = w.from - 0.22;
    for (const [g0, g1] of [...gaps, [w.to + 0.22, Infinity]]) {
      if (g0 > s + 0.01) {
        if (w.axis === 'x') plinth([s, 0, q0], [g0, 0.6, q1]); else plinth([q0, 0, s], [q1, 0.6, g0]);
      }
      s = Math.max(s, g1);
    }
  }
  // dunkles Band (Lüftungsjalousien-Optik) im oberen Bereich
  const band = (a, b) => kit.block('paint', a, b, { color: 0x3c4248, ao: false });
  band([B.x0 - 0.22, 7.2, B.z0 - 0.22], [B.x1 + 0.22, 7.9, B.z0 - 0.2]);
  band([B.x0 - 0.22, 7.2, B.z1 + 0.2], [B.x1 + 0.22, 7.9, B.z1 + 0.22]);
  band([B.x0 - 0.22, 7.2, B.z0 - 0.22], [B.x0 - 0.2, 7.9, B.z1 + 0.22]);
  band([B.x1 + 0.2, 7.2, B.z0 - 0.22], [B.x1 + 0.22, 7.9, B.z1 + 0.22]);
  // Gebäudename (Südfassade, über dem Hauptflurabschnitt)
  kit.sign({ de: 'RECHENZENTRUM  ·  GEBÄUDE A', en: 'DATA CENTER  ·  BUILDING A' }, [-22, 8.45, B.z1 + 0.24], 0, { w: 16, h: 0.8, style: 'dark', plate: false, zone: 'shell' });
  kit.sign({ de: 'RECHENZENTRUM  ·  GEBÄUDE A', en: 'DATA CENTER  ·  BUILDING A' }, [B.x0 - 0.24, 8.45, -10], -Math.PI / 2, { w: 16, h: 0.8, style: 'dark', plate: false, zone: 'shell' });
}

// ---------------------------------------------------------------------------
// Decken + Leuchten
// ---------------------------------------------------------------------------
function buildCeilings(kit) {
  kit.zone('ceilings');
  for (const r of L.ROOMS) {
    if (typeof r.ceil !== 'number') continue;
    const y = r.ceil;
    kit.block('ceiling', [r.x0, y, r.z0], [r.x1, y + 0.06, r.z1], { ao: false, worldUV: true, color: 0xf2f3f4, skip: ['py'] });
    const w = r.x1 - r.x0, d = r.z1 - r.z0;
    if (r.zone === 'corridors') {
      // Lichtband entlang der Längsachse
      const along = w > d ? 'x' : 'z';
      const len = Math.max(w, d), n = Math.floor(len / 3.6);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        const x = along === 'x' ? r.x0 + t * w : (r.x0 + r.x1) / 2;
        const z = along === 'z' ? r.z0 + t * d : (r.z0 + r.z1) / 2;
        kit.ceilingLight([x, y - 0.01, z], along === 'x' ? [1.4, 0.22] : [0.22, 1.4]);
      }
      continue;
    }
    const sx = 3.6, sz = 3.0;
    const nx = Math.max(1, Math.round(w / sx)), nz = Math.max(1, Math.round(d / sz));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = r.x0 + (i + 0.5) * w / nx, z = r.z0 + (j + 0.5) * d / nz;
      kit.ceilingLight([x, y - 0.01, z], [1.2, 0.3]);
    }
  }
}

// ---------------------------------------------------------------------------
// Türen (automatisch), Raumschilder, Fluchtwegschilder
// ---------------------------------------------------------------------------
function buildDoorsAndSigns(kit) {
  const { THREE } = kit;
  const app = kit.app;
  const leavesSteel = [], leavesRoll = [], leavesGlass = [];
  const doors = [];
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);

  for (const w of L.WALLS) {
    const t = w.ext ? EXT : INT;
    for (const d of (w.doors || [])) {
      const cx = w.axis === 'x' ? d.at : w.at;
      const cz = w.axis === 'x' ? w.at : d.at;
      const along = w.axis; // Richtung entlang der Wand
      kit.zone(w.ext ? 'shell' : 'interior');
      // Zarge (Rahmen) beidseitig
      if (d.type !== 'open' && d.type !== 'facade') {
        const fw = 0.07, fd = t + 0.04;
        const jambs = [[d.at - d.w / 2 - fw / 2], [d.at + d.w / 2 + fw / 2]];
        for (const [p] of jambs) {
          if (along === 'x') kit.box('metal', [fw, d.h, fd], [p, d.h / 2, w.at], { color: 0x7c848b, ao: false });
          else kit.box('metal', [fd, d.h, fw], [w.at, d.h / 2, p], { color: 0x7c848b, ao: false });
        }
        if (along === 'x') kit.box('metal', [d.w + 2 * fw, fw, fd], [d.at, d.h + fw / 2, w.at], { color: 0x7c848b, ao: false });
        else kit.box('metal', [fd, fw, d.w + 2 * fw], [w.at, d.h + fw / 2, d.at], { color: 0x7c848b, ao: false });
      }
      // Türblätter
      const door = { d, w, cx, cz, along, open: d.open ? 1 : 0, target: d.open ? 1 : 0, leaves: [], auto: true };
      if (d.type === 'slide') {
        const lw = d.w / 2;
        door.leaves.push({ list: leavesSteel, idx: leavesSteel.length, kind: 'slide', side: -1, lw, h: d.h, th: 0.06 });
        leavesSteel.push(null);
        door.leaves.push({ list: leavesSteel, idx: leavesSteel.length, kind: 'slide', side: +1, lw, h: d.h, th: 0.06 });
        leavesSteel.push(null);
      } else if (d.type === 'swing') {
        door.leaves.push({ list: leavesSteel, idx: leavesSteel.length, kind: 'swing', lw: d.w, h: d.h, th: 0.06 });
        leavesSteel.push(null);
      } else if (d.type === 'roll') {
        door.leaves.push({ list: leavesRoll, idx: leavesRoll.length, kind: 'roll', lw: d.w, h: d.h, th: 0.08, off: (t / 2 - 0.05) * (w.at > 0 ? 1 : -1) });
        leavesRoll.push(null);
        door.auto = false;
      }
      if (door.leaves.length) doors.push(door);
    }
  }

  // Haupteingang Lobby: automatische Glas-Schiebetür (2 Flügel mit Alu-Rahmen, Maße siehe ENTRY).
  // Die Flügel überdecken im geschlossenen Zustand die Seitenteile um 4 cm und laufen innen hinter ihnen.
  const E = ENTRY;
  const entrance = { d: { at: E.x, w: E.ow, h: E.oh, type: 'slide', id: 'entrance' }, w: { axis: 'x', at: E.z },
    cx: E.x, cz: E.z + E.leafZ, along: 'x', open: 0, target: 0, leaves: [], auto: true };
  const ELW = E.ow / 2 + 0.04;
  for (const side of [-1, +1]) {
    entrance.leaves.push({ list: leavesGlass, idx: leavesGlass.length, kind: 'slide', side, lw: ELW, h: E.oh, th: 0.05, travel: E.ow / 2 + 0.02, posed: true });
    leavesGlass.push(null);
  }
  doors.push(entrance);

  const leafMatrix = (door, lf, open) => {
    const { d, along } = door;
    if (lf.posed) {
      // Flügel mit eigener Geometrie in Originalgröße (Ursprung: Unterkante Mitte, Mittelkante bei +x).
      // Der rechte Flügel ist um 180° gedreht, damit seine Mittelkante zur Türmitte zeigt.
      const off = (lf.lw / 2 + lf.travel * open) * lf.side;
      Q.setFromAxisAngle(UP, (along === 'x' ? 0 : Math.PI / 2) + (lf.side > 0 ? Math.PI : 0));
      return M.compose(V.set(door.cx + (along === 'x' ? off : 0), 0, door.cz + (along === 'x' ? 0 : off)), Q, S.set(1, 1, 1)).clone();
    }
    let px = door.cx, pz = door.cz, ry = 0, sx = lf.lw, sy = lf.h, sz = lf.th, py = lf.h / 2;
    if (lf.kind === 'slide') {
      const off = (lf.lw / 2 + lf.lw * 0.96 * open) * lf.side;
      if (along === 'x') px += off; else pz += off;
      ry = along === 'x' ? 0 : Math.PI / 2;
    } else if (lf.kind === 'swing') {
      const a = open * Math.PI * 0.5;
      const hingeA = d.at - d.w / 2;
      // Scharnier an einem Ende, Blatt dreht in Richtung +Normalen
      if (along === 'x') {
        const hx = hingeA, hz = door.cz;
        ry = -a;
        px = hx + Math.cos(a) * lf.lw / 2; pz = hz + Math.sin(a) * lf.lw / 2;
      } else {
        const hx = door.cx, hz = hingeA;
        ry = Math.PI / 2 - a;
        pz = hz + Math.cos(a) * lf.lw / 2; px = door.cx + Math.sin(a) * lf.lw / 2;
        ry = Math.PI / 2 + a;
        px = door.cx - Math.sin(-a) * lf.lw / 2;
      }
    } else if (lf.kind === 'roll') {
      py = lf.h / 2 + open * lf.h * 0.92;
      if (along === 'x') pz += lf.off; else px += lf.off;
      ry = along === 'x' ? 0 : Math.PI / 2;
    }
    Q.setFromAxisAngle(UP, ry);
    return M.compose(V.set(px, py, pz), Q, S.set(sx, sy, sz)).clone();
  };

  // Instanzen anlegen
  const mk = (list, tile, color, mat) => {
    if (!list.length) return null;
    const geo = kit.makeBoxGeometry([1, 1, 1], { faces: { pz: tile, nz: tile }, color, mat });
    const mats = list.map(() => new THREE.Matrix4());
    return kit.instanced(mat, geo, mats, { zone: 'interior', name: 'doors_' + tile, dynamic: true });
  };
  kit.zone('interior');
  const imSteel = mk(leavesSteel, 'bld_door_steel', 0xffffff, 'metal');
  const imRoll = mk(leavesRoll, 'bld_door_roll', 0xffffff, 'metal');
  // Glas-Schiebeflügel des Haupteingangs: Rahmen, Glas, Bürstendichtung, Markierungsbänder und
  // Piktogramm einmal modellieren und je Material als InstancedMesh (2 Flügel) anlegen.
  const imEntrance = [];
  if (leavesGlass.length) {
    const parts = kit.capture(() => {
      const lw = ELW, h = E.oh, fw = 0.065, ft = 0.05, top = 0.09, bot = 0.13, AL = { color: E.AL, ao: false };
      const gw = lw - 2 * fw;
      kit.box('metal', [fw, h, ft], [-lw / 2 + fw / 2, h / 2, 0], AL);                // Außenkante
      kit.box('metal', [fw, h, ft], [lw / 2 - fw / 2, h / 2, 0], AL);                 // Mittelkante
      kit.box('metal', [gw, top, ft], [0, h - top / 2, 0], AL);                       // Kopfprofil
      kit.box('metal', [gw, bot, ft], [0, bot / 2, 0], AL);                           // Sockelprofil
      kit.box('rubber', [0.014, h - 0.04, 0.026], [lw / 2 + 0.007, h / 2, 0], { color: 0x141618, ao: false }); // Bürstendichtung
      kit.box('glass', [gw + 0.02, h - top - bot + 0.02, 0.012], [0, bot + (h - top - bot) / 2, 0], { color: 0xdfefff, ao: false });
      const flat = ['px', 'nx', 'py', 'ny', 'nz'];
      for (const y of [0.55, 1.45]) kit.box('cutout', [gw, 0.1, 0.001], [0, y, 0.0075], { faces: { pz: 'bld_glass_mark' }, skip: flat, color: 0xffffff, ao: false });
      kit.box('cutout', [0.2, 0.2, 0.001], [lw / 2 - fw - 0.24, 1.0, 0.0075], { faces: { pz: 'bld_autodoor' }, skip: flat, color: 0xffffff, ao: false });
    });
    for (const part of [...parts.children]) {
      const im = new THREE.InstancedMesh(part.geometry, part.material, leavesGlass.length);
      im.name = 'door_entrance_' + part.material.name;
      im.renderOrder = part.renderOrder;
      kit.add(im, 'shell');
      imEntrance.push(im);
    }
  }
  const meshesOf = (list) => list === leavesSteel ? [imSteel] : list === leavesRoll ? [imRoll] : imEntrance;
  const apply = (door) => {
    for (const lf of door.leaves) {
      const m = leafMatrix(door, lf, door.open);
      for (const mesh of meshesOf(lf.list)) if (mesh) { mesh.setMatrixAt(lf.idx, m); mesh.instanceMatrix.needsUpdate = true; }
    }
  };
  for (const door of doors) apply(door);
  for (const m of [imSteel, imRoll, ...imEntrance]) if (m) { m.frustumCulled = false; }

  // Automatik: Tür öffnet, wenn man sich nähert
  kit.onUpdate((dt) => {
    const [px, pz] = app.playerXZ();
    for (const door of doors) {
      if (!door.auto) continue;
      const dx = px - door.cx, dz = pz - door.cz;
      const dist2 = dx * dx + dz * dz;
      if (dist2 > 140 && door.open === 0) continue;
      door.target = dist2 < 3.2 * 3.2 ? 1 : 0;
      if (door.open !== door.target) {
        const sp = 1.6 * dt;
        door.open = door.target > door.open ? Math.min(1, door.open + sp) : Math.max(0, door.open - sp);
        apply(door);
      }
    }
  });
  app.doors = doors;
  app.openDoor = (id, val = 1) => { const dd = doors.find(x => x.d.id === id); if (dd) { dd.open = val; dd.target = val; apply(dd); } };

  // Schilder
  for (const w of L.WALLS) {
    if (w.kind === 'fanwall') continue;
    const t = w.ext ? EXT : INT;
    for (const d of (w.doors || [])) {
      if (d.type === 'facade') continue;
      const sides = [-1, +1];
      for (const s of sides) {
        // Betrachterseite s, Raum dahinter auf Seite -s
        const viewX = w.axis === 'x' ? d.at : w.at + s * 0.6;
        const viewZ = w.axis === 'x' ? w.at + s * 0.6 : d.at;
        const behindX = w.axis === 'x' ? d.at : w.at - s * 0.6;
        const behindZ = w.axis === 'x' ? w.at - s * 0.6 : d.at;
        const viewRoom = L.roomAt(viewX, viewZ);
        const behind = L.roomAt(behindX, behindZ);
        const outsideView = !L.insideBuilding(viewX, viewZ);
        if (outsideView && !w.ext) continue;
        const faceOff = t / 2 + 0.011;
        const rotY = w.axis === 'x' ? (s > 0 ? 0 : Math.PI) : (s > 0 ? Math.PI / 2 : -Math.PI / 2);
        const zone = outsideView ? 'shell' : (viewRoom ? viewRoom.zone : 'interior');
        // Raumschild neben der Tür (für den Raum dahinter)
        if (behind && behind.zone !== 'corridors' && !outsideView) {
          const big = behind.zone === 'hall1' || behind.zone === 'hall2';
          if (big) {
            const p = w.axis === 'x' ? [d.at, d.h + 0.55, w.at + s * faceOff] : [w.at + s * faceOff, d.h + 0.55, d.at];
            kit.sign(behind.name, p, rotY, { w: 3.4, h: 0.55, style: 'room', zone: 'interior' });
          } else {
            const along = d.at + (d.w / 2 + 0.85) * (w.axis === 'x' ? (s > 0 ? 1 : -1) : (s > 0 ? -1 : 1));
            const p = w.axis === 'x' ? [along, 1.95, w.at + s * faceOff] : [w.at + s * faceOff, 1.95, along];
            const txt = { de: behind.name.de.replace(' · ', '\n').replace(' (', '\n('), en: behind.name.en.replace(' · ', '\n').replace(' (', '\n(') };
            kit.sign(txt, p, rotY, { w: 1.2, h: 0.42, style: 'room', zone: 'interior' });
            // Druckknopfmelder (Brandmelder) auf der Flurseite
            if (viewRoom && viewRoom.zone === 'corridors') {
              const pc = w.axis === 'x' ? [along, 1.4, w.at + s * (t / 2 + 0.03)] : [w.at + s * (t / 2 + 0.03), 1.4, along];
              kit.box('paint', [0.13, 0.13, 0.05], pc, { rotY, faces: { pz: 'bld_callpoint' }, color: 0xffffff, ao: false, zone: 'interior' });
            }
          }
        }
        // Fluchtwegschild über Türen, die vom Raum in einen Flur / ins Freie führen
        const leadsOut = (!behind && !L.insideBuilding(behindX, behindZ)) || (behind && behind.zone === 'corridors');
        if (leadsOut && viewRoom && viewRoom.zone !== 'corridors' && d.type !== 'roll') {
          const p = w.axis === 'x' ? [d.at, d.h + 0.28, w.at + s * faceOff] : [w.at + s * faceOff, d.h + 0.28, d.at];
          kit.sign({ de: 'Notausgang', en: 'Emergency exit' }, p, rotY, { w: 0.9, h: 0.28, style: 'exit', zone });
        }
        // Feuerlöscher neben Türen auf der Raumseite (nicht im Flur)
        if (viewRoom && viewRoom.zone !== 'corridors' && d.type !== 'roll' && !outsideView && s === sides[0]) {
          const along = d.at - (d.w / 2 + 0.6) * (w.axis === 'x' ? (s > 0 ? 1 : -1) : (s > 0 ? -1 : 1));
          const p = w.axis === 'x' ? [along, 0.62, w.at + s * (t / 2 + 0.09)] : [w.at + s * (t / 2 + 0.09), 0.62, along];
          kit.box('paint', [0.18, 0.55, 0.16], p, { rotY, faces: { pz: 'bld_extinguisher' }, color: 0xffffff, ao: false, zone: viewRoom.zone });
          const ps = w.axis === 'x' ? [along, 1.25, w.at + s * faceOff] : [w.at + s * faceOff, 1.25, along];
          kit.sign({ de: 'Feuerlöscher', en: 'Fire extinguisher' }, ps, rotY, { w: 0.42, h: 0.14, style: 'danger', zone: viewRoom.zone });
        }
      }
    }
  }

  // Flurschilder: Wegweiser (hängend, beidseitig)
  kit.zone('corridors');
  const guide = [
    { p: [-40, 3.2, 17], txt: { de: '← Empfang · NOC     Datenhallen · Kernnetz →', en: '← Lobby · NOC     Data halls · Core network →' } },
    { p: [10, 3.2, 17], txt: { de: '← Halle 1 · Kernnetz     Halle 2 · MMR B · Kälte →', en: '← Hall 1 · Core network     Hall 2 · MMR B · Chillers →' } },
    { p: [-30, 3.6, -20.5], txt: { de: '← MMR A · Mittelspannung     Elektro · Kältezentrale →', en: '← MMR A · Medium voltage     Electrical · Chiller plant →' } },
    { p: [20, 3.6, -20.5], txt: { de: '← Elektro Halle 1     Elektro Halle 2 · Kälte →', en: '← Electrical Hall 1     Electrical Hall 2 · Chillers →' } },
  ];
  for (const g of guide) {
    kit.sign(g.txt, g.p, 0, { w: 4.2, h: 0.32, style: 'info', double: true });
    kit.box('metal', [0.02, 0.5, 0.02], [g.p[0] - 1.8, g.p[1] + 0.41, g.p[2]], { color: 0x888888, ao: false });
    kit.box('metal', [0.02, 0.5, 0.02], [g.p[0] + 1.8, g.p[1] + 0.41, g.p[2]], { color: 0x888888, ao: false });
  }
}

// ---------------------------------------------------------------------------
// Eingang: Glasfassade der Lobby mit Schiebetür-Anlage, Vordach, Sauberlaufmatte,
// Gegensprechanlage mit Ausweisleser
// ---------------------------------------------------------------------------
function buildEntrance(kit) {
  kit.zone('shell');
  const B = L.BUILDING;
  const MUL = 0x4a5056;                               // Fassadenprofile anthrazit
  const GL = { color: 0xdfefff, ao: false };
  const FH = 6;                                       // Höhe der Glasfassade
  // Westfassade der Lobby (ohne Tür): Pfosten ca. alle 1,6 m, Riegel unten / 3 m / oben
  {
    const at = B.x0, a = 20.0, b = 35.0;
    const n = Math.round((b - a) / 1.6);
    for (let i = 0; i <= n; i++) kit.box('metal', [0.16, FH, 0.08], [at, FH / 2, a + (b - a) * i / n], { color: MUL, ao: false });
    for (const y of [0.05, 3.0, FH - 0.05]) kit.box('metal', [0.16, 0.1, b - a], [at, y, (a + b) / 2], { color: MUL, ao: false });
    kit.block('glass', [at - 0.02, 0.1, a], [at + 0.02, FH - 0.1, b], GL);
    kit.collider([at - 0.1, a], [at + 0.1, b]);
  }

  // Südfassade (x -63,5 … -50,5) mit der Türanlage in der Mitte
  const E = ENTRY, Z = E.z, AL = E.AL;
  const U0 = E.x - E.uw / 2, U1 = E.x + E.uw / 2;     // Türanlage  -60 … -54
  const O0 = E.x - E.ow / 2, O1 = E.x + E.ow / 2;     // Durchgang  -58,5 … -55,5
  const post = (x, y0, y1, w, d, color) => kit.box('metal', [w, y1 - y0, d], [x, (y0 + y1) / 2, Z], { color, ao: false });
  const rail = (a, b, y0, y1, d, color) => kit.box('metal', [b - a, y1 - y0, d], [(a + b) / 2, (y0 + y1) / 2, Z], { color, ao: false });
  for (const [a, b] of [[-63.5, U0], [U1, -50.5]]) {
    const n = Math.max(1, Math.round((b - a) / 1.6));
    for (let i = 0; i <= n; i++) {
      const x = a + (b - a) * i / n;
      if (Math.abs(x - U0) > 0.01 && Math.abs(x - U1) > 0.01) post(x, 0, FH, 0.08, 0.16, MUL);
    }
    rail(a, b, 0, 0.1, 0.16, MUL);
    rail(a, b, 2.95, E.top, 0.16, MUL);
    kit.block('glass', [a, 0.1, Z - 0.02], [b, FH - 0.1, Z + 0.02], GL);
  }
  rail(-63.5, -50.5, FH - 0.1, FH, 0.16, MUL);                      // oberer Abschluss
  for (const x of [U0, U1]) post(x, 0, FH, 0.12, 0.2, MUL);         // kräftige Pfosten neben der Türanlage
  kit.block('glass', [U0, E.top, Z - 0.02], [U1, FH - 0.1, Z + 0.02], GL);   // Oberlicht über der Türanlage
  kit.collider([-63.5, Z - 0.1], [O0, Z + 0.1]);
  kit.collider([O1, Z - 0.1], [-50.5, Z + 0.1]);

  // Antriebskasten (Kämpfer) über die ganze Türanlage: Motor, Zahnriemen und Laufschiene der Flügel
  kit.block('metal', [U0 + 0.06, E.oh, Z - 0.2], [U1 - 0.06, E.top, Z + 0.18], { color: AL, ao: false });
  for (const zf of [Z + 0.182, Z - 0.202]) kit.box('metal', [E.uw - 0.14, 0.01, 0.004], [E.x, E.oh + 0.06, zf], { color: 0x5f676e, ao: false }); // Deckelfuge
  // feste Seitenteile mit Alu-Rahmen (Sockelprofil, Schließkantenprofil an der Öffnung)
  for (const [a, b, edge] of [[U0 + 0.06, O0, O0 - 0.0325], [O1, U1 - 0.06, O1 + 0.0325]]) {
    kit.block('glass', [a, 0.12, Z - 0.012], [b, E.oh, Z + 0.012], GL);
    rail(a, b, 0, 0.12, 0.08, AL);
    post(edge, 0, E.oh, 0.065, 0.08, AL);
  }
  // Bodenschiene im Durchgang (Edelstahl), Sauberlaufmatte außen (innen liegt sie in support.js)
  kit.floorQuad('metal', [E.uw - 0.12, 0.42], [E.x, 0, Z - 0.01], { color: 0x9ea6ad });
  kit.floorQuad('rubber', [4.0, 1.8], [E.x, 0.002, Z + 1.15], { faces: { py: 'bld_mat_out' }, color: 0xffffff });
  // Radar-Bewegungsmelder außen und innen (öffnen die Tür), Beschriftung
  kit.box('plastic', [0.24, 0.055, 0.09], [E.x, E.oh - 0.0275, Z + 0.135], { color: 0x16181b, ao: false });
  kit.box('plastic', [0.24, 0.055, 0.06], [E.x, E.oh - 0.0275, Z - 0.2], { color: 0x16181b, ao: false });
  kit.leds([{ p: [E.x + 0.08, E.oh - 0.04, Z + 0.181], c: 0x39ff79, m: 0, s: 0.006 }, { p: [E.x + 0.08, E.oh - 0.04, Z - 0.232], c: 0x39ff79, m: 0, s: 0.006 }]);
  kit.sign({ de: 'Eingang', en: 'Entrance' }, [E.x, (E.oh + E.top) / 2 + 0.02, Z + 0.18], 0, { w: 1.1, h: 0.17, style: 'dark', plate: false });
  kit.sign({ de: 'Notausgang', en: 'Emergency exit' }, [E.x, (E.oh + E.top) / 2 + 0.02, Z - 0.2], Math.PI, { w: 0.8, h: 0.17, style: 'exit', plate: false, zone: 'lobby' });
  kit.sign({ de: 'Zutritt nur nach Anmeldung\nVideoüberwachter Bereich', en: 'Access by registration only\nCCTV in operation' },
    [(O1 + U1) / 2, 1.62, Z + 0.016], 0, { w: 0.9, h: 0.24, style: 'info', plate: false });
  // Stele mit Gegensprechanlage, Kamera und Ausweisleser (rechts neben der Tür, unter dem Vordach)
  const SX = U1 + 0.75, SZ = Z + 0.55;
  kit.box('metal', [0.22, 1.45, 0.1], [SX, 0.725, SZ], { faces: { pz: 'bld_intercom' }, color: 0xffffff, collide: true });
  kit.box('metal', [0.3, 0.02, 0.18], [SX, 0.01, SZ], { color: 0x8a9197, ao: false });
  kit.leds([{ p: [SX, 1.45 - 102 / 320 * 1.45, SZ + 0.052], c: 0x3d8bfd, m: 0, s: 0.014 }]);
  // Vordach
  kit.block('metal', [-61.5, 4.2, 36.2], [-52.5, 4.45, 40.5], { color: 0x5b6168, ao: false });
  kit.block('glow', [-60.5, 4.19, 37.5], [-53.5, 4.2, 39.5], { color: 0xfff6e0, ao: false });
  for (const x of [-61, -53]) {
    kit.cyl('metal', 0.12, 4.2, [x, 2.1, 40.1], { color: 0x5b6168, seg: 12, collide: true });
  }
  kit.sign({ de: 'Haupteingang · Besucher bitte am Empfang melden', en: 'Main entrance · Visitors please report to reception' },
    [-57, 4.75, 40.52], 0, { w: 5.5, h: 0.4, style: 'dark', plate: false });
}
