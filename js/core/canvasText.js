// canvasText.js — einfache Auszeichnung (**fett**, "- " Aufzählung, "## " Überschrift)
// -> HTML (Desktop) und -> Canvas-Layout (VR-Panels)
import { FONT } from '../world/textures.js';

export function parseMarkup(src) {
  const blocks = [];
  if (!src) return blocks;
  const paras = String(src).replace(/\r/g, '').split(/\n\s*\n/);
  for (const para of paras) {
    const lines = para.split('\n').map(l => l.trimEnd()).filter(l => l.trim().length);
    let list = null;
    let text = [];
    const flush = () => { if (text.length) { blocks.push({ type: 'p', spans: spans(text.join(' ')) }); text = []; } };
    for (const l of lines) {
      const t = l.trim();
      if (t.startsWith('- ') || t.startsWith('• ')) {
        flush();
        if (!list) { list = { type: 'ul', items: [] }; blocks.push(list); }
        list.items.push(spans(t.slice(2)));
      } else if (t.startsWith('## ')) {
        flush(); list = null;
        blocks.push({ type: 'h', spans: spans(t.slice(3)) });
      } else {
        list = null;
        text.push(t);
      }
    }
    flush();
  }
  return blocks;
}

function spans(s) {
  const out = [];
  const re = /\*\*(.+?)\*\*/g;
  let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push({ t: s.slice(last, m.index), b: false });
    out.push({ t: m[1], b: true });
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push({ t: s.slice(last), b: false });
  return out;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const spansHtml = (sp) => sp.map(x => x.b ? `<strong>${esc(x.t)}</strong>` : esc(x.t)).join('');

export function markupToHtml(src) {
  return parseMarkup(src).map(b => {
    if (b.type === 'p') return `<p>${spansHtml(b.spans)}</p>`;
    if (b.type === 'h') return `<h3>${spansHtml(b.spans)}</h3>`;
    return `<ul>${b.items.map(i => `<li>${spansHtml(i)}</li>`).join('')}</ul>`;
  }).join('');
}

/** Plaintext (für Vorlesen/Suche) */
export function markupToText(src) {
  return parseMarkup(src).map(b => b.type === 'ul' ? b.items.map(i => '• ' + i.map(x => x.t).join('')).join('\n') : b.spans.map(x => x.t).join('')).join('\n\n');
}

/**
 * Layout für Canvas. Gibt { lines:[{y, x, segs:[{t,b,x}], kind}], height } zurück.
 * opts: { width, size, lh (Zeilenhöhe-Faktor), font }
 */
export function layoutMarkup(ctx, src, opts) {
  const blocks = typeof src === 'string' ? parseMarkup(src) : src;
  const W = opts.width, fs = opts.size || 28, lh = fs * (opts.lh || 1.42), font = opts.font || FONT;
  const lines = [];
  let y = 0;
  const setF = (b, size = fs) => { ctx.font = `${b ? 650 : 400} ${size}px ${font}`; };
  const wrap = (sp, indent, size, kind) => {
    // Wörter mit Fett-Info
    const words = [];
    for (const s of sp) for (const w of s.t.split(/(\s+)/)) if (w.length) words.push({ t: w, b: s.b });
    let line = { y, x: indent, segs: [], kind, size };
    let x = indent;
    for (const w of words) {
      if (/^\s+$/.test(w.t)) { if (line.segs.length) { setF(w.b, size); x += ctx.measureText(' ').width; } continue; }
      setF(w.b, size);
      const ww = ctx.measureText(w.t).width;
      if (x + ww > W && line.segs.length) {
        lines.push(line); y += size * (opts.lh || 1.42);
        line = { y, x: indent, segs: [], kind: kind === 'li' ? 'li2' : kind, size };
        x = indent;
      }
      line.segs.push({ t: w.t, b: w.b, x });
      x += ww;
    }
    if (line.segs.length) { lines.push(line); y += size * (opts.lh || 1.42); }
  };
  for (const b of blocks) {
    if (b.type === 'p') { wrap(b.spans, 0, fs, 'p'); y += fs * 0.45; }
    else if (b.type === 'h') { y += fs * 0.25; wrap(b.spans.map(s => ({ ...s, b: true })), 0, Math.round(fs * 1.08), 'h'); y += fs * 0.15; }
    else if (b.type === 'ul') {
      for (const it of b.items) wrap(it, fs * 1.2, fs, 'li');
      y += fs * 0.45;
    }
  }
  return { lines, height: y, size: fs, lh };
}

export function drawLayout(ctx, layout, x0, y0, clipTop, clipBottom, colors = {}) {
  const font = FONT;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  for (const ln of layout.lines) {
    const y = y0 + ln.y;
    if (y + ln.size < clipTop || y > clipBottom) continue;
    if (ln.kind === 'li') {
      ctx.fillStyle = colors.bullet || '#39a0ff';
      ctx.beginPath(); ctx.arc(x0 + ln.size * 0.45, y + ln.size * 0.55, ln.size * 0.16, 0, Math.PI * 2); ctx.fill();
    }
    for (const s of ln.segs) {
      ctx.font = `${s.b || ln.kind === 'h' ? 650 : 400} ${ln.size}px ${font}`;
      ctx.fillStyle = s.b || ln.kind === 'h' ? (colors.strong || '#ffffff') : (colors.text || '#dde6ef');
      ctx.fillText(s.t, x0 + s.x, y);
    }
  }
}

/** Einfacher Zeilenumbruch für Plaintext; gibt Zeilen zurück */
export function wrapText(ctx, text, width) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > width && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}
