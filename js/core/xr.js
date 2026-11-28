// xr.js — WebXR (Meta Quest 3): Sitzung, Controller, Gehen, Snap-Turn, Teleport-Bogen,
// Auswahlstrahl für Hotspots und VR-Panels, Abblenden, Kopf-in-Wand-Schutz
import * as THREE from 'three';
import { VRUI } from './vrui.js';

const UP = new THREE.Vector3(0, 1, 0);

export class XR {
  constructor(app) {
    this.app = app;
    this.renderer = app.renderer;
    this.session = null;
    this.ctrl = [];
    this.snapArmed = true;
    this.tele = { active: false, valid: false, point: new THREE.Vector3() };
    this.fadeOp = 0; this.fadeTarget = 0; this.fadeResolve = null; this.fadeSpeed = 6;
    this.wallFade = 0;
    this.renderer.xr.addEventListener('sessionstart', () => this._onStart());
    this.renderer.xr.addEventListener('sessionend', () => this._onEnd());
    app.on('preupdate', (dt, frame) => { if (app.inXR) this.update(dt, frame); });
    this._buildVisuals();
  }

  async isSupported() {
    try { return !!(navigator.xr && await navigator.xr.isSessionSupported('immersive-vr')); } catch (e) { return false; }
  }

  async enter() {
    if (!navigator.xr) { this.app.ui?.toast(this.app.ui.s('vrNotAvailable'), 'warn', 7000); return; }
    try {
      const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'] });
      this.renderer.xr.setFramebufferScaleFactor(this.app.isStandalone() ? 1.0 : 1.0);
      await this.renderer.xr.setSession(session);
      this.session = session;
    } catch (e) {
      console.error('[xr]', e);
      this.app.ui?.toast('VR: ' + e.message, 'danger', 7000);
    }
  }
  exit() { this.session?.end(); }

