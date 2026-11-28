// ui.js — HTML-Oberfläche (Desktop/Tablet): Start, HUD, Minikarte, Info-Panel, Tour-Karte, Menü, Quiz, Glossar
import * as THREE from 'three';
import * as L from '../world/layout.js';
import { markupToHtml } from './canvasText.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const ZONE_AREA = {
  mmrA: 'network', mmrB: 'network', core: 'network', hall1: 'halls', hall2: 'halls',
  mv: 'power', elecA1: 'power', elecB1: 'power', elecA2: 'power', elecB2: 'power',
  chiller: 'cooling', galW1: 'cooling', galE1: 'cooling', galW2: 'cooling', galE2: 'cooling', heat: 'cooling',
  lobby: 'ops', noc: 'ops', staging: 'ops', dock: 'ops', store: 'ops', fire: 'ops', corridors: 'corr',
};
export const AREA_COLOR = { network: '#1d6f8c', halls: '#2b4f86', power: '#8a5418', cooling: '#1f7a6b', ops: '#5b3f86', corr: '#3a4652' };

export class UI {
  constructor(app) {
    this.app = app;
    this.S = app.content.ui;
    this.menuOpen = false;
    this.infoOpen = null;
    this.diagramAnim = null;
    this.quiz = null;
    this._miniTimer = 0;
    this._buildPlanCanvas();
    this._bind();
    this.applyLang();
    app.i18n.onChange(() => this.applyLang());
    app.on('room', (r) => this.setRoom(r));
    app.on('update', (dt) => this.update(dt));
    this._makeFader();
    this._makeWalkMarker();
  }

  s(key) { return this.app.i18n.t(this.S[key] || key); }
  t(obj) { return this.app.i18n.t(obj); }

  // ---------------------------------------------------------------------------
  _bind() {
    const app = this.app;
    $$('.lang-switch button').forEach(b => b.addEventListener('click', () => app.i18n.set(b.dataset.lang)));
    $('#btnLang').addEventListener('click', () => app.i18n.toggle());
    $('#btnMenu').addEventListener('click', () => this.toggleMenu('tour'));
    $('#btnMap').addEventListener('click', () => this.toggleMenu('map'));
    $('#btnVR2').addEventListener('click', () => app.xr?.enter());
    $('#minimap').addEventListener('click', () => this.toggleMenu('map'));
    $('#info .close').addEventListener('click', () => this.closeInfo());
    $('.menu-close').addEventListener('click', () => this.closeMenu());
    $$('.menu-tabs button[data-tab]').forEach(b => b.addEventListener('click', () => this.showTab(b.dataset.tab)));
    $('#menu').addEventListener('click', (e) => { if (e.target.id === 'menu') this.closeMenu(); });
    // Tour-Karte
    $('.tour-next').addEventListener('click', () => app.tour?.next());
    $('.tour-prev').addEventListener('click', () => app.tour?.prev());
    $('.tour-close').addEventListener('click', () => app.tour?.stop());
    $('.tour-more').addEventListener('click', () => app.tour?.openMain());
    $('.tour-action').addEventListener('click', () => app.tour?.runAction());
    // Sim-Leiste
    $('.sim-stop').addEventListener('click', () => app.sims?.stopActive());
    $('.sim-next').addEventListener('click', () => app.sims?.step(+1));
    $('.sim-prev').addEventListener('click', () => app.sims?.step(-1));
    $('.sim-pause').addEventListener('click', () => app.sims?.togglePause());
  }

  applyLang() {
    const lang = this.app.i18n.lang;
    document.documentElement.lang = lang;
    $$('[data-t]').forEach(el => { const k = el.dataset.t; if (this.S[k]) el.textContent = this.s(k); });
    $$('.lang-switch button').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
    $('#btnLang').textContent = lang === 'de' ? 'DE · en' : 'de · EN';
    document.title = this.s('appTitle');
    this.setRoom(this.app.room);
    this.updateProgress();
    if (this.infoOpen) this.openInfo(this.infoOpen, true);
    if (this.menuOpen) this.showTab(this.currentTab);
    this.app.tour?.render();
    this.app.sims?.renderCaption?.();
    const touch = 'ontouchstart' in window;
    $('#hint').textContent = this.app.inXR ? '' : this.s(touch ? 'hintTouch' : 'hintDesktop');
  }

  // ---------------------------------------------------------------------------
  // Laden / Start
  // ---------------------------------------------------------------------------
  static loading(p, label) {
    const bar = document.getElementById('loadbar');
    if (bar) bar.style.width = Math.round(p * 100) + '%';
    const t = document.getElementById('loadtext');
    if (t) t.textContent = label;
  }
  showStart(xrSupported) {
    $('#loading').classList.add('hidden');
    $('#start').classList.remove('hidden');
    this.app.inputBlocked = true;
    const vrBtn = $('#btnVR'), vr2 = $('#btnVR2');
    if (xrSupported) { vrBtn.classList.remove('hidden'); vr2.classList.remove('hidden'); $('#vrNote').textContent = this.s('vrAvailable'); }
    else $('#vrNote').textContent = this.s('vrNotAvailable');
    if (this.app.moduleErrors.length) {
      $('#errorsNote').textContent = this.s('modulesMissing') + ' ' + this.app.moduleErrors.map(e => e.name).join(', ');
    }
    return new Promise(resolve => {
      const go = (mode) => { $('#start').classList.add('hidden'); $('#hud').classList.remove('hidden'); this.app.inputBlocked = false; this.app.audio?.unlock(); resolve(mode); };
      $('#btnTour').onclick = () => go('tour');
      $('#btnFree').onclick = () => go('free');
      vrBtn.onclick = () => go('vr');
    });
  }

