// =============================================================================
// tools/video/director.js — nimmt eine Kamerafahrt durch das Rechenzentrum Bild für Bild auf.
// Feste Zeitschritte (z. B. 1/60 s) statt Echtzeit: Das Video läuft immer flüssig, egal wie schnell
// der Rechner rendert. Jedes Bild wird mit Einblendungen auf eine 2D-Leinwand kopiert, als JPEG
// kodiert und an tools/video/capture-server.mjs geschickt.
//
// Ein Plan (z. B. tools/video/wip-x.js) liefert: duration, shots[], overlay(ctx, T, W, H, d).
// Shot: { t0, dur, cam: [[x,y,z]…], look: [[x,y,z]…], fov: [a,b], ease, mode: 'walk'|'overview',
//         sims: { air, water, xray, net }, enter(app), during(app, u, t) }
// =============================================================================
import * as THREE from 'three';

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const curve = (pts) => new THREE.CatmullRomCurve3((pts.length > 1 ? pts : [pts[0], pts[0]]).map(V3), false, 'centripetal');

export class Director {
  constructor(app, plan, o = {}) {
    this.app = app;
    this.plan = plan;
    this.W = o.width || 1920;
    this.H = o.height || 1080;
    this.fps = o.fps || 60;
    this.server = o.server || 'http://127.0.0.1:8790';
    this.quality = o.jpeg ?? 0.93;
    this.shots = plan.shots.map((s) => ({ ...s, camC: curve(s.cam), lookC: curve(s.look) }));
    this.cv = document.createElement('canvas');
    this.cv.width = this.W; this.cv.height = this.H;
    this.ctx = this.cv.getContext('2d');
    this.cur = null;
    this.progress = { frame: 0, total: Math.round(plan.duration * this.fps), done: false, error: null };
  }

  /** Bühne vorbereiten: eigene Schleife, feste Auflösung, Eingabe und Info-Punkte aus. */
  stage() {
    const app = this.app;
    if (this._staged) return;
    this._staged = true;
    app.renderer.setAnimationLoop(null);
    app.renderer.setPixelRatio(1);
    app.renderer.setSize(this.W, this.H, false);
    app.onResize = () => {};
    if (app.input) app.input.update = () => {};
    app.rig.position.set(0, 0, 0);
    app.rig.rotation.set(0, 0, 0);
    app.camera.aspect = this.W / this.H;
    app.camera.near = 0.05;
    app.camera.updateProjectionMatrix();
    if (app.hotspots.mesh) app.hotspots.mesh.visible = false;
    if (app.hotspots.outline) app.hotspots.outline.visible = false;
    if (app.hero && app.hero.closeAll) app.hero.closeAll();
    if (this.plan.setup) this.plan.setup(app);
  }

  shotAt(T) {
    for (const s of this.shots) if (T >= s.t0 && T < s.t0 + s.dur) return s;
    return this.shots[this.shots.length - 1];
  }

  /** Kamerapose zur Zeit T (Sekunden) */
  pose(T) {
    const s = this.shotAt(T);
    const u = clamp01((T - s.t0) / s.dur);
    const e = s.ease === 'linear' ? u : 0.2 * u + 0.8 * (u * u * (3 - 2 * u));
    const f0 = s.fov ? s.fov[0] : 55, f1 = s.fov ? (s.fov[1] ?? s.fov[0]) : 55;
    return { s, u, p: s.camC.getPoint(e), l: s.lookC.getPoint(e), fov: f0 + (f1 - f0) * e };
  }

  enter(s) {
    const app = this.app;
    app.mode = s.mode === 'overview' ? 'overview' : 'walk';
    app.scene.fog.far = app.mode === 'overview' ? 6000 : 1500;
    const want = { xray: false, air: false, water: false, net: false, ...(s.sims || {}) };
    if (app.sims) for (const k of Object.keys(want)) if (app.sims.isOn(k) !== want[k]) app.sims.set(k, want[k]);
    if (s.enter) s.enter(app, this);
  }

  /** Welt um dt weiterlaufen lassen und rendern (wie App.frame, aber ohne Eingabe) */
  step(dt) {
    const app = this.app;
    app.time += dt;
    app.kit.timeUniform.value = app.time;
    app.updateZones(true);
    for (const u of app.updaters) {
      if (u.zone && !app.isZoneVisible(u.zone)) continue;
      try { u.fn(dt, app.time, app); } catch (e) { console.error(e); }
    }
    app.hotspots.update(dt);
    app.emit('update', dt);
    if (app.hotspots.mesh) app.hotspots.mesh.visible = false;
    if (app.hotspots.outline) app.hotspots.outline.visible = false;
    app.renderer.render(app.scene, app.camera);
  }

  /** Zeit T darstellen (Kamera setzen, Welt um dt weiter) */
  show(T, dt) {
    const app = this.app;
    const { s, u, p, l, fov } = this.pose(T);
    if (s !== this.cur) { this.cur = s; this.enter(s); }
    if (s.during) s.during(app, u, T - s.t0, this);
    app.camera.position.copy(p);
    app.camera.up.set(0, 1, 0);
    app.camera.lookAt(l);
    if (s.roll) app.camera.rotateZ(s.roll * (1 - u));
    app.camera.fov = fov;
    app.camera.updateProjectionMatrix();
    this.step(dt);
  }

  composite(T) {
    const c = this.ctx;
    c.drawImage(this.app.renderer.domElement, 0, 0, this.W, this.H);
    if (this.plan.overlay) this.plan.overlay(c, T, this.W, this.H, this);
  }

  /** Einzelbild zur Kontrolle (ohne Speichern): läuft „warm“ ab T − warm Sekunden */
  preview(T, warm = 0.5) {
    this.stage();
    const dt = 1 / this.fps;
    for (let t = Math.max(0, T - warm); t < T; t += dt) this.show(t, dt);
    this.show(T, dt);
    this.composite(T);
    return this.cv;
  }

  /** Ganze Aufnahme; Fortschritt in this.progress */
  async record(from = 0, to = this.progress.total) {
    this.stage();
    const dt = 1 / this.fps;
    const inflight = new Set();
    try {
      for (let i = from; i < to; i++) {
        const T = i / this.fps;
        this.show(T, dt);
        this.composite(T);
        const blob = await new Promise((r) => this.cv.toBlob(r, 'image/jpeg', this.quality));
        const p = fetch(`${this.server}/frame?i=${i}`, { method: 'POST', body: blob })
          .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); })
          .finally(() => inflight.delete(p));
        inflight.add(p);
        if (inflight.size >= 6) await Promise.race(inflight);
        this.progress.frame = i + 1;
      }
      await Promise.all(inflight);
      this.progress.done = true;
    } catch (e) {
      this.progress.error = String(e);
      throw e;
    }
  }
}
