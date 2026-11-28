// =============================================================================
// tools/video/wip-x.js — Plan für das WIP-Video (X/Twitter): 62 s, 16:9, Schnitte im Takt (120 BPM, 1 Takt = 2 s)
// Zeiten in Sekunden, Koordinaten in Metern (Welt). Einblendungen und Schilder in der Szene auf Englisch.
// =============================================================================
const ACC = '#f2c500';                       // Akzent = Gelb der LWL-Trassen
const FONT = '"Segoe UI", "Helvetica Neue", Arial, sans-serif';
const URL = 'hf75.github.io/walkable-datacenter';    // GitHub Page zum Ausprobieren

export const plan = {
  duration: 62,
  bpm: 120,
  setup: (app) => app.i18n.set('en'),              // Schilder im Rechenzentrum auf Englisch
  shots: [
    // 1 · Anflug über den Campus
    { t0: 0, dur: 8, fov: [46, 52],
      cam: [[-178, 96, 168], [-134, 60, 122], [-96, 31, 84]],
      look: [[-8, 0, 2], [-30, 3, 18], [-55, 4, 33]] },
    // 2 · Glasfaser im Erdreich (Röntgenblick)
    { t0: 8, dur: 4, fov: [50, 46], sims: { xray: true },
      cam: [[-84, 3.6, -1.0], [-79.0, 2.6, -5.5]],
      look: [[-69, -0.7, -11.0], [-66.5, -0.8, -11.5]],
      cap: ['01 · FIBER', 'Fiber comes out of the ground', 'Manhole · ducts · building entry'] },
    // 3 · Meet-Me-Room A
    { t0: 12, dur: 4, fov: [60, 56],
      cam: [[-56.4, 2.7, -8.0], [-57.4, 1.75, -12.6]],
      look: [[-60.6, 1.7, -14.5], [-60.8, 1.3, -17.4]],
      cap: ['02 · MEET-ME ROOM', 'Where the carriers hand over', 'Splicing · ODF · cross-connects · carrier cages'] },
    // 4 · Kernnetzraum (Kaltgang)
    { t0: 16, dur: 6, fov: [58, 55],
      cam: [[-56.5, 1.6, 8.8], [-57.2, 1.35, 1.2]],
      look: [[-58.8, 1.45, 4.6], [-59.5, 1.3, -0.6]],
      cap: ['03 · CORE NETWORK', 'Routers · firewalls · load balancers', 'Every cable in order – from port to raceway'] },
    // 5a · Datenhalle 1 – Kranfahrt im Mittelgang
    { t0: 22, dur: 4, fov: [60, 62],
      cam: [[-24.6, 1.5, 13.2], [-24.6, 2.1, 11.7], [-24.65, 3.6, 10.3], [-24.7, 3.8, 5.5]],
      look: [[-25.4, 1.6, 0], [-25.7, 1.4, -4], [-26.2, 1.2, -8], [-27.2, 1.0, -12]],
      cap: ['04 · DATA HALL', '384 racks at true scale', 'Rows · containment · busways · fiber raceways'] },
    // 5b · Datenhalle 1 ohne Decke – Luftströmung (Partikel)
    { t0: 26, dur: 4, fov: [56, 54], mode: 'overview', sims: { air: true },
      cam: [[-31, 11.5, 17], [-36, 9.0, 12.5]],
      look: [[-40, 1.2, 0], [-42, 1.0, -2.5]],
      cap: ['05 · AIRFLOW', 'Cold in, hot out – simulated live', 'Cold aisle ≈ 24 °C  ·  hot aisle ≈ 38 °C'] },
    // 6 · Detail-Rack: Server wird herausgezogen und zerlegt
    { t0: 30, dur: 6, fov: [62, 58],
      cam: [[-27.2, 1.7, 11.15], [-28.0, 1.65, 11.1], [-29.5, 1.7, 11.15]],
      look: [[-28.55, 1.45, 9.6], [-28.6, 1.5, 9.7], [-28.65, 1.5, 9.7]],
      enter: (app) => { if (app.hero) app.hero.explode(); },
      cap: ['06 · SERVER', 'All the way inside the server', 'CPU · RAM · SSD · network card · power supplies'] },
    // 7 · Halle 2: KI-Cluster mit Flüssigkühlung
    { t0: 36, dur: 4, fov: [58, 54], sims: { water: true },
      cam: [[30.5, 2.6, 13.6], [28.0, 1.9, 8.5]],
      look: [[24.5, 1.4, 4], [22.5, 1.2, 0]],
      enter: (app) => { if (app.hero) app.hero.closeAll(); },
      cap: ['07 · AI CLUSTER', 'GPU racks with liquid cooling', 'Direct-to-chip · CDU · chilled water'] },
    // 8 · Notstromaggregate
    { t0: 40, dur: 4, fov: [55, 52],
      cam: [[-58, 4.5, -50], [-40, 3.2, -51.5]],
      look: [[-48, 1.6, -62], [-28, 1.6, -63]],
      cap: ['08 · POWER', 'Redundant down to the last watt', 'Medium voltage · UPS · batteries · generators'] },
    // 9 · Kältezentrale (Kreisläufe sichtbar)
    { t0: 44, dur: 4, fov: [58, 54], sims: { water: true },
      cam: [[61.5, 3.6, -13.5], [58.8, 2.6, -21.5]],
      look: [[54.5, 1.4, -24], [53.0, 1.2, -30]],
      cap: ['09 · COOLING', 'Chilled water & free cooling', 'Chillers · pumps · dry coolers'] },
    // 10 · Gebäude ohne Dach – Orbit, Abspann
    { t0: 48, dur: 14, fov: [42, 40], mode: 'overview', ease: 'linear',
      cam: [[-100, 82, 92], [-30, 90, 120], [45, 88, 110], [98, 80, 66]],
      look: [[-4, -2, 2], [-2, -2, 2], [2, -2, 2], [4, -2, 0]] },
  ],
  overlay,
};

