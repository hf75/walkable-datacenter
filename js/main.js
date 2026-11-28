// main.js — Start der Anwendung
import { App } from './core/app.js';
import { UI } from './core/ui.js';
import { DesktopInput } from './core/input.js';
import { Tour } from './core/tour.js';
import { Audio } from './core/audio.js';

async function boot() {
  UI.loading(0.02, 'Engine …');
  const app = new App();
  window.rzApp = app; // für Fehlersuche in der Konsole
  const labels = { building: 'Gebäude', site: 'Außengelände', mmr: 'Meet-Me-Rooms', corenet: 'Kernnetz', electrical: 'Elektro', cooling: 'Kühlung', hall1: 'Datenhalle 1', heroRack: 'Detail-Rack', hall2: 'Datenhalle 2', support: 'Betrieb', finalize: 'Optimieren', done: 'Fertig' };
  await app.init((p, label) => UI.loading(p, (labels[label] || label) + ' …'));

  app.ui = new UI(app);
  app.input = new DesktopInput(app);
  app.tour = new Tour(app);
  app.audio = new Audio(app);

  app.openHotspot = (h) => {
    if (typeof h === 'string') h = app.hotspots.get(h) || { id: h, kind: 'info' };
    if (h.kind === 'action') { try { h.onClick?.(app); } catch (e) { console.error(e); } return; }
    app.hotspots.markVisited(h.id);
    if (app.inXR && app.vrui) app.vrui.openInfo(h.id);
    else app.ui.openInfo(h.id);
    app.tour?.onHotspot(h.id);
    app.ui.updateProgress();
  };

  // optionale Module: gebackenes Licht, Simulationen, VR
  try {
    const { Bakes } = await import('./core/bakes.js');
    app.bakes = new Bakes(app);
    const ok = await app.bakes.init();
    if (ok) console.info('[bakes] gebackene Lightmaps aktiv');
  } catch (e) { console.warn('[bakes] nicht geladen', e); }
  try { const { Sims } = await import('./sim/sims.js'); app.sims = new Sims(app); } catch (e) { console.warn('[sims] nicht geladen', e); }
  let xrSupported = false;
  try {
    const { XR } = await import('./core/xr.js');
    app.xr = new XR(app);
    xrSupported = await app.xr.isSupported();
  } catch (e) { console.warn('[xr] nicht geladen', e); }

  app.on('update', (dt) => app.input.update(dt));
  const start = app.locations.find(l => l.id === 'start');
  await app.teleport(start.pos, start.look, { instant: true });
  app.start();
  if (app.moduleErrors.length) console.warn('[boot] Modulfehler:', app.moduleErrors);

  // URL-Parameter für Lehrkräfte: ?lang=en  ?station=12 (Tour ab Station 12)  ?place=hall1  ?debug
  const q = new URLSearchParams(location.search);
  if (q.get('lang')) app.i18n.set(q.get('lang'));
  if (q.has('debug')) startDebugOverlay(app);
  const placeId = q.get('place');
  if (placeId) { const loc = app.locations.find(l => l.id === placeId); if (loc) await app.teleport(loc.pos, loc.look, { instant: true }); }

  const mode = await app.ui.showStart(xrSupported);
  const st = parseInt(q.get('station') || '', 10);
  if (mode === 'tour') app.tour.start(Number.isFinite(st) ? Math.max(0, st - 1) : (app.tour.index || 0));
  else if (mode === 'vr') { app.xr?.enter(); if (Number.isFinite(st)) app.tour.start(Math.max(0, st - 1)); }
}

function startDebugOverlay(app) {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;left:16px;top:96px;z-index:40;font:12px/1.4 Consolas,monospace;color:#cfe;background:rgba(0,0,0,.6);padding:6px 8px;border-radius:8px;pointer-events:none;white-space:pre';
  document.body.appendChild(el);
  let frames = 0, acc = 0;
  app.on('postrender', (dt) => {
    frames++; acc += dt;
    if (acc < 0.5) return;
    const i = app.renderer.info.render, p = app.playerXZ();
    el.textContent = `${Math.round(frames / acc)} fps  ${i.calls} calls  ${Math.round(i.triangles / 1000)}k tris\nx ${p[0].toFixed(1)}  z ${p[1].toFixed(1)}  ${app.room ? app.room.id : 'outside'}`;
    frames = 0; acc = 0;
  });
}

boot().catch((e) => {
  console.error(e);
  const t = document.getElementById('loadtext');
  if (t) { t.textContent = 'Fehler beim Start: ' + e.message; t.style.color = '#ff8a80'; }
});
