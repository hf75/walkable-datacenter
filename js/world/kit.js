// =============================================================================
// kit.js — Weltbaukasten für alle Module
//
// Grundidee (Performance auf Meta Quest 3):
//  * Statische Geometrie wird NICHT als einzelne Meshes angelegt, sondern pro
//    (Zone, Material) zu EINEM Mesh zusammengeführt  ->  wenige Draw Calls.
//  * Farben kommen als Vertexfarben, Gerätefronten aus einem Textur-Atlas.
//  * Viele gleiche, bewegliche Teile -> kit.instanced(...)
//
// Koordinaten: Meter, x = Ost, z = Süd, y = oben. Rotation rotY im Bogenmaß:
//  rotY = 0 -> lokale +z-Seite (Front) zeigt nach Süden (+z)
//  rotY = Math.PI -> Front zeigt nach Norden (-z)
//  rotY = Math.PI/2 -> Front zeigt nach Osten (+x); -Math.PI/2 -> nach Westen (-x)
// =============================================================================
import * as THREE from 'three';
import * as L from './layout.js';
import { Atlas, SignAtlas, createSurfaceTextures, createFlowTexture, createFanTexture,
  createBlobTexture, createGlowTexture, mulberry32 } from './textures.js';

const _m4 = new THREE.Matrix4();
const _m3 = new THREE.Matrix3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _s = new THREE.Vector3(1, 1, 1);
const _c = new THREE.Color();
const _up = new THREE.Vector3(0, 1, 0);

// Box-Flächen: Normale, u-Achse, v-Achse (u x v = n -> gegen Uhrzeigersinn von außen)
const FACES = {
  px: { n: [1, 0, 0],  u: [0, 0, -1], v: [0, 1, 0] },
  nx: { n: [-1, 0, 0], u: [0, 0, 1],  v: [0, 1, 0] },
  py: { n: [0, 1, 0],  u: [1, 0, 0],  v: [0, 0, -1] },
  ny: { n: [0, -1, 0], u: [1, 0, 0],  v: [0, 0, 1] },
  pz: { n: [0, 0, 1],  u: [1, 0, 0],  v: [0, 1, 0] },
  nz: { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
};
const FACE_KEYS = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];

function toColor(c) {
  if (c == null) return _c.set(0xffffff);
  if (c.isColor) return _c.copy(c);
  return _c.set(c);
}

// ---------------------------------------------------------------------------
// Batch: sammelt Dreiecke für ein Material in einer Zone
// ---------------------------------------------------------------------------
class Batch {
  constructor(key, material, zone, xray) {
    this.key = key; this.material = material; this.zone = zone; this.xray = xray;
    this.pos = []; this.nor = []; this.uv = []; this.col = []; this.idx = [];
    this.n = 0;
  }
  vert(px, py, pz, nx, ny, nz, u, v, r, g, b) {
    this.pos.push(px, py, pz); this.nor.push(nx, ny, nz); this.uv.push(u, v); this.col.push(r, g, b);
    return this.n++;
  }
  tri(a, b, c) { this.idx.push(a, b, c); }
  build() {
    if (this.n === 0) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setIndex(this.n > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    const mesh = new THREE.Mesh(g, this.material);
    mesh.name = this.key;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    this.pos = this.nor = this.uv = this.col = this.idx = null;
    return mesh;
  }
}

// ---------------------------------------------------------------------------
// Kit
// ---------------------------------------------------------------------------
export class Kit {
  constructor(app) {
    this.app = app;
    this.THREE = THREE;
    this.L = L;
    this.COLORS = L.COLORS;
    this.quality = app.quality || 'high';
    const lowTex = this.quality === 'low';
    this.atlas = new Atlas(4096, lowTex ? 0.5 : 1);
    this.atlas.texture.anisotropy = lowTex ? 2 : 8;
    this.signAtlas = new SignAtlas(2048, lowTex ? 140 : 180);
    this.surf = createSurfaceTextures();
    this.flowTex = createFlowTexture();
    this.fanTex = createFanTexture();
    this.blobTex = createBlobTexture();
    this.glowTex = createGlowTexture();
    this.batches = new Map();
    this.currentZone = 'interior';
    this.currentModule = 'core';
    this.materials = {};
    this._makeMaterials();
    this.timeUniform = { value: 0 };
    this.flowUniform = { value: 0 };
    this.ledBuckets = new Map();   // zone -> [{pos, color, mode, size}]
    this.fanBuckets = [];
    this.stats = { boxes: 0, tris: 0 };
    this.mergeStaticInstances = true;
  }

