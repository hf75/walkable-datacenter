// =============================================================================
// tools/bake/export.mjs — baut die Welt headless (Node) und exportiert die
// Geometrie für das Light-Baking in Blender.
//   set RZ_THREE_DIR=<...>/node_modules/three
//   node --import ./tools/bake/hooks.mjs tools/bake/export.mjs <workdir>
// Ausgabe: <workdir>/scene.json + scene.bin
// =============================================================================
import './dom-stub.mjs';
import fs from 'node:fs';
import path from 'node:path';

const THREE = await import('three');
const L = await import('../../js/world/layout.js');
const { Kit } = await import('../../js/world/kit.js');
const { WORLD_MODULES } = await import('../../js/core/app.js');

const outDir = path.resolve(process.argv[2] || './bakework');
fs.mkdirSync(outDir, { recursive: true });

// ---------------- minimale App-Attrappe ----------------
const zones = new Map();
const scene = new THREE.Scene();
const app = {
  quality: 'high', settings: {}, time: 0, inXR: false,
  i18n: { lang: 'de', t: (o) => (o == null ? '' : typeof o === 'string' ? o : (o.de ?? o.en ?? '')), onChange() {} },
  hotspots: { list: [], add(h) { this.list.push(h); }, get() { return null; }, setPos() {}, setHidden() {} },
  anchors: JSON.parse(JSON.stringify(L.ANCHORS)), locations: [], updaters: [],
  collision: { addBox() {}, addWall() {} },
  telemetry: { itMW: { h1: 4.6, h2: 8.3 }, alarms: [], powerState: 'normal', batteryPct: 100, gensRunning: 0, heatReuseMW: 2.1, pue: 1.17 },
  scene, xrayGroup: new THREE.Group(),
  zoneGroup(name) { let g = zones.get(name); if (!g) { g = new THREE.Group(); g.name = 'zone:' + name; zones.set(name, g); scene.add(g); } return g; },
  playerXZ: () => [0, 0, 1.6], on() {}, emit() {}, headWorld: () => new THREE.Vector3(),
};
scene.add(app.xrayGroup);
const kit = new Kit(app);
app.kit = kit;

const errors = [];
for (const name of WORLD_MODULES) {
  let mod;
  try { mod = await import(`../../js/world/${name}.js`); } catch (e) { console.warn(`[export] ${name}: nicht geladen (${e.message})`); continue; }
  kit.currentModule = name; kit.currentZone = 'interior';
  try { await mod.build(kit); } catch (e) { errors.push(`${name}: ${e.message}`); console.error(`[export] Fehler in ${name}:`, e); }
}
kit.finalize();
scene.updateMatrixWorld(true);

// ---------------- Klassifizieren & exportieren ----------------
const SKIP_MATS = new Set(['glass', 'shadow']);
const GROUND_MATS = new Set(['grass', 'asphalt', 'gravel', 'pavers']);
const OUTDOOR_ZONES = new Set(['site', 'siteN', 'siteE', 'siteW', 'roof']);
const NO_BAKE_ZONES = new Set(['campus']);
const FLOOR_MATS = new Set(['epoxy', 'concrete', 'terrazzo', 'raised']);

const entries = [];
const chunks = [];
let offset = 0;
const push = (typed) => { const buf = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength); const o = offset; chunks.push(buf); offset += buf.length; const pad = (4 - (offset % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); offset += pad; } return o; };

const _v = new THREE.Vector3(), _c = new THREE.Color();
function exportMesh(mesh, role, info) {
  const g = mesh.geometry;
  const P = g.attributes.position, C = g.attributes.color, N = g.attributes.normal;
  if (!P || P.count === 0) return;
  const n = P.count;
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  const m = mesh.matrixWorld;
  for (let i = 0; i < n; i++) {
    _v.fromBufferAttribute(P, i).applyMatrix4(m);
    pos[i * 3] = _v.x; pos[i * 3 + 1] = _v.y; pos[i * 3 + 2] = _v.z;
    if (C) { col[i * 3] = C.getX(i); col[i * 3 + 1] = C.getY(i); col[i * 3 + 2] = C.getZ(i); }
    else {
      const mc = mesh.material && mesh.material.color ? mesh.material.color : _c.set(0x808080);
      col[i * 3] = mc.r; col[i * 3 + 1] = mc.g; col[i * 3 + 2] = mc.b;
    }
  }
  let idx;
  if (g.index) idx = new Uint32Array(g.index.array);
  else { idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i; }
  const e = { name: mesh.name || mesh.type, role, ...info, vcount: n, icount: idx.length, pos: push(pos), col: push(col), idx: push(idx) };
  if (role === 'emitter') {
    // Emissionsklasse je Vertex: helle, ungesättigte Flächen = Leuchten (voll), sonst Anzeigen (schwach)
    const em = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const r = col[i * 3], gg = col[i * 3 + 1], b = col[i * 3 + 2];
      const lum = 0.2126 * r + 0.7152 * gg + 0.0722 * b, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      const sat = mx > 0 ? (mx - mn) / mx : 0;
      em[i] = lum > 0.55 && sat < 0.3 ? 1.0 : 0.08;
      // Lichtbänder in den Hallen (schmale LED-Linien, y > 4,2 m) wie Hallenbeleuchtung ~500 lx behandeln
      const X = pos[i * 3], Y = pos[i * 3 + 1], Z = pos[i * 3 + 2];
      if (em[i] === 1.0 && Y > 4.2 && Z > -19 && Z < 15 && ((X > -46 && X < -6) || (X > 6 && X < 46))) em[i] = 4.5;
    }
    e.emit = push(em);
  }
  entries.push(e);
}

