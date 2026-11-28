// =============================================================================
// app.js — Zentrale Anwendung: Renderer, Szene, Spieler, Zonen, Schleife
// =============================================================================
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as L from '../world/layout.js';
import { Kit } from '../world/kit.js';
import { createSkyTexture } from '../world/textures.js';
import { I18n } from './i18n.js';
import { Collision } from './collision.js';
import { Hotspots } from './hotspots.js';

const SETTINGS_KEY = 'brz.settings';

// Reihenfolge der Weltmodule (js/world/<name>.js mit export function build(kit))
export const WORLD_MODULES = [
  'building', 'site', 'mmr', 'corenet', 'electrical', 'cooling', 'hall1', 'heroRack', 'hall2', 'support',
];
// Inhaltsdateien (js/content/<name>.js mit default export {hotspots, tour, quiz, glossary} bzw. diagrams)
export const CONTENT_MODULES = ['net', 'compute', 'power', 'diagrams', 'tourStations', 'uiStrings'];

export class App {
  constructor() {
    this.settings = this._loadSettings();
    this.quality = this._detectQuality();
    this.i18n = new I18n();
    document.documentElement.lang = this.i18n.lang;
    this.time = 0;
    this.collision = new Collision(4);
    this.anchors = JSON.parse(JSON.stringify(L.ANCHORS));
    this.locations = L.DEFAULT_LOCATIONS.slice();
    this.updaters = [];
    this.zones = new Map();
    this.mode = 'walk';            // 'walk' | 'overview'
    this.inXR = false;
    this.content = { hotspots: {}, tour: {}, quiz: [], glossary: {}, diagrams: {}, stations: [], ui: {} };
    this.moduleErrors = [];
    this.telemetry = this._initTelemetry();
    this.listeners = {};
    this.eyeHeight = 1.65;
  }

