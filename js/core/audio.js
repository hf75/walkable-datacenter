// audio.js — synthetische Umgebungsgeräusche (keine Audiodateien): Lüfterrauschen, Trafo-Brummen,
// Aggregat-Grollen, Bedien- und Alarmtöne. Lautstärke folgt dem aktuellen Raum.
import * as L from '../world/layout.js';

const PROFILES = {
  hall1: { noise: 0.30, cut: 2600, hum: 0.0 }, hall2: { noise: 0.34, cut: 2300, hum: 0.0 },
  galW1: { noise: 0.42, cut: 1700, hum: 0.0 }, galE1: { noise: 0.42, cut: 1700, hum: 0.0 },
  galW2: { noise: 0.42, cut: 1700, hum: 0.0 }, galE2: { noise: 0.42, cut: 1700, hum: 0.0 },
  core: { noise: 0.2, cut: 1600, hum: 0.0 }, mmrA: { noise: 0.12, cut: 1300, hum: 0.0 }, mmrB: { noise: 0.12, cut: 1300, hum: 0.0 },
  mv: { noise: 0.05, cut: 800, hum: 0.07 }, elecA1: { noise: 0.09, cut: 1000, hum: 0.06 }, elecB1: { noise: 0.09, cut: 1000, hum: 0.06 },
  elecA2: { noise: 0.09, cut: 1000, hum: 0.06 }, elecB2: { noise: 0.09, cut: 1000, hum: 0.06 },
  chiller: { noise: 0.3, cut: 850, hum: 0.04 }, heat: { noise: 0.18, cut: 800, hum: 0.03 },
  corridors: { noise: 0.06, cut: 900, hum: 0.0 }, lobby: { noise: 0.02, cut: 600, hum: 0.0 },
  noc: { noise: 0.04, cut: 700, hum: 0.0 }, staging: { noise: 0.08, cut: 1200, hum: 0.0 },
  dock: { noise: 0.05, cut: 700, hum: 0.0 }, store: { noise: 0.03, cut: 700, hum: 0.0 }, fire: { noise: 0.03, cut: 700, hum: 0.0 },
  outside: { noise: 0.07, cut: 420, hum: 0.0 },
};

export class Audio {
  constructor(app) {
    this.app = app;
    this.ctx = null;
    this.enabled = app.settings.audio;
    this.volume = app.settings.volume;
  }
  unlock() {
    if (this.ctx || !this.enabled) { this.ctx?.resume?.(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = this.ctx = new AC();
      this.master = ctx.createGain(); this.master.gain.value = this.volume; this.master.connect(ctx.destination);
      // Braunes Rauschen
      const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
      // weich schließen (Loop-Naht)
      for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] *= k; d[len - 1 - i] *= k; }
      const mkNoise = () => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, Math.random() * 3); return s; };
      this.noiseFilter = ctx.createBiquadFilter(); this.noiseFilter.type = 'lowpass'; this.noiseFilter.frequency.value = 800;
      this.noiseGain = ctx.createGain(); this.noiseGain.gain.value = 0;
      mkNoise().connect(this.noiseFilter); this.noiseFilter.connect(this.noiseGain); this.noiseGain.connect(this.master);
      // Brummen 100 Hz (Transformatoren) + Oberton
      this.humGain = ctx.createGain(); this.humGain.gain.value = 0; this.humGain.connect(this.master);
      for (const [f, a] of [[100, 1], [200, 0.45], [300, 0.18]]) {
        const o = ctx.createOscillator(); o.frequency.value = f; const g = ctx.createGain(); g.gain.value = a; o.connect(g); g.connect(this.humGain); o.start();
      }
      // Grollen (Notstromaggregate)
      this.rumbleFilter = ctx.createBiquadFilter(); this.rumbleFilter.type = 'lowpass'; this.rumbleFilter.frequency.value = 140;
      this.rumbleGain = ctx.createGain(); this.rumbleGain.gain.value = 0;
      mkNoise().connect(this.rumbleFilter); this.rumbleFilter.connect(this.rumbleGain); this.rumbleGain.connect(this.master);
      const ro = ctx.createOscillator(); ro.type = 'sawtooth'; ro.frequency.value = 50; const rg = ctx.createGain(); rg.gain.value = 0.12; ro.connect(rg); rg.connect(this.rumbleGain); ro.start();
      this.app.on('update', (dt) => this.update(dt));
    } catch (e) { console.warn('[audio]', e); }
  }
  setEnabled(v) {
    this.enabled = v;
    if (v) { this.unlock(); this.ctx?.resume?.(); }
    if (this.master) this.master.gain.value = v ? this.volume : 0;
  }
  setVolume(v) { this.volume = v; if (this.master && this.enabled) this.master.gain.value = v; }

  update(dt) {
    if (!this.ctx || !this.enabled) return;
    const app = this.app, t = this.ctx.currentTime;
    const room = app.room;
    const key = room ? (room.zone === 'corridors' ? 'corridors' : room.zone) : 'outside';
    const p = PROFILES[key] || PROFILES.corridors;
    let noise = p.noise, cut = p.cut, hum = p.hum, rumble = 0;
    const [px, pz] = app.playerXZ();
    if (!room) {
      // draußen: Rückkühler und Trafos in der Nähe
      const S = L.SITE;
      const dc = distRect(px, pz, S.coolYard);
      if (dc < 40) { noise += 0.25 * (1 - dc / 40); cut = 900; }
      const dt2 = Math.abs(pz - L.SITE.trafoLine.z);
      if (dt2 < 12 && pz < -30) hum = 0.06 * (1 - dt2 / 12);
    }
    const gens = app.telemetry.gensRunning || 0;
    if (gens > 0) {
      const dg = distRect(px, pz, L.SITE.genYard);
      rumble = Math.min(0.6, gens / 8 * (room ? 0.15 : 0.6) * Math.max(0.1, 1 - dg / 80));
    }
    this.noiseGain.gain.setTargetAtTime(noise, t, 0.4);
    this.noiseFilter.frequency.setTargetAtTime(cut, t, 0.4);
    this.humGain.gain.setTargetAtTime(hum * 0.5, t, 0.4);
    this.rumbleGain.gain.setTargetAtTime(rumble, t, 0.6);
  }

  _tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  click() { this._tone(880, 0.07, 'sine', 0.06); }
  chime(ok = true, vol = 1) {
    if (ok) { this._tone(660, 0.18, 'sine', 0.08 * vol); this._tone(990, 0.25, 'sine', 0.07 * vol, 0.09); }
    else { this._tone(330, 0.25, 'triangle', 0.08 * vol); this._tone(247, 0.3, 'triangle', 0.07 * vol, 0.12); }
  }
  alarm(n = 3) { for (let i = 0; i < n; i++) { this._tone(1046, 0.18, 'square', 0.05, i * 0.42); this._tone(784, 0.18, 'square', 0.05, i * 0.42 + 0.2); } }
}

function distRect(x, z, r) {
  const dx = Math.max(r.x0 - x, 0, x - r.x1), dz = Math.max(r.z0 - z, 0, z - r.z1);
  return Math.hypot(dx, dz);
}
