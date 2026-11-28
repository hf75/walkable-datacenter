// tour.js — Geführte Tour: Stationen anfahren, Texte zeigen, Aktionen auslösen
import { markupToHtml } from './canvasText.js';

const KEY = 'brz.tour';

export class Tour {
  constructor(app) {
    this.app = app;
    this.stations = (app.content.stations || []).filter(s => s && s.id);
    this.index = 0;
    this.active = false;
    this.done = new Set();
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (Number.isInteger(d.index)) this.index = Math.min(d.index, Math.max(0, this.stations.length - 1));
      (d.done || []).forEach(x => this.done.add(x));
    } catch (e) { /* egal */ }
  }
  _save() { try { localStorage.setItem(KEY, JSON.stringify({ index: this.index, done: [...this.done] })); } catch (e) { /* egal */ } }
  reset() { this.index = 0; this.done.clear(); this._save(); }

  currentStation() { return this.active ? this.stations[this.index] : null; }
  text(st) { return this.app.content.tour[st.id] || null; }

  start(i = 0) {
    if (!this.stations.length) return;
    this.active = true;
    this.go(i);
  }
  stop() {
    this.active = false;
    this.app.hotspots.setTourFocus(null);
    document.getElementById('tourCard').classList.add('hidden');
    this.app.vrui?.hideTour?.();
    this._cleanupAction();
    this._save();
  }
  next() {
    if (!this.active) return;
    this.done.add(this.stations[this.index].id);
    if (this.index < this.stations.length - 1) this.go(this.index + 1);
    else {
      this._save();
      this.app.ui?.toast(this.app.ui.s('tourDone'), 'ok', 6000);
      this.stop();
      if (!this.app.inXR) this.app.ui?.openMenu('quiz');
    }
  }
  prev() { if (this.active && this.index > 0) this.go(this.index - 1); }

  async go(i) {
    this._cleanupAction();
    this.index = Math.max(0, Math.min(this.stations.length - 1, i));
    const st = this.stations[this.index];
    this._save();
    this.app.ui?.closeInfo?.();
    await this.app.teleport(st.pos, st.look);
    this.app.hotspots.setTourFocus(st.focus || (st.main ? [st.main] : []));
    if (st.enter) this._run(st.enter);
    this.render();
    this.app.audio?.chime(true, 0.25);
  }

  /** Haupt-Hotspot öffnen */
  openMain() {
    const st = this.currentStation();
    if (!st || !st.main) return;
    this.app.openHotspot(st.main);
  }
  runAction() {
    const st = this.currentStation();
    if (st && st.action) this._run(st.action.run);
  }
  _run(cmd) {
    const app = this.app;
    if (!cmd) return;
    for (const c of [].concat(cmd)) {
      const [what, arg] = c.split(':');
      try {
        if (what === 'sim') app.sims?.start(arg);
        else if (what === 'simOff') app.sims?.stop(arg);
        else if (what === 'xray') app.sims?.set('xray', arg !== 'off');
        else if (what === 'air') app.sims?.set('air', arg !== 'off');
        else if (what === 'water') app.sims?.set('water', arg !== 'off');
        else if (what === 'net') app.sims?.set('net', arg !== 'off');
        else if (what === 'hero') app.hero?.[arg]?.();
        else if (what === 'open') app.openHotspot(arg);
      } catch (e) { console.error('[tour] Aktion', c, e); }
    }
    this._activeCleanup = this.currentStation()?.leave || null;
  }
  _cleanupAction() {
    if (this._activeCleanup) { const c = this._activeCleanup; this._activeCleanup = null; this._run(c); this._activeCleanup = null; }
  }

  onHotspot(id) { /* Platz für Fortschrittslogik */ }

  render() {
    const app = this.app;
    const card = document.getElementById('tourCard');
    if (!this.active) { card.classList.add('hidden'); return; }
    const st = this.stations[this.index];
    const tx = this.text(st);
    const ui = app.ui;
    card.querySelector('.tour-step').textContent = `${ui.s('station')} ${this.index + 1} ${ui.s('of')} ${this.stations.length}`;
    card.querySelector('.tour-title').textContent = tx ? app.i18n.t(tx.title) : st.id;
    card.querySelector('.tour-text').innerHTML = tx ? markupToHtml(app.i18n.t(tx.text)) : '';
    const task = tx && tx.task ? app.i18n.t(tx.task) : '';
    card.querySelector('.tour-task').innerHTML = task ? `<b>${ui.s('task')}:</b> ${escapeHtml(task)}` : '';
    card.querySelector('.tour-prev').disabled = this.index === 0;
    card.querySelector('.tour-more').classList.toggle('hidden', !st.main);
    const act = card.querySelector('.tour-action');
    if (st.action) { act.classList.remove('hidden'); act.textContent = '▶ ' + app.i18n.t(st.action.label); }
    else act.classList.add('hidden');
    if (!app.inXR) card.classList.remove('hidden');
    card.scrollTop = 0;
    app.vrui?.showTour?.(st, tx, this.index, this.stations.length);
  }
}

function escapeHtml(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
