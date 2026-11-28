// hotspots.js — Info-Punkte: Registrierung, Marker (1 Draw Call), Auswahl per Strahl, Hervorhebung
import * as THREE from 'three';
import { createMarkerTexture } from '../world/textures.js';
import { rayAabb } from './collision.js';

const KIND_INDEX = { info: 0, action: 1, tour: 2, target: 3 };
const VISITED_KEY = 'brz.visited';

export class Hotspots {
  constructor(app) {
    this.app = app;
    this.list = [];
    this.byId = new Map();
    this.hover = null;
    this.mesh = null;
    this.highlightTarget = null;
    this.tourFocus = null;
    this.visited = new Set();
    try { JSON.parse(localStorage.getItem(VISITED_KEY) || '[]').forEach(v => this.visited.add(v)); } catch (e) { /* egal */ }
  }

  add(h) {
    if (!h || !h.id || !Array.isArray(h.pos) || h.pos.some(v => !Number.isFinite(v))) {
      console.warn('[hotspots] ungültiger Hotspot', h); return;
    }
    if (this.byId.has(h.id) && h.kind === 'info') {
      // gleiche ID mehrfach erlaubt (z. B. gleiche Erklärung an mehreren Orten) -> eindeutiger Schlüssel
      h.key = h.id + '#' + this.list.length;
    } else h.key = h.id;
    h.r = h.r ?? 0.3;
    h.index = this.list.length;
    this.list.push(h);
    if (!this.byId.has(h.id)) this.byId.set(h.id, h);
  }

  get(id) { return this.byId.get(id) || null; }
  /** Position eines Hotspots ändern (z. B. bei Animationen) */
  setPos(id, pos) {
    const h = typeof id === 'string' ? this.byId.get(id) : id;
    if (!h) return;
    h.pos = pos.slice();
    if (h.box && h.boxOffset) h.box = h.boxOffset.map((v, i) => v + pos[i % 3]);
    const a = this.mesh && this.mesh.geometry.attributes.aPos;
    if (a) { a.setXYZ(h.index, pos[0], h.hidden ? -9999 : pos[1], pos[2]); a.needsUpdate = true; }
  }
  setHidden(id, hidden) {
    const h = typeof id === 'string' ? this.byId.get(id) : id;
    if (!h || h.hidden === hidden) return;
    h.hidden = hidden;
    this.setPos(h, h.pos);
  }

