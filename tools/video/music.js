// =============================================================================
// tools/video/music.js — Filmmusik zum Video, komplett synthetisch erzeugt (Web Audio, offline),
// also ohne fremde Rechte. 120 BPM, a-Moll (Am9 – Fmaj7 – Cadd9 – G6), Abschnitte passend zu den
// Schnitten in wip-x.js (1 Takt = 2 s). Rückgabe: WAV (16 Bit, Stereo) als Blob.
// =============================================================================
export async function renderMusic(o = {}) {
  const sec = o.duration ?? 62, bpm = o.bpm ?? 120, sr = o.sampleRate ?? 48000;
  const ctx = new OfflineAudioContext(2, Math.ceil(sec * sr), sr);
  const B = 60 / bpm, BAR = 4 * B, S16 = B / 4;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const bars = Math.ceil(sec / BAR);

  // ---------------- Bus: Kompressor, Hall, Gesamtlautstärke ----------------
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, 0); master.gain.linearRampToValueAtTime(1, 1.2);
  master.gain.setValueAtTime(1, sec - 1.6); master.gain.linearRampToValueAtTime(0, sec - 0.05);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = 0.006; comp.release.value = 0.22;
  master.connect(comp); comp.connect(ctx.destination);
  const verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 3.2, 2.4);
  const verbOut = ctx.createGain(); verbOut.gain.value = 0.5; verb.connect(verbOut); verbOut.connect(master);
  const send = (node, amount) => { const g = ctx.createGain(); g.gain.value = amount; node.connect(g); g.connect(verb); };
  const noise = noiseBuffer(ctx, 2.0);

  // Echo für das Arpeggio (punktierte Achtel)
  const dly = ctx.createDelay(2); dly.delayTime.value = B * 0.75;
  const fb = ctx.createGain(); fb.gain.value = 0.34;
  const dlyLp = ctx.createBiquadFilter(); dlyLp.type = 'lowpass'; dlyLp.frequency.value = 3200;
  dly.connect(dlyLp); dlyLp.connect(fb); fb.connect(dly);
  const dlyOut = ctx.createGain(); dlyOut.gain.value = 0.38; dlyLp.connect(dlyOut); dlyOut.connect(master); send(dlyOut, 0.3);

  // ---------------- Harmonie ----------------
  const CH = {
    Am: { pad: [45, 52, 55, 59, 60, 64], root: 33, arp: [69, 72, 76, 79, 83] },
    F:  { pad: [41, 48, 52, 55, 57, 64], root: 29, arp: [65, 69, 72, 76, 79] },
    C:  { pad: [48, 55, 60, 62, 64, 67], root: 36, arp: [67, 72, 74, 76, 79] },
    G:  { pad: [43, 50, 55, 59, 62, 64], root: 31, arp: [67, 71, 74, 76, 79] },
  };
  const PROG = ['Am', 'F', 'C', 'G'];
  const chordAt = (bar) => (bar >= 30 ? CH.Am : CH[PROG[Math.floor(bar / 2) % 4]]);

  // Energie-Kurve der Abschnitte (passend zu den Schnitten)
  const has = {
    bass: (b) => b >= 4 && b < 28,
    hats: (b) => b >= 4 && b < 28 && b !== 15,
    kick: (b) => (b >= 8 && b < 15) || (b >= 16 && b < 28),
    clap: (b) => (b >= 11 && b < 15) || (b >= 16 && b < 28),
    four: (b) => b >= 24 && b < 28,
    arp: (b) => b >= 2 && b < 31,
  };

  // ---------------- Pad (zwei verstimmte Sägezähne je Ton, Tiefpass öffnet sich) ----------------
  const padBus = ctx.createGain(); padBus.gain.value = 0.9; padBus.connect(master); send(padBus, 0.55);
  const padLp = ctx.createBiquadFilter(); padLp.type = 'lowpass'; padLp.Q.value = 0.6; padLp.connect(padBus);
  const cut = [[0, 500], [8, 900], [16, 1400], [22, 2000], [30, 1500], [36, 1900], [47, 1400], [48, 2600], [56, 2200], [62, 700]];
  padLp.frequency.setValueAtTime(cut[0][1], 0);
  for (const [t, f] of cut.slice(1)) padLp.frequency.linearRampToValueAtTime(f, t);
  for (let b = 0; b < bars; b += 2) {
    const t0 = b * BAR, t1 = Math.min(sec, t0 + 2 * BAR), ch = chordAt(b);
    ch.pad.forEach((m, i) => {
      for (const det of [-7, 7]) {
        const osc = ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = mtof(m); osc.detune.value = det + (i % 2 ? 3 : -3);
        const g = ctx.createGain(); const pan = ctx.createStereoPanner(); pan.pan.value = ((i / (ch.pad.length - 1)) - 0.5) * 0.8 * (det > 0 ? 1 : -1);
        const lvl = (b < 4 ? 0.016 : 0.02) * (m < 48 ? 0.8 : 1);
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(lvl, t0 + 0.9);
        g.gain.setValueAtTime(lvl, t1 - 0.05); g.gain.linearRampToValueAtTime(0, t1 + 1.2);
        osc.connect(g); g.connect(pan); pan.connect(padLp);
        osc.start(t0); osc.stop(Math.min(sec, t1 + 1.3));
      }
    });
  }

  // ---------------- Bass (Achtel-Puls, Sub + gefilterter Sägezahn) ----------------
  const bassBus = ctx.createGain(); bassBus.gain.value = 1; bassBus.connect(master);
  for (let b = 0; b < bars; b++) {
    if (!has.bass(b)) continue;
    const ch = chordAt(b);
    for (let k = 0; k < 8; k++) {
      const t = b * BAR + k * (B / 2), f = mtof(ch.root + (k === 6 ? 12 : 0));
      const lvl = (k % 2 ? 0.16 : 0.22) * (b < 8 ? 0.7 : 1);
      const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
      const o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = f;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(160, t + 0.18);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + 0.006); g.gain.exponentialRampToValueAtTime(0.001, t + B / 2 - 0.01);
      const g2 = ctx.createGain(); g2.gain.value = 0.35;
      o1.connect(g); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(bassBus);
      o1.start(t); o2.start(t); o1.stop(t + B / 2); o2.stop(t + B / 2);
    }
  }

  // ---------------- Schlagzeug ----------------
  const drums = ctx.createGain(); drums.gain.value = 1; drums.connect(master);
  const kick = (t, v = 1) => {
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.12);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.85 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    o.connect(g); g.connect(drums); o.start(t); o.stop(t + 0.45);
    hit(t, 0.004, 'highpass', 2500, 0.18 * v, 0.01);
  };
  const hit = (t, dur, type, freq, lvl, decay, q = 0.8, pan = 0, toVerb = 0) => {
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(lvl, t); g.gain.exponentialRampToValueAtTime(0.0008, t + decay);
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    s.connect(f); f.connect(g); g.connect(p); p.connect(drums); if (toVerb) send(p, toVerb);
    s.start(t, Math.random() * 1.5); s.stop(t + decay + 0.02);
  };
  const clap = (t) => { for (let i = 0; i < 3; i++) hit(t + i * 0.011, 0.01, 'bandpass', 1500, 0.32, 0.035 + i * 0.01, 1.2, 0, 0); hit(t + 0.033, 0.02, 'bandpass', 1300, 0.26, 0.22, 0.9, 0, 0.35); };
  for (let b = 0; b < bars; b++) {
    const t0 = b * BAR;
    if (has.kick(b)) {
      if (has.four(b)) for (let k = 0; k < 4; k++) kick(t0 + k * B);
      else { kick(t0); kick(t0 + 2 * B); if (b % 2 === 1) kick(t0 + 2.5 * B, 0.7); }
    }
    if (has.clap(b)) { clap(t0 + B); clap(t0 + 3 * B); }
    if (has.hats(b)) for (let k = 0; k < 16; k++) {
      const off = k % 4 === 2, lvl = (off ? 0.09 : 0.035) * (b < 8 ? 0.6 : 1);
      hit(t0 + k * S16, 0.01, 'highpass', 8200, lvl, off ? 0.07 : 0.03, 0.7, (k % 2 ? 0.25 : -0.25));
    }
  }

  // ---------------- Arpeggio (Pluck, Echo) ----------------
  const arpBus = ctx.createGain(); arpBus.gain.value = 1; arpBus.connect(master); arpBus.connect(dly); send(arpBus, 0.2);
  const PAT = [0, 2, 4, 2, 1, 3, 4, 3, 0, 2, 3, 4, 1, 2, 4, 3];
  for (let b = 0; b < bars; b++) {
    if (!has.arp(b)) continue;
    const ch = chordAt(b), lvl = b < 4 ? 0.035 : (b >= 24 && b < 28 ? 0.07 : 0.055);
    const step = b < 8 || b >= 28 ? 2 : 1;                         // Intro/Abspann: Achtel, sonst Sechzehntel
    for (let k = 0; k < 16; k += step) {
      const t = b * BAR + k * S16, m = ch.arp[PAT[k]] + (b >= 24 && b < 28 && k % 8 === 7 ? 12 : 0);
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(m);
      const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = mtof(m) * 1.001;
      const g2 = ctx.createGain(); g2.gain.value = 0.18;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(900, t + 0.2);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.26);
      const p = ctx.createStereoPanner(); p.pan.value = (k % 4 < 2 ? -0.35 : 0.35);
      o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(p); p.connect(arpBus);
      o.start(t); o2.start(t); o.stop(t + 0.3); o2.stop(t + 0.3);
    }
  }

  // ---------------- Riser und Einschläge an den großen Schnitten ----------------
  const fx = ctx.createGain(); fx.gain.value = 1; fx.connect(master); send(fx, 0.4);
  const riser = (tEnd, len, lvl = 0.16) => {
    const t0 = tEnd - len;
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(350, t0); f.frequency.exponentialRampToValueAtTime(7000, tEnd);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(lvl, tEnd - 0.05); g.gain.linearRampToValueAtTime(0, tEnd + 0.02);
    s.connect(f); f.connect(g); g.connect(fx); s.start(t0); s.stop(tEnd + 0.05);
  };
  const impact = (t, lvl = 0.9) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(28, t + 1.6);
    const g = ctx.createGain(); g.gain.setValueAtTime(lvl, t); g.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
    o.connect(g); g.connect(fx); o.start(t); o.stop(t + 2.3);
    hit(t, 0.02, 'lowpass', 900, 0.5, 1.4, 0.7, 0, 0.6);
  };
  riser(8, 2 * BAR, 0.1); impact(8, 0.45);
  riser(22, 2 * BAR); impact(22);
  riser(48, 2 * BAR, 0.2); impact(48, 1);
  impact(30, 0.5); riser(30, BAR, 0.08);
  impact(56.6, 0.7);

  // ---------------- leises Rechenzentrums-Rauschen ----------------
  {
    const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0, 0); g.gain.linearRampToValueAtTime(0.05, 3); g.gain.setValueAtTime(0.05, sec - 3); g.gain.linearRampToValueAtTime(0, sec);
    s.connect(f); f.connect(g); g.connect(master); s.start(0); s.stop(sec);
    for (const hz of [100, 150]) { const o = ctx.createOscillator(); o.frequency.value = hz; const og = ctx.createGain(); og.gain.value = hz === 100 ? 0.012 : 0.006; o.connect(og); og.connect(master); o.start(0); o.stop(sec); }
  }

  const buf = await ctx.startRendering();
  return wav(buf, 0.89);
}

