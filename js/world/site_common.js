// =============================================================================
// site_common.js — Gemeinsame Maße, Atlas-Kacheln und Bauhelfer für das
// Außengelände. site.js ruft die Teilmodule (site_ground, site_security,
// site_north, site_east, site_fiber, site_campus) nacheinander auf.
// =============================================================================

export const PI = Math.PI, HP = Math.PI / 2;
export const GY = -0.02;                 // Rasen (Gebäudeböden bei y = 0 gewinnen)

/** Maße, die mehrere Teilmodule kennen müssen */
export const SX = {
  well: { x0: -16.3, x1: 10.3, z0: 36.0, zw: 36.2, z1: 56.0, depth: 1.2, door: -3 },  // Andockgrube
  mhW: { c: [-72, -11.5], hx: 1.0, hz: 0.75 },   // Kabelschacht West: Innenmaß halb (Rohre entlang x)
  mhS: { c: [27, 40.5], hx: 0.75, hz: 1.0 },     // Kabelschacht Süd (Rohre entlang z)
  mhDepth: 2.0, mhWall: 0.2,
  gate: { x0: -25, x1: -15, z: 95 },
  turnstile: [-28.6, -27.0],
  guard: [-33, 86.5, -28.5, 91.5],               // Pförtnerhaus [x0, z0, x1, z1]
  neighbors: [330, -330],                         // Nachbargebäude (Mitte x)
  construction: [-80, -370, 80, -270],            // Baustelle Gebäude D
  // 110-kV-Freileitung: Portal im Umspannwerk, dann Masten Richtung Nordwesten
  hv: [[-123, -93], [-167, -126], [-363, -273], [-603, -453], [-843, -633]],
};
/** Abstand Punkt (px,pz) zur Strecke a-b (2D) */
export function segDist(px, pz, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz;
  const t = l2 ? Math.max(0, Math.min(1, ((px - a[0]) * dx + (pz - a[1]) * dz) / l2)) : 0;
  return Math.hypot(px - a[0] - t * dx, pz - a[1] - t * dz);
}

/** Sohle der Andockgrube: 1,2 m tief an der Wand, Rampe bis 0 bei z = 56 */
export function wellY(z) {
  const W = SX.well, t = Math.min(1, Math.max(0, (z - W.zw) / (W.z1 - W.zw)));
  return -W.depth * (1 - t);
}

// ---------------------------------------------------------------------------
// Rechtecke [x0, z0, x1, z1] und ebene Flächen
// ---------------------------------------------------------------------------
export function rectSub(r, h) {
  if (h[0] >= r[2] || h[2] <= r[0] || h[1] >= r[3] || h[3] <= r[1]) return [r];
  const out = [];
  if (h[0] > r[0]) out.push([r[0], r[1], h[0], r[3]]);
  if (h[2] < r[2]) out.push([h[2], r[1], r[2], r[3]]);
  const x0 = Math.max(r[0], h[0]), x1 = Math.min(r[2], h[2]);
  if (h[1] > r[1]) out.push([x0, r[1], x1, h[1]]);
  if (h[3] < r[3]) out.push([x0, h[3], x1, r[3]]);
  return out.filter(q => q[2] - q[0] > 0.01 && q[3] - q[1] > 0.01);
}
export function rectsMinus(rects, holes) {
  let cur = rects;
  for (const h of holes) cur = cur.flatMap(r => rectSub(r, h));
  return cur;
}
/** Ebene Flächen (nur Oberseite, Welt-UV); y = Oberkante */
export function surf(kit, mat, rects, y, color = 0xffffff, zone) {
  for (const r of rects) {
    kit.box(mat, [r[2] - r[0], 0.02, r[3] - r[1]], [(r[0] + r[2]) / 2, y - 0.01, (r[1] + r[3]) / 2],
      { color, zone, worldUV: true, ao: false, skip: ['ny', 'px', 'nx', 'pz', 'nz'] });
  }
}
/** Flache Markierung (nur Oberseite), 12 mm über der Fläche */
export function mark(kit, w, d, x, z, o = {}) {
  kit.box(o.mat || 'paint', [w, 0.004, d], [x, (o.y ?? 0) + 0.012, z], { color: o.color ?? 0xf0f0ee, rotY: o.rotY || 0,
    faces: o.tile ? { py: o.tile } : undefined, ao: false, zone: o.zone, skip: ['ny', 'px', 'nx', 'pz', 'nz'] });
}