function expandInstanced(im, info) {
  const g = im.geometry;
  const tmp = new THREE.Mesh(g, im.material);
  const M = new THREE.Matrix4();
  for (let i = 0; i < im.count; i++) {
    im.getMatrixAt(i, M);
    tmp.matrixWorld.multiplyMatrices(im.matrixWorld, M);
    exportMesh(tmp, 'occluder', { ...info, name: `${im.name}#${i}` });
  }
}

let counts = { target: 0, emitter: 0, occluder: 0, ground: 0 };
for (const [zone, group] of zones) {
  group.traverse((o) => {
    if (!o.isMesh || o.isSprite || o.isPoints || o.isLine) return;
    const g = o.geometry;
    if (!g || g.isInstancedBufferGeometry) return;       // LEDs, Hotspot-Marker
    const mat = Array.isArray(o.material) ? o.material[0] : o.material;
    if (o.isInstancedMesh) {
      if (/^fans/.test(o.name)) return;                   // Lüfter (Alpha-Ebenen)
      if (mat && mat.transparent) return;
      expandInstanced(o, { zone }); counts.occluder += o.count; return;
    }
    const isBatch = o.name.includes('|') && !o.name.startsWith('__capture');
    if (isBatch) {
      const [bz, bmRaw] = o.name.split('|');
      const bm = bmRaw.split('#')[0];
      if (bm.startsWith('signs') || SKIP_MATS.has(bm)) return;
      if (bm === 'glow') { exportMesh(o, 'emitter', { zone: bz, mat: bm, key: o.name }); counts.emitter++; return; }
      if (NO_BAKE_ZONES.has(bz) || bm === 'pipe') { exportMesh(o, 'occluder', { zone: bz, mat: bm }); counts.occluder++; return; }  // Rohre behalten Fließ-Animation
      const role = OUTDOOR_ZONES.has(bz) && GROUND_MATS.has(bm) ? 'ground' : 'target';
      const isFloor = !OUTDOOR_ZONES.has(bz) && FLOOR_MATS.has(bm) && !['shell', 'roofSlab', 'interior', 'ceilings'].includes(bz);
      exportMesh(o, role, { zone: bz, mat: bm, key: o.name, group: role === 'ground' ? '__ground' : (isFloor ? bz + '~floor' : bz) });
      counts[role]++;
      return;
    }
    // sonstige (bewegliche Teile, Bildschirme): nur als Verschattung
    if (mat && (mat.transparent || mat.alphaTest > 0)) return;
    exportMesh(o, 'occluder', { zone }); counts.occluder++;
  });
}

const bin = Buffer.concat(chunks);
fs.writeFileSync(path.join(outDir, 'scene.bin'), bin);
const manifest = {
  created: new Date().toISOString(), building: L.BUILDING, site: L.SITE, rooms: L.ROOMS.map(r => ({ id: r.id, zone: r.zone, x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, ceil: r.ceil })),
  sun: [80, 140, 60], groundRect: [L.SITE.fence.x0 - 12, L.SITE.fence.z0 - 12, L.SITE.fence.x1 + 12, L.SITE.fence.z1 + 14],
  entries, errors,
};
fs.writeFileSync(path.join(outDir, 'scene.json'), JSON.stringify(manifest));
const tris = entries.reduce((a, e) => a + e.icount / 3, 0);
console.log(`[export] ${entries.length} Meshes (${JSON.stringify(counts)}), ${(tris / 1e6).toFixed(2)} Mio. Dreiecke, ${(bin.length / 1e6).toFixed(1)} MB -> ${outDir}`);
if (errors.length) console.log('[export] Modulfehler:', errors);
