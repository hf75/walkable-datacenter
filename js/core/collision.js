// collision.js — einfache 2D-Kollision (Grundriss) mit räumlichem Raster
// Spieler = Kreis (Radius r). Hindernisse = achsparallele Rechtecke.
// Zusätzlich: Wand-Boxen in 3D für Sichtlinien-Prüfung (Hotspots hinter Wänden).

export class Collision {
  constructor(cell = 4) {
    this.cell = cell;
    this.boxes = [];        // [x0,z0,x1,z1]
    this.walls = [];        // [x0,y0,z0,x1,y1,z1] für Sichtlinien
    this.grid = new Map();
    this.bounds = { x0: -128, x1: 128, z0: -108, z1: 93 };
    this.dirty = true;
  }
  addBox(x0, z0, x1, z1) {
    if (![x0, z0, x1, z1].every(Number.isFinite)) return;
    if (x1 - x0 < 1e-3 || z1 - z0 < 1e-3) return;
    this.boxes.push([x0, z0, x1, z1]);
    this.dirty = true;
  }
  addWall(x0, y0, z0, x1, y1, z1) { this.walls.push([x0, y0, z0, x1, y1, z1]); }

  _key(ix, iz) { return ix * 73856093 ^ iz * 19349663; }
  build() {
    this.grid.clear();
    const c = this.cell;
    this.boxes.forEach((b, i) => {
      const ix0 = Math.floor(b[0] / c), ix1 = Math.floor(b[2] / c);
      const iz0 = Math.floor(b[1] / c), iz1 = Math.floor(b[3] / c);
      for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) {
        const k = this._key(ix, iz);
        let arr = this.grid.get(k);
        if (!arr) { arr = []; this.grid.set(k, arr); }
        arr.push(i);
      }
    });
    this.dirty = false;
  }
  _near(x, z, r) {
    if (this.dirty) this.build();
    const c = this.cell, out = new Set();
    const ix0 = Math.floor((x - r) / c), ix1 = Math.floor((x + r) / c);
    const iz0 = Math.floor((z - r) / c), iz1 = Math.floor((z + r) / c);
    for (let ix = ix0; ix <= ix1; ix++) for (let iz = iz0; iz <= iz1; iz++) {
      const arr = this.grid.get(this._key(ix, iz));
      if (arr) for (const i of arr) out.add(i);
    }
    return out;
  }
  blocked(x, z, r = 0.25) {
    const B = this.bounds;
    if (x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) return true;
    for (const i of this._near(x, z, r)) {
      const b = this.boxes[i];
      const cx = Math.max(b[0], Math.min(x, b[2])), cz = Math.max(b[1], Math.min(z, b[3]));
      const dx = x - cx, dz = z - cz;
      if (dx * dx + dz * dz < r * r) return true;
    }
    return false;
  }
  /** Schiebt einen Kreis aus allen Hindernissen heraus. Gibt [x,z] zurück. */
  resolve(x, z, r = 0.25) {
    for (let it = 0; it < 4; it++) {
      let moved = false;
      for (const i of this._near(x, z, r)) {
        const b = this.boxes[i];
        const inside = x > b[0] && x < b[2] && z > b[1] && z < b[3];
        if (inside) {
          const dl = x - b[0], dr = b[2] - x, dt = z - b[1], db = b[3] - z;
          const m = Math.min(dl, dr, dt, db);
          if (m === dl) x = b[0] - r; else if (m === dr) x = b[2] + r; else if (m === dt) z = b[1] - r; else z = b[3] + r;
          moved = true; continue;
        }
        const cx = Math.max(b[0], Math.min(x, b[2])), cz = Math.max(b[1], Math.min(z, b[3]));
        const dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz;
        if (d2 < r * r && d2 > 1e-12) {
          const d = Math.sqrt(d2), push = (r - d) / d;
          x += dx * push; z += dz * push; moved = true;
        }
      }
      if (!moved) break;
    }
    const B = this.bounds;
    x = Math.max(B.x0 + r, Math.min(B.x1 - r, x));
    z = Math.max(B.z0 + r, Math.min(B.z1 - r, z));
    return [x, z];
  }
  /** Bewegung mit Gleiten an Hindernissen */
  move(x, z, dx, dz, r = 0.25) {
    // in kleinen Schritten, damit man nicht durch dünne Wände tunnelt
    const dist = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.ceil(dist / (r * 0.8)));
    for (let s = 0; s < steps; s++) {
      [x, z] = this.resolve(x + dx / steps, z + dz / steps, r);
    }
    return [x, z];
  }
  /** Abstand entlang des Strahls bis zur ersten Wand (oder Infinity) */
  rayWalls(ox, oy, oz, dx, dy, dz, maxD = 200) {
    let best = maxD;
    for (const w of this.walls) {
      const t = rayAabb(ox, oy, oz, dx, dy, dz, w);
      if (t !== null && t < best) best = t;
    }
    return best;
  }
}

/** Strahl-Box-Schnitt (Slab-Methode). Gibt Distanz oder null. */
export function rayAabb(ox, oy, oz, dx, dy, dz, b) {
  let tmin = -Infinity, tmax = Infinity;
  const o = [ox, oy, oz], d = [dx, dy, dz], lo = [b[0], b[1], b[2]], hi = [b[3], b[4], b[5]];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      if (o[i] < lo[i] || o[i] > hi[i]) return null;
    } else {
      let t1 = (lo[i] - o[i]) / d[i], t2 = (hi[i] - o[i]) / d[i];
      if (t1 > t2) { const tt = t1; t1 = t2; t2 = tt; }
      tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
      if (tmin > tmax) return null;
    }
  }
  if (tmax < 0) return null;
  return tmin >= 0 ? tmin : 0;
}