  // -------------------------------------------------------------------------
  // Materialien
  // -------------------------------------------------------------------------
  _std(params) {
    const low = this.quality === 'low';
    if (low) {
      const p = { ...params };
      delete p.roughness; delete p.metalness; delete p.envMapIntensity;
      return new THREE.MeshLambertMaterial(p);
    }
    return new THREE.MeshStandardMaterial(params);
  }
  _makeMaterials() {
    const A = this.atlas.texture;
    const M = this.materials;
    // Atlas-basierte Materialien (Vertexfarbe x Atlas). Flächen ohne Kachel -> weiß.
    M.paint = this._std({ map: A, vertexColors: true, roughness: 0.78, metalness: 0.05 });
    M.metal = this._std({ map: A, vertexColors: true, roughness: 0.38, metalness: 0.75, envMapIntensity: 1.0 });
    M.plastic = this._std({ map: A, vertexColors: true, roughness: 0.5, metalness: 0.0 });
    M.rubber = this._std({ map: A, vertexColors: true, roughness: 0.95, metalness: 0.0 });
    M.glow = new THREE.MeshBasicMaterial({ map: A, vertexColors: true, toneMapped: false });
    M.cutout = this._std({ map: A, vertexColors: true, roughness: 0.6, metalness: 0.3, alphaTest: 0.5, side: THREE.DoubleSide });
    // Oberflächen mit Weltmaßstab-Kacheln
    const S = this.surf;
    M.concrete = this._std({ map: S.concrete, vertexColors: true, roughness: 0.92, metalness: 0 });
    M.epoxy = this._std({ map: S.epoxy, vertexColors: true, roughness: 0.42, metalness: 0, envMapIntensity: 0.6 });
    M.terrazzo = this._std({ map: S.terrazzo, vertexColors: true, roughness: 0.3, metalness: 0 });
    M.raised = this._std({ map: S.raised, vertexColors: true, roughness: 0.6, metalness: 0 });
    M.asphalt = this._std({ map: S.asphalt, vertexColors: true, roughness: 0.95, metalness: 0 });
    M.grass = this._std({ map: S.grass, vertexColors: true, roughness: 1.0, metalness: 0 });
    M.gravel = this._std({ map: S.gravel, vertexColors: true, roughness: 1.0, metalness: 0 });
    M.wall = this._std({ map: S.wall, vertexColors: true, roughness: 0.9, metalness: 0 });
    M.cladding = this._std({ map: S.cladding, vertexColors: true, roughness: 0.5, metalness: 0.45 });
    M.roof = this._std({ map: S.roof, vertexColors: true, roughness: 0.95, metalness: 0 });
    M.pavers = this._std({ map: S.pavers, vertexColors: true, roughness: 0.9, metalness: 0 });
    M.ceiling = this._std({ map: S.ceiling, vertexColors: true, roughness: 0.95, metalness: 0 });
    M.contain = this._std({ map: S.contain, vertexColors: true, roughness: 0.35, metalness: 0.1 });
    // Spezial
    M.glass = new THREE.MeshStandardMaterial({ color: 0xbfd9e6, transparent: true, opacity: 0.22, roughness: 0.05,
      metalness: 0.1, depthWrite: false, side: THREE.DoubleSide, vertexColors: true });
    if (this.quality === 'low') M.glass = new THREE.MeshLambertMaterial({ color: 0xbfd9e6, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide, vertexColors: true });
    M.pipe = this._std({ vertexColors: true, roughness: 0.45, metalness: 0.2,
      emissive: 0xffffff, emissiveMap: this.flowTex, emissiveIntensity: 0.0 });
    M.shadow = new THREE.MeshBasicMaterial({ color: 0x000000, map: this.blobTex, transparent: true, opacity: 0.55,
      depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    // Schilder (pro Atlasseite ein Material, siehe _signMaterial)
    this._signMats = [];
    for (const k of Object.keys(M)) M[k].name = k;
  }
  _signMaterial(page) {
    if (!this._signMats[page.index]) {
      const p = { map: page.tex, alphaTest: 0.3, roughness: 0.6, metalness: 0, emissive: 0xffffff, emissiveMap: page.tex, emissiveIntensity: 0.32 };
      const m = this._std(p);
      if (this.quality === 'low') { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = page.tex; m.emissiveIntensity = 0.32; }
      m.name = 'signs' + page.index;
      this._signMats[page.index] = m;
    }
    return this._signMats[page.index];
  }
  /** Material per Schlüssel (für eigene Meshes) */
  mat(key) {
    const m = this.materials[key];
    if (!m) throw new Error(`[kit] unbekanntes Material "${key}"`);
    return m;
  }
  isAtlasMat(key) { return ['paint', 'metal', 'plastic', 'rubber', 'glow', 'cutout'].includes(key); }

  // -------------------------------------------------------------------------
  // Zonen / Module
  // -------------------------------------------------------------------------
  /** Aktuelle Zone für alle folgenden Objekte setzen (siehe layout.ZONES) */
  zone(name) {
    if (!L.ZONES[name]) {
      console.warn(`[kit] Zone "${name}" nicht in layout.ZONES – wird als 'immer sichtbar' angelegt.`);
      L.ZONES[name] = { always: true };
    }
    this.currentZone = name;
    return this;
  }
  _batch(matKey, zone, xray, page) {
    const z = zone || this.currentZone;
    const key = `${z}|${matKey}${page != null ? '#' + page.index : ''}${xray ? '|xray' : ''}`;
    let b = this.batches.get(key);
    if (!b) {
      const mat = page ? this._signMaterial(page) : this.mat(matKey);
      b = new Batch(key, mat, z, xray);
      this.batches.set(key, b);
    }
    return b;
  }
  _tile(t) {
    if (!t) return null;
    if (typeof t === 'string') {
      const tile = this.atlas.get(t);
      if (!tile) { console.warn(`[kit] unbekannte Kachel "${t}"`); return this.atlas.white; }
      return tile;
    }
    return t;
  }

  // -------------------------------------------------------------------------
  // Atlas-Kacheln
  // -------------------------------------------------------------------------
  /** Kachel im Atlas definieren: draw(ctx, w, h) in logischen Pixeln. Gibt Kachel zurück. */
  tile(name, w, h, draw) { return this.atlas.define(name, w, h, draw); }

  // -------------------------------------------------------------------------
  // Grundkörper
  // -------------------------------------------------------------------------
  /**
   * Quader. size = [sx,sy,sz], pos = Mittelpunkt [x,y,z].
   * o.color, o.rotY | o.rot=[rx,ry,rz], o.faces={pz:'kachel',...}, o.ao (0..1|false),
   * o.collide (true -> begehbar blockiert), o.xray, o.zone, o.uvScale
   */
  box(mat, size, pos, o = {}) {
    const [sx, sy, sz] = size;
    if (!(sx > 0 && sy > 0 && sz > 0) || pos.some(v => !Number.isFinite(v))) {
      console.warn('[kit.box] ungültige Werte', mat, size, pos); return;
    }
    const b = this._batch(mat, o.zone, o.xray);
    const atlasMat = this.isAtlasMat(mat);
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const half = [hx, hy, hz];
    // Transformation
    if (o.rot) _e.set(o.rot[0] || 0, o.rot[1] || 0, o.rot[2] || 0);
    else _e.set(0, o.rotY || 0, 0);
    _q.setFromEuler(_e);
    const hasRot = !(_q.x === 0 && _q.y === 0 && _q.z === 0);
    const col = toColor(o.color);
    const cr = col.r, cg = col.g, cb = col.b;
    // Fake-AO: unterer Rand dunkler, wenn auf dem Boden stehend
    let ao = o.ao;
    if (ao === undefined) ao = (pos[1] - hy < 0.08 && sy >= 0.4 && !o.rot) ? 0.72 : 1;
    if (ao === false) ao = 1;
    const uvs = o.uvScale || 1;
    for (const fk of FACE_KEYS) {
      const F = FACES[fk];
      if (o.skip && o.skip.includes(fk)) continue;
      const n = F.n, u = F.u, v = F.v;
      // Halbausdehnungen entlang u / v / n
      const ax = (a) => a[0] !== 0 ? 0 : (a[1] !== 0 ? 1 : 2);
      const hu = half[ax(u)], hv = half[ax(v)], hn = half[ax(n)];
      const tile = o.faces && o.faces[fk] ? this._tile(o.faces[fk]) : null;
      let U0, U1, V0, V1;
      if (atlasMat) {
        const t = tile || this.atlas.white;
        if (tile && o.flip && o.flip.includes(fk)) { U0 = t.u1; U1 = t.u0; } else { U0 = t.u0; U1 = t.u1; }
        V0 = t.v0; V1 = t.v1;
        if (!tile) { const cu = (t.u0 + t.u1) / 2, cv = (t.v0 + t.v1) / 2; U0 = U1 = cu; V0 = V1 = cv; }
      } else {
        U0 = 0; U1 = 2 * hu * uvs; V0 = 0; V1 = 2 * hv * uvs;
        if (o.worldUV) { // UV aus Weltposition (nahtlos über viele Boxen)
          U0 = undefined;
        }
      }
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      const base = b.n;
      // Normal transformiert
      _v2.set(n[0], n[1], n[2]);
      if (hasRot) _v2.applyQuaternion(_q);
      for (let i = 0; i < 4; i++) {
        const [cu, cv] = corners[i];
        _v.set(
          n[0] * hn + u[0] * hu * cu + v[0] * hv * cv,
          n[1] * hn + u[1] * hu * cu + v[1] * hv * cv,
          n[2] * hn + u[2] * hu * cu + v[2] * hv * cv);
        const localY = _v.y;
        if (hasRot) _v.applyQuaternion(_q);
        const px = _v.x + pos[0], py = _v.y + pos[1], pz = _v.z + pos[2];
        let uu, vv;
        if (U0 === undefined) {
          // Welt-UV: Projektion je nach Flächenausrichtung
          if (Math.abs(_v2.y) > 0.5) { uu = px; vv = -pz; }
          else if (Math.abs(_v2.x) > 0.5) { uu = pz * -Math.sign(_v2.x); vv = py; }
          else { uu = px * Math.sign(_v2.z); vv = py; }
          uu *= uvs; vv *= uvs;
        } else {
          uu = cu < 0 ? U0 : U1; vv = cv < 0 ? V0 : V1;
        }
        let k = 1;
        if (ao !== 1 && fk !== 'py' && fk !== 'ny') {
          const t01 = (localY + hy) / sy; // 0 unten .. 1 oben
          k = ao + (1 - ao) * Math.min(1, t01 * 1.0);
        } else if (ao !== 1 && fk === 'ny') k = ao;
        b.vert(px, py, pz, _v2.x, _v2.y, _v2.z, uu, vv, cr * k, cg * k, cb * k);
      }
      b.tri(base, base + 1, base + 2);
      b.tri(base, base + 2, base + 3);
    }
    this.stats.boxes++;
    if (o.collide) this._colliderFromBox(size, pos, o);
  }

  /** Quader über Min/Max-Ecken (achsparallel). */
  block(mat, min, max, o = {}) {
    const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
    const pos = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
    this.box(mat, size, pos, o);
  }

  /** Quader auf dem Boden (Unterkante y = o.y ?? 0), pos = [x, z] Mittelpunkt. */
  onFloor(mat, size, pos2, o = {}) {
    const y0 = o.y ?? 0;
    this.box(mat, size, [pos2[0], y0 + size[1] / 2, pos2[1]], o);
  }

  _colliderFromBox(size, pos, o) {
    if (pos[1] - size[1] / 2 > 1.6) return; // über Kopfhöhe -> kein Hindernis
    const ry = o.rotY || (o.rot ? o.rot[1] : 0) || 0;
    const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry));
    const hx = (size[0] * c + size[2] * s) / 2, hz = (size[0] * s + size[2] * c) / 2;
    this.collider([pos[0] - hx, pos[2] - hz], [pos[0] + hx, pos[2] + hz]);
  }