// ---------------------------------------------------------------------------
// Geometrie-Helfer für instanzierte Objekte (Autos, Bäume, Pfosten, Rotorblätter)
// ---------------------------------------------------------------------------
/** Primitive transformieren, konstante Vertexfarbe + UV der weißen Atlas-Kachel */
export function part(kit, geo, o = {}) {
  const { THREE } = kit;
  if (o.scale) geo.scale(o.scale[0], o.scale[1], o.scale[2]);
  if (o.rx) geo.rotateX(o.rx);
  if (o.rz) geo.rotateZ(o.rz);
  if (o.ry) geo.rotateY(o.ry);
  if (o.pos) geo.translate(o.pos[0], o.pos[1], o.pos[2]);
  const n = geo.attributes.position.count, c = new THREE.Color(o.color ?? 0xffffff);
  const W = kit.atlas.white, wu = (W.u0 + W.u1) / 2, wv = (W.v0 + W.v1) / 2;
  const C = new Float32Array(n * 3), U = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { C[i * 3] = c.r; C[i * 3 + 1] = c.g; C[i * 3 + 2] = c.b; U[i * 2] = wu; U[i * 2 + 1] = wv; }
  geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  return geo;
}
/** Quader-Teil mit Atlas-Kacheln (o.faces), Mittelpunkt pos */
export function boxPart(kit, size, pos, o = {}) {
  const g = kit.makeBoxGeometry(size, { faces: o.faces, color: o.color ?? 0xffffff, mat: o.mat || 'paint', skip: o.skip, flip: o.flip });
  if (o.rx) g.rotateX(o.rx);
  if (o.ry) g.rotateY(o.ry);
  g.translate(pos[0], pos[1], pos[2]);
  return g;
}
/** Mehrere Geometrien (position/normal/uv/color) zu einer zusammenfügen */
export function merge(kit, geos) {
  const { THREE } = kit;
  let nv = 0, ni = 0;
  for (const g of geos) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), C = new Float32Array(nv * 3);
  const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let v = 0, k = 0;
  for (const g of geos) {
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = g.attributes.color;
    for (let i = 0; i < p.count; i++) {
      const j = v + i;
      P[j * 3] = p.getX(i); P[j * 3 + 1] = p.getY(i); P[j * 3 + 2] = p.getZ(i);
      N[j * 3] = n ? n.getX(i) : 0; N[j * 3 + 1] = n ? n.getY(i) : 1; N[j * 3 + 2] = n ? n.getZ(i) : 0;
      U[j * 2] = u ? u.getX(i) : 0; U[j * 2 + 1] = u ? u.getY(i) : 0;
      C[j * 3] = c ? c.getX(i) : 1; C[j * 3 + 1] = c ? c.getY(i) : 1; C[j * 3 + 2] = c ? c.getZ(i) : 1;
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) I[k++] = g.index.getX(i) + v;
    else for (let i = 0; i < p.count; i++) I[k++] = v + i;
    v += p.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(P, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  out.setAttribute('color', new THREE.BufferAttribute(C, 3));
  out.setIndex(new THREE.BufferAttribute(I, 1));
  out.userData.atlasUV = true;
  out.computeBoundingSphere();
  return out;
}

/** Laubbaum und Nadelbaum (je ~90 / ~55 Dreiecke) */
export function treeGeos(kit) {
  const T = kit.THREE;
  const trunk = () => part(kit, new T.CylinderGeometry(0.11, 0.19, 3.2, 6, 1, true), { pos: [0, 1.6, 0], color: 0x6b5a46 });
  const decid = merge(kit, [trunk(),
    part(kit, new T.IcosahedronGeometry(2.4, 1), { scale: [1, 0.88, 1], pos: [0, 4.7, 0], color: 0x5a8238 })]);
  const conifer = merge(kit, [trunk(),
    part(kit, new T.ConeGeometry(2.1, 4.8, 8, 1, false), { pos: [0, 4.4, 0], color: 0x355d33 }),
    part(kit, new T.ConeGeometry(1.45, 3.8, 8, 1, true), { pos: [0, 7.1, 0], color: 0x3c6a3a })]);
  return { decid, conifer };
}

/** Pkw (Länge entlang z, Front bei +z), Farbe per Instanz */
export function carGeo(kit) {
  const T = kit.THREE;
  const cab = new T.BoxGeometry(1.62, 0.56, 2.5);
  const p = cab.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setZ(i, p.getZ(i) * 0.62 - 0.12); p.setX(i, p.getX(i) * 0.9); }
  cab.computeVertexNormals();
  const parts = [
    boxPart(kit, [1.82, 0.6, 4.45], [0, 0.63, 0]),
    boxPart(kit, [1.86, 0.16, 4.52], [0, 0.38, 0], { color: 0x3a3d40 }),
    part(kit, cab, { pos: [0, 1.21, -0.2], color: 0x2a3440 }),
    boxPart(kit, [1.44, 0.04, 1.5], [0, 1.5, -0.32]),
    boxPart(kit, [1.5, 0.12, 0.03], [0, 0.78, 2.23], { color: 0xf4f2ea }),
    boxPart(kit, [1.6, 0.1, 0.03], [0, 0.8, -2.23], { color: 0xb3261e }),
  ];
  for (const sx of [-0.83, 0.83]) for (const sz of [-1.42, 1.38]) {
    parts.push(part(kit, new T.CylinderGeometry(0.32, 0.32, 0.22, 8), { rz: HP, pos: [sx, 0.32, sz], color: 0x18191a }));
  }
  return merge(kit, parts);
}

