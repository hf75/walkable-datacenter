// vrui.js — 3D-Bedienfelder für VR (Canvas-Texturen): Info, Tour, Menü, Quiz, Hinweise
import * as THREE from 'three';
import { layoutMarkup, drawLayout, wrapText } from './canvasText.js';
import { FONT } from '../world/textures.js';
import * as L from '../world/layout.js';

const BG = 'rgba(13,21,30,0.96)', LINE = 'rgba(140,170,200,0.35)', ACC = '#39a0ff', TXT = '#e8eef5', MUTED = '#9fb0c2';

function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

class Panel {
  constructor(ui, wM, hM, pw, ph, name) {
    this.ui = ui; this.wM = wM; this.hM = hM; this.pw = pw; this.ph = ph; this.name = name;
    this.canvas = document.createElement('canvas'); this.canvas.width = pw; this.canvas.height = ph;
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(wM, hM), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, toneMapped: false, depthWrite: true }));
    this.mesh.renderOrder = 20; this.mesh.visible = false; this.mesh.name = 'vrpanel:' + name;
    ui.app.scene.add(this.mesh);
    this.buttons = []; this.hoverId = null; this.scrollY = 0; this.maxScroll = 0;
  }
  get visible() { return this.mesh.visible; }
  show() { this.mesh.visible = true; this.redraw(); }
  hide() { this.mesh.visible = false; }
  /** vor dem Kopf platzieren: yawDeg (+ = links), Abstand, Höhenversatz */
  place(yawDeg = 0, dist = 1.1, dy = -0.12) {
    const app = this.ui.app;
    const head = app.headWorld();
    const q = app.camera.getWorldQuaternion(new THREE.Quaternion());
    const yaw = new THREE.Euler().setFromQuaternion(q, 'YXZ').y + THREE.MathUtils.degToRad(yawDeg);
    const dir = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    this.mesh.position.copy(head).addScaledVector(dir, dist);
    this.mesh.position.y = head.y + dy;
    this.mesh.rotation.set(0, yaw, 0);
    this.mesh.updateMatrixWorld();
  }
  raycast(ray) {
    if (!this.mesh.visible) return null;
    const inv = new THREE.Matrix4().copy(this.mesh.matrixWorld).invert();
    const o = ray.origin.clone().applyMatrix4(inv), d = ray.direction.clone().transformDirection(inv);
    if (Math.abs(d.z) < 1e-6) return null;
    const t = -o.z / d.z;
    if (t <= 0) return null;
    const x = o.x + d.x * t, y = o.y + d.y * t;
    if (Math.abs(x) > this.wM / 2 || Math.abs(y) > this.hM / 2) return null;
    const world = ray.origin.clone().addScaledVector(ray.direction, 1).sub(ray.origin);
    const dist = t * world.length();
    return { panel: this, dist, px: (x / this.wM + 0.5) * this.pw, py: (0.5 - y / this.hM) * this.ph };
  }
  btnAt(px, py) { return this.buttons.find(b => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) || null; }
  setHover(px, py) {
    const b = px == null ? null : this.btnAt(px, py);
    const id = b ? b.id : null;
    if (id !== this.hoverId) { this.hoverId = id; this.redraw(); }
  }
  click(px, py) { const b = this.btnAt(px, py); if (b && b.fn) { this.ui.app.audio?.click(); b.fn(); } }
  scroll(dy) {
    if (this.maxScroll <= 0) return;
    const ns = Math.max(0, Math.min(this.maxScroll, this.scrollY + dy));
    if (ns !== this.scrollY) { this.scrollY = ns; this.redraw(); }
  }
  // Zeichenhilfen
  bg(title) {
    const c = this.ctx, W = this.pw, H = this.ph;
    c.clearRect(0, 0, W, H);
    c.fillStyle = BG; rr(c, 4, 4, W - 8, H - 8, 34); c.fill();
    c.strokeStyle = LINE; c.lineWidth = 3; rr(c, 4, 4, W - 8, H - 8, 34); c.stroke();
    this.buttons = [];
  }
  button(id, x, y, w, h, label, fn, opts = {}) {
    const c = this.ctx;
    const hov = this.hoverId === id;
    c.fillStyle = opts.primary ? (hov ? '#4cafff' : '#1f7fd6') : opts.active ? (hov ? 'rgba(57,160,255,0.45)' : 'rgba(57,160,255,0.28)') : (hov ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)');
    rr(c, x, y, w, h, 16); c.fill();
    c.strokeStyle = hov ? '#9fd4ff' : LINE; c.lineWidth = 2.5; rr(c, x, y, w, h, 16); c.stroke();
    c.fillStyle = '#fff'; c.font = `600 ${opts.size || 30}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(label, x + w / 2, y + h / 2 + 1, w - 16);
    this.buttons.push({ id, x, y, w, h, fn });
  }
  redraw() { if (!this.mesh.visible) return; this.draw(); this.tex.needsUpdate = true; }
  draw() { }
}

export class VRUI {
  constructor(app) {
    this.app = app;
    this.S = app.content.ui;
    this.info = new Panel(this, 0.95, 1.2, 1024, 1294, 'info');
    this.info.draw = () => this._drawInfo();
    this.menu = new Panel(this, 1.15, 0.86, 1280, 958, 'menu');
    this.menu.draw = () => this._drawMenu();
    this.tour = new Panel(this, 0.85, 0.6, 1024, 722, 'tour');
    this.tour.draw = () => this._drawTour();
    this.caption = new Panel(this, 1.0, 0.3, 1200, 360, 'caption');
    this.caption.draw = () => this._drawCaption();
    this.panels = [this.info, this.menu, this.tour, this.caption];
    this.menuTab = 'tour';
    this.infoId = null;
    this.hovers = {};
    this.quiz = null;
    app.i18n.onChange(() => { this._layoutInfo(); for (const p of this.panels) p.redraw(); });
    app.on('update', (dt) => this._tick(dt));
  }
  s(k) { return this.app.i18n.t(this.S[k] || k); }
  t(o) { return this.app.i18n.t(o); }

  onEnterXR() {
    // Begrüßung / Hilfe als Menü
    this.menuTab = this.app.tour?.active ? 'tour' : 'help';
    this.menu.place(0, 1.3, -0.1); this.menu.show();
  }
  onExitXR() { for (const p of this.panels) p.hide(); }

  raycast(ray) {
    let best = null;
    for (const p of this.panels) { const h = p.raycast(ray); if (h && (!best || h.dist < best.dist)) best = h; }
    return best;
  }
  hover(ci, hit) {
    const prev = this.hovers[ci];
    if (prev && (!hit || prev !== hit.panel)) prev.setHover(null);
    this.hovers[ci] = hit ? hit.panel : null;
    if (hit) hit.panel.setHover(hit.px, hit.py);
  }
  click(hit) { hit.panel.click(hit.px, hit.py); }
  scroll(hit, dy) { hit.panel.scroll(dy); }
  closeTop() {
    if (this.info.visible) { this.info.hide(); return; }
    if (this.menu.visible) { this.menu.hide(); return; }
    if (this.caption.visible && !this.app.sims?.active) { this.caption.hide(); }
  }
  toggleMenu() {
    if (this.menu.visible) { this.menu.hide(); return; }
    this.menu.place(0, 1.25, -0.1); this.menu.show();
  }

  // ---------------- Info ----------------
  openInfo(id) {
    this.infoId = id;
    this.info.scrollY = 0;
    this._layoutInfo();
    this.info.place(-22, 1.05, -0.08);
    this.info.show();
  }
  _layoutInfo() {
    const id = this.infoId;
    if (!id) return;
    const c = this.info.ctx;
    const ct = this.app.content.hotspots[id];
    this._info = { ct, layout: ct ? layoutMarkup(c, this.t(ct.body), { width: 1024 - 110, size: 29 }) : null };
  }
  _drawInfo() {
    const p = this.info, c = p.ctx, W = p.pw, H = p.ph;
    p.bg();
    const ct = this._info && this._info.ct;
    const title = ct ? this.t(ct.title) : this.infoId;
    c.fillStyle = '#fff'; c.font = `700 44px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'top';
    const tl = wrapText(c, title, W - 190);
    tl.slice(0, 2).forEach((l, i) => c.fillText(l, 48, 40 + i * 52));
    let y = 40 + Math.min(2, tl.length) * 52 + 10;
    if (ct && ct.subtitle) {
      c.fillStyle = ACC; c.font = `500 28px ${FONT}`;
      const sl = wrapText(c, this.t(ct.subtitle), W - 100);
      sl.slice(0, 3).forEach((l, i) => c.fillText(l, 48, y + i * 36));
      y += Math.min(3, sl.length) * 36 + 12;
    }
    p.button('close', W - 130, 30, 90, 70, '✕', () => p.hide(), { size: 36 });
    const top = y, bottom = H - 120;
    // scrollbarer Inhalt (Diagramm + Text + Fakten)
    c.save(); c.beginPath(); c.rect(0, top, W, bottom - top); c.clip();
    let cy = top - p.scrollY;
    const dia = ct && ct.diagram && this.app.content.diagrams[ct.diagram];
    if (dia) {
      const dw = W - 96, dh = dw / (dia.aspect || 1.6);
      if (cy + dh > top - 10 && cy < bottom) {
        c.save(); c.translate(48, cy); c.beginPath(); c.rect(0, 0, dw, dh); c.clip();
        try { dia.draw(c, dw, dh, this.app.i18n.lang, this.app.time); } catch (e) { /* egal */ }
        c.restore();
      }
      cy += dh + 24;
      this._diaAnimated = !!dia.animated;
    } else this._diaAnimated = false;
    if (this._info && this._info.layout) {
      drawLayout(c, this._info.layout, 50, cy, top - 40, bottom + 40, { text: '#dde6ef', strong: '#ffffff', bullet: ACC });
      cy += this._info.layout.height + 10;
    } else if (!ct) {
      c.fillStyle = MUTED; c.font = `400 28px ${FONT}`; c.fillText(this.s('noContent'), 50, cy); cy += 50;
    }
    const facts = ct && ct.facts ? this.t(ct.facts) : null;
    if (Array.isArray(facts)) {
      for (const [k, v] of facts) {
        c.strokeStyle = LINE; c.lineWidth = 2; c.beginPath(); c.moveTo(50, cy); c.lineTo(W - 50, cy); c.stroke();
        c.fillStyle = MUTED; c.font = `400 26px ${FONT}`; c.textBaseline = 'top';
        const kl = wrapText(c, k, 360), vl = (() => { c.font = `600 26px ${FONT}`; return wrapText(c, v, W - 480); })();
        c.font = `400 26px ${FONT}`; c.fillStyle = MUTED; kl.forEach((l, i) => c.fillText(l, 50, cy + 10 + i * 32));
        c.font = `600 26px ${FONT}`; c.fillStyle = '#fff'; vl.forEach((l, i) => c.fillText(l, 430, cy + 10 + i * 32));
        cy += Math.max(kl.length, vl.length) * 32 + 20;
      }
    }
    c.restore();
    const contentH = cy + p.scrollY - top;
    p.maxScroll = Math.max(0, contentH - (bottom - top) + 20);
    // Fußleiste
    c.strokeStyle = LINE; c.beginPath(); c.moveTo(30, bottom + 8); c.lineTo(W - 30, bottom + 8); c.stroke();
    if (p.maxScroll > 0) {
      p.button('up', 48, H - 98, 150, 70, '▲', () => p.scroll(-260), { size: 32 });
      p.button('down', 210, H - 98, 150, 70, '▼', () => p.scroll(260), { size: 32 });
      const frac = p.scrollY / p.maxScroll;
      c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(W - 22, top, 8, bottom - top);
      c.fillStyle = ACC; c.fillRect(W - 22, top + frac * (bottom - top - 80), 8, 80);
    }
    p.button('closeB', W - 300, H - 98, 250, 70, this.s('close'), () => p.hide());
  }

  // ---------------- Tour ----------------
  showTour(st, tx, i, n) {
    if (!this.app.inXR) return;
    this._tour = { st, tx, i, n };
    this.tour.place(38, 1.15, -0.22);
    this.tour.show();
  }
  hideTour() { this.tour.hide(); }
  _drawTour() {
    const p = this.tour, c = p.ctx, W = p.pw, H = p.ph;
    p.bg();
    const d = this._tour; if (!d) return;
    const app = this.app;
    c.fillStyle = '#3ccf7a'; c.font = `700 26px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillText(`${this.s('station').toUpperCase()} ${d.i + 1} / ${d.n}`, 44, 32);
    c.fillStyle = '#fff'; c.font = `700 40px ${FONT}`;
    c.fillText(d.tx ? this.t(d.tx.title) : d.st.id, 44, 68, W - 88);
    const body = d.tx ? this.t(d.tx.text) : '';
    const lay = layoutMarkup(c, body, { width: W - 96, size: 26, lh: 1.36 });
    const top = 128, bottom = H - 210;
    c.save(); c.beginPath(); c.rect(0, top, W, bottom - top); c.clip();
    drawLayout(c, lay, 46, top - p.scrollY, top - 30, bottom + 30, { text: '#dde6ef', strong: '#fff', bullet: ACC });
    c.restore();
    p.maxScroll = Math.max(0, lay.height - (bottom - top));
    if (d.tx && d.tx.task) {
      c.fillStyle = 'rgba(245,196,0,0.12)'; rr(c, 40, bottom + 6, W - 80, 86, 14); c.fill();
      c.fillStyle = '#f5c400'; c.fillRect(40, bottom + 6, 6, 86);
      c.fillStyle = '#f3e6b0'; c.font = `500 23px ${FONT}`;
      const tl = wrapText(c, '👁 ' + this.t(d.tx.task), W - 120);
      tl.slice(0, 3).forEach((l, i) => c.fillText(l, 60, bottom + 14 + i * 26));
    }
    const by = H - 104, bh = 74;
    p.button('prev', 40, by, 150, bh, '◀', () => app.tour.prev(), { size: 32 });
    if (d.st.main) p.button('more', 205, by, 260, bh, this.s('moreInfo'), () => app.tour.openMain());
    if (d.st.action) p.button('act', 480, by, 260, bh, '▶ ' + this.t(d.st.action.label).slice(0, 18), () => app.tour.runAction(), { size: 24 });
    p.button('next', W - 230, by, 190, bh, this.s('next') + ' ▶', () => app.tour.next(), { primary: true });
  }

  // ---------------- Simulation / Hinweis ----------------
  showCaption(title, text, opts = {}) {
    if (!this.app.inXR) return;
    this._cap = { title, text, controls: opts.controls };
    if (!this.caption.visible || opts.replace) this.caption.place(0, 1.3, 0.42);
    this.caption.show();
  }
  hideCaption() { this.caption.hide(); }
  _drawCaption() {
    const p = this.caption, c = p.ctx, W = p.pw, H = p.ph;
    p.bg();
    const d = this._cap; if (!d) return;
    c.fillStyle = ACC; c.font = `700 30px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'top';
    c.fillText(d.title.toUpperCase(), 44, 30, W - 340);
    c.fillStyle = '#fff'; c.font = `500 30px ${FONT}`;
    wrapText(c, d.text, W - 90).slice(0, 5).forEach((l, i) => c.fillText(l, 44, 80 + i * 40));
    if (d.controls) {
      const sims = this.app.sims;
      p.button('cprev', W - 300, 24, 80, 60, '◀', () => sims?.step(-1), { size: 28 });
      p.button('cnext', W - 210, 24, 80, 60, '▶', () => sims?.step(1), { size: 28 });
      p.button('cstop', W - 120, 24, 80, 60, '✕', () => sims?.stopActive(), { size: 28 });
    }
  }

  // ---------------- Menü ----------------
  _drawMenu() {
    const p = this.menu, c = p.ctx, W = p.pw, H = p.ph;
    const app = this.app;
    p.bg();
    const tabs = [['tour', this.s('tabTour')], ['places', this.s('tabMap')], ['sim', this.s('tabSim')], ['quiz', this.s('tabQuiz')], ['help', this.s('tabHelp')]];
    let x = 30;
    for (const [id, label] of tabs) { p.button('tab_' + id, x, 26, 200, 64, label, () => { this.menuTab = id; p.scrollY = 0; p.redraw(); }, { active: this.menuTab === id, size: 26 }); x += 210; }
    p.button('close', W - 104, 26, 76, 64, '✕', () => p.hide(), { size: 32 });
    const top = 120;
    c.textAlign = 'left'; c.textBaseline = 'top';
    if (this.menuTab === 'tour') {
      const tour = app.tour, n = tour.stations.length;
      c.fillStyle = '#fff'; c.font = `600 32px ${FONT}`;
      c.fillText(tour.active ? `${this.s('station')} ${tour.index + 1} / ${n}` : this.s('startTour'), 40, top);
      p.button('tstart', 40, top + 56, 330, 76, tour.index > 0 ? this.s('continueTour') : this.s('startTour'), () => { p.hide(); tour.start(tour.index || 0); }, { primary: true });
      if (tour.active) p.button('tstop', 390, top + 56, 260, 76, this.s('tourEnd'), () => { tour.stop(); p.redraw(); });
      // Stationsraster
      const cols = 8, bw = 140, bh = 66;
      tour.stations.forEach((st, i) => {
        const bx = 40 + (i % cols) * (bw + 12), byy = top + 160 + Math.floor(i / cols) * (bh + 12);
        p.button('st' + i, bx, byy, bw, bh, String(i + 1), () => { p.hide(); tour.start(i); }, { active: tour.done.has(st.id) || (tour.active && tour.index === i), size: 28 });
      });
      c.fillStyle = MUTED; c.font = `400 24px ${FONT}`;
      const curT = tour.stations[tour.index] && app.content.tour[tour.stations[tour.index].id];
      if (curT) c.fillText('→ ' + this.t(curT.title), 40, H - 70, W - 80);
    } else if (this.menuTab === 'places') {
      const locs = app.locations;
      const cols = 3, bw = (W - 80 - (cols - 1) * 14) / cols, bh = 62;
      const maxRows = Math.floor((H - top - 30) / (bh + 10));
      const start = Math.round(p.scrollY / (bh + 10)) * cols;
      p.maxScroll = Math.max(0, Math.ceil(locs.length / cols - maxRows) * (bh + 10));
      locs.slice(start, start + maxRows * cols).forEach((loc, k) => {
        const bx = 40 + (k % cols) * (bw + 14), byy = top + Math.floor(k / cols) * (bh + 10);
        p.button('loc' + (start + k), bx, byy, bw, bh, this.t(loc.name), () => { p.hide(); app.teleport(loc.pos, loc.look); }, { size: 24 });
      });
    } else if (this.menuTab === 'sim') {
      const items = [['packet', 'simPacket'], ['power', 'simPower'], ['air', 'simAir'], ['water', 'simWater'], ['xray', 'simXray'], ['net', 'simNet'], ['fail', 'simFail']];
      items.forEach(([key, lbl], k) => {
        const on = app.sims?.isOn(key);
        const bx = 40 + (k % 2) * 600, byy = top + Math.floor(k / 2) * 92;
        p.button('sim_' + key, bx, byy, 580, 78, (on ? '■ ' : '▶ ') + this.s(lbl), () => { app.sims?.toggle(key); p.redraw(); }, { active: on, size: 27 });
      });
      p.button('lang', 40, H - 110, 300, 76, this.app.i18n.lang === 'de' ? 'English' : 'Deutsch', () => app.i18n.toggle());
      p.button('exitvr', W - 340, H - 110, 300, 76, this.app.i18n.lang === 'de' ? 'VR verlassen' : 'Exit VR', () => app.xr?.exit());
    } else if (this.menuTab === 'quiz') {
      this._drawQuiz(p, c, W, H, top);
    } else {
      c.fillStyle = '#fff'; c.font = `700 36px ${FONT}`;
      c.fillText(this.s('appTitle'), 40, top);
      c.fillStyle = '#dde6ef'; c.font = `400 27px ${FONT}`;
      const lines = wrapText(c, this.s('vrHelp'), W - 80);
      lines.forEach((l, i) => c.fillText(l, 40, top + 60 + i * 38));
      const y2 = top + 80 + lines.length * 38;
      c.fillStyle = MUTED;
      wrapText(c, this.s('startIntro'), W - 80).slice(0, 6).forEach((l, i) => c.fillText(l, 40, y2 + i * 36));
      p.button('lang2', 40, H - 110, 300, 76, this.app.i18n.lang === 'de' ? 'English' : 'Deutsch', () => app.i18n.toggle());
      p.button('tour2', W - 420, H - 110, 380, 76, this.s('startTour'), () => { p.hide(); app.tour.start(app.tour.index || 0); }, { primary: true });
    }
  }
  _drawQuiz(p, c, W, H, top) {
    const app = this.app, pool = app.content.quiz || [];
    if (!this.quiz || this.quiz.done) {
      c.fillStyle = '#fff'; c.font = `600 30px ${FONT}`;
      wrapText(c, this.s('quizIntro'), W - 80).forEach((l, i) => c.fillText(l, 40, top + i * 40));
      if (this.quiz && this.quiz.done) { c.fillStyle = '#3ccf7a'; c.font = `700 40px ${FONT}`; c.fillText(`${this.s('quizResult')}: ${this.quiz.score} / ${this.quiz.items.length}`, 40, top + 130); }
      if (pool.length) p.button('qstart', 40, top + 210, 380, 80, this.quiz ? this.s('quizAgain') : this.s('quizStart'), () => {
        const arr = pool.slice(); for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
        this.quiz = { items: arr.slice(0, Math.min(10, arr.length)), i: 0, score: 0, ans: null, done: false }; p.redraw();
      }, { primary: true });
      return;
    }
    const q = this.quiz, it = q.items[q.i], lang = app.i18n.lang;
    c.fillStyle = MUTED; c.font = `500 24px ${FONT}`; c.fillText(`${this.s('quizQuestion')} ${q.i + 1}/${q.items.length} · ${this.s('quizScore')} ${q.score}`, 40, top);
    c.fillStyle = '#fff'; c.font = `600 30px ${FONT}`;
    const ql = wrapText(c, this.t(it.q), W - 80); ql.slice(0, 3).forEach((l, i) => c.fillText(l, 40, top + 40 + i * 38));
    const opts = it.options[lang] || it.options.de;
    opts.forEach((o, k) => {
      const byy = top + 170 + k * 88;
      let label = o.length > 70 ? o.slice(0, 68) + '…' : o;
      if (q.ans != null) label = (k === it.correct ? '✓ ' : k === q.ans ? '✗ ' : '') + label;
      p.button('qo' + k, 40, byy, W - 80, 76, label, () => { if (q.ans != null) return; q.ans = k; if (k === it.correct) { q.score++; app.audio?.chime(true); } else app.audio?.chime(false); p.redraw(); }, { size: 25, active: q.ans != null && k === it.correct });
    });
    if (q.ans != null) {
      c.fillStyle = q.ans === it.correct ? '#3ccf7a' : '#ff8a80'; c.font = `500 23px ${FONT}`;
      wrapText(c, this.t(it.explain), W - 360).slice(0, 2).forEach((l, i) => c.fillText(l, 40, H - 110 + i * 30));
      p.button('qnext', W - 300, H - 110, 260, 76, this.s('next') + ' ▶', () => { q.i++; q.ans = null; if (q.i >= q.items.length) q.done = true; p.redraw(); }, { primary: true });
    }
  }

  _tick(dt) {
    if (!this.app.inXR) return;
    this._acc = (this._acc || 0) + dt;
    if (this._acc > 0.12) {
      this._acc = 0;
      if (this.info.visible && this._diaAnimated) this.info.redraw();
    }
  }
}