  // ---------------------------------------------------------------------------
  // HUD
  // ---------------------------------------------------------------------------
  setRoom(room) {
    const el = $('#roomName');
    if (!el) return;
    el.textContent = room ? this.t(room.name) : this.s('outside');
  }
  updateProgress() {
    const c = this.app.hotspots.countInfo();
    $('#progress').textContent = `ⓘ ${c.seen} / ${c.total} ${this.s('discovered')}`;
  }
  setHoverLabel(h) {
    const el = $('#hoverLabel');
    if (!h) { el.classList.add('hidden'); return; }
    let txt = '';
    if (h.kind === 'action') txt = '▶ ' + this.t(h.label);
    else { const c = this.app.content.hotspots[h.id]; txt = 'ⓘ ' + (c ? this.t(c.title) : h.id); }
    el.textContent = txt;
    el.classList.remove('hidden');
  }
  toast(text, kind = '', ms = 4200) {
    const el = document.createElement('div');
    el.className = 'toast ' + kind;
    el.textContent = typeof text === 'string' ? text : this.t(text);
    $('#toasts').appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 450); }, ms);
  }

  _makeFader() {
    const f = $('#fader');
    const app = this.app;
    const desktopFader = {
      to(op, dur) {
        return new Promise(res => {
          f.style.transition = `opacity ${dur}s`;
          f.style.opacity = String(op);
          setTimeout(res, dur * 1000 + 20);
        });
      },
    };
    this.desktopFader = desktopFader;
    app.fader = desktopFader;
  }

  _makeWalkMarker() {
    const g = new THREE.RingGeometry(0.22, 0.32, 32);
    g.rotateX(-Math.PI / 2);
    const m = new THREE.MeshBasicMaterial({ color: 0x5fd4ff, transparent: true, opacity: 0.85, depthWrite: false });
    this.walkMarker = new THREE.Mesh(g, m);
    this.walkMarker.visible = false;
    this.walkMarker.renderOrder = 5;
    this.app.scene.add(this.walkMarker);
  }
  showWalkMarker(x, z) { this.walkMarker.position.set(x, 0.02, z); this.walkMarker.visible = true; }
  hideWalkMarker() { this.walkMarker.visible = false; }

  update(dt) {
    if (this.walkMarker.visible) this.walkMarker.scale.setScalar(1 + 0.15 * Math.sin(this.app.time * 6));
    this._miniTimer += dt;
    if (this._miniTimer > 0.1 && !this.app.inXR) { this._miniTimer = 0; this.drawMinimap(); }
    if (this.diagramAnim) this.diagramAnim();
  }

  // ---------------------------------------------------------------------------
  // Grundriss (Minikarte & große Karte)
  // ---------------------------------------------------------------------------
  _buildPlanCanvas() {
    const F = L.SITE.fence;
    this.plan = { x0: F.x0 - 10, z0: F.z0 - 10, x1: F.x1 + 10, z1: F.z1 + 25, ppm: 5 };
    const P = this.plan;
    const W = Math.round((P.x1 - P.x0) * P.ppm), H = Math.round((P.z1 - P.z0) * P.ppm);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    this.planCanvas = cv;
    this._drawPlanBase();
  }
  _w2p(x, z) { const P = this.plan; return [(x - P.x0) * P.ppm, (z - P.z0) * P.ppm]; }
  _drawPlanBase() {
    const P = this.plan, c = this.planCanvas.getContext('2d');
    const W = this.planCanvas.width, H = this.planCanvas.height;
    const lang = this.app.i18n.lang;
    c.fillStyle = '#16231b'; c.fillRect(0, 0, W, H);
    // Zaun
    const F = L.SITE.fence;
    let [a, b] = this._w2p(F.x0, F.z0), [cx, cz] = this._w2p(F.x1, F.z1);
    c.fillStyle = '#1b2a21'; c.fillRect(a, b, cx - a, cz - b);
    c.strokeStyle = '#6f7d74'; c.setLineDash([6, 4]); c.lineWidth = 2; c.strokeRect(a, b, cx - a, cz - b); c.setLineDash([]);
    // Außenbereiche
    const rect = (r, col, label) => {
      const [x0, z0] = this._w2p(r.x0, r.z0), [x1, z1] = this._w2p(r.x1, r.z1);
      c.fillStyle = col; c.fillRect(x0, z0, x1 - x0, z1 - z0);
      if (label) { c.fillStyle = 'rgba(230,240,235,0.75)'; c.font = '600 22px "Segoe UI", Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, (x0 + x1) / 2, (z0 + z1) / 2); }
    };
    const S = L.SITE;
    rect(S.genYard, '#2a302c', lang === 'de' ? 'Notstrom-Aggregate' : 'Generators');
    rect(S.substation, '#2e2a26', lang === 'de' ? 'Umspannwerk' : 'Substation');
    rect(S.coolYard, '#22302e', lang === 'de' ? 'Rückkühler' : 'Dry coolers');
    rect(S.parking, '#2b2f33', lang === 'de' ? 'Parkplatz' : 'Parking');
    rect(S.dockApron, '#2b2f33', '');
    // Gebäude
    const B = L.BUILDING;
    [a, b] = this._w2p(B.x0, B.z0); [cx, cz] = this._w2p(B.x1, B.z1);
    c.fillStyle = '#273039'; c.fillRect(a - 2, b - 2, cx - a + 4, cz - b + 4);
    for (const r of L.ROOMS) {
      const [x0, z0] = this._w2p(r.x0, r.z0), [x1, z1] = this._w2p(r.x1, r.z1);
      c.fillStyle = AREA_COLOR[ZONE_AREA[r.zone]] || '#333';
      c.fillRect(x0, z0, x1 - x0, z1 - z0);
    }
    // Wände
    c.strokeStyle = '#dfe7ee'; c.lineCap = 'square';
    for (const w of L.WALLS) {
      c.lineWidth = w.ext ? 3 : 2;
      if (w.kind === 'fanwall') { c.strokeStyle = '#7fd1ff'; c.setLineDash([3, 3]); } else { c.strokeStyle = '#dfe7ee'; c.setLineDash([]); }
      const doors = (w.doors || []).slice().sort((p, q) => p.at - q.at);
      let cur = w.from;
      const seg = (s0, s1) => {
        c.beginPath();
        if (w.axis === 'x') { const [p0x, p0z] = this._w2p(s0, w.at), [p1x] = this._w2p(s1, w.at); c.moveTo(p0x, p0z); c.lineTo(p1x, p0z); }
        else { const [p0x, p0z] = this._w2p(w.at, s0), [, p1z] = this._w2p(w.at, s1); c.moveTo(p0x, p0z); c.lineTo(p0x, p1z); }
        c.stroke();
      };
      for (const d of doors) { if (d.type === 'facade') continue; seg(cur, d.at - d.w / 2); cur = d.at + d.w / 2; }
      seg(cur, w.to);
    }
    c.setLineDash([]);
    // Raumnamen
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const r of L.ROOMS) {
      if (r.zone === 'corridors' || r.zone.startsWith('gal')) continue;
      const [x0, z0] = this._w2p(r.x0, r.z0), [x1, z1] = this._w2p(r.x1, r.z1);
      const w = x1 - x0;
      const name = this.t(r.name);
      let fs = Math.min(26, Math.max(11, w / 9));
      c.font = `600 ${fs}px "Segoe UI", Arial`;
      const words = name.split(/ · | \(/);
      c.fillStyle = 'rgba(255,255,255,0.9)';
      words.slice(0, 2).forEach((wd, i) => c.fillText(wd.replace(')', ''), (x0 + x1) / 2, (z0 + z1) / 2 + (i - (Math.min(2, words.length) - 1) / 2) * fs * 1.15, w - 6));
    }
    this._planLang = lang;
  }

  drawMinimap() {
    const cv = $('#minimap');
    if (!cv || cv.offsetParent === null) return;
    if (this._planLang !== this.app.i18n.lang) this._drawPlanBase();
    const c = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const [px, pz] = this.app.playerXZ();
    const P = this.plan;
    const view = this.app.outside ? 150 : 70; // Meter sichtbar
    const s = W / view;
    c.fillStyle = '#0a1118'; c.fillRect(0, 0, W, H);
    const sx = (px - P.x0 - view / 2) * P.ppm, sz = (pz - P.z0 - view / 2) * P.ppm;
    c.drawImage(this.planCanvas, sx, sz, view * P.ppm, view * P.ppm, 0, 0, W, H);
    // Hotspots
    const hs = this.app.hotspots;
    for (const h of hs.list) {
      const x = (h.pos[0] - px) * s + W / 2, y = (h.pos[2] - pz) * s + H / 2;
      if (x < 0 || y < 0 || x > W || y > H) continue;
      c.fillStyle = h.kind === 'action' ? '#f0a040' : (hs.visited.has(h.id) ? '#7d8a96' : '#5fb6ff');
      c.beginPath(); c.arc(x, y, 2.4, 0, Math.PI * 2); c.fill();
    }
    // Tour-Ziel
    const st = this.app.tour?.currentStation?.();
    if (st) {
      const x = (st.pos[0] - px) * s + W / 2, y = (st.pos[1] - pz) * s + H / 2;
      c.strokeStyle = '#3ccf7a'; c.lineWidth = 2; c.beginPath(); c.arc(Math.max(6, Math.min(W - 6, x)), Math.max(6, Math.min(H - 6, y)), 5 + Math.sin(this.app.time * 5) * 1.5, 0, Math.PI * 2); c.stroke();
    }
    // Spieler
    const yaw = this.app.inXR ? this._xrYaw() : this.app.yaw;
    c.save(); c.translate(W / 2, H / 2); c.rotate(-yaw);
    c.fillStyle = 'rgba(95,212,255,0.18)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 34, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); c.closePath(); c.fill();
    c.fillStyle = '#ffffff'; c.strokeStyle = '#0a1118'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, -9); c.lineTo(6, 7); c.lineTo(0, 3); c.lineTo(-6, 7); c.closePath(); c.fill(); c.stroke();
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.font = '600 11px "Segoe UI", Arial'; c.textAlign = 'left'; c.fillText('N ↑', 8, 16);
  }
  _xrYaw() { const e = new THREE.Euler().setFromQuaternion(this.app.camera.getWorldQuaternion(new THREE.Quaternion()), 'YXZ'); return e.y; }

  // ---------------------------------------------------------------------------
  // Info-Panel
  // ---------------------------------------------------------------------------
  openInfo(h, refresh = false) {
    const app = this.app;
    const id = typeof h === 'string' ? h : h.id;
    const c = app.content.hotspots[id];
    this.infoOpen = id;
    const box = $('#info');
    box.classList.remove('hidden');
    $('.info-title', box).textContent = c ? this.t(c.title) : id;
    $('.info-sub', box).textContent = c && c.subtitle ? this.t(c.subtitle) : '';
    $('.info-body', box).innerHTML = c ? markupToHtml(this.t(c.body)) : `<p>${this.s('noContent')}</p>`;
    const facts = c && c.facts ? this.t(c.facts) : null;
    $('.info-facts', box).innerHTML = Array.isArray(facts) ? facts.map(r => `<tr><td>${escapeHtml(r[0])}</td><td>${escapeHtml(r[1])}</td></tr>`).join('') : '';
    // Diagramm
    const dwrap = $('.info-diagram', box);
    this.diagramAnim = null;
    const dkey = c && c.diagram;
    const dia = dkey && app.content.diagrams[dkey];
    if (dia) {
      dwrap.classList.remove('hidden');
      const cv = $('canvas', dwrap);
      const cssW = dwrap.clientWidth || 410;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const aspect = dia.aspect || 1.6;
      cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssW / aspect * dpr);
      cv.style.height = Math.round(cssW / aspect) + 'px';
      const ctx = cv.getContext('2d');
      const draw = () => { try { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); dia.draw(ctx, cssW, cssW / aspect, app.i18n.lang, app.time); } catch (e) { console.error('[diagram]', dkey, e); this.diagramAnim = null; } };
      draw();
      if (dia.animated) { let acc = 0; this.diagramAnim = () => { acc++; if (acc % 2 === 0) draw(); }; }
      $('.dia-title', dwrap).textContent = this.t(dia.title);
    } else dwrap.classList.add('hidden');
    // Verwandte
    const rel = $('.info-related', box);
    rel.innerHTML = '';
    if (c && c.related && c.related.length) {
      const lbl = document.createElement('div'); lbl.className = 'lbl'; lbl.textContent = this.s('related') + ':'; rel.appendChild(lbl);
      for (const rid of c.related) {
        const rc = app.content.hotspots[rid];
        if (!rc) continue;
        const b = document.createElement('button');
        b.textContent = this.t(rc.title);
        b.onclick = () => { const hh = app.hotspots.get(rid); this.openInfo(rid); if (hh) app.hotspots.markVisited(rid); app.tour?.onHotspot?.(rid); };
        rel.appendChild(b);
      }
    }
    if (!refresh) $('.info-scroll', box).scrollTop = 0;
    this.updateProgress();
  }
  closeInfo() {
    $('#info').classList.add('hidden');
    this.infoOpen = null;
    this.diagramAnim = null;
  }

  // ---------------------------------------------------------------------------
  // Menü
  // ---------------------------------------------------------------------------
  onEscape() {
    if (this.app.mode === 'overview') { this.exitOverview(); return; }
    if (this.infoOpen) { this.closeInfo(); return; }
    this.toggleMenu();
  }
  toggleMenu(tab) {
    if (this.menuOpen && (!tab || tab === this.currentTab)) { this.closeMenu(); return; }
    this.openMenu(tab || this.currentTab || 'tour');
  }
  openMenu(tab) {
    if (document.pointerLockElement) document.exitPointerLock();
    this.menuOpen = true;
    this.app.inputBlocked = true;
    $('#menu').classList.remove('hidden');
    this.showTab(tab);
  }
  closeMenu() {
    this.menuOpen = false;
    this.app.inputBlocked = false;
    $('#menu').classList.add('hidden');
  }
  showTab(tab) {
    this.currentTab = tab;
    $$('.menu-tabs button[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    const el = $('.menu-content');
    el.innerHTML = '';
    const fn = { tour: this._tabTour, map: this._tabMap, sim: this._tabSim, quiz: this._tabQuiz, glossary: this._tabGlossary, settings: this._tabSettings, help: this._tabHelp }[tab];
    if (fn) fn.call(this, el);
  }

  _tabTour(el) {
    const app = this.app, tour = app.tour;
    const stations = tour ? tour.stations : [];
    el.innerHTML = `<h3>${this.s('tabTour')}</h3>`;
    const top = document.createElement('div'); top.style.display = 'flex'; top.style.gap = '8px'; top.style.marginBottom = '12px';
    const bStart = document.createElement('button'); bStart.className = 'primary';
    bStart.textContent = tour && tour.index > 0 ? this.s('continueTour') : this.s('startTour');
    bStart.onclick = () => { this.closeMenu(); tour.start(tour.index > 0 ? tour.index : 0); };
    top.appendChild(bStart);
    if (tour && tour.active) { const bEnd = document.createElement('button'); bEnd.textContent = this.s('tourEnd'); bEnd.onclick = () => { tour.stop(); this.showTab('tour'); }; top.appendChild(bEnd); }
    const bPrint = document.createElement('button');
    bPrint.textContent = app.i18n.lang === 'de' ? '🖨 Arbeitsblatt (Beobachtungsaufträge)' : '🖨 Worksheet (observation tasks)';
    bPrint.onclick = () => this.printWorksheet();
    top.appendChild(bPrint);
    el.appendChild(top);
    const list = document.createElement('div'); list.className = 'list';
    stations.forEach((st, i) => {
      const b = document.createElement('button');
      const txt = app.content.tour[st.id];
      if (tour.done.has(st.id)) b.classList.add('done');
      b.innerHTML = `<span class="num">${i + 1}</span><span>${escapeHtml(txt ? this.t(txt.title) : st.id)}</span>`;
      b.onclick = () => { this.closeMenu(); tour.start(i); };
      list.appendChild(b);
    });
    el.appendChild(list);
  }

  /** Druckbares Arbeitsblatt aus den Beobachtungsaufträgen der Tour */
  printWorksheet() {
    const app = this.app, de = app.i18n.lang === 'de';
    const rows = app.tour.stations.map((st, i) => {
      const tx = app.content.tour[st.id];
      if (!tx) return '';
      return `<section><h2>${i + 1}. ${escapeHtml(this.t(tx.title))}</h2>${tx.task ? `<p class="task">${escapeHtml(this.t(tx.task))}</p>` : ''}<div class="lines"></div></section>`;
    }).join('');
    const html = `<!doctype html><html lang="${app.i18n.lang}"><head><meta charset="utf-8"><title>${de ? 'Arbeitsblatt – Begehbares Rechenzentrum' : 'Worksheet – Walkable Data Center'}</title>
      <style>body{font:12pt/1.45 "Segoe UI",Arial,sans-serif;color:#111;margin:18mm}h1{font-size:18pt;margin:0 0 4mm}.meta{border:1px solid #999;padding:3mm;margin-bottom:6mm}
      section{break-inside:avoid;margin-bottom:5mm}h2{font-size:12.5pt;margin:0 0 1.5mm;color:#1d2b3a}.task{margin:0 0 2mm}.lines{height:18mm;background:repeating-linear-gradient(transparent 0 8.5mm,#bbb 8.5mm 9mm)}
      @media print{button{display:none}}</style></head><body>
      <button onclick="print()" style="float:right;padding:6px 14px">${de ? 'Drucken' : 'Print'}</button>
      <h1>${de ? 'Arbeitsblatt: Rundgang durch ein Hyperscale-Rechenzentrum' : 'Worksheet: tour of a hyperscale data center'}</h1>
      <div class="meta">${de ? 'Name' : 'Name'}: ____________________ &nbsp; ${de ? 'Klasse' : 'Class'}: ________ &nbsp; ${de ? 'Datum' : 'Date'}: __________</div>
      ${rows}</body></html>`;
    const w = window.open('', '_blank');
    if (!w) { this.toast(de ? 'Pop-up wurde blockiert.' : 'Pop-up was blocked.', 'warn'); return; }
    w.document.write(html); w.document.close();
  }

  _tabMap(el) {
    const app = this.app;
    el.innerHTML = `<h3>${this.s('tabMap')}</h3><p class="small muted">${this.s('mapHint')}</p>`;
    const wrap = document.createElement('div'); wrap.className = 'bigmap-wrap';
    const cv = document.createElement('canvas'); cv.id = 'bigmap';
    wrap.appendChild(cv);
    el.appendChild(wrap);
    // Zeichnen
    requestAnimationFrame(() => {
      const cssW = cv.clientWidth, cssH = cv.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = cssW * dpr; cv.height = cssH * dpr;
      const c = cv.getContext('2d');
      if (this._planLang !== app.i18n.lang) this._drawPlanBase();
      const pc = this.planCanvas;
      const scale = Math.min(cv.width / pc.width, cv.height / pc.height);
      const ox = (cv.width - pc.width * scale) / 2, oy = (cv.height - pc.height * scale) / 2;
      c.fillStyle = '#0a1219'; c.fillRect(0, 0, cv.width, cv.height);
      c.drawImage(pc, ox, oy, pc.width * scale, pc.height * scale);
      const P = this.plan;
      const toPx = (x, z) => [ox + (x - P.x0) * P.ppm * scale, oy + (z - P.z0) * P.ppm * scale];
      // Orte
      for (const loc of app.locations) {
        const [x, y] = toPx(loc.pos[0], loc.pos[1]);
        c.fillStyle = '#f2c500'; c.beginPath(); c.arc(x, y, 4 * dpr, 0, Math.PI * 2); c.fill();
      }
      // Spieler
      const [px, pz] = app.playerXZ();
      const [x, y] = toPx(px, pz);
      c.fillStyle = '#5fd4ff'; c.beginPath(); c.arc(x, y, 6 * dpr, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 2 * dpr; c.stroke();
      cv.onclick = (e) => {
        const r = cv.getBoundingClientRect();
        const mx = (e.clientX - r.left) * dpr, my = (e.clientY - r.top) * dpr;
        const wx = (mx - ox) / (P.ppm * scale) + P.x0, wz = (my - oy) / (P.ppm * scale) + P.z0;
        this.closeMenu();
        app.teleport([wx, wz], app.yaw);
      };
    });
    // Orte nach Bereichen
    const groups = {};
    for (const loc of app.locations) (groups[loc.area || 'ops'] ||= []).push(loc);
    for (const [area, locs] of Object.entries(groups)) {
      const h = document.createElement('h4'); h.textContent = this.t(L.AREAS[area] || { de: area, en: area }); el.appendChild(h);
      const list = document.createElement('div'); list.className = 'list';
      for (const loc of locs) {
        const b = document.createElement('button');
        b.innerHTML = `<span class="num">⌖</span><span>${escapeHtml(this.t(loc.name))}</span>`;
        b.onclick = () => { this.closeMenu(); app.teleport(loc.pos, loc.look); };
        list.appendChild(b);
      }
      el.appendChild(list);
    }
  }

  _tabSim(el) {
    const app = this.app;
    el.innerHTML = `<h3>${this.s('tabSim')}</h3>`;
    const grid = document.createElement('div'); grid.className = 'sim-grid';
    const cards = [
      ['packet', 'simPacket', 'simPacketDesc'], ['power', 'simPower', 'simPowerDesc'], ['air', 'simAir', 'simAirDesc'],
      ['water', 'simWater', 'simWaterDesc'], ['xray', 'simXray', 'simXrayDesc'], ['net', 'simNet', 'simNetDesc'],
      ['fail', 'simFail', 'simFailDesc'], ['overview', 'overview', 'overviewDesc'],
    ];
    for (const [key, t, d] of cards) {
      const card = document.createElement('div'); card.className = 'sim-card';
      const on = key === 'overview' ? app.mode === 'overview' : app.sims?.isOn(key);
      card.innerHTML = `<h4>${this.s(t)}</h4><p>${this.s(d)}</p>`;
      const b = document.createElement('button'); b.className = on ? '' : 'primary';
      b.textContent = on ? this.s('stop') : this.s('start');
      b.onclick = () => {
        this.closeMenu();
        if (key === 'overview') { if (app.mode === 'overview') this.exitOverview(); else this.enterOverview(); return; }
        app.sims?.toggle(key);
      };
      card.appendChild(b);
      grid.appendChild(card);
    }
    el.appendChild(grid);
  }

  _tabQuiz(el) {
    const app = this.app;
    const pool = app.content.quiz || [];
    if (!this.quiz || this.quiz.finished) {
      el.innerHTML = `<h3>${this.s('tabQuiz')}</h3><p>${this.s('quizIntro')}</p>`;
      let best = null; try { best = localStorage.getItem('brz.quizBest'); } catch (e) { /* egal */ }
      if (this.quiz && this.quiz.finished) {
        const q = this.quiz;
        el.innerHTML += `<div class="quiz-explain"><b>${this.s('quizResult')}:</b> ${q.score} / ${q.items.length}</div>`;
      }
      if (best) el.innerHTML += `<p class="small muted">Best: ${best}</p>`;
      const b = document.createElement('button'); b.className = 'primary big'; b.textContent = this.quiz ? this.s('quizAgain') : this.s('quizStart');
      b.onclick = () => { this._newQuiz(); this.showTab('quiz'); };
      el.appendChild(b);
      if (!pool.length) el.innerHTML += `<p class="muted">${this.s('noContent')}</p>`;
      return;
    }
    const q = this.quiz, item = q.items[q.i];
    const lang = app.i18n.lang;
    el.innerHTML = `<div class="quiz-bar"><span>${this.s('quizQuestion')} ${q.i + 1} / ${q.items.length}</span><span>${this.s('quizScore')}: ${q.score}</span></div>
      <div class="quiz-q">${escapeHtml(this.t(item.q))}</div>`;
    const opts = document.createElement('div'); opts.className = 'quiz-opts';
    const optList = (item.options[lang] || item.options.de);
    optList.forEach((o, idx) => {
      const b = document.createElement('button'); b.textContent = o;
      if (q.answered != null) {
        if (idx === item.correct) b.classList.add('right');
        else if (idx === q.answered) b.classList.add('wrong');
      }
      b.onclick = () => {
        if (q.answered != null) return;
        q.answered = idx;
        if (idx === item.correct) { q.score++; app.audio?.chime(true); } else app.audio?.chime(false);
        this.showTab('quiz');
      };
      opts.appendChild(b);
    });
    el.appendChild(opts);
    if (q.answered != null) {
      const ex = document.createElement('div'); ex.className = 'quiz-explain';
      ex.innerHTML = `<b>${q.answered === item.correct ? this.s('quizRight') : this.s('quizWrong')}</b> ${escapeHtml(this.t(item.explain))}`;
      el.appendChild(ex);
      const nb = document.createElement('button'); nb.className = 'primary'; nb.style.marginTop = '12px';
      nb.textContent = this.s('next') + ' ▶';
      nb.onclick = () => {
        q.i++; q.answered = null;
        if (q.i >= q.items.length) {
          q.finished = true;
          try { const best = Number(localStorage.getItem('brz.quizBest') || 0); if (q.score > best) localStorage.setItem('brz.quizBest', String(q.score)); } catch (e) { /* egal */ }
        }
        this.showTab('quiz');
      };
      el.appendChild(nb);
    }
  }
  _newQuiz() {
    const pool = (this.app.content.quiz || []).slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    this.quiz = { items: pool.slice(0, Math.min(12, pool.length)), i: 0, score: 0, answered: null, finished: false };
  }

  _tabGlossary(el) {
    const app = this.app;
    el.innerHTML = `<h3>${this.s('tabGlossary')}</h3>`;
    const inp = document.createElement('input'); inp.className = 'gloss-search'; inp.placeholder = this.s('glossSearch');
    el.appendChild(inp);
    const list = document.createElement('div'); el.appendChild(list);
    const entries = Object.entries(app.content.glossary || {}).map(([k, v]) => ({ term: v.term ? this.t(v.term) : k, def: this.t(v.def) }))
      .sort((a, b) => a.term.localeCompare(b.term, app.i18n.lang));
    const render = () => {
      const q = inp.value.trim().toLowerCase();
      list.innerHTML = entries.filter(e => !q || e.term.toLowerCase().includes(q) || e.def.toLowerCase().includes(q))
        .map(e => `<div class="gloss-item"><b>${escapeHtml(e.term)}</b> – ${escapeHtml(e.def)}</div>`).join('');
    };
    inp.oninput = render; render();
    setTimeout(() => inp.focus(), 50);
  }

  _tabSettings(el) {
    const app = this.app, st = app.settings;
    el.innerHTML = `<h3>${this.s('tabSettings')}</h3>`;
    const row = (label, ctrl) => { const r = document.createElement('div'); r.className = 'toggle-row'; const l = document.createElement('label'); l.textContent = label; r.appendChild(l); r.appendChild(ctrl); el.appendChild(r); };
    const sel = (opts, val, on) => { const s = document.createElement('select'); for (const [v, t] of opts) { const o = document.createElement('option'); o.value = v; o.textContent = t; if (v === val) o.selected = true; s.appendChild(o); } s.onchange = () => on(s.value); return s; };
    const chk = (val, on) => { const b = document.createElement('button'); b.textContent = val ? this.s('on') : this.s('off'); b.className = val ? 'active' : ''; b.onclick = () => { on(!val); this.showTab('settings'); }; return b; };
    row(this.s('language'), sel([['de', 'Deutsch'], ['en', 'English']], app.i18n.lang, v => app.i18n.set(v)));
    row(this.s('quality'), sel([['auto', this.s('qualityAuto')], ['high', this.s('qualityHigh')], ['medium', this.s('qualityMedium')], ['low', this.s('qualityLow')]], st.quality, v => { st.quality = v; app.saveSettings(); this.toast(this.s('qualityReload')); }));
    row(this.s('sound'), chk(st.audio, v => { st.audio = v; app.saveSettings(); app.audio?.setEnabled(v); }));
    const vol = document.createElement('input'); vol.type = 'range'; vol.min = 0; vol.max = 1; vol.step = 0.05; vol.value = st.volume;
    vol.oninput = () => { st.volume = Number(vol.value); app.saveSettings(); app.audio?.setVolume(st.volume); };
    row(this.s('volume'), vol);
    row(this.s('mouseMode'), sel([['drag', this.s('mouseDrag')], ['lock', this.s('mouseLock')]], st.mouse, v => { st.mouse = v; app.saveSettings(); }));
    row(this.s('invertY'), chk(st.invertY, v => { st.invertY = v; app.saveSettings(); }));
    const sens = document.createElement('input'); sens.type = 'range'; sens.min = 0.3; sens.max = 2.5; sens.step = 0.1; sens.value = st.sensitivity;
    sens.oninput = () => { st.sensitivity = Number(sens.value); app.saveSettings(); };
    row(this.s('sensitivity'), sens);
    row(this.s('markers'), chk(st.markers, v => { st.markers = v; app.saveSettings(); if (app.hotspots.uniforms) app.hotspots.uniforms.uShow.value = v ? 1 : 0; }));
    if (app.bakes && app.bakes.manifest) {
      row(this.s('baked'), chk(st.baked !== false, v => { st.baked = v; app.saveSettings(); this.toast(this.s('qualityReload')); }));
      const br = document.createElement('input'); br.type = 'range'; br.min = 0.5; br.max = 1.8; br.step = 0.05; br.value = st.bakeBrightness ?? 1;
      br.oninput = () => { st.bakeBrightness = Number(br.value); app.saveSettings(); app.bakes.setBrightness(st.bakeBrightness); };
      row(this.s('bakeBrightness'), br);
    }
    const rb = document.createElement('button'); rb.textContent = this.s('resetProgress');
    rb.onclick = () => { app.hotspots.resetVisited(); app.tour?.reset(); this.updateProgress(); this.toast('✓'); };
    row(this.s('resetProgress'), rb);
  }

  _tabHelp(el) {
    const de = this.app.i18n.lang === 'de';
    el.innerHTML = `<h3>${this.s('tabHelp')}</h3><div class="help-grid">
      <div><b>${de ? 'PC / Laptop' : 'PC / laptop'}</b><br>
        <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> ${de ? 'gehen' : 'walk'}, <kbd>Shift</kbd> ${de ? 'schneller' : 'faster'}<br>
        ${de ? 'Maus gedrückt ziehen = umsehen' : 'Drag mouse = look around'}<br>
        ${de ? 'Doppelklick auf den Boden = hingehen' : 'Double-click floor = walk there'}<br>
        ${de ? 'Klick auf ⓘ oder Gerät = Erklärung' : 'Click ⓘ or device = explanation'}<br>
        <kbd>M</kbd> ${de ? 'Karte' : 'map'} · <kbd>T</kbd> Tour · <kbd>L</kbd> ${de ? 'Sprache' : 'language'} · <kbd>X</kbd> ${de ? 'Röntgenblick' : 'x-ray'} · <kbd>Esc</kbd> ${de ? 'Menü' : 'menu'}<br>
        <kbd>N</kbd>/<kbd>B</kbd> ${de ? 'Tour weiter/zurück' : 'tour next/back'} · ${de ? 'Mausrad = Zoom' : 'wheel = zoom'}</div>
      <div><b>Meta Quest 3</b><br>${this.s('vrHelp')}</div>
      <div><b>${de ? 'Tablet / Smartphone' : 'Tablet / phone'}</b><br>${de ? 'Wischen = umsehen, Joystick links unten = gehen, Tippen auf ⓘ = Erklärung, Tippen auf den Boden = hingehen.' : 'Swipe = look, joystick bottom left = walk, tap ⓘ = explanation, tap floor = walk there.'}</div>
      <div><b>${de ? 'Für Lehrkräfte' : 'For teachers'}</b><br>${de ? 'Die geführte Tour hat 31 Stationen mit Beobachtungsaufträgen. Unter „Simulationen“ lassen sich Paketreise, Stromausfall, Luftströmung, Kühlkreisläufe und Röntgenblick starten. Das Quiz prüft das Gelernte. Fortschritt wird im Browser gespeichert.' : 'The guided tour has 31 stations with observation tasks. Under "Simulations" you can start the packet journey, power failure, airflow, cooling loops and x-ray view. The quiz checks what was learned. Progress is stored in the browser.'}</div>
    </div>`;
  }

  // ---------------------------------------------------------------------------
  // Übersicht (Gebäudeschnitt von oben)
  // ---------------------------------------------------------------------------
  enterOverview() {
    const app = this.app;
    if (!app.overviewCamera) app.overviewCamera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 4000);
    app.overviewCamera.aspect = window.innerWidth / window.innerHeight; app.overviewCamera.updateProjectionMatrix();
    const [px, pz] = app.playerXZ();
    app.input.orbit.target.set(L.insideBuilding(px, pz) ? px * 0.5 : 0, 0, L.insideBuilding(px, pz) ? pz * 0.5 : 0);
    app.mode = 'overview';
    app.scene.fog.far = 6000;
    app.updateZones(true);
    $('#hint').textContent = (app.i18n.lang === 'de' ? 'Ziehen = drehen · Rechte Maustaste = verschieben · Rad = Zoom · Klick = dorthin springen · Esc = zurück' : 'Drag = rotate · right mouse = pan · wheel = zoom · click = jump there · Esc = back');
    this.toast(this.s('overview'));
  }
  exitOverview(pos) {
    const app = this.app;
    app.mode = 'walk';
    app.scene.fog.far = 1500;
    this.applyLang();
    if (pos) app.teleport(pos, app.yaw); else app.updateZones(true);
  }
}

export function escapeHtml(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
