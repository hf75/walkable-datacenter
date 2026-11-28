// =============================================================================
// sims.js — Simulationen & Visualisierungen:
//  packet (Reise einer HTTPS-Anfrage), power (Stromausfall), air (Luftströmung),
//  water (Kühlkreisläufe), xray (Röntgenblick), net (Leaf-Spine-Links), fail (Spine-Ausfall)
// =============================================================================
import * as THREE from 'three';
import * as L from '../world/layout.js';

const H1 = L.HALL1;

// ---------------------------------------------------------------------------
// Leuchtende "Fluss-Röhre" entlang eines Polygonzugs (sichtbar durch Wände)
// ---------------------------------------------------------------------------
function flowTube(points, radius, color, opts = {}) {
  const pts = points.map(p => new THREE.Vector3(...p));
  const path = new THREE.CurvePath();
  for (let i = 0; i < pts.length - 1; i++) if (pts[i].distanceTo(pts[i + 1]) > 1e-3) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  const len = path.getLength();
  const segs = Math.max(8, Math.min(600, Math.round(len * 3)));
  const geo = new THREE.TubeGeometry(path, segs, radius, 6, false);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uLen: { value: len }, uSpeed: { value: opts.speed ?? 2.0 }, uOn: { value: 1 }, uAlpha: { value: opts.alpha ?? 0.9 }, uProg: { value: 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uColor; uniform float uLen; uniform float uSpeed; uniform float uOn; uniform float uAlpha; uniform float uProg;
      varying vec2 vUv;
      void main(){
        if (vUv.x > uProg) discard;
        float d = vUv.x * uLen;
        float s = fract(d / 1.6 - uTime * uSpeed / 1.6);
        float dash = smoothstep(0.0, 0.15, s) * (1.0 - smoothstep(0.45, 0.6, s));
        float a = mix(0.28, 1.0, dash * uOn);
        gl_FragColor = vec4(uColor * (0.6 + 0.8 * dash * uOn), a * uAlpha);
      }`,
    transparent: true, depthTest: !!opts.depthTest, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const m = new THREE.Mesh(geo, mat);
  m.renderOrder = 15; m.frustumCulled = false;
  m.userData.len = len;
  return m;
}

function glowSprite(color, size) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size); s.renderOrder = 16;
  return s;
}

function textSprite(app, txt, h = 0.16, color = '#5fd4ff') {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96;
  const ctx = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const draw = () => {
    ctx.clearRect(0, 0, 512, 96);
    const s = typeof txt === 'function' ? txt() : app.i18n.t(txt);
    ctx.font = '700 40px "Segoe UI", Arial'; const w = Math.min(500, ctx.measureText(s).width + 36);
    ctx.fillStyle = 'rgba(8,14,20,0.85)'; ctx.fillRect((512 - w) / 2, 12, w, 70);
    ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.strokeRect((512 - w) / 2, 12, w, 70);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 256, 48, 480);
    tex.needsUpdate = true;
  };
  draw();
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  sp.scale.set(h * 5.33, h, 1); sp.renderOrder = 17; sp.userData.redraw = draw;
  return sp;
}

export class Sims {
  constructor(app) {
    this.app = app;
    this.on = { xray: false, water: false, air: false, net: false, fail: false, packet: false, power: false };
    this.active = null;     // 'packet' | 'power'
    this.paused = false;
    this.group = new THREE.Group(); this.group.name = 'sims';
    app.scene.add(this.group);
    app.on('update', (dt) => this.update(dt));
    app.i18n.onChange(() => this.renderCaption());
  }
  A(name, fallback) { const a = this.app.anchors[name]; return a ? a.slice() : (fallback || [0, 0, 0]); }
  s(k) { return this.app.ui ? this.app.ui.s(k) : k; }
  isOn(k) { return !!this.on[k]; }
  toggle(k) { if (k === 'packet' || k === 'power') { if (this.on[k]) this.stop(k); else this.start(k); } else this.set(k, !this.on[k]); }
  start(k) { if (k === 'packet') this._startPacket(); else if (k === 'power') this._startPower(); else this.set(k, true); }
  stop(k) { if (k === 'packet') this._stopPacket(); else if (k === 'power') this._stopPower(); else this.set(k, false); }
  stopActive() { if (this.active) this.stop(this.active); }
  togglePause() { this.paused = !this.paused; const b = document.querySelector('.sim-pause'); if (b) b.textContent = this.paused ? '▶' : '❚❚'; }
  step(d) { if (this.active === 'packet') this._packetGo(this.pk.step + d); }

  set(k, v) {
    this.on[k] = v;
    if (k === 'xray') this._xray(v);
    else if (k === 'water') this._water(v);
    else if (k === 'air') this._air(v);
    else if (k === 'net') this._net(v);
    else if (k === 'fail') { if (v && !this.on.net) this.set('net', true); this._fail(v); }
    const ui = this.app.ui;
    if (ui && !['packet', 'power'].includes(k)) ui.toast((v ? '● ' : '○ ') + this.s({ xray: 'simXray', water: 'simWater', air: 'simAir', net: 'simNet', fail: 'simFail' }[k]), v ? 'ok' : '', 2500);
  }

  // ---------------------------------------------------------------------------
  // Röntgenblick
  // ---------------------------------------------------------------------------
  _xray(v) {
    const app = this.app;
    app.xrayGroup.visible = v;
    const mats = ['grass', 'asphalt', 'gravel', 'pavers', 'concrete', 'epoxy', 'terrazzo'];
    for (const k of mats) {
      const m = app.kit.materials[k]; if (!m) continue;
      m.transparent = v; m.opacity = v ? (k === 'epoxy' || k === 'terrazzo' ? 0.55 : 0.3) : 1; m.depthWrite = !v; m.needsUpdate = true;
    }
  }

  // ---------------------------------------------------------------------------
  // Kühlkreisläufe (Pfeile in allen Rohren laufen)
  // ---------------------------------------------------------------------------
  _water(v) {
    const m = this.app.kit.materials.pipe;
    if (m) { m.emissiveIntensity = v ? 0.85 : 0.0; m.needsUpdate = true; }
  }

  // ---------------------------------------------------------------------------
  // Luftströmung in Halle 1 (Partikel)
  // ---------------------------------------------------------------------------
  _air(v) {
    if (v && !this.airSys) this._buildAir();
    if (this.airSys) this.airSys.points.visible = v;
  }
  _buildAir() {
    const R = (() => { let a = 12345; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; })();
    const low = this.app.quality === 'low';
    const N = low ? 700 : 1800;
    const paths = [];
    // Pfade: Lüfterwand -> Kaltgang -> durch Rack -> Warmgang -> Kamin -> Plenum -> Galerie -> Register -> Lüfter
    H1.pods.forEach((pod) => {
      H1.halves.forEach((half, h) => {
        const west = h === 0;
        const fanX = west ? H1.x0 + 0.2 : H1.x1 - 0.2;
        const galX = west ? -49 : -3;
        for (const rk of ['A', 'B']) {
          const [z0, z1] = rk === 'A' ? pod.rowA : pod.rowB;
          const front = rk === 'A' ? z0 : z1, back = rk === 'A' ? z1 : z0;
          const ca = rk === 'A' ? front - 1.1 : front + 1.1;   // Kaltgang-Mitte
          for (let k = 0; k < 6; k++) {
            const xr = half.x0 + 0.4 + R() * (half.x1 - half.x0 - 0.8);
            const yy = 0.4 + R() * 1.8;
            const hot = (pod.hot[0] + pod.hot[1]) / 2;
            paths.push({
              pts: [[fanX, yy + 0.4, ca + (R() - 0.5) * 0.8], [xr, yy, ca + (R() - 0.5) * 0.6], [xr, yy, front], [xr, yy, back], [xr, yy + 0.3, hot],
                [xr, 4.8, hot], [xr * 0.5 + fanX * 0.5, 6.5, hot], [galX, 7.0, hot], [galX, 2.5, hot + (R() - 0.5)], [west ? -46.6 : -5.4, 2.0, hot + (R() - 0.5)], [fanX, yy + 0.4, ca]],
              hotFrom: 3, hotTo: 8,
            });
          }
        }
      });
    });
    for (const p of paths) {
      p.seg = []; let acc = 0;
      for (let i = 0; i < p.pts.length - 1; i++) { const a = p.pts[i], b = p.pts[i + 1]; const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); p.seg.push(l); acc += l; }
      p.len = acc;
    }
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const parts = [];
    for (let i = 0; i < N; i++) parts.push({ p: paths[i % paths.length], s: R() * paths[i % paths.length].len, v: 1.6 + R() * 1.2, j: [(R() - 0.5) * 0.2, (R() - 0.5) * 0.2, (R() - 0.5) * 0.2] });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
    const mat = new THREE.PointsMaterial({ size: 0.13, map: tex, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, sizeAttenuation: true });
    const points = new THREE.Points(g, mat);
    points.frustumCulled = false; points.renderOrder = 14;
    this.group.add(points);
    const cold = new THREE.Color(0x1f6bff), hotC = new THREE.Color(0xff2a12), tmp = new THREE.Color();
    this.airSys = { points, parts, pos, col, cold, hotC, tmp };
  }
  _updateAir(dt) {
    const a = this.airSys; if (!a || !a.points.visible) return;
    a.points.material.size = this.app.mode === 'overview' ? 0.7 : 0.13;
    const { parts, pos, col, cold, hotC, tmp } = a;
    for (let i = 0; i < parts.length; i++) {
      const q = parts[i], p = q.p;
      q.s = (q.s + q.v * dt) % p.len;
      let s = q.s, k = 0;
      while (k < p.seg.length - 1 && s > p.seg[k]) { s -= p.seg[k]; k++; }
      const t = p.seg[k] > 0 ? s / p.seg[k] : 0;
      const A = p.pts[k], B = p.pts[k + 1];
      pos[i * 3] = A[0] + (B[0] - A[0]) * t + q.j[0];
      pos[i * 3 + 1] = A[1] + (B[1] - A[1]) * t + q.j[1];
      pos[i * 3 + 2] = A[2] + (B[2] - A[2]) * t + q.j[2];
      let h = 0;
      if (k === p.hotFrom) h = t; else if (k > p.hotFrom && k < p.hotTo) h = 1; else if (k === p.hotTo) h = 1 - t;
      tmp.copy(cold).lerp(hotC, h);
      col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
    a.points.geometry.attributes.position.needsUpdate = true;
    a.points.geometry.attributes.color.needsUpdate = true;
  }

  // ---------------------------------------------------------------------------
  // Leaf-Spine-Verbindungen (Halle 1, Pod 4 Reihe B West) + Spine-Ausfall
  // ---------------------------------------------------------------------------
  _net(v) {
    if (v && !this.netSys) this._buildNet();
    if (this.netSys) this.netSys.group.visible = v;
    if (!v && this.on.fail) { this.on.fail = false; this._fail(false); }
  }
  _buildNet() {
    const plan = this.app.hall1Plan || [];
    const tors = plan.filter(r => r.p === 3 && r.rowKey === 'B' && r.h === 0);
    const NR = H1.networkRow;
    const spines = []; for (let i = 2; i <= 9; i++) spines.push([NR.x0 + 0.3 + 0.6 * i, 2.2, NR.z1 + 0.05]);
    const pos = [], spineIdx = [], dist = [];
    for (const t of tors) {
      const a = [t.x, 2.32, t.front - 0.75];
      spines.forEach((sp, j) => {
        // ToR -> Trasse -> Haupttrasse -> Spine (vereinfachte Linienführung)
        const route = [a, [t.x, 2.75, t.front - 0.75], [-26 + (j - 3.5) * 0.06, 3.0 + j * 0.01, t.front - 0.75], [-26 + (j - 3.5) * 0.06, 3.0 + j * 0.01, NR.z1 + 0.4], [sp[0], 2.75, NR.z1 + 0.2], sp];
        let acc = 0;
        for (let k = 0; k < route.length - 1; k++) {
          const p = route[k], q = route[k + 1];
          const l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
          pos.push(...p, ...q); spineIdx.push(j, j); dist.push(acc, acc + l); acc += l;
        }
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aSpine', new THREE.Float32BufferAttribute(spineIdx, 1));
    g.setAttribute('aDist', new THREE.Float32BufferAttribute(dist, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: this.app.kit.timeUniform, uFail: { value: -1 } },
      vertexShader: `attribute float aSpine; attribute float aDist; varying float vS; varying float vD; void main(){ vS = aSpine; vD = aDist; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `uniform float uTime; uniform float uFail; varying float vS; varying float vD;
        void main(){
          bool failed = abs(vS - uFail) < 0.5;
          float speed = uFail >= 0.0 ? 9.0 : 6.0;
          float s = fract(vD / 2.0 - uTime * speed / 2.0 + vS * 0.13);
          float dash = smoothstep(0.0, 0.2, s) * (1.0 - smoothstep(0.35, 0.55, s));
          vec3 c = failed ? vec3(1.0, 0.2, 0.15) : mix(vec3(0.0, 0.45, 0.95), vec3(0.2, 0.95, 1.0), dash);
          float a = failed ? 0.45 + 0.4 * step(0.5, fract(uTime * 2.0)) : 0.45 + 0.55 * dash;
          gl_FragColor = vec4(c, a);
        }`,
      transparent: true, depthTest: false, depthWrite: false,
    });
    const lines = new THREE.LineSegments(g, mat);
    lines.frustumCulled = false; lines.renderOrder = 15;
    const group = new THREE.Group(); group.add(lines);
    // Markierung des ausgefallenen Spines
    const failBox = new THREE.Mesh(new THREE.BoxGeometry(0.66, 2.36, 1.26), new THREE.MeshBasicMaterial({ color: 0xff3b30, wireframe: true, transparent: true, depthTest: false }));
    const fs = spines[2]; failBox.position.set(fs[0], 1.15, (NR.z0 + NR.z1) / 2); failBox.visible = false; failBox.renderOrder = 16;
    group.add(failBox);
    const lbl = textSprite(this.app, { de: 'Spine 3 ausgefallen', en: 'Spine 3 failed' }, 0.18, '#ff5a4f');
    lbl.position.set(fs[0], 2.75, NR.z1 + 0.3); lbl.visible = false; group.add(lbl);
    this.group.add(group);
    this.netSys = { group, mat, failBox, lbl };
  }
  _fail(v) {
    if (!this.netSys) return;
    this.netSys.mat.uniforms.uFail.value = v ? 2 : -1;
    this.netSys.failBox.visible = v; this.netSys.lbl.visible = v;
    if (v) {
      const t = { de: 'Spine 3 fällt aus: Die ToR-Switches erkennen den Linkausfall in Millisekunden (BFD/BGP) und verteilen den Verkehr per ECMP auf die übrigen 7 Spines. Kapazität sinkt um 1/8 – kein Ausfall für die Anwendungen.', en: 'Spine 3 fails: the ToR switches detect the link loss within milliseconds (BFD/BGP) and spread traffic via ECMP across the remaining 7 spines. Capacity drops by 1/8 – no outage for applications.' };
      this.app.ui?.toast(this.app.i18n.t(t), 'warn', 9000);
      this.app.vrui?.showCaption(this.s('simFail'), this.app.i18n.t(t), { replace: true });
      this.app.audio?.alarm(1);
    }
  }

  // ---------------------------------------------------------------------------
  // Paketreise
  // ---------------------------------------------------------------------------
  _packetSteps() {
    const A = (n, f) => this.A(n, f);
    const NR = H1.networkRow;
    const trayPod4B = H1.pods[3].rowB[1] - 0.75, trayPod1A = H1.pods[0].rowA[0] + 0.75;
    const proxy = A('net.h1Proxy'), tor = A('net.h1Tor'), srv = A('net.h1Server'), sto = A('net.h1Storage'), spine = A('net.h1Spine');
    const mh = A('fiber.manholeW'), entry = A('fiber.entryA');
    const viaTrunkTo = (from, trayZ, x, endPts) => [from, [from[0], 3.0, from[2] + 0.3], [-26, 3.0, NR.z1 + 0.3], [-26, 3.0, trayZ], [x, 2.75, trayZ], ...endPts];
    return [
      { pts: [[-128, -1.0, -11.5], mh], view: { pos: [-80, -4], look: [-72, -0.5, -11.5] }, xray: true,
        t: { de: '1 · Internet → Glasfaser: Deine HTTPS-Anfrage (z. B. das Laden einer Webseite) kommt als Lichtimpuls über die Glasfaser eines Carriers. Die Trasse liegt in Leerrohren ca. 1 m unter der Erde und endet im Kabelschacht West.', en: '1 · Internet → fiber: your HTTPS request (e.g. loading a web page) arrives as pulses of light on a carrier\'s fiber. The route runs in ducts about 1 m below ground and ends in the west manhole.' } },
      { pts: [mh, [-64.3, -0.9, -11.5], entry, [entry[0], 1.0, entry[2]]], view: { pos: [-58.6, -10.2], look: [-63.0, 0.6, -12.0] }, xray: true,
        t: { de: '2 · Gebäudeeinführung: Das Außenkabel kommt gas- und wasserdicht durch die Bodenplatte in den Meet-Me-Room A.', en: '2 · Building entry: the outside cable enters Meet-Me Room A through a gas- and water-tight floor seal.' } },
      { pts: [[entry[0], 1.0, entry[2]], A('fiber.spliceA'), A('fiber.odfA')], view: { pos: [-58.4, -11.8], look: [-61.5, 1.3, -16.4] },
        t: { de: '3 · Spleiß & ODF: Im Spleißschrank wird jede Faser des Außenkabels mit einer Innenfaser verschweißt (Verlust ≈ 0,02 dB). Am ODF endet sie auf einem Port.', en: '3 · Splice & ODF: in the splice cabinet every outside fiber is fusion-spliced to an indoor fiber (loss ≈ 0.02 dB). It terminates on a port of the ODF.' } },
      { pts: [A('fiber.odfA'), [A('fiber.odfA')[0], 3.0, A('fiber.odfA')[2]], [A('fiber.carrierA')[0], 3.0, A('fiber.carrierA')[2]], A('fiber.carrierA'), [A('fiber.carrierA')[0], 3.0, A('fiber.carrierA')[2]], [A('fiber.xconA')[0], 3.0, A('fiber.xconA')[2]], A('fiber.xconA')], view: { pos: [-56.6, -11.6], look: [-53.6, 1.5, -15.3] },
        t: { de: '4 · Carrier & Cross-Connect: Das Signal läuft durch den Router des Carriers im Käfig. Ein gelbes Cross-Connect-Patchkabel verbindet den Carrier-Port mit dem Netz des Betreibers.', en: '4 · Carrier & cross-connect: the signal passes the carrier\'s router in its cage. A yellow cross-connect patch cord links the carrier port to the operator\'s network.' } },
      { pts: [A('fiber.xconA'), [A('fiber.xconA')[0], 3.2, A('fiber.xconA')[2]], [-59.4, 3.2, -4], [A('net.edge')[0], 3.2, A('net.edge')[2]], A('net.edge')], view: { pos: [-57.0, 3.4], look: [-58.8, 1.4, 1.3] },
        t: { de: '5 · Edge-Router: Per BGP kennt er Wege ins ganze Internet. Die Ziel-IP ist eine Anycast-Adresse – derselbe Dienst wird weltweit von vielen Standorten angeboten, die Anfrage landet beim nächstgelegenen.', en: '5 · Edge router: via BGP it knows routes to the whole internet. The destination IP is an anycast address – the same service is announced from many sites, the request lands at the nearest one.' } },
      { pts: [A('net.edge'), [A('net.edge')[0], 2.6, A('net.edge')[2]], [A('net.firewall')[0], 2.6, A('net.firewall')[2]], A('net.firewall')], view: { pos: [-57.0, 6.0], look: [-58.8, 1.4, 4.3] },
        t: { de: '6 · Schutz: DDoS-Filter und Firewall prüfen das Paket. Erlaubt ist nur TCP-Port 443 (HTTPS) zur öffentlichen Adresse des Dienstes.', en: '6 · Protection: DDoS filters and the firewall inspect the packet. Only TCP port 443 (HTTPS) to the service\'s public address is allowed.' } },
      { pts: [A('net.firewall'), [A('net.firewall')[0], 2.6, A('net.firewall')[2]], [A('net.lb')[0], 2.6, A('net.lb')[2]], A('net.lb')], view: { pos: [-57.0, 8.0], look: [-58.8, 1.4, 6.1] },
        t: { de: '7 · Layer-4-Load-Balancer: Per ECMP landet die Verbindung auf einem von vielen LB-Servern. Konsistentes Hashing über IP-Adressen und Ports wählt einen gesunden Frontend-Server aus.', en: '7 · Layer-4 load balancer: via ECMP the connection lands on one of many LB servers. Consistent hashing over IP addresses and ports selects a healthy frontend server.' } },
      { pts: [A('net.lb'), [A('net.lb')[0], 2.6, A('net.lb')[2]], [A('net.superSpine')[0], 2.6, A('net.superSpine')[2]], A('net.superSpine')], view: { pos: [-57.0, 5.0], look: [-55.2, 1.4, 2.4] },
        t: { de: '8 · Super-Spine: Die Kern-Switches verbinden Edge, Load Balancer und alle Datenhallen mit 400/800-Gbit/s-Links.', en: '8 · Super-spine: the core switches connect edge, load balancers and all data halls with 400/800 Gbit/s links.' } },
      { pts: [A('net.superSpine'), [A('net.superSpine')[0], 3.5, A('net.superSpine')[2]], [-57, 3.5, 15.55], [-26, 3.5, 15.55], [-26, 3.0, 14.6], [-26, 3.0, NR.z1 + 0.3], spine], view: { pos: [-24.4, -12.4], look: [-26.8, 2.0, -17.2] },
        t: { de: '9 · Trasse & Spine: Über die gelbe Glasfasertrasse im Hauptflur geht es in Datenhalle 1 zu einem der 8 Spine-Switches in der Netzwerkreihe.', en: '9 · Trunk & spine: through the yellow fiber trunk in the main corridor into Data Hall 1 to one of the 8 spine switches in the network row.' } },
      { pts: viaTrunkTo(spine, trayPod1A, proxy[0], [[proxy[0], 2.16, proxy[2]], proxy]), view: { pos: [-30, -14.6], look: [-30.1, 1.6, -12.6] },
        t: { de: '10 · Frontend (L7-Proxy): Der ToR-Switch liefert das Paket an einen Reverse-Proxy. Hier wird TLS entschlüsselt, die HTTP-Anfrage gelesen und an den passenden Anwendungsdienst weitergeleitet.', en: '10 · Frontend (L7 proxy): the ToR switch delivers the packet to a reverse proxy. TLS is terminated here, the HTTP request is read and forwarded to the right application service.' } },
      { pts: [proxy, [proxy[0], 2.75, trayPod1A], [-26, 3.0, trayPod1A], [-26, 3.0, NR.z1 + 0.3], spine, [spine[0], 3.0, NR.z1 + 0.3], [-26, 3.0, trayPod4B], [tor[0], 2.75, trayPod4B], tor, srv], view: { pos: [-28.6, 10.9], look: [-28.6, 1.5, 8.4] },
        t: { de: '11 · Ost-West-Verkehr: Proxy → ToR → Spine → ToR → Anwendungsserver im Detail-Rack. Zwischen zwei beliebigen Servern liegen immer genau drei Switches (Leaf-Spine).', en: '11 · East-west traffic: proxy → ToR → spine → ToR → application server in the detail rack. Between any two servers there are always exactly three switches (leaf-spine).' } },
      { pts: [srv, tor, [tor[0], 2.75, trayPod4B], [-26, 3.0, trayPod4B], [-26, 3.0, H1.pods[2].rowA[0] + 0.75], [sto[0], 2.75, H1.pods[2].rowA[0] + 0.75], sto, [sto[0], 2.75, H1.pods[2].rowA[0] + 0.75], [-26, 3.0, H1.pods[2].rowA[0] + 0.75], [-26, 3.0, trayPod4B], [tor[0], 2.75, trayPod4B], tor, srv], view: { pos: [-33, -2.2], look: [-34, 1.4, -0.6] },
        t: { de: '12 · Daten holen: Der Anwendungsserver liest die angefragten Daten aus dem Storage-Cluster (mehrfach repliziert bzw. mit Erasure Coding gesichert) und baut die Antwort.', en: '12 · Fetching data: the application server reads the requested data from the storage cluster (replicated or protected with erasure coding) and builds the response.' } },
      { pts: [srv, tor, [tor[0], 2.75, trayPod4B], [-26, 3.0, trayPod4B], [-26, 3.0, 14.6], [-26, 3.5, 15.55], [-57, 3.5, 15.55], [A('net.superSpine')[0], 3.5, A('net.superSpine')[2]], A('net.superSpine'), [A('net.edge')[0], 2.6, A('net.edge')[2]], A('net.edge')], view: { pos: [-26, 13.4], look: [-26, 2.8, 2] },
        t: { de: '13 · Antwort mit Direct Server Return: Die Antwort geht direkt zum Edge-Router zurück – am Load Balancer vorbei. So muss er nur die kleinen Anfragen verarbeiten, nicht die großen Antworten.', en: '13 · Response via direct server return: the reply goes straight back to the edge router – bypassing the load balancer, which only has to handle the small requests, not the large responses.' } },
      { pts: [A('net.edge'), [-59.4, 3.2, -4], A('fiber.xconA'), A('fiber.carrierA'), A('fiber.odfA'), A('fiber.spliceA'), [entry[0], 1.0, entry[2]], entry, [-64.3, -0.9, -11.5], mh, [-128, -1.0, -11.5]], view: { pos: [-58.6, -10.2], look: [-62.5, 1.0, -14.0] }, xray: true,
        t: { de: '14 · Zurück ins Internet: Über Carrier und Glasfaser verlässt die Antwort das Gebäude. Gesamtdauer im Rechenzentrum: weniger als eine Millisekunde – ohne Datenbankzugriff oft nur Mikrosekunden.', en: '14 · Back to the internet: via carrier and fiber the response leaves the building. Total time inside the data center: less than a millisecond – often only microseconds without a database access.' } },
    ];
  }
  _startPacket() {
    if (this.active) this.stopActive();
    this.active = 'packet'; this.on.packet = true; this.paused = false;
    const steps = this._packetSteps();
    const packet = new THREE.Group();
    packet.add(glowSprite(0x7fe0ff, 0.55));
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false }));
    core.renderOrder = 17; packet.add(core);
    const lbl = textSprite(this.app, 'HTTPS · TCP 443', 0.13); lbl.position.y = 0.32; packet.add(lbl);
    this.group.add(packet);
    this.pk = { steps, step: -1, s: 0, packet, tube: null, wait: 0 };
    this._showSimBar(true);
    this._packetGo(0);
  }
  _packetGo(i) {
    const pk = this.pk; if (!pk) return;
    if (i < 0) i = 0;
    if (i >= pk.steps.length) { this._stopPacket(true); return; }
    pk.step = i; pk.s = 0; pk.wait = 0;
    const st = pk.steps[i];
    if (pk.tube) { this.group.remove(pk.tube); pk.tube.geometry.dispose(); }
    pk.tube = flowTube(st.pts, 0.05, 0x5fd4ff, { speed: 3 });
    this.group.add(pk.tube);
    pk.len = pk.tube.userData.len;
    pk.dur = Math.max(4, Math.min(9, pk.len / 4));
    if (!!st.xray !== this.on.xray) this.set('xray', !!st.xray);
    this.app.teleport(st.view.pos, st.view.look);
    this.renderCaption();
  }
  _stopPacket(done) {
    const pk = this.pk;
    if (pk) { this.group.remove(pk.packet); if (pk.tube) this.group.remove(pk.tube); }
    this.pk = null; this.active = null; this.on.packet = false;
    if (this.on.xray) this.set('xray', false);
    this._showSimBar(false);
    this.app.vrui?.hideCaption();
    if (done) this.app.ui?.toast(this.app.i18n.t({ de: '✓ Paketreise abgeschlossen', en: '✓ Packet journey completed' }), 'ok');
  }
  _updatePacket(dt) {
    const pk = this.pk; if (!pk || this.paused) return;
    const st = pk.steps[pk.step];
    if (pk.s < 1) {
      pk.s = Math.min(1, pk.s + dt / pk.dur);
      const p = pointAlong(st.pts, pk.s * pk.len);
      pk.packet.position.set(p[0], p[1], p[2]);
      pk.tube.material.uniforms.uProg.value = pk.s;
    } else {
      pk.wait += dt;
      if (pk.wait > 5.5) this._packetGo(pk.step + 1);
    }
    pk.tube.material.uniforms.uTime.value = this.app.time;
  }

  // ---------------------------------------------------------------------------
  // Stromausfall
  // ---------------------------------------------------------------------------
  _startPower() {
    if (this.active) this.stopActive();
    this.active = 'power'; this.on.power = true; this.paused = false;
    const A = (n) => this.A(n);
    const sub = A('pwr.substation'), mv = A('pwr.mv'), tr = A('pwr.trafoA1'), gen = A('pwr.genA1'), nshv = A('pwr.nshvA1'), ups = A('pwr.upsA1'), bat = A('pwr.battA1'), pdu = A('pwr.pduA1');
    const feed = H1.feedA;
    const lines = {
      grid: flowTube([sub, [sub[0], -0.8, sub[2]], [-57, -0.8, -40], [-57, -0.8, -36.5], [mv[0], 0.5, mv[2]], mv, [mv[0], -0.6, -36.6], [tr[0], -0.6, -38.5], tr], 0.09, 0x3ccf7a, { speed: 4 }),
      trafo: flowTube([tr, [tr[0], 2.2, -36.6], [nshv[0], 2.2, -35.4], nshv], 0.08, 0x3ccf7a, { speed: 4 }),
      gen: flowTube([gen, [gen[0], -0.6, gen[2]], [gen[0] - 2, -0.6, -37], [nshv[0], 0.4, -35.6], nshv], 0.08, 0x888888, { speed: 4 }),
      ups: flowTube([nshv, [nshv[0], 3.6, nshv[2]], [ups[0], 3.6, ups[2]], ups], 0.07, 0xf08c1a, { speed: 3 }),
      bat: flowTube([bat, [bat[0], 3.2, bat[2]], [ups[0], 3.2, ups[2]], ups], 0.06, 0x888888, { speed: 3 }),
      out: flowTube([ups, [ups[0], 3.8, ups[2]], [pdu[0], 3.8, pdu[2]], pdu, [feed[0], 4.3, -22.2], feed, [feed[0], 4.45, 8.7], [-28.2, 4.45, 8.75], [-28.2, 3.2, 8.75], [-28.6, 3.2, 8.75], [-28.6, 2.3, 8.75]], 0.07, 0xf08c1a, { speed: 3 }),
    };
    for (const l of Object.values(lines)) this.group.add(l);
    lines.gen.material.uniforms.uOn.value = 0; lines.bat.material.uniforms.uOn.value = 0;
    // Rauch an den Abgaskaminen
    const smoke = this._buildSmoke();
    this.pw = { t: 0, lines, smoke, phase: '' };
    this._showSimBar(true);
    this.renderCaption();
    this.app.ui?.toast(this.app.i18n.t({ de: 'Simulation startet: Normalbetrieb – in 3 Sekunden fällt das Netz aus.', en: 'Simulation starting: normal operation – the grid fails in 3 seconds.' }), 'warn', 3500);
  }
  _buildSmoke() {
    const xs = [-45, -33, -21, -9, 9, 21, 33, 45];
    const N = xs.length * 24;
    const pos = new Float32Array(N * 3), parts = [];
    for (let i = 0; i < N; i++) parts.push({ x: xs[i % xs.length], t: Math.random() * 3 });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(120,120,120,0.7)'); gr.addColorStop(1, 'rgba(120,120,120,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const mat = new THREE.PointsMaterial({ size: 2.2, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0.0, color: 0x9a9a9a });
    const pts = new THREE.Points(g, mat); pts.frustumCulled = false;
    this.group.add(pts);
    return { pts, pos, parts };
  }
  _stopPower() {
    const pw = this.pw;
    if (pw) { for (const l of Object.values(pw.lines)) this.group.remove(l); this.group.remove(pw.smoke.pts); }
    this.pw = null; this.active = null; this.on.power = false;
    const T = this.app.telemetry;
    Object.assign(T, { gridOk: true, onBattery: false, gensRunning: 0, batteryPct: 100, powerState: 'normal' });
    T.alarms = [];
    this._showSimBar(false);
    this.app.vrui?.hideCaption();
  }
  _updatePower(dt) {
    const pw = this.pw; if (!pw || this.paused) return;
    pw.t += dt;
    const t = pw.t, T = this.app.telemetry, L2 = pw.lines;
    let phase;
    if (t < 3) phase = 'normal';
    else if (t < 3.4) phase = 'gridFail';
    else if (t < 5) phase = 'onBattery';
    else if (t < 15) phase = 'genStart';
    else if (t < 32) phase = 'onGen';
    else if (t < 42) phase = 'retransfer';
    else phase = 'done';
    if (phase !== pw.phase) {
      pw.phase = phase;
      if (phase === 'gridFail') { this.app.audio?.alarm(3); T.alarms = [{ level: 'crit', text: { de: 'Netzausfall Einspeisung A+B', en: 'Utility failure feeds A+B' }, t: this.app.time }, ...T.alarms]; }
      if (phase === 'genStart') T.alarms = [{ level: 'warn', text: { de: 'NEA-Start angefordert (8 Aggregate)', en: 'Generator start requested (8 sets)' }, t: this.app.time }, ...T.alarms];
      if (phase === 'onGen') T.alarms = [{ level: 'info', text: { de: 'Umschaltung auf NEA erfolgt', en: 'Transfer to generators completed' }, t: this.app.time }, ...T.alarms];
      if (phase === 'retransfer') T.alarms = [{ level: 'info', text: { de: 'Netz wieder da – Stabilitätsprüfung', en: 'Grid restored – stability check' }, t: this.app.time }, ...T.alarms];
      if (phase === 'done') { this.app.ui?.toast(this.app.i18n.t({ de: '✓ Simulation beendet – kein einziger Server ist ausgefallen.', en: '✓ Simulation finished – not a single server went down.' }), 'ok', 6000); this._stopPower(); return; }
      this.renderCaption();
    }
    // Telemetrie & Linien
    const gridOk = phase === 'normal' || (phase === 'retransfer' && t > 37);
    T.gridOk = phase === 'normal' || phase === 'retransfer';
    T.powerState = phase;
    T.onBattery = phase === 'onBattery' || phase === 'genStart';
    if (T.onBattery) T.batteryPct = Math.max(60, T.batteryPct - dt * 2.2);
    else if (T.batteryPct < 100) T.batteryPct = Math.min(100, T.batteryPct + dt * 1.2);
    if (phase === 'genStart') T.gensRunning = Math.min(8, Math.floor((t - 5) / 1.1) + 1);
    else if (phase === 'onGen') T.gensRunning = 8;
    else if (phase === 'retransfer') T.gensRunning = t > 37 ? Math.max(0, 8 - Math.floor((t - 37) / 0.6)) : 8;
    else T.gensRunning = 0;
    const genFeeding = phase === 'onGen' || (phase === 'retransfer' && t <= 37);
    L2.grid.material.uniforms.uColor.value.setHex(T.gridOk ? 0x3ccf7a : 0xff3b30);
    L2.grid.material.uniforms.uOn.value = T.gridOk ? 1 : 0;
    L2.trafo.material.uniforms.uColor.value.setHex(gridOk ? 0x3ccf7a : 0xff3b30);
    L2.trafo.material.uniforms.uOn.value = gridOk ? 1 : 0;
    L2.gen.material.uniforms.uColor.value.setHex(genFeeding ? 0xf5c400 : (T.gensRunning ? 0xb09000 : 0x666666));
    L2.gen.material.uniforms.uOn.value = genFeeding ? 1 : 0;
    L2.bat.material.uniforms.uColor.value.setHex(T.onBattery ? 0x5fd4ff : 0x555555);
    L2.bat.material.uniforms.uOn.value = T.onBattery ? 1 : 0;
    L2.ups.material.uniforms.uOn.value = T.onBattery ? 0 : 1;
    for (const l of Object.values(L2)) l.material.uniforms.uTime.value = this.app.time;
    // Rauch
    const sm = pw.smoke, run = T.gensRunning;
    sm.pts.material.opacity = Math.min(0.55, run / 8 * 0.55);
    for (let i = 0; i < sm.parts.length; i++) {
      const p = sm.parts[i];
      p.t = (p.t + dt) % 3;
      const k = p.t / 3;
      sm.pos[i * 3] = p.x + Math.sin(i) * 0.3 + k * 1.5;
      sm.pos[i * 3 + 1] = 4.6 + k * 6;
      sm.pos[i * 3 + 2] = -67.5 + Math.cos(i) * 0.3;
    }
    sm.pts.geometry.attributes.position.needsUpdate = true;
    // Untertitel-Timer aktualisieren
    this._capAcc = (this._capAcc || 0) + dt;
    if (this._capAcc > 0.5) { this._capAcc = 0; this.renderCaption(); }
  }

  // ---------------------------------------------------------------------------
  // Untertitel (Desktop-Leiste + VR-Panel)
  // ---------------------------------------------------------------------------
  _showSimBar(v) {
    const bar = document.getElementById('simBar');
    if (bar) bar.classList.toggle('hidden', !v || this.app.inXR);
    const nav = bar && bar.querySelectorAll('.sim-prev, .sim-next');
    if (nav) nav.forEach(b => b.style.display = this.active === 'packet' ? '' : 'none');
  }
  renderCaption() {
    const app = this.app;
    let title = '', text = '';
    if (this.active === 'packet' && this.pk) {
      title = `${this.s('simPacket')} · ${this.pk.step + 1}/${this.pk.steps.length}`;
      text = app.i18n.t(this.pk.steps[this.pk.step].t);
    } else if (this.active === 'power' && this.pw) {
      const T = app.telemetry, de = app.i18n.lang === 'de';
      title = `${this.s('simPower')} · t = ${this.pw.t.toFixed(1)} s`;
      const st = this.s('powerState_' + (this.pw.phase === 'done' ? 'normal' : this.pw.phase));
      const expl = {
        normal: { de: 'Alles läuft über das öffentliche Netz: Umspannwerk → Mittelspannung → Trafo → NSHV → USV → Stromschiene → Rack.', en: 'Everything runs on the public grid: substation → medium voltage → transformer → main LV board → UPS → busway → rack.' },
        gridFail: { de: 'Das Netz fällt aus! Die USV merkt es sofort.', en: 'The grid fails! The UPS notices immediately.' },
        onBattery: { de: 'Die USV versorgt die Server ohne Unterbrechung aus den Batterien (Doppelwandler: kein Umschaltmoment).', en: 'The UPS keeps the servers running from its batteries without any interruption (double conversion: no switchover gap).' },
        genStart: { de: 'Die Notstromaggregate (NEA) starten, laufen hoch und synchronisieren sich. Die Batterien überbrücken diese Sekunden.', en: 'The generators start, run up and synchronize. The batteries bridge these seconds.' },
        onGen: { de: 'Die Umschaltung (ATS) legt die Last auf die Aggregate. Die USV lädt ihre Batterien wieder auf. Diesel reicht für ≥ 48 h.', en: 'The transfer switch puts the load on the generators. The UPS recharges its batteries. Fuel lasts ≥ 48 h.' },
        retransfer: { de: 'Das Netz ist zurück. Nach einer Stabilitätsprüfung (real: einige Minuten) wird zurückgeschaltet; die Aggregate laufen nach und stoppen.', en: 'The grid is back. After a stability check (in reality several minutes) the load is transferred back; the generators cool down and stop.' },
      }[this.pw.phase] || { de: '', en: '' };
      text = `${st} — ${app.i18n.t(expl)}  ·  ${de ? 'Batterie' : 'Battery'} ${Math.round(T.batteryPct)} %  ·  NEA ${T.gensRunning}/8`;
    } else return;
    const bar = document.getElementById('simBar');
    if (bar) { bar.querySelector('.sim-title').textContent = title; bar.querySelector('.sim-text').textContent = text; }
    app.vrui?.showCaption(title, text, { controls: true });
  }

  update(dt) {
    if (this.on.water) {
      const tex = this.app.kit.flowTex;
      tex.offset.y += dt * 0.7 * tex.repeat.y;
    }
    if (this.on.air) this._updateAir(dt);
    if (this.active === 'packet') this._updatePacket(dt);
    if (this.active === 'power') this._updatePower(dt);
  }
}

function pointAlong(pts, d) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (d <= l || i === pts.length - 2) { const t = l > 0 ? Math.min(1, d / l) : 1; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    d -= l;
  }
  return pts[pts.length - 1];
}