  // ---------------------------------------------------------------------------
  _buildVisuals() {
    // Abblend-Kugel am Kopf
    const fm = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, side: THREE.BackSide, depthTest: false, depthWrite: false });
    this.fadeSphere = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 12), fm);
    this.fadeSphere.renderOrder = 999;
    this.fadeSphere.visible = false;
    this.app.camera.add(this.fadeSphere);
    // Teleport-Bogen
    const N = 48;
    this.arcPos = new Float32Array(N * 3);
    const ag = new THREE.BufferGeometry();
    ag.setAttribute('position', new THREE.BufferAttribute(this.arcPos, 3));
    this.arc = new THREE.Line(ag, new THREE.LineBasicMaterial({ color: 0x5fd4ff, transparent: true, opacity: 0.9 }));
    this.arc.frustumCulled = false; this.arc.visible = false; this.arcN = N;
    this.app.scene.add(this.arc);
    const rg = new THREE.RingGeometry(0.22, 0.3, 32); rg.rotateX(-Math.PI / 2);
    this.teleMarker = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: 0x5fd4ff, transparent: true, opacity: 0.85, depthWrite: false }));
    this.teleMarker.visible = false;
    this.app.scene.add(this.teleMarker);
  }

  _makeController(i) {
    const app = this.app, r = this.renderer;
    const ray = r.xr.getController(i), grip = r.xr.getControllerGrip(i);
    app.rig.add(ray); app.rig.add(grip);
    // einfaches Controller-Modell
    const body = new THREE.Group();
    const m1 = new THREE.MeshStandardMaterial({ color: 0x23272c, roughness: 0.5, metalness: 0.2 });
    const m2 = new THREE.MeshStandardMaterial({ color: 0x5fd4ff, emissive: 0x2a8ab0, roughness: 0.4 });
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.11, 12), m1);
    handle.rotation.x = -Math.PI / 2 + 0.5; handle.position.set(0, -0.02, 0.04);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.006, 8, 24), m2);
    ring.rotation.x = Math.PI / 2 - 0.3; ring.position.set(0, 0.01, -0.02);
    body.add(handle, ring);
    grip.add(body);
    // Strahl
    const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
    const line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
    line.scale.z = 3;
    ray.add(line);
    const cursor = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshBasicMaterial({ color: 0x5fd4ff, depthTest: false }));
    cursor.renderOrder = 998; cursor.visible = false;
    app.scene.add(cursor);
    const c = { i, ray, grip, line, cursor, src: null, hand: '', prev: [], hover: null, panelHit: null };
    ray.addEventListener('connected', (e) => { c.src = e.data; c.hand = e.data.handedness; line.visible = e.data.targetRayMode !== 'gaze'; });
    ray.addEventListener('disconnected', () => { c.src = null; });
    return c;
  }

  _onStart() {
    const app = this.app;
    app.inXR = true;
    if (!this.ctrl.length) { this.ctrl.push(this._makeController(0), this._makeController(1)); }
    // Desktop-Kamera-Offset zurücksetzen (XR liefert Kopfpose)
    app.camera.position.set(0, 0, 0);
    app.camera.rotation.set(0, 0, 0);
    // Rig so drehen, dass die Blickrichtung erhalten bleibt
    this.fadeSphere.visible = true;
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('tourCard').classList.add('hidden');
    app.ui?.closeInfo();
    app.ui?.closeMenu();
    if (app.hotspots.uniforms) app.hotspots.uniforms.uScale.value = 1.25;
    this.desktopFader = app.fader;
    app.fader = { to: (op, dur) => this.fadeTo(op, dur) };
    if (!app.vrui) app.vrui = new VRUI(app);
    app.vrui.onEnterXR();
    if (app.tour?.active) app.tour.render();
    app.audio?.unlock();
  }
  _onEnd() {
    const app = this.app;
    app.inXR = false;
    this.session = null;
    app.camera.position.set(0, app.eyeHeight, 0);
    app.pitch = 0;
    app.camera.rotation.set(0, 0, 0);
    app.rig.position.y = 0;
    this.fadeSphere.visible = false;
    this.arc.visible = false; this.teleMarker.visible = false;
    for (const c of this.ctrl) c.cursor.visible = false;
    document.getElementById('hud').classList.remove('hidden');
    if (this.desktopFader) app.fader = this.desktopFader;
    if (app.hotspots.uniforms) app.hotspots.uniforms.uScale.value = 1;
    app.vrui?.onExitXR();
    if (app.tour?.active) app.tour.render();
    app.onResize();
  }

  fadeTo(op, dur) {
    return new Promise(res => { this.fadeTarget = op; this.fadeSpeed = 1 / Math.max(0.05, dur); this.fadeResolve = res; });
  }

  // ---------------------------------------------------------------------------
  update(dt) {
    const app = this.app;
    // Abblenden
    if (this.fadeOp !== this.fadeTarget) {
      const s = this.fadeSpeed * dt;
      this.fadeOp = this.fadeTarget > this.fadeOp ? Math.min(this.fadeTarget, this.fadeOp + s) : Math.max(this.fadeTarget, this.fadeOp - s);
      if (this.fadeOp === this.fadeTarget && this.fadeResolve) { const r = this.fadeResolve; this.fadeResolve = null; r(); }
    } else if (this.fadeResolve) { const r = this.fadeResolve; this.fadeResolve = null; r(); }
    // Kopf in Wand?
    const head = app.headWorld();
    const inWall = app.collision.blocked(head.x, head.z, 0.06);
    this.wallFade += ((inWall ? 0.92 : 0) - this.wallFade) * Math.min(1, dt * 8);
    this.fadeSphere.material.opacity = Math.max(this.fadeOp, this.wallFade);

    let teleCtrl = null;
    for (const c of this.ctrl) {
      if (!c.src || !c.src.gamepad) { c.cursor.visible = false; continue; }
      const gp = c.src.gamepad;
      const btn = (k) => !!(gp.buttons[k] && gp.buttons[k].pressed);
      const pressed = (k) => btn(k) && !c.prev[k];
      const ax = gp.axes.length >= 4 ? gp.axes[2] : (gp.axes[0] || 0);
      const ay = gp.axes.length >= 4 ? gp.axes[3] : (gp.axes[1] || 0);
      // Strahl berechnen
      const origin = new THREE.Vector3(), dir = new THREE.Vector3(0, 0, -1);
      c.ray.getWorldPosition(origin);
      dir.applyQuaternion(c.ray.getWorldQuaternion(new THREE.Quaternion())).normalize();
      const ray = new THREE.Ray(origin, dir);
      // 1) Panels, 2) Hotspots
      let hitDist = 3;
      const ph = app.vrui ? app.vrui.raycast(ray) : null;
      c.panelHit = ph;
      if (ph) { hitDist = ph.dist; app.vrui.hover(c.i, ph); }
      else app.vrui?.hover(c.i, null);
      let hh = null;
      if (!ph) {
        const hit = app.hotspots.pick(ray, 30);
        if (hit) { hh = hit.h; hitDist = hit.dist; }
      }
      if (hh !== c.hover) {
        c.hover = hh;
        if (hh) { try { gp.hapticActuators?.[0]?.pulse?.(0.25, 18); } catch (e) { /* egal */ } }
      }
      c.line.scale.z = hitDist;
      if (ph || hh) { c.cursor.position.copy(origin).addScaledVector(dir, hitDist); c.cursor.visible = true; }
      else c.cursor.visible = false;

      // Auswahl (Trigger)
      if (pressed(0)) {
        if (ph) app.vrui.click(ph);
        else if (hh) { app.openHotspot(hh); app.audio?.click(); }
      }
      // Tasten
      if (c.hand === 'left') {
        if (pressed(4)) app.vrui?.toggleMenu();
        if (pressed(5)) app.vrui?.closeTop();
        // Gehen
        const dead = 0.18;
        if (Math.abs(ax) > dead || Math.abs(ay) > dead) {
          const camQ = app.camera.getWorldQuaternion(new THREE.Quaternion());
          const yaw = new THREE.Euler().setFromQuaternion(camQ, 'YXZ').y;
          const sp = 1.9 * (btn(3) ? 2.2 : 1) * (app.settings.moveSpeed || 1);
          const fx = ax, fz = ay;
          const mx = (fx * Math.cos(yaw) + fz * Math.sin(yaw)) * sp * dt;
          const mz = (-fx * Math.sin(yaw) + fz * Math.cos(yaw)) * sp * dt;
          const [nx, nz] = app.collision.move(head.x, head.z, mx, mz, 0.22);
          app.rig.position.x += nx - head.x;
          app.rig.position.z += nz - head.z;
        }
      } else {
        if (pressed(4)) app.tour?.active ? app.tour.next() : app.vrui?.toggleMenu();
        if (pressed(5)) app.tour?.active && app.tour.prev();
        if (ph && Math.abs(ay) > 0.3) {
          app.vrui.scroll(ph, ay * dt * 900);
        } else {
          // Snap-Turn
          if (Math.abs(ax) > 0.7 && this.snapArmed && !this.tele.active) {
            this.snapArmed = false;
            this.snapTurn(-Math.sign(ax) * THREE.MathUtils.degToRad(app.settings.snapAngle || 30));
          }
          if (Math.abs(ax) < 0.3) this.snapArmed = true;
          // Teleport zielen
          if (ay < -0.6) { teleCtrl = c; }
        }
      }
      c.prev = gp.buttons.map(b => b.pressed);
    }
    // Teleport-Bogen
    if (teleCtrl) {
      this.tele.active = true;
      this._updateArc(teleCtrl);
    } else if (this.tele.active) {
      this.tele.active = false;
      this.arc.visible = false; this.teleMarker.visible = false;
      if (this.tele.valid) {
        const p = this.tele.point;
        const yaw = app.camera.getWorldQuaternion(new THREE.Quaternion());
        const y = new THREE.Euler().setFromQuaternion(yaw, 'YXZ').y;
        app.teleport([p.x, p.z], y);
      }
    }
  }

  snapTurn(angle) {
    const app = this.app;
    const before = app.headWorld();
    app.rig.rotation.y += angle;
    app.rig.updateMatrixWorld(true);
    const after = app.headWorld();
    app.rig.position.x += before.x - after.x;
    app.rig.position.z += before.z - after.z;
  }

  _updateArc(c) {
    const app = this.app;
    const o = new THREE.Vector3(), d = new THREE.Vector3(0, 0, -1);
    c.ray.getWorldPosition(o);
    d.applyQuaternion(c.ray.getWorldQuaternion(new THREE.Quaternion())).normalize();
    const v = d.clone().multiplyScalar(8.5), g = -9.8;
    let hit = null, n = 0;
    const p = o.clone();
    for (let i = 0; i < this.arcN; i++) {
      const t = i * 0.035;
      p.set(o.x + v.x * t, o.y + v.y * t + 0.5 * g * t * t, o.z + v.z * t);
      this.arcPos[i * 3] = p.x; this.arcPos[i * 3 + 1] = p.y; this.arcPos[i * 3 + 2] = p.z;
      n = i + 1;
      if (p.y <= 0) {
        // genauer Bodenschnitt
        const tp = i ? (i - 1) * 0.035 : 0;
        const py = o.y + v.y * tp + 0.5 * g * tp * tp;
        const k = py / Math.max(1e-4, py - p.y);
        const t2 = tp + k * 0.035;
        hit = new THREE.Vector3(o.x + v.x * t2, 0, o.z + v.z * t2);
        this.arcPos[i * 3] = hit.x; this.arcPos[i * 3 + 1] = 0.01; this.arcPos[i * 3 + 2] = hit.z;
        break;
      }
    }
    this.arc.geometry.setDrawRange(0, n);
    this.arc.geometry.attributes.position.needsUpdate = true;
    this.arc.visible = true;
    const head = app.headWorld();
    const valid = !!hit && !app.collision.blocked(hit.x, hit.z, 0.25) && hit.distanceTo(new THREE.Vector3(head.x, 0, head.z)) < 30 && !this._throughWall(head, hit);
    this.tele.valid = valid;
    if (hit) { this.tele.point.copy(hit); this.teleMarker.position.set(hit.x, 0.02, hit.z); this.teleMarker.visible = true; }
    else this.teleMarker.visible = false;
    const col = valid ? 0x5fd4ff : 0xff5a4f;
    this.arc.material.color.setHex(col); this.teleMarker.material.color.setHex(col);
  }
  _throughWall(head, hit) {
    const dx = hit.x - head.x, dz = hit.z - head.z, len = Math.hypot(dx, dz);
    if (len < 0.01) return false;
    const d = this.app.collision.rayWalls(head.x, 1.0, head.z, dx / len, 0, dz / len, len);
    return d < len - 0.05;
  }
}
