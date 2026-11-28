// input.js — Desktop- und Touch-Steuerung (Gehen, Umsehen, Klicken, Doppelklick-Gehen, Übersicht)
import * as THREE from 'three';
import * as L from '../world/layout.js';

export class DesktopInput {
  constructor(app) {
    this.app = app;
    this.canvas = app.renderer.domElement;
    this.keys = new Set();
    this.drag = null;
    this.walkTarget = null;
    this.velocity = new THREE.Vector2();
    this.fov = 70;
    this.lastHover = 0;
    this.mouse = new THREE.Vector2(0, 0);
    this.ray = new THREE.Raycaster();
    this.touchLook = null;
    this.joy = { active: false, id: null, x: 0, y: 0 };
    this.orbit = { yaw: 0.6, pitch: 0.95, dist: 150, target: new THREE.Vector3(0, 0, 0) };
    this._bind();
  }

  get blocked() { return this.app.inputBlocked || this.app.inXR; }

  _bind() {
    const c = this.canvas, app = this.app;
    window.addEventListener('keydown', (e) => this._key(e, true));
    window.addEventListener('keyup', (e) => this._key(e, false));
    window.addEventListener('blur', () => this.keys.clear());

    c.addEventListener('pointerdown', (e) => {
      if (this.blocked) return;
      if (e.pointerType === 'touch') return this._touchStart(e);
      c.setPointerCapture(e.pointerId);
      this.drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: 0, button: e.button };
      if (app.settings.mouse === 'lock' && app.mode === 'walk' && document.pointerLockElement !== c) {
        c.requestPointerLock?.();
      }
    });
    c.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return this._touchMove(e);
      this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      if (this.blocked) return;
      const locked = document.pointerLockElement === c;
      if (locked) { this._look(e.movementX, e.movementY); return; }
      if (this.drag) {
        const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y;
        this.drag.x = e.clientX; this.drag.y = e.clientY;
        this.drag.moved += Math.abs(dx) + Math.abs(dy);
        if (this.drag.moved > 4) c.classList.add('dragging');
        if (app.mode === 'overview') this._orbitDrag(dx, dy, this.drag.button);
        else this._look(dx, dy);
      }
    });
    c.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch') return this._touchEnd(e);
      c.classList.remove('dragging');
      const d = this.drag; this.drag = null;
      if (!d || this.blocked) return;
      const quick = d.moved < 6 && performance.now() - d.t < 500;
      if (quick && d.button === 0) {
        const locked = document.pointerLockElement === c;
        this._click(locked ? new THREE.Vector2(0, 0) : this.mouse.clone());
      }
    });
    c.addEventListener('dblclick', (e) => {
      if (this.blocked || this.app.mode !== 'walk') return;
      const locked = document.pointerLockElement === c;
      this._walkTo(locked ? new THREE.Vector2(0, 0) : this.mouse.clone());
    });
    c.addEventListener('wheel', (e) => {
      if (this.blocked) return;
      e.preventDefault();
      if (app.mode === 'overview') {
        this.orbit.dist = THREE.MathUtils.clamp(this.orbit.dist * (1 + Math.sign(e.deltaY) * 0.1), 20, 420);
        return;
      }
      this.fov = THREE.MathUtils.clamp(this.fov + Math.sign(e.deltaY) * 5, 30, 85);
      app.camera.fov = this.fov; app.camera.updateProjectionMatrix();
    }, { passive: false });
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('pointerlockchange', () => {
      document.body.classList.toggle('locked', document.pointerLockElement === c);
    });

    // Touch-Joystick
    const joy = document.getElementById('joystick');
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      joy.classList.remove('hidden');
      const knob = joy.querySelector('.knob');
      const upd = (e) => {
        const r = joy.getBoundingClientRect();
        let x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
        this.joy.x = x; this.joy.y = y;
        knob.style.transform = `translate(${x * 34}px, ${y * 34}px)`;
      };
      joy.addEventListener('pointerdown', (e) => { joy.setPointerCapture(e.pointerId); this.joy.active = true; upd(e); });
      joy.addEventListener('pointermove', (e) => { if (this.joy.active) upd(e); });
      const end = () => { this.joy.active = false; this.joy.x = this.joy.y = 0; knob.style.transform = ''; };
      joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
    }
  }

  _key(e, down) {
    const app = this.app;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const k = e.key.toLowerCase();
    if (down) {
      if (k === 'escape') { app.ui?.onEscape(); return; }
      if (!this.blocked || k === 'm') {
        if (k === 'm' && !e.repeat) { app.ui?.toggleMenu('map'); return; }
      }
      if (this.blocked) return;
      if (k === 'l' && !e.repeat) { app.i18n.toggle(); return; }
      if (k === 't' && !e.repeat) { app.ui?.toggleMenu('tour'); return; }
      if (k === 'h' && !e.repeat) { app.ui?.toggleMenu('help'); return; }
      if (k === 'x' && !e.repeat) { app.sims?.toggle('xray'); return; }
      if (k === 'n' && !e.repeat) { app.tour?.active && app.tour.next(); return; }
      if (k === 'b' && !e.repeat) { app.tour?.active && app.tour.prev(); return; }
      if (k === 'enter' && app.hotspots.hover) { app.openHotspot(app.hotspots.hover); return; }
      if (k === 'e' && !e.repeat && app.hotspots.hover) { app.openHotspot(app.hotspots.hover); return; }
    }
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift', 'q', 'e', 'pageup', 'pagedown'].includes(k)) {
      if (down) this.keys.add(k); else this.keys.delete(k);
      if (down) this.walkTarget = null;
      if (k.startsWith('arrow')) e.preventDefault();
    }
  }

  _look(dx, dy) {
    const s = 0.0032 * (this.app.settings.sensitivity || 1) * (this.fov / 70);
    const app = this.app;
    app.yaw -= dx * s;
    const inv = app.settings.invertY ? -1 : 1;
    app.pitch = THREE.MathUtils.clamp(app.pitch - dy * s * inv, -1.35, 1.35);
    app.camera.rotation.set(app.pitch, 0, 0);
  }

  _rayFrom(ndc) {
    const cam = this.app.mode === 'overview' ? this.app.overviewCamera : this.app.camera;
    this.ray.setFromCamera(ndc, cam);
    return this.ray.ray;
  }

  _click(ndc) {
    const app = this.app;
    const ray = this._rayFrom(ndc);
    if (app.mode === 'overview') {
      // Klick auf Boden -> dorthin springen
      const p = floorHit(ray);
      if (p) { app.ui?.exitOverview([p.x, p.z]); }
      return;
    }
    const hit = app.hotspots.pick(ray, 40);
    if (hit) { app.openHotspot(hit.h); app.audio?.click(); return; }
  }

  _walkTo(ndc) {
    const ray = this._rayFrom(ndc);
    const p = floorHit(ray);
    if (!p) return;
    const [hx, hz] = this.app.playerXZ();
    if (Math.hypot(p.x - hx, p.z - hz) > 80) return;
    if (this.app.collision.blocked(p.x, p.z, 0.25)) {
      // nahegelegenen freien Punkt suchen
      const [rx, rz] = this.app.collision.resolve(p.x, p.z, 0.3);
      p.x = rx; p.z = rz;
    }
    this.walkTarget = { x: p.x, z: p.z };
    this.app.ui?.showWalkMarker?.(p.x, p.z);
  }

  // ---------------- Touch ----------------
  _touchStart(e) {
    this.canvas.setPointerCapture(e.pointerId);
    this.touchLook = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: 0 };
  }
  _touchMove(e) {
    const t = this.touchLook;
    if (!t || t.id !== e.pointerId || this.blocked) return;
    const dx = e.clientX - t.x, dy = e.clientY - t.y;
    t.x = e.clientX; t.y = e.clientY; t.moved += Math.abs(dx) + Math.abs(dy);
    if (this.app.mode === 'overview') this._orbitDrag(dx, dy, 0); else this._look(dx * 1.3, dy * 1.3);
  }
  _touchEnd(e) {
    const t = this.touchLook;
    if (!t || t.id !== e.pointerId) return;
    this.touchLook = null;
    if (this.blocked) return;
    if (t.moved < 10 && performance.now() - t.t < 400) {
      const ndc = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      const ray = this._rayFrom(ndc);
      const hit = this.app.hotspots.pick(ray, 40);
      if (hit) this.app.openHotspot(hit.h);
      else if (this.app.mode === 'walk') this._walkTo(ndc);
      else this._click(ndc);
    }
  }

  // ---------------- Übersicht ----------------
  _orbitDrag(dx, dy, button) {
    const o = this.orbit;
    if (button === 2 || button === 1) {
      const s = o.dist * 0.0016;
      const fwd = new THREE.Vector3(-Math.sin(o.yaw), 0, -Math.cos(o.yaw));
      const right = new THREE.Vector3(Math.cos(o.yaw), 0, -Math.sin(o.yaw));
      o.target.addScaledVector(right, -dx * s).addScaledVector(fwd, dy * s);
      o.target.x = THREE.MathUtils.clamp(o.target.x, -140, 140);
      o.target.z = THREE.MathUtils.clamp(o.target.z, -120, 110);
    } else {
      o.yaw -= dx * 0.005;
      o.pitch = THREE.MathUtils.clamp(o.pitch + dy * 0.004, 0.25, 1.5);
    }
  }
  updateOverview() {
    const o = this.orbit, cam = this.app.overviewCamera;
    const r = o.dist;
    cam.position.set(o.target.x + Math.sin(o.yaw) * Math.cos(o.pitch) * r, o.target.y + Math.sin(o.pitch) * r, o.target.z + Math.cos(o.yaw) * Math.cos(o.pitch) * r);
    cam.lookAt(o.target);
    // Tasten verschieben
    const k = this.keys;
    const sp = (k.has('shift') ? 2.5 : 1) * o.dist * 0.012;
    const fwd = new THREE.Vector3(-Math.sin(o.yaw), 0, -Math.cos(o.yaw));
    const right = new THREE.Vector3(Math.cos(o.yaw), 0, -Math.sin(o.yaw));
    if (k.has('w') || k.has('arrowup')) o.target.addScaledVector(fwd, sp);
    if (k.has('s') || k.has('arrowdown')) o.target.addScaledVector(fwd, -sp);
    if (k.has('a')) o.target.addScaledVector(right, -sp);
    if (k.has('d')) o.target.addScaledVector(right, sp);
    if (k.has('arrowleft')) o.yaw += 0.02;
    if (k.has('arrowright')) o.yaw -= 0.02;
  }

  // ---------------- Bewegung pro Frame ----------------
  update(dt) {
    const app = this.app;
    if (app.inXR) return;
    if (app.mode === 'overview') { this.updateOverview(); return; }
    if (app.inputBlocked) { this.keys.clear(); }
    const k = this.keys;
    let fx = 0, fz = 0;
    if (k.has('w') || k.has('arrowup')) fz -= 1;
    if (k.has('s') || k.has('arrowdown')) fz += 1;
    if (k.has('a')) fx -= 1;
    if (k.has('d')) fx += 1;
    if (this.joy.active) { fx += this.joy.x; fz += this.joy.y; }
    if (k.has('arrowleft') || k.has('q')) app.yaw += 1.6 * dt;
    if (k.has('arrowright') || (k.has('e') && false)) app.yaw -= 1.6 * dt;
    const run = k.has('shift');
    const speed = (run ? 6.0 : 2.4) * (app.settings.moveSpeed || 1);
    let mx = 0, mz = 0;
    if (fx || fz) {
      const l = Math.hypot(fx, fz); fx /= Math.max(1, l); fz /= Math.max(1, l);
      const yaw = app.yaw;
      // lokale Richtung (fx rechts, fz zurück) in Welt drehen
      mx = (fx * Math.cos(yaw) + fz * Math.sin(yaw)) * speed;
      mz = (-fx * Math.sin(yaw) + fz * Math.cos(yaw)) * speed;
      this.walkTarget = null;
    } else if (this.walkTarget) {
      const p = app.rig.position;
      const dx = this.walkTarget.x - p.x, dz = this.walkTarget.z - p.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.15) { this.walkTarget = null; app.ui?.hideWalkMarker?.(); }
      else {
        const sp = Math.min(3.2, 0.8 + d * 0.8);
        mx = dx / d * sp; mz = dz / d * sp;
        // sanft in Laufrichtung drehen
        const want = Math.atan2(-dx, -dz);
        let diff = want - app.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        if (d > 1.2) app.yaw += diff * Math.min(1, dt * 2.5);
      }
    }
    // sanfte Beschleunigung
    const a = Math.min(1, dt * 10);
    this.velocity.x += (mx - this.velocity.x) * a;
    this.velocity.y += (mz - this.velocity.y) * a;
    if (Math.abs(this.velocity.x) + Math.abs(this.velocity.y) > 0.001) {
      const p = app.rig.position;
      const before = [p.x, p.z];
      const [nx, nz] = app.collision.move(p.x, p.z, this.velocity.x * dt, this.velocity.y * dt, 0.25);
      p.x = nx; p.z = nz;
      if (this.walkTarget && Math.hypot(nx - before[0], nz - before[1]) < 0.0005 * Math.max(1, dt * 60)) {
        this.walkTarget = null; app.ui?.hideWalkMarker?.();
      }
    }
    // Hover-Prüfung (gedrosselt)
    this.lastHover += dt;
    if (this.lastHover > 0.08) {
      this.lastHover = 0;
      const locked = document.pointerLockElement === this.canvas;
      const ndc = locked ? new THREE.Vector2(0, 0) : this.mouse;
      const hit = this.drag && this.drag.moved > 4 ? null : app.hotspots.pick(this._rayFrom(ndc), 40);
      const h = hit ? hit.h : null;
      if (h !== app.hotspots.hover) {
        app.hotspots.setHover(h);
        this.canvas.classList.toggle('hovering', !!h);
        app.ui?.setHoverLabel(h);
      }
    }
  }
}

export function floorHit(ray) {
  if (Math.abs(ray.direction.y) < 1e-4) return null;
  const t = -ray.origin.y / ray.direction.y;
  if (t <= 0) return null;
  return ray.origin.clone().addScaledVector(ray.direction, t);
}
