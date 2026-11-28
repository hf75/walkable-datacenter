// tools/check-diagrams.mjs — Schnelltest für js/content/diagrams.js (ohne Browser)
// Aufruf im Projektordner:  node tools/check-diagrams.mjs
// 1) Proxy-Kontext, der jede Methode/Eigenschaft akzeptiert (darf nicht werfen)
// 2) strenger Mock-Kontext: alle Zahlen endlich, save/restore ausgeglichen, kein setTransform
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mod = await import(pathToFileURL(path.join(ROOT, 'js', 'content', 'diagrams.js')).href);
const D = (mod.default && mod.default.diagrams) || {};

const KEYS = ['fiberPath', 'dwdm', 'leafSpine', 'requestFlow', 'loadBalancer', 'osiDc', 'rackElevation', 'serverTop',
  'power2N', 'powerFailure', 'airflow', 'coolingLoop', 'liquidCooling', 'pue', 'redundancy'];
const TIMES = [0, 1.3, 7.7, 123.45];
const LANGS = ['de', 'en'];
const WIDTHS = [420, 900];
let errors = 0;
const fail = (msg) => { errors++; console.error('FEHLER:', msg); };

// --- 1) Proxy, der alles akzeptiert -------------------------------------------
function proxyCtx() {
  const handler = {
    get(target, prop) {
      if (prop === Symbol.toPrimitive) return () => 0;
      if (Object.prototype.hasOwnProperty.call(target, prop)) return target[prop];
      return proxy;
    },
    set(target, prop, value) { target[prop] = value; return true; },
    apply() { return proxy; },
  };
  const proxy = new Proxy(function () {}, handler);
  return proxy;
}

// --- 2) strenger Mock ----------------------------------------------------------
function strictCtx(name) {
  let depth = 0;
  const problems = [];
  const num = (fn, args) => {
    for (const a of args) if (typeof a === 'number' && !Number.isFinite(a)) { problems.push(`${fn}(${args.join(', ')})`); break; }
  };
  const ctx = {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', globalAlpha: 1,
    font: '10px sans-serif', textAlign: 'start', textBaseline: 'alphabetic', lineDashOffset: 0,
    save() { depth++; }, restore() { depth--; if (depth < 0) problems.push('restore ohne save'); },
    setTransform() { problems.push('setTransform benutzt'); }, resetTransform() { problems.push('resetTransform benutzt'); },
    measureText(s) { const m = /([\d.]+)px/.exec(this.font); return { width: String(s).length * (m ? +m[1] : 10) * 0.55 }; },
    setLineDash(a) { if (!Array.isArray(a)) problems.push('setLineDash ohne Array'); else num('setLineDash', a); },
    createLinearGradient(...a) { num('createLinearGradient', a); return { addColorStop() {} }; },
    createRadialGradient(...a) { num('createRadialGradient', a); return { addColorStop() {} }; },
    fillText(s, ...a) { if (typeof s !== 'string') problems.push('fillText ohne String: ' + s); num('fillText', a); },
    strokeText(s, ...a) { num('strokeText', a); },
  };
  for (const fn of ['translate', 'scale', 'rotate', 'beginPath', 'closePath', 'moveTo', 'lineTo', 'arc', 'arcTo', 'ellipse',
    'quadraticCurveTo', 'bezierCurveTo', 'rect', 'fill', 'stroke', 'fillRect', 'strokeRect', 'clip', 'clearRect']) {
    ctx[fn] = (...a) => num(fn, a);
  }
  for (const p of ['globalAlpha', 'lineWidth']) {
    let v = ctx[p];
    Object.defineProperty(ctx, p, {
      get: () => v,
      set: (x) => { if (!Number.isFinite(x)) problems.push(`${p} = ${x}`); v = x; },
    });
  }
  return { ctx, check: () => { if (depth !== 0) problems.push('save/restore unausgeglichen: ' + depth); return problems; }, name };
}

// --- Prüfung ----------------------------------------------------------------------
for (const k of KEYS) {
  const d = D[k];
  if (!d) { fail(`Diagramm "${k}" fehlt`); continue; }
  if (!d.title || !d.title.de || !d.title.en) fail(`${k}: title.de/title.en fehlt`);
  if (!(d.aspect > 0.5 && d.aspect < 3)) fail(`${k}: aspect ungültig (${d.aspect})`);
  if (typeof d.animated !== 'boolean') fail(`${k}: animated ist kein boolean`);
  if (typeof d.draw !== 'function') { fail(`${k}: draw fehlt`); continue; }
  let maxMs = 0;
  for (const w of WIDTHS) {
    const h = Math.round(w / d.aspect);
    for (const lang of LANGS) {
      for (const t of TIMES) {
        try { d.draw(proxyCtx(), w, h, lang, t); } catch (e) { fail(`${k} (Proxy, ${w}px, ${lang}, t=${t}): ${e.stack || e}`); }
        const s = strictCtx(k);
        const t0 = performance.now();
        try { d.draw(s.ctx, w, h, lang, t); } catch (e) { fail(`${k} (streng, ${w}px, ${lang}, t=${t}): ${e.stack || e}`); }
        maxMs = Math.max(maxMs, performance.now() - t0);
        const p = s.check();
        if (p.length) fail(`${k} (streng, ${w}px, ${lang}, t=${t}): ${p.slice(0, 5).join(' | ')}`);
      }
    }
  }
  console.log(`ok  ${k.padEnd(14)} aspect ${String(d.aspect).padEnd(5)} ${d.animated ? 'animiert' : 'statisch'}  max ${maxMs.toFixed(2)} ms`);
}
const extra = Object.keys(D).filter((k) => !KEYS.includes(k));
if (extra.length) console.log('Zusätzliche Diagramme:', extra.join(', '));
console.log(errors ? `\n${errors} Fehler` : '\nAlle Diagramme ok.');
process.exit(errors ? 1 : 0);