  /** Beliebige BufferGeometry einfügen. o.position, o.rotation([x,y,z]) | o.rotY, o.scale, o.matrix, o.color, o.tile */
  geometry(mat, geo, o = {}) {
    const b = this._batch(mat, o.zone, o.xray);
    const atlasMat = this.isAtlasMat(mat);
    let m;
    if (o.matrix) m = o.matrix;
    else {
      _e.set(...(o.rotation || [0, o.rotY || 0, 0]));
      _q.setFromEuler(_e);
      const sc = o.scale ? (Array.isArray(o.scale) ? _s.set(...o.scale) : _s.set(o.scale, o.scale, o.scale)) : _s.set(1, 1, 1);
      m = _m4.compose(_v.set(...(o.position || [0, 0, 0])), _q, sc);
    }
    _m3.getNormalMatrix(m);
    const g = geo.index ? geo : geo; // indexiert oder nicht
    const P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, C = g.attributes.color;
    const col = toColor(o.color);
    const base = b.n;
    const tile = atlasMat ? (o.tile ? this._tile(o.tile) : null) : null;
    const wt = this.atlas.white;
    const p = new THREE.Vector3(), nn = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      p.fromBufferAttribute(P, i).applyMatrix4(m);
      if (N) nn.fromBufferAttribute(N, i).applyMatrix3(_m3).normalize(); else nn.set(0, 1, 0);
      let u = UV ? UV.getX(i) : 0, v = UV ? UV.getY(i) : 0;
      if (atlasMat && geo.userData && geo.userData.atlasUV) {
        // UVs zeigen bereits in den Atlas (makeBoxGeometry) -> unverändert übernehmen
      } else if (atlasMat) {
        if (tile) { u = tile.u0 + (tile.u1 - tile.u0) * u; v = tile.v0 + (tile.v1 - tile.v0) * v; }
        else { u = (wt.u0 + wt.u1) / 2; v = (wt.v0 + wt.v1) / 2; }
      } else if (o.uvScale) { u *= o.uvScale[0] ?? o.uvScale; v *= o.uvScale[1] ?? o.uvScale; }
      let r = col.r, gg = col.g, bb = col.b;
      if (C) { r *= C.getX(i); gg *= C.getY(i); bb *= C.getZ(i); }
      b.vert(p.x, p.y, p.z, nn.x, nn.y, nn.z, u, v, r, gg, bb);
    }
    if (g.index) {
      const I = g.index;
      for (let i = 0; i < I.count; i += 3) b.tri(base + I.getX(i), base + I.getX(i + 1), base + I.getX(i + 2));
    } else {
      for (let i = 0; i < P.count; i += 3) b.tri(base + i, base + i + 1, base + i + 2);
    }
  }