  build() {
    const n = this.list.length;
    if (!n) return;
    const tex = createMarkerTexture();
    const base = new THREE.PlaneGeometry(1, 1);
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index;
    g.setAttribute('position', base.attributes.position);
    g.setAttribute('uv', base.attributes.uv);
    const pos = new Float32Array(n * 3), kind = new Float32Array(n), state = new Float32Array(n), fade = new Float32Array(n);
    this.list.forEach((h, i) => {
      pos.set(h.pos, i * 3);
      if (h.hidden) pos[i * 3 + 1] = -9999;
      kind[i] = KIND_INDEX[h.kind] ?? 0;
      state[i] = this.visited.has(h.id) ? 2 : 0;
      fade[i] = h.fade ?? 24;
    });
    g.setAttribute('aFade', new THREE.InstancedBufferAttribute(fade, 1));
    g.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 3));
    g.setAttribute('aKind', new THREE.InstancedBufferAttribute(kind, 1));
    this.stateAttr = new THREE.InstancedBufferAttribute(state, 1);
    this.stateAttr.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('aState', this.stateAttr);
    g.instanceCount = n;
    this.uniforms = {
      uMap: { value: tex }, uTime: this.app.kit.timeUniform, uFade: { value: 24 }, uScale: { value: 1 },
      uShow: { value: 1 },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: `
        attribute vec3 aPos; attribute float aKind; attribute float aState; attribute float aFade;
        uniform float uTime; uniform float uFade; uniform float uScale;
        varying vec2 vUv; varying float vA; varying float vState;
        void main(){
          vec4 mv = modelViewMatrix * vec4(aPos, 1.0);
          float d = -mv.z;
          float pulse = 1.0 + 0.08 * sin(uTime * 3.0 + aPos.x * 1.3 + aPos.z);
          float hov = aState > 0.5 && aState < 1.5 ? 1.35 : 1.0;
          float tour = aState > 2.5 ? 1.25 + 0.15 * sin(uTime * 6.0) : 1.0;
          float s = 0.24 * uScale * pulse * hov * tour * clamp(0.12 + d * 0.09, 0.16, 2.2);
          mv.xy += position.xy * s;
          gl_Position = projectionMatrix * mv;
          vUv = vec2((uv.x + aKind) / 4.0, uv.y);
          float fd = min(aFade, uFade * 4.0);
          vA = smoothstep(fd, fd * 0.72, d) * smoothstep(0.15, 0.5, d);
          if (aState > 2.5) vA = max(vA, smoothstep(60.0, 40.0, d));
          vState = aState;
        }`,
      fragmentShader: `
        uniform sampler2D uMap; uniform float uShow; varying vec2 vUv; varying float vA; varying float vState;
        void main(){
          vec4 c = texture2D(uMap, vUv);
          if (vState > 1.5 && vState < 2.5) c.rgb = mix(c.rgb, vec3(dot(c.rgb, vec3(0.33))), 0.55);
          float a = c.a * vA * uShow;
          if (a < 0.03) discard;
          gl_FragColor = vec4(c.rgb, a);
        }`,
      transparent: true, depthWrite: false, depthTest: true,
    });
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 10;
    this.mesh.name = 'hotspotMarkers';
    this.app.scene.add(this.mesh);

    // Hervorhebungs-Rahmen
    const eg = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    this.outline = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: 0x5fd4ff, transparent: true, opacity: 0.9, depthTest: false }));
    this.outline.visible = false;
    this.outline.renderOrder = 11;
    this.app.scene.add(this.outline);
  }

  setState(h, s) {
    if (!h || !this.stateAttr) return;
    this.stateAttr.setX(h.index, s);
    this.stateAttr.needsUpdate = true;
  }
  baseState(h) {
    if (this.tourFocus && this.tourFocus.includes(h.id)) return 3;
    return this.visited.has(h.id) ? 2 : 0;
  }
  setHover(h) {
    if (h === this.hover) return;
    if (this.hover) this.setState(this.hover, this.baseState(this.hover));
    this.hover = h;
    if (h) this.setState(h, 1);
    this.showOutline(h);
  }
  showOutline(h) {
    if (!this.outline) return;
    if (h && h.box) {
      const b = h.box;
      this.outline.position.set((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2);
      this.outline.scale.set(Math.max(0.02, b[3] - b[0]) + 0.04, Math.max(0.02, b[4] - b[1]) + 0.04, Math.max(0.02, b[5] - b[2]) + 0.04);
      this.outline.visible = true;
    } else this.outline.visible = false;
  }
  markVisited(id) {
    if (this.visited.has(id)) return;
    this.visited.add(id);
    try { localStorage.setItem(VISITED_KEY, JSON.stringify([...this.visited])); } catch (e) { /* egal */ }
    for (const h of this.list) if (h.id === id && h !== this.hover) this.setState(h, this.baseState(h));
  }
  resetVisited() {
    this.visited.clear();
    try { localStorage.removeItem(VISITED_KEY); } catch (e) { /* egal */ }
    for (const h of this.list) this.setState(h, this.baseState(h));
  }
  setTourFocus(ids) {
    const old = this.tourFocus || [];
    this.tourFocus = ids && ids.length ? ids : null;
    for (const h of this.list) if (old.includes(h.id) || (ids && ids.includes(h.id))) this.setState(h, h === this.hover ? 1 : this.baseState(h));
  }
  /** Anzahl unterschiedlicher Info-IDs mit Inhalt */
  countInfo() {
    const ids = new Set(this.list.filter(h => h.kind === 'info').map(h => h.id));
    let seen = 0; for (const id of ids) if (this.visited.has(id)) seen++;
    return { total: ids.size, seen };
  }

  /**
   * Strahl auswerten. ray: THREE.Ray (Weltkoordinaten). Gibt {h, dist} oder null.
   * Marker werden großzügig getroffen; Ziel-Boxen (h.box) ebenfalls.
   */
  pick(ray, maxDist = 30) {
    if (!this.list.length) return null;
    const o = ray.origin, d = ray.direction;
    const wallD = this.app.collision.rayWalls(o.x, o.y, o.z, d.x, d.y, d.z, maxDist);
    let best = null, bestD = Math.min(maxDist, wallD + 0.05);
    const v = new THREE.Vector3();
    for (const h of this.list) {
      if (h.hidden) continue;
      if (h.zone && !this.app.isZoneVisible(h.zone)) continue;
      v.set(h.pos[0] - o.x, h.pos[1] - o.y, h.pos[2] - o.z);
      if (h.fade && v.lengthSq() > h.fade * h.fade) continue;
      const t = v.dot(d);
      if (t < 0.1 || t > bestD) continue;
      const d2 = v.lengthSq() - t * t;
      const rr = Math.max(h.r, t * 0.022);
      if (d2 < rr * rr) { best = h; bestD = t; continue; }
      if (h.box) {
        const tb = rayAabb(o.x, o.y, o.z, d.x, d.y, d.z, h.box);
        if (tb !== null && tb < bestD && tb > 0.05) { best = h; bestD = tb; }
      }
    }
    return best ? { h: best, dist: bestD } : null;
  }

  update(dt) {
    if (this.outline && this.outline.visible) {
      this.outline.material.opacity = 0.55 + 0.4 * Math.sin(this.app.time * 5);
    }
  }
}