// ---------------------------------------------------------------------------
// Gitterkonstruktionen (Masten, Ausleger, Portale) aus Kachel-Feldern
// ---------------------------------------------------------------------------
export function lattice(kit) {
  const P = [], N = [], U = [], I = [];
  const quad = (a, b, c, d) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const k = P.length / 3;
    for (const [q, u, v] of [[a, 0, 0], [b, 1, 0], [c, 1, 1], [d, 0, 1]]) { P.push(q[0], q[1], q[2]); N.push(nx, ny, nz); U.push(u, v); }
    I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  const CORNER = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  const SIDES = [[[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]], [[-1, -1], [1, -1]]];
  return {
    quad,
    /** Quadratischer (Pyramidenstumpf-)Mast: Mitte (cx,cz), y0..y0+h, Breite w0 -> w1, n Felder, Drehung ry */
    tower(cx, cz, y0, h, w0, w1, n, ry = 0) {
      const c = Math.cos(ry), s = Math.sin(ry);
      const W = (lx, y, lz) => [cx + lx * c + lz * s, y, cz - lx * s + lz * c];
      for (let i = 0; i < n; i++) {
        const ya = y0 + h * i / n, yb = y0 + h * (i + 1) / n;
        const ha = (w0 + (w1 - w0) * i / n) / 2, hb = (w0 + (w1 - w0) * (i + 1) / n) / 2;
        for (let f = 0; f < 4; f++) {
          const p = CORNER[f], q = CORNER[(f + 1) % 4];
          quad(W(p[0] * ha, ya, p[1] * ha), W(q[0] * ha, ya, q[1] * ha), W(q[0] * hb, yb, q[1] * hb), W(p[0] * hb, yb, p[1] * hb));
        }
      }
    },
    /** Träger von a nach b ([x,y,z]); Querschnitt w (quer) × hh (hoch), n Felder; w1/hh1 = Maße am Ende */
    beam(a, b, w, hh, n, w1 = w, hh1 = hh) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      d[0] /= L; d[1] /= L; d[2] /= L;
      let sv = [-d[2], 0, d[0]];
      const sl = Math.hypot(sv[0], sv[2]);
      sv = (Math.abs(d[1]) > 0.99 || sl < 1e-6) ? [1, 0, 0] : [sv[0] / sl, 0, sv[2] / sl];
      const u = [sv[1] * d[2] - sv[2] * d[1], sv[2] * d[0] - sv[0] * d[2], sv[0] * d[1] - sv[1] * d[0]];
      const at = (t, ks, ku) => {
        const ww = (w + (w1 - w) * t) / 2, hv = (hh + (hh1 - hh) * t) / 2;
        return [0, 1, 2].map(i => a[i] + d[i] * L * t + sv[i] * ks * ww + u[i] * ku * hv);
      };
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n;
        for (const [e0, e1] of SIDES) quad(at(t0, ...e0), at(t1, ...e0), at(t1, ...e1), at(t0, ...e1));
      }
    },
    flush(o = {}) {
      if (!I.length) return;
      const { THREE } = kit;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      g.setIndex(I.slice());
      kit.geometry('cutout', g, { tile: o.tile || 'site_lattice', color: o.color ?? 0xb4bcc2, zone: o.zone });
      g.dispose();
      P.length = 0; N.length = 0; U.length = 0; I.length = 0;
    },
  };
}