// -----------------------------------------------------------------------------
// Einblendungen
// -----------------------------------------------------------------------------
function ramp(t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }
function easeOut(x) { return 1 - Math.pow(1 - x, 3); }
function txt(c, s, x, y, font, color, o = {}) {
  c.font = font;
  c.textAlign = o.align || 'left';
  c.textBaseline = 'alphabetic';
  if (o.spacing) c.letterSpacing = o.spacing + 'px'; else c.letterSpacing = '0px';
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = o.blur ?? 14; c.shadowOffsetY = 2;
  c.fillStyle = color;
  c.fillText(s, x, y);
  c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
}

function overlay(c, T, W, H, d) {
  // Vignette
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.38)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);

  // WIP-Plakette (Mittelteil)
  const wa = ramp(T, 8.2, 8.8) * (1 - ramp(T, 47.4, 48));
  if (wa > 0) {
    c.save(); c.globalAlpha = wa;
    c.fillStyle = 'rgba(10,14,20,0.55)'; c.beginPath(); c.roundRect(56, 48, 380, 52, 26); c.fill();
    c.fillStyle = ACC; c.beginPath(); c.roundRect(62, 54, 92, 40, 20); c.fill();
    txt(c, 'WIP', 108, 83, `800 24px ${FONT}`, '#111', { align: 'center', blur: 0, spacing: 2 });
    txt(c, 'Walkable Data Center', 170, 82, `600 23px ${FONT}`, '#eef3f8', { blur: 6 });
    c.restore();
  }

  // Titel über dem Anflug
  if (T < 8) {
    const a = ramp(T, 1.0, 2.2) * (1 - ramp(T, 6.6, 7.6)), k = easeOut(ramp(T, 1.0, 2.4));
    if (a > 0) {
      c.save(); c.globalAlpha = a;
      const y0 = H * 0.30 + (1 - k) * 24;
      txt(c, 'WORK IN PROGRESS', W / 2, y0 - 92, `700 28px ${FONT}`, ACC, { align: 'center', spacing: 8 });
      txt(c, 'A hyperscale data center', W / 2, y0, `800 86px ${FONT}`, '#ffffff', { align: 'center', blur: 22 });
      txt(c, 'you can walk through – in the browser & VR', W / 2, y0 + 92, `800 60px ${FONT}`, '#ffffff', { align: 'center', blur: 22 });
      txt(c, 'True 1:1 scale  ·  built for teaching IT apprentices', W / 2, y0 + 158, `500 32px ${FONT}`, 'rgba(235,242,250,0.95)', { align: 'center' });
      c.restore();
    }
  }

  // Bauchbinden der Stationen
  const s = d.shotAt(T);
  if (s.cap) {
    const t = T - s.t0, a = ramp(t, 0.3, 0.8) * (1 - ramp(t, s.dur - 0.55, s.dur - 0.15)), k = easeOut(ramp(t, 0.3, 1.0));
    if (a > 0) {
      const g = c.createLinearGradient(0, H - 360, 0, H);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${0.62 * a})`);
      c.fillStyle = g; c.fillRect(0, H - 360, W, 360);
      c.save(); c.globalAlpha = a;
      const x = 96 - (1 - k) * 46, y = H - 150;
      c.fillStyle = ACC; c.fillRect(x, y - 86, 7, 150);
      txt(c, s.cap[0], x + 30, y - 52, `700 27px ${FONT}`, ACC, { spacing: 4 });
      txt(c, s.cap[1], x + 28, y + 12, `800 60px ${FONT}`, '#ffffff', { blur: 18 });
      txt(c, s.cap[2], x + 30, y + 58, `500 31px ${FONT}`, 'rgba(235,242,250,0.95)');
      c.restore();
    }
  }

  // Abspann über dem Gebäudeschnitt
  if (T >= 48) {
    const a1 = ramp(T, 49.6, 50.6) * (1 - ramp(T, 55.6, 56.4));
    if (a1 > 0) {
      c.save(); c.globalAlpha = a1;
      txt(c, 'Every fiber. Every cable. Every pipe.', W / 2, H * 0.80, `800 66px ${FONT}`, '#ffffff', { align: 'center', blur: 24 });
      txt(c, 'Walk through all of it – and see how it works.', W / 2, H * 0.80 + 64, `600 38px ${FONT}`, ACC, { align: 'center', blur: 18 });
      c.restore();
    }
    const a2 = ramp(T, 56.6, 57.6);
    if (a2 > 0) {
      c.save();
      c.globalAlpha = a2 * 0.62; c.fillStyle = '#05080c'; c.fillRect(0, 0, W, H);
      c.globalAlpha = a2;
      const y = H * 0.27;
      txt(c, 'WALKABLE DATA CENTER', W / 2, y, `700 30px ${FONT}`, ACC, { align: 'center', spacing: 10 });
      txt(c, 'Work in Progress', W / 2, y + 96, `800 92px ${FONT}`, '#ffffff', { align: 'center', blur: 24 });
      txt(c, 'Try it in your browser or on Meta Quest 3 – feedback welcome:', W / 2, y + 178, `500 34px ${FONT}`, 'rgba(235,242,250,0.95)', { align: 'center' });
      c.fillStyle = 'rgba(242,197,0,0.14)'; c.beginPath(); c.roundRect(W / 2 - 470, y + 212, 940, 84, 42); c.fill();
      c.strokeStyle = 'rgba(242,197,0,0.85)'; c.lineWidth = 3; c.stroke();
      txt(c, URL, W / 2, y + 270, `800 50px ${FONT}`, ACC, { align: 'center', blur: 10 });
      txt(c, '105 info points  ·  simulations  ·  quiz  ·  English & German', W / 2, y + 360, `500 30px ${FONT}`, 'rgba(225,234,244,0.95)', { align: 'center' });
      txt(c, 'three.js  ·  WebXR', W / 2, y + 404, `600 26px ${FONT}`, 'rgba(190,205,220,0.95)', { align: 'center', spacing: 2 });
      c.restore();
    }
  }

  // Abblenden an den Schnitten, Ein- und Ausblenden
  let black = 1 - ramp(T, 0, 1.1);
  for (const sh of d.shots) {
    if (sh.t0 <= 0) continue;
    const dd = Math.abs(T - sh.t0);
    if (dd < 0.2) black = Math.max(black, 0.9 * (1 - dd / 0.2));
  }
  black = Math.max(black, ramp(T, 60.9, 61.95));
  if (black > 0) { c.fillStyle = `rgba(0,0,0,${black})`; c.fillRect(0, 0, W, H); }
}
