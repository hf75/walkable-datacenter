// =============================================================================
// bakes.js — lädt gebackene Lightmaps (Blender Cycles) und wendet sie an.
// bakes/lightmaps.json beschreibt Gruppen (meist = Zone): Lightmap-Datei (KTX2 oder PNG),
// UV1-Daten je Mesh (pro Dreiecksecke, Reihenfolge = Indexpuffer) und Belichtung.
// Gebackene Flächen nutzen MeshBasicMaterial (Albedo × Lightmap) -> kein Echtzeitlicht nötig.
// =============================================================================
import * as THREE from 'three';

// Gebackenes Licht global an/aus. Während an Geometrie und Texturen gearbeitet wird: false
// (die Lightmaps würden sonst nicht mehr passen). Nach dem Neu-Backen wieder auf true setzen.
// Zum Vergleich jederzeit per URL erzwingbar: ?baked=1 (an) bzw. ?baked=0 (aus).
export const BAKED_LIGHTING_ENABLED = false;

const BASE = 'bakes/';
const TRANSCODER = 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/basis/';
const REFLECT = { metal: 0.16, epoxy: 0.07, terrazzo: 0.09, plastic: 0.05 };

export class Bakes {
  constructor(app) {
    this.app = app;
    this.manifest = null;
    this.state = new Map();        // Gruppe -> 'loading' | 'done' | 'error'
    this.targets = new Map();      // Gruppe -> [Mesh]
    this.materials = new Map();
    this.brightness = app.settings.bakeBrightness ?? 1.0;
    // abschaltbar in den Einstellungen oder per URL ?baked=0 (z. B. zum Vergleich auf der Quest)
    const q = new URLSearchParams(location.search).get('baked');
    this.enabled = q === '1' || (q !== '0' && BAKED_LIGHTING_ENABLED && app.settings.baked !== false);
  }

  async init() {
    if (!this.enabled) return false;
    try {
      const r = await fetch(BASE + 'lightmaps.json', { cache: 'no-cache' });
      if (!r.ok) return false;
      this.manifest = await r.json();
    } catch (e) { return false; }
    const index = new Map();
    for (const [g, info] of Object.entries(this.manifest.groups || {})) {
      if (!info.file) continue;
      for (const [key, m] of Object.entries(info.meshes || {})) index.set(key, { group: g, ...m });
    }
    this.index = index;
    this.app.scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh) return;
      const m = index.get(o.name);
      if (!m) return;
      if (!this.targets.has(m.group)) this.targets.set(m.group, []);
      this.targets.get(m.group).push(o);
    });
    this.app.on('update', () => this._tick());
    this._tick(true);
    return this.targets.size > 0;
  }

  _ktx2() {
    if (!this._ktxPromise) {
      this._ktxPromise = import('three/addons/loaders/KTX2Loader.js').then(({ KTX2Loader }) => {
        const l = new KTX2Loader().setTranscoderPath(TRANSCODER);
        l.detectSupport(this.app.renderer);
        return l;
      });
    }
    return this._ktxPromise;
  }

  /** Gruppen laden, sobald eines ihrer Meshes sichtbar wird (spart Speicher auf der Quest). */
  _tick(force) {
    this._acc = (this._acc || 0) + 1;
    if (!force && this._acc % 15) return;
    for (const [g, meshes] of this.targets) {
      if (this.state.has(g)) continue;
      if (meshes.some((m) => isShown(m))) this.loadGroup(g);
    }
  }

  async loadGroup(g) {
    this.state.set(g, 'loading');
    const info = this.manifest.groups[g];
    try {
      const [buf, tex] = await Promise.all([
        fetch(BASE + `${g}.uv1.bin`).then((r) => { if (!r.ok) throw new Error('uv1 ' + r.status); return r.arrayBuffer(); }),
        this._loadTexture(info.file),
      ]);
      tex.channel = 1;
      tex.flipY = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, this.app.renderer.capabilities.getMaxAnisotropy());
      tex.needsUpdate = true;
      for (const mesh of this.targets.get(g) || []) this._apply(mesh, buf, tex, info, g);
      this.state.set(g, 'done');
      if (info.outdoor) this._hideBlobShadows();
    } catch (e) {
      console.warn('[bakes] Gruppe', g, e);
      this.state.set(g, 'error');
    }
  }

  async _loadTexture(file) {
    if (file.endsWith('.ktx2')) {
      const l = await this._ktx2();
      return await l.loadAsync(BASE + file);
    }
    return await new THREE.TextureLoader().loadAsync(BASE + file);
  }

  _apply(mesh, buf, tex, ginfo, g) {
    const info = this.index.get(mesh.name);
    const geo = mesh.geometry;
    if (!geo.index || geo.index.count !== info.icount || geo.attributes.position.count !== info.vcount) {
      console.warn('[bakes] Geometrie passt nicht zur Lightmap (bitte neu backen):', mesh.name);
      return;
    }
    const ng = geo.toNonIndexed();
    const uv = new Uint16Array(buf, info.offset, info.count * 2);
    ng.setAttribute('uv1', new THREE.BufferAttribute(uv, 2, true));
    ng.computeBoundingSphere(); ng.computeBoundingBox();
    mesh.geometry = ng;
    geo.dispose();
    mesh.userData.origMaterial = mesh.material;
    mesh.material = this._material(mesh.material, tex, ginfo, g);
  }

  _intensity(ginfo) {
    return ginfo.scale * ginfo.mul * Math.PI * this.brightness * (ginfo.outdoor ? 1.0 : 1.0);
  }

  _material(orig, tex, ginfo, g) {
    const key = orig.uuid + '|' + g;
    let m = this.materials.get(key);
    if (m) return m;
    m = new THREE.MeshBasicMaterial({
      map: orig.map || null, vertexColors: true, lightMap: tex, lightMapIntensity: this._intensity(ginfo),
      side: orig.side, alphaTest: orig.alphaTest || 0, transparent: false,
    });
    m.name = (orig.name || 'mat') + '+lm';
    m.userData.ginfo = ginfo;
    const refl = REFLECT[orig.name];
    if (refl && this.app.scene.environment && this.app.quality !== 'low') {
      m.envMap = this.app.scene.environment;
      m.combine = THREE.MixOperation;
      m.reflectivity = refl;
    }
    this.materials.set(key, m);
    return m;
  }

  setBrightness(v) {
    this.brightness = v;
    for (const m of this.materials.values()) m.lightMapIntensity = this._intensity(m.userData.ginfo);
  }

  _hideBlobShadows() {
    this.app.scene.traverse((o) => { if (o.isMesh && o.material && o.material.name === 'shadow') o.visible = false; });
  }
}

function isShown(o) {
  for (let p = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}