function noiseBuffer(ctx, sec) {
  const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * sec), ctx.sampleRate);
  const d = b.getChannelData(0);
  let s = 22222;
  for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; }
  return b;
}
function impulse(ctx, sec, decay) {
  const n = Math.ceil(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let s = 1234 + c * 777;
    for (let i = 0; i < n; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = (s / 2147483648 - 1) * Math.pow(1 - i / n, decay); }
  }
  return b;
}
/** AudioBuffer → WAV-Blob (16 Bit), auf `peak` (z. B. 0,89 ≈ −1 dBFS) normalisiert */
function wav(buf, peak) {
  const ch = [buf.getChannelData(0), buf.getChannelData(1)], n = buf.length;
  let max = 1e-6;
  for (const d of ch) for (let i = 0; i < n; i++) { const a = Math.abs(d[i]); if (a > max) max = a; }
  const k = peak / max;
  const out = new DataView(new ArrayBuffer(44 + n * 4));
  const str = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); str(8, 'WAVE'); str(12, 'fmt ');
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true); out.setUint32(24, buf.sampleRate, true);
  out.setUint32(28, buf.sampleRate * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); str(36, 'data'); out.setUint32(40, n * 4, true);
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) { const v = Math.max(-1, Math.min(1, ch[c][i] * k)); out.setInt16(o, v < 0 ? v * 32768 : v * 32767, true); o += 2; }
  return new Blob([out.buffer], { type: 'audio/wav' });
}
