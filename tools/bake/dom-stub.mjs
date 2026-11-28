// Minimale DOM/Canvas-Attrappen, damit die Welt-Module in Node laufen (Zeichnen ist ein No-op).
const noop = () => {};
function ctx2d(canvas) {
  const grad = { addColorStop: noop };
  const target = {
    canvas, font: '10px sans-serif', fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, textAlign: 'left', textBaseline: 'alphabetic', lineCap: 'butt', lineJoin: 'miter', globalCompositeOperation: 'source-over', shadowBlur: 0, shadowColor: '#000', imageSmoothingEnabled: true,
    measureText: (t) => { const m = /(\d+(?:\.\d+)?)px/.exec(target.font); const fs = m ? parseFloat(m[1]) : 10; return { width: String(t).length * fs * 0.55, actualBoundingBoxAscent: fs * 0.8, actualBoundingBoxDescent: fs * 0.2 }; },
    createLinearGradient: () => grad, createRadialGradient: () => grad, createConicGradient: () => grad, createPattern: () => ({}),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)), width: w, height: h }),
    putImageData: noop, getLineDash: () => [], isPointInPath: () => false,
  };
  return new Proxy(target, { get(t, k) { if (k in t) return t[k]; return noop; }, set(t, k, v) { t[k] = v; return true; } });
}
class Canvas { constructor() { this.width = 300; this.height = 150; this.style = {}; this._ctx = null; } getContext() { return this._ctx || (this._ctx = ctx2d(this)); } toDataURL() { return ''; } addEventListener() {} }
globalThis.document = {
  createElement: (tag) => tag === 'canvas' ? new Canvas() : { style: {}, appendChild: noop, addEventListener: noop, setAttribute: noop, classList: { add: noop, remove: noop, toggle: noop } },
  documentElement: { lang: 'de' }, body: { appendChild: noop }, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [],
};
globalThis.window = globalThis; globalThis.self = globalThis;
globalThis.navigator ??= { userAgent: 'node', language: 'de' };
globalThis.localStorage = { getItem: () => null, setItem: noop, removeItem: noop };
globalThis.devicePixelRatio = 1;
globalThis.requestAnimationFrame = (f) => setTimeout(f, 16);
globalThis.HTMLCanvasElement = Canvas;
globalThis.ImageBitmap ??= class {};