// ---------------------------------------------------------------------------
// Bauhelfer: Zaun, Tor, Mastleuchte, Kamera, Poller, Schild am Pfosten
// ---------------------------------------------------------------------------
/** Stabmattenzaun a=[x,z] -> b=[x,z] (achsparallel). o: h, bay, tile, color, postColor, collide, zone, posts (Array: nur sammeln) */
export function fence(kit, a, b, o = {}) {
  const h = o.h ?? 2.2, dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
  if (len < 0.1) return null;
  const ux = dx / len, uz = dz / len, ry = Math.atan2(-uz, ux);
  const n = Math.max(1, Math.round(len / (o.bay ?? 2.5))), bw = len / n, ph = h - 0.15;
  for (let i = 0; i < n; i++) {
    const s = (i + 0.5) * bw;
    kit.box('cutout', [bw - 0.03, ph, 0.02], [a[0] + ux * s, 0.06 + ph / 2, a[1] + uz * s], { rotY: ry, faces: { pz: o.tile || 'site_fence_mesh' },
      color: o.color ?? 0xffffff, skip: ['px', 'nx', 'py', 'ny', 'nz'], ao: false, zone: o.zone });
  }
  for (let i = 0; i <= n; i++) {
    const x = a[0] + ux * i * bw, z = a[1] + uz * i * bw;
    if (o.posts) o.posts.push([x, z]);
    else kit.box('paint', [0.07, h + 0.05, 0.07], [x, (h + 0.05) / 2, z], { color: o.postColor ?? 0x8f979e, skip: ['ny'], ao: false, zone: o.zone });
  }
  if (o.collide !== false) kit.collider([Math.min(a[0], b[0]) - 0.1, Math.min(a[1], b[1]) - 0.1], [Math.max(a[0], b[0]) + 0.1, Math.max(a[1], b[1]) + 0.1]);
  return { ry, ux, uz, len };
}
/** Geschlossenes Doppelflügeltor im Zaun (Rahmen + Gitter + Kollision) */
export function gate(kit, a, b, o = {}) {
  const h = o.h ?? 2.2, r = fence(kit, a, b, { ...o, bay: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 });
  if (!r) return;
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, col = o.frame ?? 0x7c858c;
  for (const y of [0.12, h - 0.06]) kit.box('metal', [r.len, 0.06, 0.05], [mx, y, mz], { rotY: r.ry, color: col, ao: false, zone: o.zone });
  for (const t of [0, 0.5, 1]) kit.box('metal', [0.08, h, 0.08], [a[0] + (b[0] - a[0]) * t, h / 2, a[1] + (b[1] - a[1]) * t], { color: col, skip: ['ny'], ao: false, zone: o.zone });
}
/** Mastleuchte (LED), Ausleger in Richtung rotY */
export function lightPole(kit, x, z, o = {}) {
  const h = o.h ?? 8, ry = o.rotY ?? 0, s = Math.sin(ry), c = Math.cos(ry), arm = o.arm ?? 0.9, zone = o.zone;
  kit.cyl('metal', 0.085, h, [x, h / 2, z], { rTop: 0.055, seg: 8, open: true, color: 0x9aa2a8, zone });
  kit.cyl('paint', 0.13, 0.5, [x, 0.25, z], { seg: 8, color: 0x5d646a, zone });
  kit.box('metal', [0.05, 0.05, arm], [x + s * arm / 2, h - 0.05, z + c * arm / 2], { rotY: ry, color: 0x9aa2a8, ao: false, zone });
  const hx = x + s * (arm + 0.25), hz = z + c * (arm + 0.25);
  kit.box('paint', [0.3, 0.1, 0.72], [hx, h - 0.05, hz], { rotY: ry, color: 0x4f565c, ao: false, zone });
  kit.box('glow', [0.24, 0.01, 0.6], [hx, h - 0.105, hz], { rotY: ry, color: 0xe9e6dc, ao: false, zone });
  if (o.collide !== false) kit.collider([x - 0.16, z - 0.16], [x + 0.16, z + 0.16]);
  kit.shadow([x, z], [0.45, 0.45], { zone, y: o.y ?? 0 });
}
/** Überwachungskamera (Bullet) an Punkt [x,y,z], Blickrichtung rotY */
export function cctv(kit, x, y, z, ry, o = {}) {
  const s = Math.sin(ry), c = Math.cos(ry), zone = o.zone;
  const at = (d, dy = 0) => [x + s * d, y + dy, z + c * d];
  kit.box('metal', [0.05, 0.05, 0.22], at(0.11, -0.02), { rotY: ry, color: 0x8f979e, ao: false, zone });
  kit.box('paint', [0.12, 0.12, 0.34], at(0.33), { rotY: ry, color: 0xeef0f1, ao: false, zone });
  kit.box('paint', [0.16, 0.015, 0.4], at(0.36, 0.075), { rotY: ry, color: 0xdfe3e6, ao: false, zone });
  kit.box('paint', [0.08, 0.08, 0.01], at(0.505), { rotY: ry, color: 0x15191d, ao: false, zone });
  if (o.led !== false) kit.leds([{ p: at(0.512, -0.045), c: 0xff2a1a, m: 1, s: 0.008 }], { zone });
}
/** Poller (Stahl, Reflexband) */
export function bollard(kit, x, z, o = {}) {
  const h = o.h ?? 1.0, r = o.r ?? 0.1;
  kit.cyl('paint', r, h, [x, h / 2, z], { seg: 10, color: o.color ?? 0x4a5056, zone: o.zone });
  kit.cyl('paint', r + 0.004, 0.07, [x, h - 0.16, z], { seg: 10, open: true, color: 0xf2f2f2, zone: o.zone });
  if (o.collide !== false) kit.collider([x - r - 0.05, z - r - 0.05], [x + r + 0.05, z + r + 0.05]);
}
/** Schild an einem Pfosten. o: y (Mitte), w, h, style, double, collide */
export function signPost(kit, text, x, z, ry, o = {}) {
  const y = o.y ?? 1.9, h = o.h ?? 0.5, w = o.w ?? 0.9, top = y + h / 2;
  kit.cyl('metal', 0.03, top, [x, top / 2, z], { seg: 6, color: 0x9aa2a8, zone: o.zone });
  kit.sign(text, [x + Math.sin(ry) * 0.045, y, z + Math.cos(ry) * 0.045], ry, { w, h, style: o.style || 'info', zone: o.zone, double: o.double });
  if (o.collide !== false) kit.collider([x - 0.12, z - 0.12], [x + 0.12, z + 0.12]);
}