  // ---------------------------------------------------------------------------
  _loadSettings() {
    const def = { quality: 'auto', audio: true, volume: 0.6, mouse: 'drag', invertY: false, sensitivity: 1.0, markers: true, comfortVignette: true, snapAngle: 30, moveSpeed: 1.0 };
    try { return { ...def, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; } catch (e) { return def; }
  }
  saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings)); } catch (e) { /* egal */ } }
  _detectQuality() {
    const q = this.settings.quality;
    if (q && q !== 'auto') return q;
    const ua = navigator.userAgent || '';
    if (/OculusBrowser|Quest|Pico|Wolvic/i.test(ua)) return 'low';
    if (/Android|iPhone|iPad|Mobile/i.test(ua)) return 'low';
    return 'high';
  }
  isStandalone() { return /OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent || ''); }

  on(ev, fn) { (this.listeners[ev] ||= []).push(fn); }
  emit(ev, ...args) { for (const fn of (this.listeners[ev] || [])) { try { fn(...args); } catch (e) { console.error(e); } } }

  _initTelemetry() {
    return {
      itMW: { h1: 4.62, h2: 8.35 }, facilityMW: 15.2, pue: 1.17,
      gridOk: true, onBattery: false, gensRunning: 0, batteryPct: 100, powerState: 'normal',
      outsideC: 11.5, chwSupplyC: 20.0, chwReturnC: 30.0, freeCoolingPct: 78,
      h1ColdC: 24.1, h1HotC: 38.6, h2LiquidInC: 32.0, h2LiquidOutC: 44.5,
      trafficInTbps: 3.4, trafficOutTbps: 5.1, rps: 1.84e6, packetsLost: 0,
      heatReuseMW: 2.1, alarms: [],
    };
  }

  // ---------------------------------------------------------------------------
  // Initialisierung
  // ---------------------------------------------------------------------------
  async init(progress = () => {}) {
    const low = this.quality === 'low';
    // Renderer
    const canvas = document.getElementById('c');
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, low ? 1 : (this.quality === 'medium' ? 1.25 : 2)));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    this.renderer.xr.enabled = true;
    this.renderer.xr.setReferenceSpaceType('local-floor');
    try { this.renderer.xr.setFoveation(1.0); } catch (e) { /* ältere Versionen */ }

    // Szene
    this.scene = new THREE.Scene();
    this.scene.background = createSkyTexture();
    this.scene.fog = new THREE.Fog(0xc6d3dc, 260, 1500);
    if (!low) {
      const pm = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      this.scene.environmentIntensity = 0.55;
      pm.dispose();
    }
    this.hemi = new THREE.HemisphereLight(0xeef4ff, 0x6f6a60, low ? 2.4 : 1.7);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff1dc, low ? 2.0 : 2.3);
    this.sun.position.set(80, 140, 60);
    this.scene.add(this.sun);
    this.fill = new THREE.DirectionalLight(0xdfe9ff, 0.6);
    this.fill.position.set(-60, 40, -80);
    this.scene.add(this.fill);

    // Spieler
    this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 3000);
    this.rig = new THREE.Group();
    this.rig.name = 'playerRig';
    this.rig.add(this.camera);
    this.camera.position.set(0, this.eyeHeight, 0);
    this.scene.add(this.rig);
    this.pitch = 0;

    this.xrayGroup = new THREE.Group();
    this.xrayGroup.name = 'xray';
    this.xrayGroup.visible = false;
    this.scene.add(this.xrayGroup);

    this.hotspots = new Hotspots(this);
    this.kit = new Kit(this);

    // Inhalte laden
    progress(0.04, 'Inhalte');
    await this._loadContent();

    // Welt bauen
    const n = WORLD_MODULES.length;
    for (let i = 0; i < n; i++) {
      const name = WORLD_MODULES[i];
      progress(0.08 + 0.8 * (i / n), name);
      await new Promise(r => setTimeout(r, 0)); // UI aktualisieren lassen
      await this._buildModule(name);
    }
    progress(0.9, 'finalize');
    this.kit.finalize();
    this.collision.build();
    this.hotspots.build();
    this.i18n.onChange(lang => { this.kit.signAtlas.setLanguage(lang); this.emit('lang', lang); });
    this.kit.signAtlas.setLanguage(this.i18n.lang);

    window.addEventListener('resize', () => this.onResize());
    this.clock = new THREE.Clock();
    this._zoneTimer = 0;
    progress(1, 'done');
  }

  async _loadContent() {
    for (const name of CONTENT_MODULES) {
      try {
        const mod = await import(`../content/${name}.js`);
        const d = mod.default || {};
        if (name === 'diagrams') { Object.assign(this.content.diagrams, d.diagrams || d); continue; }
        if (name === 'tourStations') { this.content.stations = d.stations || d; continue; }
        if (name === 'uiStrings') { Object.assign(this.content.ui, d); continue; }
        if (d.hotspots) Object.assign(this.content.hotspots, d.hotspots);
        if (d.tour) Object.assign(this.content.tour, d.tour);
        if (d.quiz) this.content.quiz.push(...d.quiz);
        if (d.glossary) Object.assign(this.content.glossary, d.glossary);
      } catch (e) {
        console.warn(`[content] ${name} nicht geladen:`, e.message);
        this.moduleErrors.push({ name: 'content/' + name, error: e.message });
      }
    }
  }

  async _buildModule(name) {
    let mod;
    try {
      mod = await import(`../world/${name}.js`);
    } catch (e) {
      console.warn(`[world] Modul ${name} fehlt/fehlerhaft:`, e.message);
      this.moduleErrors.push({ name, error: e.message });
      return;
    }
    if (typeof mod.build !== 'function') return;
    this.kit.currentModule = name;
    this.kit.currentZone = 'interior';
    const t0 = performance.now();
    try {
      await mod.build(this.kit);
    } catch (e) {
      console.error(`[world] Fehler in ${name}.build():`, e);
      this.moduleErrors.push({ name, error: e.message, stack: e.stack });
    }
    const dt = performance.now() - t0;
    if (dt > 50) console.info(`[world] ${name}: ${dt.toFixed(0)} ms`);
  }

  // ---------------------------------------------------------------------------
  // Zonen
  // ---------------------------------------------------------------------------
  zoneGroup(name) {
    let z = this.zones.get(name);
    if (!z) {
      const g = new THREE.Group();
      g.name = 'zone:' + name;
      this.scene.add(g);
      z = { name, group: g, def: L.ZONES[name] || { always: true } };
      this.zones.set(name, z);
    }
    return z.group;
  }
  isZoneVisible(name) {
    const z = this.zones.get(name);
    return z ? z.group.visible : true;
  }
  playerXZ() {
    const p = new THREE.Vector3();
    this.camera.getWorldPosition(p);
    return [p.x, p.z, p.y];
  }
  updateZones(force = false) {
    const [px, pz] = this.playerXZ();
    const outside = !L.insideBuilding(px, pz);
    this.outside = outside;
    const overview = this.mode === 'overview';
    for (const z of this.zones.values()) {
      const d = z.def;
      let vis;
      if (overview) vis = !d.ceiling && !d.outdoorOnly ? true : (d.outdoorOnly && !d.ceiling ? true : false);
      else if (d.always) vis = true;
      else if (d.outdoorOnly) vis = outside;
      else if (d.outdoor) vis = outside || (d.rect ? inRect(px, pz, d.rect, d.margin) : false) || (d.extra ? d.extra.some(r => inRect(px, pz, r, 0)) : false);
      else if (outside) vis = !!d.visibleOutside && distRect(px, pz, d.rect) < 45;
      else vis = inRect(px, pz, d.rect, d.margin);
      if (z.forced !== undefined) vis = z.forced;
      if (z.group.visible !== vis) z.group.visible = vis;
    }
    const room = L.roomAt(px, pz);
    if (room !== this.room) { this.room = room; this.emit('room', room); }
  }
  /** Zone unabhängig von der Position erzwingen (true/false) oder freigeben (undefined) */
  forceZone(name, val) { this.zoneGroup(name); this.zones.get(name).forced = val; this.updateZones(true); }

  // ---------------------------------------------------------------------------
  // Bewegung / Teleport
  // ---------------------------------------------------------------------------
  get yaw() { return this.rig.rotation.y; }
  set yaw(v) { this.rig.rotation.y = v; }

  /** Kopfposition (Welt) */
  headWorld() { const p = new THREE.Vector3(); this.camera.getWorldPosition(p); return p; }

  static yawToward(x, z, tx, tz) { return Math.atan2(-(tx - x), -(tz - z)); }

  /**
   * Teleport (mit Abblende). pos=[x,z], look=[x,z] oder [x,y,z] oder Zahl (Yaw).
   */
  teleport(pos, look, opts = {}) {
    const doIt = () => {
      let [x, z] = pos;
      [x, z] = this.collision.resolve(x, z, 0.25);
      let yawT = this.yaw;
      if (typeof look === 'number') yawT = look;
      else if (Array.isArray(look)) {
        const lx = look[0], lz = look.length === 3 ? look[2] : look[1];
        yawT = App.yawToward(x, z, lx, lz);
      }
      if (this.inXR) {
        // Kopf-Offset im Rig berücksichtigen
        const cl = this.camera.position;
        const headLocalYaw = new THREE.Euler().setFromQuaternion(this.camera.quaternion, 'YXZ').y;
        const ry = yawT - headLocalYaw;
        this.rig.rotation.set(0, ry, 0);
        const ox = cl.x * Math.cos(ry) + cl.z * Math.sin(ry);
        const oz = -cl.x * Math.sin(ry) + cl.z * Math.cos(ry);
        this.rig.position.set(x - ox, 0, z - oz);
      } else {
        this.rig.position.set(x, 0, z);
        this.rig.rotation.set(0, yawT, 0);
        if (Array.isArray(look) && look.length === 3) {
          const dy = look[1] - this.eyeHeight;
          const dist = Math.hypot(look[0] - x, look[2] - z);
          this.pitch = Math.max(-1.2, Math.min(1.2, Math.atan2(dy, dist)));
        } else this.pitch = opts.pitch ?? 0;
        this.camera.rotation.set(this.pitch, 0, 0);
      }
      this.updateZones(true);
      this.emit('teleport', pos);
    };
    if (opts.instant) { doIt(); return Promise.resolve(); }
    return this.fade(doIt);
  }
  /** Abblenden -> Aktion -> Aufblenden */
  fade(action) {
    return new Promise(resolve => {
      const f = this.fader;
      if (!f) { action(); resolve(); return; }
      f.to(1, 0.18).then(() => { action(); return f.to(0, 0.3); }).then(resolve);
    });
  }

  onResize() {
    if (this.inXR) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.emit('resize');
  }

  // ---------------------------------------------------------------------------
  // Schleife
  // ---------------------------------------------------------------------------
  start() {
    this.renderer.setAnimationLoop((t, frame) => this.frame(t, frame));
  }
  frame(t, xrFrame) {
    const dt = Math.min(0.1, this.clock.getDelta());
    if (!this.inXR && (this._lastW !== window.innerWidth || this._lastH !== window.innerHeight)) {
      this._lastW = window.innerWidth; this._lastH = window.innerHeight;
      if (this._lastW > 0 && this._lastH > 0) this.onResize();
    }
    this.time += dt;
    this.kit.timeUniform.value = this.time;
    this.emit('preupdate', dt, xrFrame);
    this._zoneTimer += dt;
    if (this._zoneTimer > 0.2) { this._zoneTimer = 0; this.updateZones(); }
    for (const u of this.updaters) {
      if (u.zone && !this.isZoneVisible(u.zone)) continue;
      try { u.fn(dt, this.time, this); } catch (e) { console.error(e); u.zone = '__disabled__'; }
    }
    this.hotspots.update(dt);
    this.emit('update', dt, xrFrame);
    const cam = this.mode === 'overview' && this.overviewCamera ? this.overviewCamera : this.camera;
    this.renderer.render(this.scene, cam);
    this.emit('postrender', dt);
  }
}

function inRect(x, z, r, m = 0) {
  return x >= r[0] - m && x <= r[2] + m && z >= r[1] - m && z <= r[3] + m;
}
function distRect(x, z, r) {
  const dx = Math.max(r[0] - x, 0, x - r[2]), dz = Math.max(r[1] - z, 0, z - r[3]);
  return Math.hypot(dx, dz);
}