  /**
   * Zylinder. Standard: senkrecht (Achse y), pos = Mittelpunkt.
   * o.axis 'x'|'y'|'z', o.rTop (Kegel), o.seg (Segmente, Std. 16), o.open (ohne Deckel), o.color, o.rot
   */
  cyl(mat, r, h, pos, o = {}) {
    const seg = o.seg || 16;
    const geo = new THREE.CylinderGeometry(o.rTop ?? r, r, h, seg, 1, !!o.open);
    if (!this.isAtlasMat(mat)) {
      // UV in Metern: u = Umfang, v = Höhe
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * r, uv.getY(i) * h);
    }
    let rot = o.rot;
    if (!rot) rot = o.axis === 'x' ? [0, 0, Math.PI / 2] : o.axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0];
    this.geometry(mat, geo, { ...o, position: pos, rotation: rot });
    geo.dispose();
    if (o.collide) {
      const ax = o.axis || 'y';
      const sx = ax === 'x' ? h : 2 * r, sz = ax === 'z' ? h : 2 * r, sy = ax === 'y' ? h : 2 * r;
      this._colliderFromBox([sx, sy, sz], pos, {});
    }
  }

  /** Kugel. */
  sphere(mat, r, pos, o = {}) {
    const geo = new THREE.SphereGeometry(r, o.seg || 12, Math.max(6, (o.seg || 12) >> 1));
    this.geometry(mat, geo, { ...o, position: pos });
    geo.dispose();
  }

  /**
   * Rohrleitung aus geraden Stücken mit Kugelgelenken. points = [[x,y,z], ...]
   * Reihenfolge = Fließrichtung (Pfeile laufen von erstem zu letztem Punkt).
   * Material normalerweise 'pipe' (zeigt Fließpfeile im Kreislauf-Modus).
   */
  pipe(mat, r, points, o = {}) {
    if (points.length < 2) return;
    const seg = o.seg || 12;
    let acc = 0;
    const flow = mat === 'pipe';
    for (let i = 0; i < points.length - 1; i++) {
      const a = _v.set(...points[i]).clone(), bb = new THREE.Vector3(...points[i + 1]);
      const dir = bb.clone().sub(a);
      const len = dir.length();
      if (len < 1e-4) continue;
      const geo = new THREE.CylinderGeometry(r, r, len, seg, 1, true);
      // UV: u = Umfang (0..1), v = Längenposition in Metern (für Fließpfeile)
      const uv = geo.attributes.uv;
      for (let k = 0; k < uv.count; k++) {
        const vy = uv.getY(k); // 0 unten (-len/2), 1 oben (+len/2)
        uv.setXY(k, uv.getX(k), flow ? -(acc + vy * len) : (acc + vy * len));
      }
      const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.clone().normalize());
      const mid = a.clone().add(bb).multiplyScalar(0.5);
      const m = new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1));
      this.geometry(mat, geo, { ...o, matrix: m });
      geo.dispose();
      acc += len;
      if (i > 0 && !o.noJoints) this.sphere(mat, r * 1.08, points[i], { ...o, seg: 10 });
    }
    if (o.caps) {
      this.sphere(mat, r, points[0], { ...o, seg: 10 });
      this.sphere(mat, r, points[points.length - 1], { ...o, seg: 10 });
    }
  }

  /** Weiches Kabel (Catmull-Rom-Kurve durch Punkte). o.seg, o.radial, o.tension */
  cable(mat, r, points, o = {}) {
    if (points.length < 2) return;
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), false, 'catmullrom', o.tension ?? 0.5);
    const len = curve.getLength();
    const segs = o.seg || Math.max(4, Math.min(64, Math.ceil(len * 6)));
    const geo = new THREE.TubeGeometry(curve, segs, r, o.radial || 5, false);
    this.geometry(mat, geo, o);
    geo.dispose();
  }

  /** Flache Fläche (z. B. Bodenmarkierung). size=[w,d] in x/z, y = Höhe. o.rotY */
  floorQuad(mat, size, pos, o = {}) {
    this.box(mat, [size[0], 0.004, size[1]], [pos[0], (pos[1] ?? 0) + 0.002, pos[2]], { ao: false, ...o, skip: ['ny', 'px', 'nx', 'pz', 'nz'] });
  }

  /** Weicher Bodenschatten unter Objekten (draußen). pos=[x,z], size=[w,d] */
  shadow(pos, size, o = {}) {
    const b = this._batch('shadow', o.zone, false);
    const y = (o.y ?? 0) + 0.015;
    const [x, z] = pos, w = size[0] * (o.spread ?? 1.25) / 2, d = size[1] * (o.spread ?? 1.25) / 2;
    const ry = o.rotY || 0, c = Math.cos(ry), s = Math.sin(ry);
    const pts = [[-w, -d, 0, 0], [w, -d, 1, 0], [w, d, 1, 1], [-w, d, 0, 1]];
    const base = b.n;
    for (const [lx, lz, u, v] of pts) {
      b.vert(x + lx * c + lz * s, y, z - lx * s + lz * c, 0, 1, 0, u, v, 1, 1, 1);
    }
    b.tri(base, base + 2, base + 1); b.tri(base, base + 3, base + 2);
  }

  // -------------------------------------------------------------------------
  // Instanzen (viele gleiche Objekte, optional animierbar)
  // -------------------------------------------------------------------------
  /** Matrix-Helfer: pos [x,y,z], rotY, scale [sx,sy,sz] | Zahl */
  matrix(pos, rotY = 0, scale = 1) {
    const sc = Array.isArray(scale) ? new THREE.Vector3(...scale) : new THREE.Vector3(scale, scale, scale);
    return new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromAxisAngle(_up, rotY), sc);
  }
  /** Box-Geometrie mit Atlas-UVs/Weiß und Vertexfarbe (für instanced). o.faces wie bei box(). */
  makeBoxGeometry(size, o = {}) {
    const tmp = new Kit._TmpBatchHost(this);
    tmp.box(o.mat || 'paint', size, [0, 0, 0], { ...o, ao: o.ao ?? 1 });
    const g = tmp.geometry();
    g.userData.atlasUV = true; // UVs zeigen bereits in den Atlas
    return g;
  }
  /**
   * InstancedMesh anlegen. geo: BufferGeometry (wird ggf. um Farbe/UV ergänzt),
   * matrices: Matrix4[], o.colors: Farben je Instanz, o.zone
   */
  instanced(mat, geo, matrices, o = {}) {
    // Statische Instanzen (nicht animiert) werden in die Batches gemischt -> bekommen gebackenes Licht.
    // Animierte Instanzen: o.dynamic = true (oder eigenes Material, z. B. Lüfter).
    if (this.mergeStaticInstances && !o.dynamic && !o.material) {
      const cols = o.colors;
      for (let i = 0; i < matrices.length; i++) {
        this.geometry(mat, geo, { matrix: matrices[i], color: cols ? cols[i] : (o.color ?? 0xffffff), tile: o.tile, zone: o.zone, xray: o.xray });
      }
      const dummy = { isMergedInstances: true, count: matrices.length, setMatrixAt() {}, setColorAt() {}, instanceMatrix: { needsUpdate: false }, computeBoundingSphere() {}, frustumCulled: true, name: o.name || 'merged' };
      return dummy;
    }
    const g = geo;
    if (!g.attributes.color) {
      const arr = new Float32Array(g.attributes.position.count * 3).fill(1);
      g.setAttribute('color', new THREE.Float32BufferAttribute(arr, 3));
    }
    if (this.isAtlasMat(mat) && !o.keepUV && !g.userData.atlasUV) {
      const t = o.tile ? this._tile(o.tile) : this.atlas.white;
      const uv = g.attributes.uv || new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2);
      for (let i = 0; i < uv.count; i++) {
        if (o.tile) uv.setXY(i, t.u0 + (t.u1 - t.u0) * uv.getX(i), t.v0 + (t.v1 - t.v0) * uv.getY(i));
        else uv.setXY(i, (t.u0 + t.u1) / 2, (t.v0 + t.v1) / 2);
      }
      g.setAttribute('uv', uv);
    }
    const material = o.material || this.mat(mat);
    const im = new THREE.InstancedMesh(g, material, matrices.length);
    for (let i = 0; i < matrices.length; i++) im.setMatrixAt(i, matrices[i]);
    if (o.colors) for (let i = 0; i < matrices.length; i++) im.setColorAt(i, new THREE.Color(o.colors[i]));
    im.instanceMatrix.needsUpdate = true;
    im.computeBoundingSphere();
    im.frustumCulled = true;
    im.name = o.name || `inst:${mat}`;
    this.add(im, o.zone);
    return im;
  }

  // -------------------------------------------------------------------------
  // Leuchtende Details
  // -------------------------------------------------------------------------
  /**
   * LEDs (sehr günstig, 1 Draw Call je Zone). list: [{p:[x,y,z], c:0x00ff00, m:Modus, s:Größe}]
   * Modus: 0 = Dauerlicht, 1 = langsam blinken, 2 = Aktivität (flackern), 3 = schnell blinken, 4 = Alarm (rot pulsierend)
   */
  leds(list, o = {}) {
    const z = o.zone || this.currentZone;
    if (!this.ledBuckets.has(z)) this.ledBuckets.set(z, []);
    const bucket = this.ledBuckets.get(z);
    for (const l of list) bucket.push(l);
  }
  /** Einzelne LED */
  led(p, c = 0x30ff60, m = 0, s = 0.012) { this.leds([{ p, c, m, s }]); }

  /** Deckenleuchte (Leuchtfeld). pos = Mitte Unterseite, size=[w,d] */
  ceilingLight(pos, size, o = {}) {
    const [w, d] = size;
    this.box('metal', [w + 0.06, 0.06, d + 0.06], [pos[0], pos[1] + 0.035, pos[2]], { color: 0xd8dadc, ao: false, zone: o.zone ?? 'ceilings' });
    this.box('glow', [w, 0.012, d], [pos[0], pos[1], pos[2]], { color: o.color ?? 0xf4f8ff, ao: false, zone: o.zone ?? 'ceilings' });
  }

  /**
   * Rotierende Lüfter (Shader-Animation, keine CPU-Kosten). centers: [[x,y,z],...]
   * r = Radius, o.rotY = Blickrichtung der Lüfterfläche (wie box), o.axis 'y' für liegende Lüfter
   * (z. B. auf Rückkühlern), o.speed (Umdrehungen/s)
   */
  fans(centers, r, o = {}) {
    if (!centers.length) return null;
    const geo = new THREE.PlaneGeometry(2 * r, 2 * r);
    const mats = [];
    const rotY = o.rotY || 0;
    for (const c of centers) {
      const q = new THREE.Quaternion();
      if (o.axis === 'y') q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
      else q.setFromEuler(new THREE.Euler(0, rotY, 0));
      mats.push(new THREE.Matrix4().compose(new THREE.Vector3(...c), q, new THREE.Vector3(1, 1, 1)));
    }
    const material = new THREE.MeshBasicMaterial({ map: this.fanTex, transparent: false, alphaTest: 0.5, side: THREE.DoubleSide, color: o.color ?? 0xbfc4c9 });
    const speed = o.speed ?? 4;
    const timeU = this.timeUniform;
    material.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = timeU;
      sh.uniforms.uSpeed = { value: speed * Math.PI * 2 };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uSpeed;')
        .replace('#include <uv_vertex>', `#include <uv_vertex>
          #ifdef USE_MAP
            float ph = float(gl_InstanceID) * 1.7;
            float a = uTime * uSpeed * (0.85 + 0.3 * fract(ph * 0.618)) + ph;
            vec2 cc = vMapUv - 0.5;
            vMapUv = vec2(cos(a) * cc.x - sin(a) * cc.y, sin(a) * cc.x + cos(a) * cc.y) + 0.5;
          #endif`);
    };
    material.customProgramCacheKey = () => 'fan' + speed;
    return this.instanced('paint', geo, mats, { material, zone: o.zone, keepUV: true, name: 'fans' });
  }

  // -------------------------------------------------------------------------
  // Beschilderung
  // -------------------------------------------------------------------------
  /**
   * Schild. text: 'Text' | {de:'..', en:'..'} ('\n' = Zeilenumbruch). pos = Mittelpunkt.
   * rotY wie bei box (0 = Schild zeigt nach Süden/+z). o.w, o.h (Meter), o.style
   * ('room','info','label','warn','danger','exit','mandatory','rack','screen','floor','dark',
   *  'power','powerB','cold','hot'), o.double (beidseitig), o.floor (liegend auf Boden)
   */
  sign(text, pos, rotY = 0, o = {}) {
    const w = o.w ?? 1.6, h = o.h ?? 0.4;
    const s = this.signAtlas.add(text, w, h, o.style || 'room', o);
    const b = this._batch('signs', o.zone, false, s.page);
    const addQuad = (ry, offset) => {
      const c = Math.cos(ry), sn = Math.sin(ry);
      // lokale Ecken (x rechts, y oben), Fläche zeigt nach +z lokal
      const pts = [[-w / 2, -h / 2, s.u0, s.v0], [w / 2, -h / 2, s.u1, s.v0], [w / 2, h / 2, s.u1, s.v1], [-w / 2, h / 2, s.u0, s.v1]];
      const base = b.n;
      const nx = sn, nz = c;
      for (const [lx, ly, u, v] of pts) {
        let X, Y, Z;
        if (o.floor) { // liegend: lokale y -> -z
          X = pos[0] + lx * c + (-ly) * sn; Y = pos[1] + 0.006; Z = pos[2] - lx * sn + (-ly) * c;
          b.vert(X, Y, Z, 0, 1, 0, u, v, 1, 1, 1);
        } else {
          X = pos[0] + lx * c + offset * nx; Y = pos[1] + ly; Z = pos[2] - lx * sn + offset * nz;
          b.vert(X, Y, Z, nx, 0, nz, u, v, 1, 1, 1);
        }
      }
      b.tri(base, base + 1, base + 2); b.tri(base, base + 2, base + 3);
    };
    const plate = o.plate !== false && !o.floor && o.style !== 'floor';
    const off = o.double ? 0.012 : 0.01;
    addQuad(rotY, off);
    if (o.double) addQuad(rotY + Math.PI, off);
    if (plate) {
      // dünne Trägerplatte (bei beidseitigen Schildern mittig, sonst hinter dem Schild)
      const pc = o.double ? 0 : -0.007, pt = o.double ? 0.016 : 0.012;
      this.box('paint', [w + 0.02, h + 0.02, pt], [pos[0] + Math.sin(rotY) * pc, pos[1], pos[2] + Math.cos(rotY) * pc],
        { rotY, color: 0x9aa0a6, ao: false, zone: o.zone });
    }
    return s;
  }

  // -------------------------------------------------------------------------
  // Interaktion & Bezüge
  // -------------------------------------------------------------------------
  /** Info-Hotspot: id aus der Hotspot-Liste (Inhalte in js/content). o.box=[x0,y0,z0,x1,y1,z1] Hervorhebung */
  hotspot(id, pos, o = {}) { this.app.hotspots.add({ id, pos, kind: 'info', ...o, zone: o.zone || this.currentZone, module: this.currentModule }); }
  /** Aktions-Punkt (z. B. Tür öffnen, Animation). label {de,en}, onClick(app) */
  clickable(id, pos, label, onClick, o = {}) { this.app.hotspots.add({ id, pos, kind: 'action', label, onClick, ...o, zone: o.zone || this.currentZone, module: this.currentModule }); }
  /** Benannter Anker für Simulationen */
  anchor(name, pos) { this.app.anchors[name] = pos.slice(); }
  /** Teleport-Ziel für Karte/Menü. pos=[x,z], look=[x,z]; area: Schlüssel aus layout.AREAS */
  location(id, name, pos, look, area = 'ops') { this.app.locations.push({ id, name, pos, look, area }); }
  /** 2D-Hindernis (Grundriss) [x0,z0], [x1,z1] */
  collider(a, b) { this.app.collision.addBox(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])); }
  /** Pro-Frame-Aufruf: fn(dt, t, app). o.zone: nur wenn Zone sichtbar */
  onUpdate(fn, o = {}) { this.app.updaters.push({ fn, zone: o.zone || null }); }
  /** Eigenes Objekt (Mesh/Group) in die aktuelle Zone hängen */
  add(obj, zone) { this.app.zoneGroup(zone || this.currentZone).add(obj); return obj; }
  /** Aktuelle Sprache / Text */
  t(obj) { return this.app.i18n.t(obj); }
  /** Deterministischer Zufallsgenerator */
  rng(seed = 1) { return mulberry32(seed); }

  /**
   * Dynamischer Bildschirm (eigene Canvas-Textur, z. B. NOC-Videowand). draw(ctx, w, h, t, lang, app)
   * size=[wM,hM], pos=Mitte, rotY; o.px=[breite,höhe] in Pixel, o.fps (Std. 2)
   */
  screen(size, pos, rotY, draw, o = {}) {
    const [pw, ph] = o.px || [Math.round(size[0] * 256), Math.round(size[1] * 256)];
    const canvas = document.createElement('canvas');
    canvas.width = pw; canvas.height = ph;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), mat);
    mesh.position.set(...pos);
    mesh.rotation.y = rotY;
    mesh.name = 'screen';
    const zone = o.zone || this.currentZone;
    this.add(mesh, zone);
    const app = this.app;
    let acc = 1e9;
    const fps = o.fps ?? 2;
    const redraw = (t) => { try { draw(ctx, pw, ph, t, app.i18n.lang, app); } catch (e) { console.error(e); } tex.needsUpdate = true; };
    redraw(0);
    this.onUpdate((dt, t) => {
      acc += dt;
      if (acc >= 1 / fps) { acc = 0; redraw(t); }
    }, { zone });
    app.i18n.onChange(() => redraw(app.time));
    return mesh;
  }

  /**
   * Geometrie "einfangen": alle box/cyl/pipe/...-Aufrufe in fn() werden NICHT in die Szene
   * gemischt, sondern als eigene Gruppe (ein Mesh je Material) zurückgegeben – für bewegliche Teile.
   */
  capture(fn) {
    const saved = this.batches, savedZone = this.currentZone;
    this.batches = new Map();
    this.currentZone = '__capture';
    try { fn(); } catch (e) { console.error('[kit.capture]', e); }
    const group = new THREE.Group();
    for (const b of this.batches.values()) {
      const m = b.build();
      if (m) { m.matrixAutoUpdate = true; if (b.material.transparent) m.renderOrder = 2; group.add(m); }
    }
    this.batches = saved;
    this.currentZone = savedZone;
    return group;
  }

  // -------------------------------------------------------------------------
  // Abschluss: Batches zu Meshes, LEDs bauen
  // -------------------------------------------------------------------------
  finalize() {
    let tris = 0;
    for (const b of this.batches.values()) {
      const mesh = b.build();
      if (!mesh) continue;
      tris += mesh.geometry.index.count / 3;
      if (b.xray) {
        mesh.userData.xray = true;
        this.app.xrayGroup.add(mesh);
      } else {
        this.app.zoneGroup(b.zone).add(mesh);
      }
      if (b.material.transparent) mesh.renderOrder = 2;
    }
    this.stats.tris = tris;
    this.batches.clear();
    this._buildLeds();
  }

  _buildLeds() {
    for (const [zone, list] of this.ledBuckets) {
      if (!list.length) continue;
      const n = list.length;
      const base = new THREE.PlaneGeometry(1, 1);
      const g = new THREE.InstancedBufferGeometry();
      g.index = base.index;
      g.setAttribute('position', base.attributes.position);
      g.setAttribute('uv', base.attributes.uv);
      const off = new Float32Array(n * 3), col = new Float32Array(n * 3), prm = new Float32Array(n * 3);
      const R = mulberry32(n * 7 + 3);
      const cc = new THREE.Color();
      for (let i = 0; i < n; i++) {
        const l = list[i];
        off.set(l.p, i * 3);
        cc.set(l.c ?? 0x30ff60);
        col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
        prm[i * 3] = R() * 100; prm[i * 3 + 1] = l.m ?? 0; prm[i * 3 + 2] = l.s ?? 0.012;
      }
      g.setAttribute('aOffset', new THREE.InstancedBufferAttribute(off, 3));
      g.setAttribute('aColor', new THREE.InstancedBufferAttribute(col, 3));
      g.setAttribute('aParam', new THREE.InstancedBufferAttribute(prm, 3));
      g.instanceCount = n;
      const mat = new THREE.ShaderMaterial({
        uniforms: { uTime: this.timeUniform, uMap: { value: this.glowTex } },
        vertexShader: `
          attribute vec3 aOffset; attribute vec3 aColor; attribute vec3 aParam;
          uniform float uTime; varying vec3 vColor; varying vec2 vUv; varying float vI;
          float hash(float x){ return fract(sin(x*12.9898)*43758.5453); }
          void main(){
            vUv = uv; vColor = aColor;
            float ph = aParam.x; float mode = aParam.y; float sz = aParam.z;
            float I = 1.0;
            if (mode > 0.5 && mode < 1.5) I = step(0.5, fract(uTime*0.5 + ph));
            else if (mode > 1.5 && mode < 2.5) { float k = floor(uTime*14.0 + ph*3.0); I = 0.25 + 0.75*step(0.45, hash(k + ph)); }
            else if (mode > 2.5 && mode < 3.5) I = step(0.5, fract(uTime*2.5 + ph));
            else if (mode > 3.5) I = 0.35 + 0.65*abs(sin(uTime*4.0));
            vI = I;
            vec4 mv = modelViewMatrix * vec4(aOffset, 1.0);
            float s = sz * 2.6 * (0.6 + 0.4*I);
            mv.xy += position.xy * s;
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          uniform sampler2D uMap; varying vec3 vColor; varying vec2 vUv; varying float vI;
          void main(){
            float a = texture2D(uMap, vUv).a;
            if (a < 0.02) discard;
            vec3 c = vColor * (0.25 + 1.6*vI) * a;
            gl_FragColor = vec4(c, a * (0.35 + 0.65*vI));
          }`,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const mesh = new THREE.Mesh(g, mat);
      mesh.frustumCulled = false;
      mesh.name = 'leds:' + zone;
      mesh.renderOrder = 3;
      this.app.zoneGroup(zone).add(mesh);
    }
    this.ledBuckets.clear();
  }
}

// Hilfsklasse: Geometrie über die box()-Logik erzeugen (für makeBoxGeometry)
Kit._TmpBatchHost = class {
  constructor(kit) { this.kit = kit; this.b = null; }
  box(mat, size, pos, o) {
    const k = this.kit;
    const saved = k.batches;
    k.batches = new Map();
    const savedZone = k.currentZone;
    k.box(mat, size, pos, { ...o, zone: '__tmp' });
    this.b = [...k.batches.values()][0];
    k.batches = saved;
    k.currentZone = savedZone;
  }
  geometry() {
    const b = this.b;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
    g.setIndex(b.idx);
    return g;
  }
};