// ---------------------------------------------------------------------------
// Atlas-Kacheln (Präfix site_), nach Höhe sortiert (Regal-Packung). ~0,75 Mio px²
// ---------------------------------------------------------------------------
const FONT = '"Segoe UI", Arial, sans-serif';
function txt(c, s, x, y, px, col, al = 'center', wt = 700) {
  c.font = `${wt} ${px}px ${FONT}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
function louvre(c, x, y, w, h, step = 6) {
  c.fillStyle = '#353b41'; c.fillRect(x, y, w, h);
  for (let yy = y + 3; yy < y + h - 3; yy += step) { c.fillStyle = '#a3abb1'; c.fillRect(x + 3, yy, w - 6, step / 2); }
  c.strokeStyle = '#2b3035'; c.lineWidth = 2; c.strokeRect(x, y, w, h);
}
function warnTri(c, x, y, s) {
  c.fillStyle = '#111'; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s, y + s * 0.8); c.lineTo(x - s, y + s * 0.8); c.closePath(); c.fill();
  c.fillStyle = '#f5c400'; c.beginPath(); c.moveTo(x, y - s * 0.62); c.lineTo(x + s * 0.7, y + s * 0.6); c.lineTo(x - s * 0.7, y + s * 0.6); c.closePath(); c.fill();
  c.fillStyle = '#111'; c.fillRect(x - s * 0.08, y - s * 0.3, s * 0.16, s * 0.5); c.fillRect(x - s * 0.08, y + s * 0.3, s * 0.16, s * 0.14);
}

export function defineTiles(kit) {
  if (kit.atlas.get('site_plan')) return;   // bereits angelegt
  // Kacheln erst sammeln, dann nach Höhe absteigend anlegen (bessere Regal-Packung im Atlas).
  // ow/oh: Zeichenmaß, falls die Kachel verkleinert abgelegt wird.
  const list = [];
  const T = (n, w, h, f, ow, oh) => list.push([n, w, h, f, ow, oh]);
  // ---- Höhe 64 -------------------------------------------------------------
  T('site_stripes_rw', 256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f4f4' : '#d0202a'; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } });
  T('site_hazard', 256, 64, (c, w, h) => {
    c.fillStyle = '#f5c400'; c.fillRect(0, 0, w, h); c.fillStyle = '#151515';
    for (let x = -h; x < w + h; x += 48) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 24, h); c.lineTo(x + 24 + h, 0); c.lineTo(x + h, 0); c.closePath(); c.fill(); }
  });
  T('site_razor', 256, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = '#c3c9ce'; c.lineWidth = 3;
    for (let i = -1; i < 10; i++) { c.beginPath(); c.ellipse(i * 28 + 14, h / 2, 24, 27, 0.55, 0, Math.PI * 2); c.stroke(); }
  });
  T('site_stop', 128, 64, (c, w, h) => { c.clearRect(0, 0, w, h); txt(c, 'STOP', w / 2, h / 2 + 2, 50, '#f2f2f2', 'center', 800); });
  // ---- Höhe 128 ------------------------------------------------------------
  T('site_fence_mesh', 192, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#c4cacf';
    for (let i = 0; i < 30; i++) c.fillRect(i * w / 30 + 1, 0, 2.3, h);
    c.fillStyle = '#d9dee2';
    for (let j = 0; j < 12; j++) { const y = j * h / 12 + 3; c.fillRect(0, y, w, 1.7); c.fillRect(0, y + 3.2, w, 1.7); }
  });
  T('site_lattice', 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.strokeStyle = '#d3d7da';
    c.lineWidth = 14; c.strokeRect(0, 0, w, h);
    c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h); c.moveTo(w, 0); c.lineTo(0, h); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke();
  });
  T('site_fins', 128, 128, (c, w, h) => {
    c.fillStyle = '#454c53'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) {
      const g = c.createLinearGradient(x, 0, x + 6, 0); g.addColorStop(0, '#a4adb3'); g.addColorStop(0.5, '#848d94'); g.addColorStop(1, '#4b535a');
      c.fillStyle = g; c.fillRect(x, 0, 6, h);
    }
    c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(0, 0, w, 7); c.fillRect(0, h - 7, w, 7);
  });
  T('site_louvre', 128, 128, (c, w, h) => { louvre(c, 0, 0, w, h, 10); });
  T('site_window', 128, 64, (c, w, h) => {
    c.fillStyle = '#c9ced2'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const x = 8 + i * 62, g = c.createLinearGradient(x, 16, x + 54, h - 16);
      g.addColorStop(0, '#6a8296'); g.addColorStop(0.5, '#2c3c4a'); g.addColorStop(1, '#46607a');
      c.fillStyle = g; c.fillRect(x, 16, 54, h - 32);
      c.strokeStyle = '#6d757c'; c.lineWidth = 3; c.strokeRect(x, 16, 54, h - 32);
      c.beginPath(); c.moveTo(x + 27, 16); c.lineTo(x + 27, h - 16); c.stroke();
    }
  }, 256, 128);
  T('site_guard_win', 256, 128, (c, w, h) => {
    c.fillStyle = '#28313b'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#e6e1d3'; c.fillRect(0, 0, w, 16);
    c.fillStyle = '#fff8e0'; c.fillRect(30, 4, 70, 6); c.fillRect(150, 4, 70, 6);
    c.fillStyle = '#7a6650'; c.fillRect(0, 92, w, 12);
    for (const x of [36, 80, 146, 190]) { c.fillStyle = '#0e1114'; c.fillRect(x, 56, 38, 30); c.fillStyle = '#2f80b8'; c.fillRect(x + 3, 59, 32, 22); c.fillStyle = '#6ed0ff'; c.fillRect(x + 6, 63, 12, 6); }
    c.fillStyle = '#16181a'; c.fillRect(118, 66, 22, 34);
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(210,228,240,0.38)'); g.addColorStop(0.5, 'rgba(210,228,240,0.05)'); g.addColorStop(1, 'rgba(210,228,240,0.25)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#59616a'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
    c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke();
  });
  T('site_genset_end', 128, 128, (c, w, h) => {
    c.fillStyle = '#c4c9cd'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#737b82'; c.lineWidth = 2; c.strokeRect(10, 16, 52, 104); c.strokeRect(66, 16, 52, 104);
    c.fillStyle = '#5a6168'; c.fillRect(54, 62, 4, 22); c.fillRect(70, 62, 4, 22);
    for (const x of [20, 46, 82, 108]) c.fillRect(x - 1, 16, 3, 104);
    warnTri(c, 36, 40, 10); c.fillStyle = '#4a5157'; c.fillRect(0, h - 8, w, 8);
  });
  T('site_genset_grille', 128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#5b6268';
    for (let y = 7; y < h - 5; y += 9) c.fillRect(4, y, w - 8, 4);
    c.fillRect(0, 0, w, 5); c.fillRect(0, h - 5, w, 5); c.fillRect(0, 0, 5, h); c.fillRect(w - 5, 0, 5, h); c.fillRect(w / 2 - 2, 0, 4, h);
  });
  T('site_fill_cab', 128, 128, (c, w, h) => {
    c.fillStyle = '#b9bfc4'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#6f777e'; c.lineWidth = 3; c.strokeRect(6, 6, w - 12, h - 12);
    c.fillStyle = '#f5c400'; c.fillRect(14, 16, w - 28, 22); txt(c, 'DIESEL / HVO', w / 2, 27, 13, '#111');
    c.fillStyle = '#20262b'; c.fillRect(26, 48, 76, 46);
    c.fillStyle = '#c9a227'; for (const x of [42, 64, 86]) { c.beginPath(); c.arc(x, 71, 8, 0, 7); c.fill(); }
    c.fillStyle = '#d0202a'; c.fillRect(w - 28, 102, 12, 14); warnTri(c, 30, 108, 9);
  });
  T('site_fan_guard', 128, 128, (c, w, h) => {
    c.fillStyle = '#c5cacd'; c.fillRect(0, 0, w, h);
    c.save(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(w / 2, h / 2, 58, 0, Math.PI * 2); c.fill(); c.restore();
    c.strokeStyle = '#2e3338'; c.lineWidth = 2.6;
    for (let r = 12; r <= 58; r += 9) { c.beginPath(); c.arc(w / 2, h / 2, r, 0, Math.PI * 2); c.stroke(); }
    for (let a = 0; a < 8; a++) { c.beginPath(); c.moveTo(w / 2, h / 2); c.lineTo(w / 2 + Math.cos(a * Math.PI / 4) * 59, h / 2 + Math.sin(a * Math.PI / 4) * 59); c.stroke(); }
    c.fillStyle = '#2e3338'; c.beginPath(); c.arc(w / 2, h / 2, 9, 0, Math.PI * 2); c.fill();
  });
  T('site_pump_panel', 128, 128, (c, w, h) => {
    c.fillStyle = '#d6d9dc'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7d858c'; c.lineWidth = 3; c.strokeRect(4, 4, w - 8, h - 8);
    c.fillStyle = '#0f1a22'; c.fillRect(22, 18, 84, 40); c.fillStyle = '#4fd1ff'; c.fillRect(28, 24, 50, 6); c.fillRect(28, 36, 34, 5); c.fillRect(28, 46, 60, 5);
    const lamp = (x, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, 78, 6, 0, Math.PI * 2); c.fill(); };
    lamp(30, '#2ecc55'); lamp(52, '#2ecc55'); lamp(74, '#f5b400'); lamp(96, '#555');
    c.fillStyle = '#c62828'; c.beginPath(); c.arc(64, 104, 10, 0, Math.PI * 2); c.fill(); c.fillStyle = '#f5c400'; c.fillRect(50, 116, 28, 4);
  });
  T('site_lid', 128, 128, (c, w, h) => {
    c.fillStyle = '#5d6165'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7b8085'; c.lineWidth = 3;
    for (let i = -128; i < 256; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 128, h); c.moveTo(i + 128, 0); c.lineTo(i, h); c.stroke(); }
    c.strokeStyle = '#3c4044'; c.lineWidth = 7; c.strokeRect(3, 3, w - 6, h - 6);
    c.fillStyle = '#3c4044'; c.fillRect(40, 52, 48, 24); txt(c, 'LWL', 64, 64, 16, '#a3a9ae');
  });
  T('site_ev', 64, 128, (c, w, h) => {
    c.fillStyle = '#eef0f1'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f9e5a'; c.fillRect(0, 0, w, 10);
    c.fillStyle = '#10161c'; c.fillRect(12, 18, 40, 26); c.fillStyle = '#3fb8ff'; c.fillRect(15, 21, 34, 6); c.fillRect(15, 31, 22, 4);
    c.fillStyle = '#2f9e5a'; c.beginPath(); c.arc(32, 62, 9, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#eef0f1'; c.beginPath(); c.arc(32, 62, 5, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2b2f33'; c.fillRect(20, 80, 24, 28); c.fillStyle = '#5a5f64'; c.beginPath(); c.arc(32, 94, 7, 0, Math.PI * 2); c.fill();
    txt(c, 'EV', 32, 118, 12, '#2f9e5a');
  });
  T('site_arrow', 64, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h); c.fillStyle = '#f2f2f2'; c.fillRect(24, 46, 16, 78);
    c.beginPath(); c.moveTo(32, 4); c.lineTo(60, 50); c.lineTo(4, 50); c.closePath(); c.fill();
  });
  T('site_coil', 256, 128, (c, w, h) => {
    c.fillStyle = '#8f989f'; c.fillRect(0, 0, w, h);
    for (let x = 6; x < w - 6; x += 3) { c.fillStyle = (x % 2) ? '#bcc4ca' : '#7c858c'; c.fillRect(x, 6, 1.6, h - 12); }
    c.fillStyle = 'rgba(30,50,60,0.22)'; c.fillRect(6, h * 0.55, w - 12, h * 0.45 - 6);
    c.fillStyle = '#cdd2d6'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); c.fillRect(0, 0, 6, h); c.fillRect(w - 6, 0, 6, h);
  });
  T('site_trailer', 256, 64, (c, w, h) => {
    c.fillStyle = '#f1f3f4'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(x, 0, 2, h); }
    c.fillStyle = '#1d6f8a'; c.fillRect(0, 84, w, 10); c.fillStyle = '#7cc3c9'; c.fillRect(0, 97, w, 4);
    c.fillStyle = '#1d6f8a'; c.beginPath(); c.moveTo(40, 84); c.lineTo(110, 30); c.lineTo(140, 30); c.lineTo(70, 84); c.closePath(); c.fill();
    txt(c, 'IT-LOGISTIK', 300, 52, 26, '#1d4f66', 'center', 800);
    c.fillStyle = '#8d959b'; c.fillRect(0, h - 6, w, 6); c.fillRect(0, 0, w, 3);
  }, 512, 128);
  T('site_genset_side', 512, 128, (c, w, h) => {
    c.fillStyle = '#c4c9cd'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) { c.fillStyle = 'rgba(255,255,255,0.32)'; c.fillRect(x, 0, 2, h); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x + 5, 0, 2, h); }
    c.fillStyle = '#4a5157'; c.fillRect(0, h - 9, w, 9); c.fillRect(0, 0, w, 5);
    louvre(c, 28, 18, 124, 86); louvre(c, 444, 18, 46, 46);
    for (const x of [180, 262, 344]) { c.strokeStyle = '#6e767d'; c.lineWidth = 2; c.strokeRect(x, 16, 50, 98); c.fillStyle = '#50575d'; c.fillRect(x + 42, 58, 4, 16); }
    warnTri(c, 418, 92, 12); c.fillStyle = '#d0202a'; c.fillRect(160, 30, 10, 10);
  });
  // ---- Höhe 192 ------------------------------------------------------------
  T('site_pv', 192, 192, (c, w, h) => {
    c.fillStyle = '#c3c8cc'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const x = i * 64 + 2, y = j * 96 + 2, mw = 60, mh = 92, g = c.createLinearGradient(x, y, x + mw, y + mh);
      g.addColorStop(0, '#2a3b60'); g.addColorStop(0.5, '#1a2746'); g.addColorStop(1, '#30466e');
      c.fillStyle = g; c.fillRect(x, y, mw, mh); c.strokeStyle = 'rgba(160,180,210,0.35)'; c.lineWidth = 1;
      for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(x + k * mw / 6, y); c.lineTo(x + k * mw / 6, y + mh); c.stroke(); }
      for (let k = 1; k < 10; k++) { c.beginPath(); c.moveTo(x, y + k * mh / 10); c.lineTo(x + mw, y + k * mh / 10); c.stroke(); }
    }
  });
  // ---- Höhe 256 ------------------------------------------------------------
  T('site_marker', 64, 256, (c, w, h) => {
    c.fillStyle = '#f07a12'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, w, 22);
    c.save(); c.translate(w / 2, 136); c.rotate(-Math.PI / 2); txt(c, 'ACHTUNG GLASFASER', 0, 0, 16, '#111', 'center', 800); c.restore();
    c.fillStyle = '#f4f4f4'; c.fillRect(8, 226, 48, 18); txt(c, 'LWL', 32, 235, 12, '#111');
  });
  T('site_trafo_front', 256, 256, (c, w, h) => {
    c.fillStyle = '#8b949a'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { c.fillStyle = 'rgba(0,0,0,0.08)'; c.fillRect(x, 0, 3, h); }
    c.fillStyle = '#e8e9e6'; c.fillRect(70, 36, 116, 78); c.strokeStyle = '#555'; c.lineWidth = 2; c.strokeRect(70, 36, 116, 78);
    txt(c, '2500 kVA', 128, 50, 15, '#111'); txt(c, '20 / 0,4 kV', 128, 69, 13, '#111', 'center', 600);
    txt(c, 'Dyn5 · ONAN', 128, 86, 11, '#333', 'center', 600); txt(c, 'uk 6 %  ·  50 Hz', 128, 102, 10, '#333', 'center', 600);
    c.fillStyle = '#f5c400'; c.beginPath(); c.moveTo(128, 130); c.lineTo(162, 186); c.lineTo(94, 186); c.closePath(); c.fill();
    c.fillStyle = '#111'; c.beginPath(); c.moveTo(133, 142); c.lineTo(118, 165); c.lineTo(130, 165); c.lineTo(122, 181); c.lineTo(141, 156); c.lineTo(129, 156); c.closePath(); c.fill();
    c.fillStyle = '#20262b'; c.beginPath(); c.arc(40, 72, 18, 0, Math.PI * 2); c.fill(); c.fillStyle = '#f4f4f4'; c.beginPath(); c.arc(40, 72, 14, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#c62828'; c.lineWidth = 2; c.beginPath(); c.moveTo(40, 72); c.lineTo(49, 62); c.stroke();
    c.fillStyle = '#20262b'; c.fillRect(206, 46, 20, 64); c.fillStyle = '#d9a400'; c.fillRect(210, 78, 12, 28);
    c.fillStyle = '#5b636a'; c.fillRect(28, 214, 44, 16); c.fillStyle = '#c9a227'; c.fillRect(194, 214, 34, 12);
  });
  T('site_truck_front', 128, 128, (c, w, h) => {
    c.fillStyle = '#2d4f8f'; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 20, 0, 112); g.addColorStop(0, '#26333f'); g.addColorStop(1, '#4d6577');
    c.fillStyle = g; c.beginPath(); c.moveTo(14, 22); c.lineTo(w - 14, 22); c.lineTo(w - 8, 112); c.lineTo(8, 112); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.16)'; c.beginPath(); c.moveTo(40, 28); c.lineTo(92, 28); c.lineTo(52, 106); c.lineTo(20, 106); c.closePath(); c.fill();
    c.fillStyle = '#23262a'; c.fillRect(48, 136, 160, 74);
    for (let y = 142; y < 206; y += 9) { c.fillStyle = '#5a6066'; c.fillRect(52, y, 152, 4); }
    for (const x of [8, 202]) { c.fillStyle = '#1b1e22'; c.fillRect(x, 212, 46, 24); c.fillStyle = '#eef5ff'; c.fillRect(x + 4, 216, 38, 15); }
    c.fillStyle = '#f2a23a'; c.fillRect(8, 238, 12, 6); c.fillRect(w - 20, 238, 12, 6);
  }, 256, 256);
  T('site_plan', 256, 256, (c, w, h) => {
    c.fillStyle = '#f4f5f2'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1d2b3a'; c.fillRect(0, 0, w, 30); txt(c, 'CAMPUS · A', w / 2, 16, 15, '#ffffff');
    const k = 0.82, X = (x) => 128 + x * k, Y = (z) => 150 + z * k, R = (x0, z0, x1, z1, col) => { c.fillStyle = col; c.fillRect(X(x0), Y(z0), (x1 - x0) * k, (z1 - z0) * k); };
    R(-130, -110, 130, 95, '#cfe3c1');
    for (const r of [[-86, 44, 128, 52], [-86, -86, 128, -78], [-86, -86, -78, 52], [122, -86, 128, 52], [-23.5, 52, -16.5, 95], [-110, 56, -30, 84]]) R(...r, '#a5aaaf');
    R(-60, -74, 60, -46, '#c9c9c4'); R(72, -40, 118, 30, '#c9c9c4'); R(-126, -106, -88, -80, '#b9b3a4');
    R(-64, -36, 64, 36, '#4a6fa5'); txt(c, 'A', X(0), Y(0), 28, '#ffffff');
    c.strokeStyle = '#444'; c.setLineDash([4, 3]); c.lineWidth = 1.5; c.strokeRect(X(-130), Y(-110), 260 * k, 205 * k); c.setLineDash([]);
    c.fillStyle = '#d0202a'; c.beginPath(); c.arc(X(-26), Y(58), 5.5, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#d0202a'; c.lineWidth = 2; c.beginPath(); c.arc(X(-26), Y(58), 9, 0, Math.PI * 2); c.stroke();
    txt(c, 'N ↑', 234, 46, 12, '#1d2b3a');
  });
  list.sort((a, b) => b[2] - a[2]);           // stabil: gleiche Höhe behält die Reihenfolge
  for (const [n, w, h, f, ow, oh] of list) kit.tile(n, w, h, ow ? (c) => { c.scale(w / ow, h / oh); f(c, ow, oh); } : f);
}
