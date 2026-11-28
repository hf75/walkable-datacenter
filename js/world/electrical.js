// =============================================================================
// electrical.js — Agent M3: Mittelspannungsraum, 4 Elektroräume (2N: Pfad A/B),
// Stromschienen-Querungen durch den Nordflur.
//
// Energiekette je Halle und Pfad:
//   20-kV-Schaltanlage (MS-Raum) -> Trafo (außen, z≈-41) -> NSHV (Nordwand)
//   -> USV (modular) + Li-Ion-Batterien (eigener Brandabschnitt)
//   -> USV-Ausgangsverteilung -> Stromschiene durch die Südwand -> Nordflur -> Halle.
// Raum A1 ist voll detailliert (alle Hotspots); B1/A2/B2 nutzen denselben
// Generator (B-Räume gespiegelt, damit die Schiene an HALLx.feedB ankommt).
// =============================================================================

const FNT = '"Segoe UI", Roboto, Arial, sans-serif';
const MON = 'Consolas, "DejaVu Sans Mono", monospace';
const PI = Math.PI, HP = Math.PI / 2;

// ---------------------------------------------------------------------------
// Zeichen-Helfer für Atlas-Kacheln
// ---------------------------------------------------------------------------
function txt(c, s, x, y, px, col, align = 'center', w = 700, mono = false) {
  c.font = `${w} ${px}px ${mono ? MON : FNT}`;
  c.fillStyle = col; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function fr(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
function sr(c, x, y, w, h, col, lw = 1) { c.strokeStyle = col; c.lineWidth = lw; c.strokeRect(x, y, w, h); }
function vgrad(c, x, y, w, h, a, b) {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function dot(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
function ring(c, x, y, r, col, lw = 1) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.stroke(); }
function line(c, pts, col, lw = 2) {
  c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
}
function slots(c, x, y, w, h, n, col) { const s = h / n; for (let i = 0; i < n; i++) fr(c, x, y + i * s + s * 0.3, w, s * 0.4, col); }
function perf(c, x, y, w, h, step, r, col) {
  for (let yy = y + step / 2; yy < y + h; yy += step) for (let xx = x + step / 2; xx < x + w; xx += step) dot(c, xx, yy, r, col);
}
function handle(c, x, y, h) { fr(c, x, y, 5, h, '#2f3236'); fr(c, x + 1.5, y + 2, 2, h - 4, '#7d8288'); }
function warnTri(c, x, y, s) {
  c.fillStyle = '#111'; c.beginPath(); c.moveTo(x + s / 2, y); c.lineTo(x + s, y + s * 0.9); c.lineTo(x, y + s * 0.9); c.closePath(); c.fill();
  c.fillStyle = '#f5c400'; c.beginPath(); c.moveTo(x + s / 2, y + s * 0.16); c.lineTo(x + s * 0.87, y + s * 0.82); c.lineTo(x + s * 0.13, y + s * 0.82); c.closePath(); c.fill();
  c.fillStyle = '#111'; c.beginPath();
  c.moveTo(x + s * 0.56, y + s * 0.3); c.lineTo(x + s * 0.4, y + s * 0.56); c.lineTo(x + s * 0.51, y + s * 0.55);
  c.lineTo(x + s * 0.43, y + s * 0.78); c.lineTo(x + s * 0.62, y + s * 0.48); c.lineTo(x + s * 0.51, y + s * 0.49);
  c.closePath(); c.fill();
}
function screws(c, w, h, m, col = '#8d9296') { dot(c, m, m, 1.6, col); dot(c, w - m, m, 1.6, col); dot(c, m, h - m, 1.6, col); dot(c, w - m, h - m, 1.6, col); }
function lcd(c, x, y, w, h, lines, col = '#62ffa0', bg = '#0b221a') {
  fr(c, x - 2, y - 2, w + 4, h + 4, '#25282c'); fr(c, x, y, w, h, bg);
  const lh = h / (lines.length + 0.4);
  lines.forEach((s, i) => txt(c, s, x + 3, y + lh * (i + 0.7), Math.max(6, lh * 0.72), col, 'left', 600, true));
}
function padlock(c, x, y) { ring(c, x + 4, y + 3, 3.2, '#c9a227', 1.6); fr(c, x, y + 4, 8, 7, '#d4ae2a'); dot(c, x + 4, y + 7.5, 1, '#5a4a10'); }

// ---------------------------------------------------------------------------
// Atlas-Kacheln (gleiche Höhen nacheinander -> gute Regalpackung)
// ---------------------------------------------------------------------------
function defineTiles(kit) {
  const RAL = '#cfd3cf', RAL2 = '#c3c7c3', SEAM = '#959a96';

  // ---- 20-kV-Felder (0,75 x 2,3 m) --------------------------------------
  const mvPanel = (kind) => (c, w, h) => {
    vgrad(c, 0, 0, w, h, '#d6dad6', RAL2);
    fr(c, 0, 0, 2, h, SEAM); fr(c, w - 2, 0, 2, h, SEAM);
    // Niederspannungsnische (Schutzrelais)
    fr(c, 6, 6, w - 12, 112, '#d2d6d2'); sr(c, 6.5, 6.5, w - 13, 111, '#8f9590');
    fr(c, 12, 14, 66, 54, '#30343a');
    lcd(c, 16, 18, 58, 28, kind === 'cpl' ? ['I> 800 A', 'CB  CLOSED'] : kind === 'in' ? ['P  4.21 MW', 'U  20.3 kV'] : ['S  2.07 MVA', 'I   61 A']);
    for (let i = 0; i < 4; i++) fr(c, 18 + i * 14, 52, 10, 8, '#5b6066');
    for (let i = 0; i < 5; i++) dot(c, 88, 20 + i * 9, 2.4, i === 0 ? '#3cff6e' : i === 2 ? '#ffb000' : '#3a3f44');
    dot(c, 106, 38, 8, '#2d3135'); fr(c, 104, 30, 4, 16, '#d8d8d8');
    txt(c, 'LOC REM', 106, 55, 6, '#222', 'center', 600);
    fr(c, 12, 74, 104, 14, '#f4f4f0'); sr(c, 12.5, 74.5, 103, 13, '#777');
    txt(c, kind === 'in' ? '=H01  Einspeisung' : kind === 'out' ? '=H03  Abgang Trafo' : '=H05  Kupplung', 64, 81.5, 7.5, '#111');
    dot(c, 24, 102, 6, '#2bb04a'); txt(c, 'I', 24, 102, 8, '#fff');
    dot(c, 42, 102, 6, '#d23b2b'); txt(c, 'O', 42, 102, 8, '#fff');
    dot(c, 62, 102, 4, '#f2f2f2'); dot(c, 78, 102, 4, '#ffb000');
    handle(c, w - 15, 34, 30);
    // Blindschaltbild (Mimic): Sammelschiene über alle Felder durchgehend
    fr(c, 4, 124, w - 8, 128, '#e2e5e2');
    line(c, [[0, 140], [w, 140]], '#111', 5);
    if (kind === 'cpl') {
      line(c, [[30, 140], [30, 204], [98, 204], [98, 140]], '#111', 3);
      fr(c, 54, 194, 20, 20, '#d23b2b');
      ring(c, 30, 168, 7, '#111', 2); ring(c, 98, 168, 7, '#111', 2);
    } else {
      line(c, [[64, 140], [64, 250]], '#111', 3);
      ring(c, 64, 160, 7, '#111', 2);
      fr(c, 54, 178, 20, 20, '#d23b2b');
      line(c, [[64, 220], [86, 220], [86, 232]], '#111', 2);
      fr(c, 79, 232, 14, 3, '#111'); fr(c, 81, 237, 10, 2, '#111'); fr(c, 83, 241, 6, 2, '#111');
      fr(c, 96, 214, 9, 9, '#2bb04a');
      if (kind === 'out') { ring(c, 64, 236, 7, '#111', 2); ring(c, 64, 246, 7, '#111', 2); }
      else { c.fillStyle = '#111'; c.beginPath(); c.moveTo(56, 236); c.lineTo(72, 236); c.lineTo(64, 226); c.closePath(); c.fill(); }
    }
    for (let i = 0; i < 3; i++) { fr(c, 12 + i * 12, 226, 10, 16, '#2d3135'); dot(c, 17 + i * 12, 232, 3, '#ffd23c'); }
    // Bedienöffnungen + Vorhängeschloss (Verriegelung)
    dot(c, 32, 264, 7, '#2a2d31'); dot(c, 32, 264, 2.5, '#9a9a9a');
    dot(c, 96, 264, 7, '#2a2d31'); dot(c, 96, 264, 2.5, '#9a9a9a');
    padlock(c, 58, 258);
    // Kabelanschlussraum
    fr(c, 6, 278, w - 12, 98, '#ccd0cc'); sr(c, 6.5, 278.5, w - 13, 97, '#8f9590');
    warnTri(c, 44, 288, 40);
    fr(c, 38, 338, 52, 22, '#3a4148'); sr(c, 38.5, 338.5, 51, 21, '#1d2024', 2);
    fr(c, 42, 341, 20, 16, '#55606a');
    handle(c, w - 15, 300, 40);
    screws(c, w, h, 5);
  };
  kit.tile('el_mv_in', 128, 384, mvPanel('in'));
  kit.tile('el_mv_out', 128, 384, mvPanel('out'));
  kit.tile('el_mv_cpl', 128, 384, mvPanel('cpl'));

  // ---- NSHV-Felder (0,8 x 2,1 m) -----------------------------------------
  const lvBase = (c, w, h) => {
    vgrad(c, 0, 0, w, h, '#d8dcd8', RAL2);
    fr(c, 0, 0, 2, h, SEAM); fr(c, w - 2, 0, 2, h, SEAM);
    fr(c, 6, 4, w - 12, 10, '#bfc3bf');
  };
  kit.tile('el_nshv_acb', 128, 384, (c, w, h) => {
    lvBase(c, w, h);
    lcd(c, 14, 22, 62, 40, ['U 401.2 V', 'I 3215 A', 'cos 0.97'], '#d8f0ff', '#10243a');
    for (let i = 0; i < 3; i++) dot(c, 92 + (i % 2) * 14, 28 + i * 12, 4, ['#3cff6e', '#ff4030', '#f2f2f2'][i]);
    fr(c, 12, 72, 104, 12, '#f4f4f0'); txt(c, 'Q1  4000 A  ACB', 64, 78, 7.5, '#111');
    // Leistungsschalter-Front
    fr(c, 16, 104, 96, 132, '#26292d'); fr(c, 22, 110, 84, 120, '#3a3e43');
    fr(c, 30, 118, 68, 22, '#1b1d20'); txt(c, '4000 A  65 kA', 64, 129, 8, '#e8e8e8', 'center', 600, true);
    dot(c, 42, 160, 9, '#2bb04a'); txt(c, 'I', 42, 160, 10, '#fff');
    dot(c, 86, 160, 9, '#d23b2b'); txt(c, 'O', 86, 160, 10, '#fff');
    fr(c, 34, 180, 26, 14, '#f5c400'); txt(c, 'CH', 47, 187, 7, '#111');
    fr(c, 68, 180, 26, 14, '#d23b2b'); txt(c, 'ON', 81, 187, 7, '#fff');
    fr(c, 30, 204, 68, 8, '#55595e'); fr(c, 58, 200, 12, 16, '#9aa0a6');
    fr(c, 22, 238, 84, 6, '#55595e');
    slots(c, 20, 262, 88, 54, 7, '#a9ada9');
    handle(c, w - 14, 282, 44);
    warnTri(c, 14, 326, 28);
    screws(c, w, h, 5);
  });
  kit.tile('el_nshv_fdr', 128, 384, (c, w, h) => {
    lvBase(c, w, h);
    lcd(c, 14, 20, 50, 26, ['P 412 kW', 'E 2.1 GWh'], '#d8f0ff', '#10243a');
    dot(c, 84, 28, 4, '#3cff6e'); dot(c, 98, 28, 4, '#f2f2f2');
    for (let i = 0; i < 6; i++) {
      const y = 58 + i * 50;
      fr(c, 10, y, w - 20, 44, '#c9cdc9'); sr(c, 10.5, y + 0.5, w - 21, 43, '#8f9590');
      fr(c, 20, y + 8, 40, 28, '#2a2d31'); fr(c, 34, y + 12, 12, 12, '#d9d9d9');
      dot(c, 72, y + 14, 3, i === 4 ? '#3a3f44' : '#3cff6e');
      fr(c, 66, y + 24, 40, 10, '#f4f4f0'); txt(c, `Q${3 + i}.1`, 86, y + 29, 7, '#111');
      fr(c, 108, y + 10, 4, 24, '#2f3236');
    }
    screws(c, w, h, 5);
  });
  kit.tile('el_nshv_ats', 128, 384, (c, w, h) => {
    lvBase(c, w, h);
    fr(c, 12, 20, 104, 72, '#2c3035');
    fr(c, 18, 26, 92, 54, '#0f1d2b');
    txt(c, 'NETZ', 34, 36, 8, '#7fe0ff', 'center', 700, true); txt(c, 'NEA', 94, 36, 8, '#ffd27f', 'center', 700, true);
    line(c, [[34, 44], [34, 58], [64, 58], [64, 74]], '#3cff6e', 2);
    line(c, [[94, 44], [94, 52]], '#ffd27f', 2); line(c, [[94, 52], [86, 58]], '#ffd27f', 2);
    txt(c, 'AUTO', 64, 46, 7, '#ffffff', 'center', 600, true);
    for (let i = 0; i < 4; i++) fr(c, 20 + i * 24, 84, 18, 5, '#5b6066');
    fr(c, 12, 98, 104, 12, '#f4f4f0'); txt(c, 'ATS  Netz / NEA', 64, 104, 7.5, '#111');
    // Wahlschalter AUTO / HAND / TEST
    dot(c, 40, 140, 14, '#25282c'); fr(c, 37, 126, 6, 28, '#e6e6e6');
    txt(c, 'HAND', 40, 120, 6, '#222'); txt(c, 'AUTO', 62, 140, 6, '#222'); txt(c, 'TEST', 40, 162, 6, '#222');
    dot(c, 92, 132, 7, '#2bb04a'); dot(c, 92, 152, 7, '#d23b2b');
    // Mimic Umschaltung (verriegelte Schalter)
    fr(c, 8, 178, w - 16, 92, '#e2e5e2');
    line(c, [[30, 182], [30, 226]], '#111', 3); line(c, [[98, 182], [98, 226]], '#111', 3);
    fr(c, 21, 204, 18, 16, '#d23b2b'); fr(c, 89, 204, 18, 16, '#2bb04a');
    line(c, [[30, 226], [30, 240], [98, 240], [98, 226]], '#111', 3); line(c, [[64, 240], [64, 266]], '#111', 3);
    line(c, [[44, 212], [84, 212]], '#111', 1); txt(c, 'X', 64, 212, 9, '#111');
    txt(c, 'T', 30, 190, 8, '#111'); txt(c, 'G', 98, 190, 8, '#111');
    const lamps = [['#3cff6e', 'NETZ'], ['#ffd23c', 'NEA'], ['#ff4030', 'STÖR']];
    lamps.forEach(([col, s], i) => { dot(c, 30 + i * 34, 290, 8, '#2a2d31'); dot(c, 30 + i * 34, 290, 5.5, col); txt(c, s, 30 + i * 34, 306, 6, '#222'); });
    slots(c, 20, 320, 88, 40, 5, '#a9ada9');
    handle(c, w - 14, 230, 40);
    screws(c, w, h, 5);
  });
  kit.tile('el_pdu', 128, 384, (c, w, h) => {
    lvBase(c, w, h);
    lcd(c, 14, 20, 64, 30, ['P 1.92 MW', 'THD 2.1 %'], '#d8f0ff', '#10243a');
    dot(c, 96, 28, 4, '#3cff6e'); dot(c, 110, 28, 4, '#3cff6e');
    for (let i = 0; i < 8; i++) {
      const y = 62 + i * 36;
      fr(c, 10, y, w - 20, 32, '#c9cdc9'); sr(c, 10.5, y + 0.5, w - 21, 31, '#8f9590');
      fr(c, 16, y + 6, 30, 20, '#2a2d31'); fr(c, 26, y + 9, 10, 9, '#dadada');
      fr(c, 52, y + 6, 28, 12, '#10243a'); txt(c, `${(180 + i * 13) % 300} kW`, 66, y + 12, 6, '#d8f0ff', 'center', 600, true);
      fr(c, 52, y + 20, 52, 8, '#f4f4f0'); txt(c, `-> PDU ${i + 1}`, 78, y + 24, 6, '#111');
      dot(c, 110, y + 12, 3, '#3cff6e');
    }
    slots(c, 20, 356, 88, 20, 3, '#a9ada9');
    screws(c, w, h, 5);
  });

  // ---- USV / Batterie / Kompensation (0,6 x 2,0 m) ------------------------
  kit.tile('el_ups', 96, 320, (c, w, h) => {
    vgrad(c, 0, 0, w, h, '#34383d', '#26292d');
    fr(c, 0, 0, 2, h, '#1b1d20'); fr(c, w - 2, 0, 2, h, '#1b1d20');
    // Touch-Display
    fr(c, 14, 12, 68, 50, '#15181b'); vgrad(c, 17, 15, 62, 44, '#0f2f4f', '#0a1a2c');
    fr(c, 20, 19, 12, 9, '#2d7dd2'); txt(c, '~', 26, 23.5, 8, '#fff');
    fr(c, 42, 19, 12, 9, '#3aa655'); txt(c, '=', 48, 23.5, 8, '#fff');
    fr(c, 64, 19, 12, 9, '#2d7dd2'); txt(c, '~', 70, 23.5, 8, '#fff');
    line(c, [[32, 23.5], [42, 23.5]], '#62ffa0', 2); line(c, [[54, 23.5], [64, 23.5]], '#62ffa0', 2);
    fr(c, 20, 36, 56, 6, '#1d3550'); fr(c, 20, 36, 36, 6, '#62ffa0');
    txt(c, 'LOAD 64%', 48, 49, 6.5, '#d8f0ff', 'center', 600, true);
    fr(c, 22, 53, 16, 5, '#62ffa0'); txt(c, 'BAT 100%', 60, 55.5, 5.5, '#d8f0ff', 'center', 600, true);
    // Statusleiste
    fr(c, 14, 68, 68, 6, '#101214'); fr(c, 16, 69.5, 40, 3, '#3cff6e');
    // Leistungsmodule
    for (let i = 0; i < 5; i++) {
      const y = 82 + i * 34;
      fr(c, 8, y, w - 16, 30, '#3b3f45'); sr(c, 8.5, y + 0.5, w - 17, 29, '#1d2024');
      fr(c, 12, y + 4, 4, 22, '#8c9196'); fr(c, w - 16, y + 4, 4, 22, '#8c9196');
      slots(c, 22, y + 4, 44, 22, 5, '#1c1e21');
      dot(c, 72, y + 9, 2.4, '#3cff6e'); dot(c, 72, y + 17, 2.4, '#3cff6e'); dot(c, 72, y + 25, 2.4, '#33363a');
      txt(c, `PM${i + 1}`, 48, y + 26, 5.5, '#c8ccd0', 'center', 600, true);
    }
    perf(c, 10, 258, w - 20, 52, 6, 1.6, '#15171a');
    handle(c, w - 12, 140, 36);
  });
  kit.tile('el_ups_io', 96, 320, (c, w, h) => {
    vgrad(c, 0, 0, w, h, '#34383d', '#26292d');
    fr(c, 0, 0, 2, h, '#1b1d20'); fr(c, w - 2, 0, 2, h, '#1b1d20');
    fr(c, 12, 12, 72, 12, '#e8e8e8'); txt(c, 'BYPASS / IO', 48, 18, 7, '#111');
    lcd(c, 16, 32, 64, 24, ['IN  400V 50Hz', 'OUT 400V 50Hz'], '#d8f0ff', '#10243a');
    const qs = ['Q1 IN', 'Q2 BYP', 'Q3 OUT'];
    qs.forEach((s, i) => {
      const y = 70 + i * 48;
      fr(c, 14, y, 68, 40, '#202326'); fr(c, 34, y + 6, 28, 22, '#d9d9d9'); fr(c, 42, y + 6, 12, 10, '#d23b2b');
      txt(c, s, 48, y + 34, 6.5, '#e6e6e6', 'center', 600, true);
    });
    // Wartungsbypass mit Schlüssel
    fr(c, 14, 218, 68, 44, '#f5c400'); dot(c, 48, 240, 13, '#1f2124'); fr(c, 45, 228, 6, 24, '#d8d8d8');
    txt(c, 'MBS', 24, 224, 6, '#111', 'left'); dot(c, 72, 226, 3, '#7a6a20');
    perf(c, 10, 272, w - 20, 40, 6, 1.6, '#15171a');
  });
  kit.tile('el_batt', 96, 320, (c, w, h) => {
    fr(c, 0, 0, w, h, '#1c1d20'); fr(c, 3, 3, w - 6, h - 6, '#26282c');
    fr(c, 10, 10, w - 20, 30, '#3a3d42'); lcd(c, 14, 14, 44, 20, ['SOC 100%', '51.2V 25C'], '#62ffa0');
    dot(c, 70, 18, 2.6, '#3cff6e'); dot(c, 78, 18, 2.6, '#3cff6e'); dot(c, 70, 28, 2.6, '#33363a');
    for (let i = 0; i < 9; i++) {
      const y = 46 + i * 26;
      fr(c, 8, y, w - 16, 23, '#3e4247'); sr(c, 8.5, y + 0.5, w - 17, 22, '#16181a');
      fr(c, 12, y + 4, 8, 15, '#8c9196'); fr(c, w - 20, y + 4, 8, 15, '#8c9196');
      fr(c, 26, y + 5, 30, 7, '#e9e9e9'); txt(c, 'LFP 51.2V', 41, y + 8.5, 4.6, '#111', 'center', 700);
      fr(c, 26, y + 14, 12, 5, '#d23b2b'); fr(c, 42, y + 14, 12, 5, '#1d1f22');
      dot(c, 64, y + 11, 2.2, '#3cff6e');
    }
    fr(c, 12, 284, 72, 28, '#f5c400'); fr(c, 36, 289, 24, 18, '#1f2124'); fr(c, 44, 285, 8, 26, '#d23b2b');
    txt(c, 'DC', 22, 298, 7, '#111');
  });
  kit.tile('el_cap', 96, 320, (c, w, h) => {
    vgrad(c, 0, 0, w, h, '#d8dcd8', RAL2);
    fr(c, 0, 0, 2, h, SEAM); fr(c, w - 2, 0, 2, h, SEAM);
    slots(c, 14, 12, 68, 36, 6, '#9fa39f');
    lcd(c, 18, 64, 60, 26, ['cosφ 0.99', 'THDi 3.2%'], '#d8f0ff', '#10243a');
    dot(c, 30, 104, 4, '#3cff6e'); dot(c, 46, 104, 4, '#f2f2f2'); dot(c, 62, 104, 4, '#3a3f44');
    fr(c, 14, 118, 68, 12, '#f4f4f0'); txt(c, 'AHF / Q-COMP', 48, 124, 6.5, '#111');
    handle(c, w - 14, 150, 40);
    warnTri(c, 34, 200, 28);
    slots(c, 14, 252, 68, 52, 8, '#9fa39f');
  });

  // ---- Einlinienschaltbild 20 kV / 0,4 kV (2,4 x 1,5 m) -------------------
  kit.tile('el_sld', 512, 320, (c, w, h) => {
    fr(c, 0, 0, w, h, '#fbfbf8'); sr(c, 3, 3, w - 6, h - 6, '#1d2b3a', 4);
    fr(c, 3, 3, w - 6, 26, '#1d2b3a');
    txt(c, 'Einlinienschaltbild · Single-line diagram  20 kV / 0,4 kV', w / 2, 16, 13, '#fff');
    const MVc = '#c0392b', A = '#f08c1a', B = '#7b5cd6';
    // Netzeinspeisungen
    [[70, 'Netz A 20 kV'], [442, 'Netz B 20 kV']].forEach(([x, s]) => {
      line(c, [[x, 44], [x, 84]], MVc, 4); txt(c, s, x, 40, 9, '#222');
      c.fillStyle = MVc; c.beginPath(); c.moveTo(x - 6, 62); c.lineTo(x + 6, 62); c.lineTo(x, 72); c.closePath(); c.fill();
    });
    line(c, [[30, 86], [246, 86]], MVc, 6); line(c, [[266, 86], [482, 86]], MVc, 6);
    fr(c, 248, 78, 16, 16, MVc); txt(c, 'Kupplung', 256, 102, 7, '#444');
    const tx = [[120, 'T-A1', A, 'A1'], [200, 'T-B1', B, 'B1'], [312, 'T-A2', A, 'A2'], [392, 'T-B2', B, 'B2']];
    tx.forEach(([x, tn, col, room]) => {
      line(c, [[x, 86], [x, 118]], MVc, 3); fr(c, x - 6, 98, 12, 12, MVc);
      ring(c, x, 126, 9, '#222', 2); ring(c, x, 139, 9, '#222', 2);
      txt(c, tn, x + 26, 132, 8, '#222');
      line(c, [[x, 148], [x, 178]], col, 4);
      // NEA + ATS
      ring(c, x + 30, 166, 9, '#222', 2); txt(c, 'G', x + 30, 166, 9, '#222');
      line(c, [[x + 30, 175], [x + 30, 186], [x + 6, 186]], col, 2); fr(c, x - 8, 172, 16, 10, '#fff'); sr(c, x - 8, 172, 16, 10, '#222');
      txt(c, 'ATS', x - 22, 177, 6, '#444');
      line(c, [[x - 30, 190], [x + 30, 190]], col, 6); txt(c, 'NSHV ' + room, x, 200, 7.5, '#222');
      line(c, [[x, 190], [x, 214]], col, 3);
      fr(c, x - 16, 214, 32, 22, '#fff'); sr(c, x - 16, 214, 32, 22, '#222', 2); txt(c, 'USV', x, 225, 8, '#222');
      line(c, [[x + 16, 225], [x + 26, 225]], '#3aa655', 2); fr(c, x + 26, 219, 10, 12, '#3aa655');
      line(c, [[x, 236], [x, 268]], col, 4);
    });
    fr(c, 92, 268, 136, 26, '#e9eef5'); sr(c, 92, 268, 136, 26, '#1d2b3a', 2); txt(c, 'Halle 1  (A + B)', 160, 281, 10, '#1d2b3a');
    fr(c, 284, 268, 136, 26, '#e9eef5'); sr(c, 284, 268, 136, 26, '#1d2b3a', 2); txt(c, 'Halle 2  (A + B)', 352, 281, 10, '#1d2b3a');
    txt(c, '2N: Pfad A', 40, 300, 8, A, 'left'); txt(c, 'Pfad B', 120, 300, 8, B, 'left');
    txt(c, '20 kV', 470, 300, 8, MVc, 'right');
  });

  // ---- Sicherheitstafel MS-Raum (2,0 x 1,25 m) ------------------------------
  kit.tile('el_safety', 384, 240, (c, w, h) => {
    fr(c, 0, 0, w, h, '#e9ebe7'); sr(c, 2, 2, w - 4, h - 4, '#1565c0', 4);
    perf(c, 8, 34, w - 16, h - 42, 12, 1.2, '#b5b9b5');
    fr(c, 4, 4, w - 8, 26, '#1565c0'); txt(c, 'PSA · Spannungsprüfer · Erdung', w / 2, 17, 12, '#fff');
    // Störlichtbogen-Schutzanzug (Silhouette)
    c.fillStyle = '#2a3a5a'; c.beginPath();
    c.moveTo(300, 46); c.lineTo(340, 46); c.lineTo(366, 92); c.lineTo(352, 98); c.lineTo(340, 76); c.lineTo(340, 200);
    c.lineTo(324, 200); c.lineTo(320, 140); c.lineTo(316, 200); c.lineTo(300, 200); c.lineTo(300, 76); c.lineTo(288, 98);
    c.lineTo(274, 92); c.closePath(); c.fill();
    fr(c, 312, 50, 16, 8, '#c8c8c8'); txt(c, 'ATPV 40', 320, 120, 8, '#f5c400');
    txt(c, 'Störlichtbogen-Schutz / Arc flash', 320, 220, 7, '#333');
    // Werkzeugumrisse
    sr(c, 24, 50, 64, 116, '#555', 1);
    txt(c, 'Spannungsprüfer', 56, 176, 7, '#333');
    sr(c, 108, 48, 150, 120, '#555', 1); txt(c, 'Erdungs- und Kurzschließgarnitur', 183, 178, 7, '#333');
    txt(c, 'Isolierhandschuhe Kl. 2', 56, 210, 7, '#333'); txt(c, 'Helm + Visier', 183, 210, 7, '#333');
  });

  // ---- kleine Kacheln --------------------------------------------------------
  kit.tile('el_checker', 128, 64, (c, w, h) => {
    vgrad(c, 0, 0, w, h, '#a3a8ad', '#8d9297');
    c.fillStyle = 'rgba(230,234,238,0.75)';
    for (let y = 4; y < h; y += 10) for (let x = (y / 10) % 2 ? 4 : 9; x < w; x += 10) {
      c.save(); c.translate(x, y); c.rotate((x + y) % 20 < 10 ? 0.6 : -0.6); c.fillRect(-3.5, -1, 7, 2); c.restore();
    }
    sr(c, 1, 1, w - 2, h - 2, '#5b6066', 2);
    dot(c, 12, h / 2, 3, '#3a3d40'); dot(c, w - 12, h / 2, 3, '#3a3d40');
  });
  kit.tile('el_ladder', 256, 64, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    fr(c, 0, 0, w, 7, '#8e959c'); fr(c, 0, h - 7, w, 7, '#8e959c');
    for (let x = 6; x < w; x += 32) fr(c, x, 0, 9, h, '#9aa1a8');
  });
  kit.tile('el_vent', 64, 64, (c, w, h) => {
    fr(c, 0, 0, w, h, '#b9bdc1'); for (let i = 0; i < 8; i++) fr(c, 4, 5 + i * 7.4, w - 8, 3.4, '#5c6166');
    sr(c, 1, 1, w - 2, h - 2, '#8a8f94', 2);
  });
  kit.tile('el_bmsbox', 64, 64, (c, w, h) => {
    fr(c, 0, 0, w, h, '#e7e8e6'); sr(c, 1, 1, w - 2, h - 2, '#8a8f94', 2);
    lcd(c, 8, 8, 48, 22, ['BMS OK', 'T 24.8C'], '#62ffa0');
    dot(c, 14, 44, 3, '#3cff6e'); dot(c, 26, 44, 3, '#3cff6e'); dot(c, 38, 44, 3, '#ffb000'); dot(c, 50, 44, 3, '#3a3f44');
    txt(c, 'Gas / Temp', 32, 56, 6, '#222');
  });
  kit.tile('el_busplate', 128, 64, (c, w, h) => {
    fr(c, 0, 0, w, h, '#eceeea'); sr(c, 1, 1, w - 2, h - 2, '#333', 2);
    txt(c, '400 V  3~ 50 Hz', w / 2, 16, 10, '#111'); txt(c, 'In 4000 A', w / 2, 32, 10, '#111');
    warnTri(c, 4, 40, 20); txt(c, 'IP54', w - 22, 50, 9, '#333');
  });
}

// ---------------------------------------------------------------------------
// Geometrie-Helfer (Weltkoordinaten)
// ---------------------------------------------------------------------------
/** Schrank: Sockel + Korpus + Frontkachel. (x,z) Mitte, w Breite (lokal x), d Tiefe, h Höhe. */
function cab(kit, x, z, w, d, h, rotY, o = {}) {
  const s = Math.sin(rotY), co = Math.cos(rotY);
  const pl = o.plinth ?? 0.1, hb = h - pl;
  kit.box('paint', [w, pl, d - 0.04], [x, pl / 2, z], { rotY, color: 0x232427, skip: ['ny', 'py'], ao: false });
  kit.box(o.mat || 'paint', [w, hb, d], [x, pl + hb / 2, z],
    { rotY, color: o.color ?? 0xcfd3cf, skip: o.back ? ['ny'] : ['ny', 'nz'], ao: 0.8, collide: o.collide !== false });
  if (o.tile) {
    const off = d / 2 + 0.0025;
    kit.box('paint', [w - 0.008, hb - 0.008, 0.004], [x + s * off, pl + hb / 2, z + co * off],
      { rotY, color: 0xffffff, faces: { pz: o.tile }, skip: ['px', 'nx', 'py', 'ny', 'nz'], ao: false });
  }
}
/** Punkt auf der Front eines Schranks: ux nach rechts (vom Betrachter), y absolut. */
function frontPt(x, z, d, rotY, ux, y, eps = 0.008) {
  const s = Math.sin(rotY), co = Math.cos(rotY), f = d / 2 + eps;
  return [x + co * ux + s * f, y, z - s * ux + co * f];
}
/** Kachel-Pixel -> lokale Frontkoordinate [ux, y] */
function tpx(px, py, tw, th, w, h, pl = 0.1) { return [-w / 2 + (px / tw) * w, pl + (h - pl) * (1 - py / th)]; }

/** Achsparallele Kabelleiter (dunkel) mit Kabeln und Abhängungen. a,b = [x,z] Welt. */
function tray(kit, a, b, y, w, o = {}) {
  const alongX = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
  const len = alongX ? Math.abs(b[0] - a[0]) : Math.abs(b[1] - a[1]);
  if (len < 0.05) return;
  const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2;
  const rotY = alongX ? 0 : HP;
  const dirx = alongX ? 1 : 0, dirz = alongX ? 0 : 1;
  const nx = alongX ? 0 : 1, nz = alongX ? 1 : 0;   // quer zur Trasse
  const col = o.color ?? 0x3b3e42, ceil = o.ceil ?? 5.0;
  for (const sd of [-1, 1]) {
    kit.box('paint', [len, 0.1, 0.012], [cx + nx * sd * w / 2, y + 0.04, cz + nz * sd * w / 2], { rotY, color: col, skip: ['nx', 'px'], ao: false });
  }
  const nSeg = Math.max(1, Math.round(len / 2));
  const sl = len / nSeg;
  const sx = alongX ? Math.min(a[0], b[0]) : cx, sz = alongX ? cz : Math.min(a[1], b[1]);
  for (let i = 0; i < nSeg; i++) {
    const t = (i + 0.5) * sl;
    kit.box('cutout', [sl, 0.012, w], [sx + dirx * t, y, sz + dirz * t], { rotY, color: col, faces: { py: 'el_ladder' }, skip: ['px', 'nx', 'pz', 'nz', 'ny'], ao: false });
  }
  const nC = o.cables ?? 5;
  for (let i = 0; i < nC; i++) {
    const off = nC > 1 ? (i - (nC - 1) / 2) * (w * 0.8 / (nC - 1)) : 0;
    const r = i % 2 ? 0.024 : 0.03;
    kit.box('rubber', [len, r * 2, r * 2], [cx + nx * off, y + 0.008 + r, cz + nz * off], { rotY, color: 0x141416, skip: ['px', 'nx', 'ny'], ao: false });
  }
  if (o.hangers !== false) {
    const nH = Math.max(2, Math.round(len / 2.4) + 1);
    for (let i = 0; i < nH; i++) {
      const t = 0.15 + (len - 0.3) * (i / (nH - 1));
      const px = sx + dirx * t, pz = sz + dirz * t;
      kit.box('metal', alongX ? [0.04, 0.04, w + 0.14] : [w + 0.14, 0.04, 0.04], [px, y - 0.03, pz], { color: 0x9aa1a8, ao: false, skip: ['ny'] });
      const rh = ceil - (y - 0.03);
      if (rh > 0.05) for (const sd of [-1, 1]) {
        kit.box('metal', [0.014, rh, 0.014], [px + nx * sd * (w / 2 + 0.05), y - 0.03 + rh / 2, pz + nz * sd * (w / 2 + 0.05)], { color: 0x8e959c, ao: false, skip: ['py', 'ny'] });
      }
    }
  }
}

/** Gummimatte (Isoliermatte) */
function mat(kit, x0, z0, x1, z1) {
  kit.box('rubber', [Math.abs(x1 - x0), 0.01, Math.abs(z1 - z0)], [(x0 + x1) / 2, 0.006, (z0 + z1) / 2], { color: 0x1d1f21, ao: false, skip: ['ny'] });
}

/** CO2-Feuerlöscher an der Wand. (x,z) = Wandfläche, Front zeigt in Richtung rotY. */
function extinguisher(kit, x, z, rotY) {
  const s = Math.sin(rotY), co = Math.cos(rotY);
  kit.box('metal', [0.16, 0.06, 0.06], [x + s * 0.03, 1.05, z + co * 0.03], { rotY, color: 0x5b6066, ao: false });
  kit.cyl('paint', 0.09, 0.62, [x + s * 0.12, 0.66, z + co * 0.12], { color: 0xd0302b, seg: 12 });
  kit.cyl('paint', 0.035, 0.08, [x + s * 0.12, 1.01, z + co * 0.12], { color: 0x222222, seg: 8 });
  kit.cyl('rubber', 0.045, 0.3, [x + s * 0.2 + co * 0.09, 0.82, z + co * 0.2 - s * 0.09], { color: 0x161616, seg: 8, rTop: 0.018 });
  kit.box('paint', [0.13, 0.12, 0.004], [x + s * 0.212, 0.7, z + co * 0.212], { rotY, color: 0xf4f4f4, ao: false, skip: ['nz', 'px', 'nx', 'py', 'ny'] });
}

// ---------------------------------------------------------------------------
// Mittelspannungsraum (20 kV)
// ---------------------------------------------------------------------------
function buildMV(kit) {
  const { COLORS } = kit;
  kit.zone('mv');
  const leds = [];
  // 10 Felder à 0,75 m an der Nordwand, Front nach Süden
  const kinds = ['in', 'out', 'out', 'out', 'cpl', 'cpl', 'out', 'out', 'out', 'in'];
  const X0 = -62.6, PW = 0.75, ZC = -34.95, D = 1.2, H = 2.3;
  kinds.forEach((k, i) => {
    const x = X0 + PW / 2 + PW * i;
    cab(kit, x, ZC, PW, D, H, 0, { tile: 'el_mv_' + k, color: 0xcdd1cd });
    let p = tpx(88, 20, 128, 384, PW, H); leds.push({ p: frontPt(x, ZC, D, 0, p[0], p[1]), c: 0x3cff6e, m: 0, s: 0.008 });
    p = tpx(88, 38, 128, 384, PW, H); leds.push({ p: frontPt(x, ZC, D, 0, p[0], p[1]), c: 0xffb000, m: i === 4 ? 1 : 0, s: 0.008 });
    for (let j = 0; j < 3; j++) {
      p = tpx(17 + j * 12, 232, 128, 384, PW, H);
      leds.push({ p: frontPt(x, ZC, D, 0, p[0], p[1]), c: 0xffd23c, m: 0, s: 0.007 });
    }
    p = tpx(32, 264, 128, 384, PW, H);
    kit.cyl('metal', 0.018, 0.05, frontPt(x, ZC, D, 0, p[0], p[1], 0.02), { axis: 'z', color: 0x3a3d40, seg: 8 });
  });
  // Druckentlastungskanal oben
  kit.block('paint', [X0, H, -35.5], [X0 + PW * 10, H + 0.34, -34.9], { color: 0xb9bdb9, skip: ['ny'], ao: false });
  kit.sign({ de: 'Hochspannung – Lebensgefahr', en: 'High voltage – danger to life' }, [-58.85, H + 0.17, -34.888], 0,
    { w: 2.0, h: 0.26, style: 'danger' });
  kit.sign({ de: 'Einspeisung A', en: 'Feeder A' }, [-62.2, H + 0.17, -34.888], 0, { w: 0.68, h: 0.2, style: 'label' });
  kit.sign({ de: 'Einspeisung B', en: 'Feeder B' }, [-55.5, H + 0.17, -34.888], 0, { w: 0.68, h: 0.2, style: 'label' });
  kit.sign({ de: '20-kV-Schaltanlage · Mittelspannung', en: '20 kV switchgear · medium voltage' }, [-58.85, 3.35, -35.79], 0,
    { w: 3.4, h: 0.36, style: 'dark' });
  // Kabelkanal (abgedeckt, Riffelblech) – Einspeisung A von Westen, B von Norden
  const plates = (xa, za, xb, zb, n, alongX) => {
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const ax = xa + (xb - xa) * t0, bx = xa + (xb - xa) * t1, az = za + (zb - za) * t0, bz = za + (zb - za) * t1;
      const sx = alongX ? Math.abs(bx - ax) - 0.012 : 0.8, sz = alongX ? 0.8 : Math.abs(bz - az) - 0.012;
      kit.box('metal', [sx, 0.012, sz], [(ax + bx) / 2, 0.006, (az + bz) / 2], { color: 0xc9ced3, faces: { py: 'el_checker' }, ao: false, skip: ['ny'] });
    }
  };
  plates(-63.6, -32.95, -54.2, -32.95, 10, true);
  plates(-54.6, -35.6, -54.6, -33.35, 3, false);
  // Kabel im Kanal (nur im Röntgenmodus sichtbar)
  const mvc = (pts) => kit.cable('rubber', 0.045, pts, { color: COLORS.mv, xray: true, radial: 6, seg: 28 });
  mvc([[-64.4, -0.6, -32.85], [-63.0, -0.45, -32.9], [-62.25, -0.4, -33.6], [-62.2, -0.3, -34.6], [-62.2, -0.05, -34.9]]);
  mvc([[-54.6, -0.6, -36.6], [-54.6, -0.45, -34.5], [-55.1, -0.4, -33.1], [-55.5, -0.3, -34.4], [-55.5, -0.05, -34.9]]);
  [1, 2, 3, 6, 7].forEach((i, k) => {
    const x = X0 + PW / 2 + PW * i;
    mvc([[x, -0.05, -34.9], [x, -0.35, -34.2], [x + 0.2, -0.5, -33.0], [-54.8 + k * 0.08, -0.55, -33.0], [-54.75 + k * 0.08, -0.6, -36.6]]);
  });
  // Isoliermatte vor der Anlage
  mat(kit, X0, -34.33, X0 + PW * 10, -33.43);
  // Sicherheitstafel + PSA an der Südwand (westlich der Tür)
  kit.box('paint', [2.0, 1.25, 0.02], [-62.3, 1.55, -22.138], { rotY: PI, color: 0xffffff, faces: { pz: 'el_safety' }, ao: false });
  kit.box('plastic', [0.08, 0.3, 0.05], [-62.95, 1.45, -22.18], { color: 0xf2c200, ao: false });
  kit.cyl('plastic', 0.012, 0.2, [-62.95, 1.22, -22.18], { color: 0x333333, seg: 6 });
  kit.box('rubber', [0.12, 0.3, 0.04], [-63.0, 1.08, -22.17], { color: 0xd8b42a, ao: false });
  kit.box('rubber', [0.12, 0.3, 0.04], [-62.85, 1.08, -22.17], { color: 0xd8b42a, ao: false });
  kit.sphere('plastic', 0.13, [-61.9, 1.85, -22.26], { color: 0xf4f4f4, seg: 12 });
  kit.box('plastic', [0.26, 0.16, 0.02], [-61.9, 1.76, -22.4], { color: 0x5f6f2a, ao: false });
  for (let i = 0; i < 3; i++) {
    const x = -62.65 + i * 0.12;
    kit.cable('rubber', 0.012, [[x, 2.0, -22.17], [x - 0.04, 1.6, -22.2], [x + 0.03, 1.25, -22.19]], { color: 0x8a5a2b, radial: 5, seg: 8 });
    kit.box('metal', [0.05, 0.08, 0.04], [x + 0.03, 1.22, -22.19], { color: 0x9aa1a8, ao: false });
  }
  kit.sign({ de: '5 Sicherheitsregeln\n1  Freischalten\n2  Gegen Wiedereinschalten sichern\n3  Spannungsfreiheit feststellen\n4  Erden und kurzschließen\n5  Benachbarte Teile abdecken',
    en: '5 safety rules\n1  Disconnect\n2  Secure against reconnection\n3  Verify absence of voltage\n4  Earth and short-circuit\n5  Cover adjacent live parts' },
  [-60.45, 1.55, -22.136], PI, { w: 1.3, h: 1.0, style: 'info' });
  kit.sign({ de: 'Warnung vor elektrischer Spannung', en: 'Warning: electrical voltage' }, [-54.9, 1.85, -22.136], PI, { w: 1.5, h: 0.3, style: 'warn' });
  kit.sign({ de: 'Zutritt nur für Elektrofachkräfte', en: 'Authorised electricians only' }, [-54.9, 1.35, -22.136], PI, { w: 1.5, h: 0.3, style: 'mandatory' });
  extinguisher(kit, -53.6, -22.125, PI);
  // Einlinienschaltbild an der Ostwand
  kit.box('paint', [2.4, 1.5, 0.02], [-50.14, 1.75, -28.6], { rotY: -HP, color: 0xffffff, faces: { pz: 'el_sld' }, ao: false });
  // Steuerspannung 110 V DC + Fernwirktechnik (Ostwand, Front nach Westen)
  cab(kit, -50.45, -25.3, 0.6, 0.6, 2.0, -HP, { tile: 'el_batt', color: 0x1c1d20 });
  cab(kit, -50.45, -24.6, 0.6, 0.6, 2.0, -HP, { tile: 'el_cap' });
  kit.sign({ de: 'Steuerspannung 110 V DC', en: 'Control voltage 110 V DC' }, [-50.76, 2.08, -25.3], -HP, { w: 0.58, h: 0.13, style: 'label' });
  kit.sign({ de: 'Fernwirktechnik', en: 'Telecontrol (RTU)' }, [-50.76, 2.08, -24.6], -HP, { w: 0.58, h: 0.13, style: 'label' });
  leds.push({ p: [-50.76, 1.68, -24.72], c: 0x3cff6e, m: 2, s: 0.008 }, { p: [-50.76, 1.68, -24.6], c: 0x3cff6e, m: 1, s: 0.008 });
  kit.leds(leds);
  // Hotspot, Anker, Teleportziel
  kit.hotspot('el.mv', [-58.85, 1.9, -34.0], { box: [X0, 0, -35.55, X0 + PW * 10, H + 0.34, -34.35] });
  kit.anchor('pwr.mv', [-58.85, 1.4, -34.33]);
  kit.location('el_mv', { de: 'Mittelspannungsraum (20 kV)', en: 'Medium-voltage room (20 kV)' }, [-57, -27.2], [-58.85, -35], 'power');
}

// ---------------------------------------------------------------------------
// Elektroraum-Generator. Lokale Koordinate lx = 0..24 ab der "Westwand" (A-Räume)
// bzw. gespiegelt ab der Ostwand (B-Räume). Tür bei lx 12, Trafo-Einspeisung
// bei lx 12.2, Stromschiene zur Halle bei lx 23 (= HALLx.feedA/feedB).
// ---------------------------------------------------------------------------
function buildElecRoom(kit, r) {
  const { COLORS } = kit;
  const { x0, x1, mirror, detail, id } = r;
  const X = (lx) => (mirror ? x1 - lx : x0 + lx);
  const RY = (a) => (mirror ? -a : a);
  const acc = r.path === 'A' ? COLORS.powerA : COLORS.powerB;
  const sty = r.path === 'A' ? 'power' : 'powerB';
  kit.zone(r.zone);
  const leds = [];
  const BK = (m, lxa, y0, z0, lxb, y1, z1, o = {}) =>
    kit.block(m, [Math.min(X(lxa), X(lxb)), y0, z0], [Math.max(X(lxa), X(lxb)), y1, z1], o);
  const CAB = (lx, z, w, d, h, rot, o) => cab(kit, X(lx), z, w, d, h, RY(rot), o);
  const FP = (lx, z, d, rot, ux, y, eps) => frontPt(X(lx), z, d, RY(rot), ux, y, eps);
  const SG = (text, lx, y, z, rot, o) => kit.sign(text, [X(lx), y, z], RY(rot), o);
  const CBL = (pts, o = {}) => kit.cable('rubber', o.r ?? 0.03, pts.map(p => [X(p[0]), p[1], p[2]]),
    { color: o.color ?? 0x141416, radial: 5, seg: o.seg ?? 10 });
  const COL = (lxa, za, lxb, zb) => kit.collider([X(lxa), za], [X(lxb), zb]);
  const TR = (lxa, za, lxb, zb, y, w, o) => tray(kit, [X(lxa), za], [X(lxb), zb], y, w, o);
  const LT = (lx, z, d, rot, px, py, tw, th, w, h, c, m = 0, s = 0.009) => {
    const q = tpx(px, py, tw, th, w, h); leds.push({ p: FP(lx, z, d, rot, q[0], q[1]), c, m, s });
  };

  // ---- NSHV an der Nordwand: 15 Felder à 0,8 m, Front nach Süden ------------
  const NZ = -35.2, ND = 0.8, NH = 2.2;
  const nTile = (i) => (i === 0 || i === 2 || i === 7 || i === 14) ? 'el_nshv_acb' : i === 1 ? 'el_nshv_ats' : 'el_nshv_fdr';
  for (let i = 0; i < 15; i++) {
    const lx = 1.0 + 0.8 * i, t = nTile(i);
    CAB(lx, NZ, 0.8, ND, NH, 0, { tile: t });
    if (t === 'el_nshv_acb') {
      LT(lx, NZ, ND, 0, 92, 28, 128, 384, 0.8, NH, 0x3cff6e);
      LT(lx, NZ, ND, 0, 106, 40, 128, 384, 0.8, NH, i === 0 ? 0x30343a : 0xff4030);
      LT(lx, NZ, ND, 0, 92, 52, 128, 384, 0.8, NH, 0xf2f2f2);
    } else if (t === 'el_nshv_ats') {
      LT(lx, NZ, ND, 0, 30, 290, 128, 384, 0.8, NH, 0x3cff6e, 0, 0.012);
      LT(lx, NZ, ND, 0, 64, 290, 128, 384, 0.8, NH, 0xffd23c, 1, 0.012);
    } else if (detail || i % 2) {
      for (let f = 0; f < 6; f++) if (f !== 4) LT(lx, NZ, ND, 0, 72, 72 + 50 * f, 128, 384, 0.8, NH, 0x3cff6e, 0, 0.007);
    }
  }
  BK('paint', 0.6, NH - 0.06, NZ + ND / 2 + 0.004, 12.6, NH, NZ + ND / 2 + 0.014, { color: acc, ao: false });
  // Trafo-Einspeisung (Schienenverteiler durch die Nordwand)
  BK('paint', 11.97, 3.45, -35.8, 12.43, 3.75, -35.0, { color: 0x9aa0a6, ao: false });
  BK('paint', 11.97, NH, -35.3, 12.43, 3.45, -35.0, { color: 0x9aa0a6, ao: false });
  BK('paint', 11.93, 2.9, -35.34, 12.47, 3.0, -34.96, { color: 0x80868c, ao: false });
  BK('metal', 11.85, 3.33, -35.8, 12.55, 3.87, -35.76, { color: 0x8a9096, ao: false });
  BK('paint', 11.97, 3.2, -34.999, 12.43, 3.26, -34.99, { color: acc, ao: false });
  kit.box('paint', [0.36, 0.18, 0.004], [X(12.2), 2.62, -34.996], { color: 0xffffff, faces: { pz: 'el_busplate' }, skip: ['px', 'nx', 'py', 'ny', 'nz'], ao: false });
  SG({ de: `Einspeisung Trafo T-${id} · 20/0,4 kV`, en: `Incomer transformer T-${id} · 20/0.4 kV` }, 14.0, 3.6, -35.79, 0, { w: 1.9, h: 0.22, style: 'label' });
  // NEA-Einspeisung (Kabel durch die Nordwand)
  BK('metal', 0.7, 3.38, -35.8, 1.3, 3.72, -35.76, { color: 0x8a9096, ao: false });
  for (let k = 0; k < 4; k++) {
    const lx = 0.82 + k * 0.12;
    CBL([[lx, 3.55, -35.78], [lx, 3.5, -35.5], [lx, 3.1, -35.36], [lx, NH + 0.02, -35.32]], { r: 0.035, seg: 10 });
  }
  SG({ de: `Einspeisung NEA G-${id}`, en: `Generator incomer G-${id}` }, 2.6, 3.6, -35.79, 0, { w: 1.6, h: 0.22, style: 'label' });
  SG({ de: `NSHV ${id} · Niederspannungs-Hauptverteilung 400 V`, en: `LV main switchboard ${id} · 400 V` }, 6.6, 3.45, -35.79, 0, { w: 3.8, h: 0.3, style: sty });
  SG({ de: 'Warnung vor elektrischer Spannung', en: 'Warning: electrical voltage' }, 10.3, 3.45, -35.79, 0, { w: 1.5, h: 0.3, style: 'warn' });
  if (detail) SG({ de: 'Netz/NEA-Umschaltung (ATS)', en: 'Grid/generator transfer (ATS)' }, 1.4, 2.4, -34.83, 0, { w: 1.5, h: 0.16, style: 'label' });

  // ---- Kabeltrassen (schwarz) -------------------------------------------------
  TR(2.4, -35.2, 23.45, -35.2, 4.2, 0.5, { cables: 6 });
  TR(15.6, -34.95, 15.6, -22.55, 3.9, 0.5, { cables: 4 });
  TR(15.85, -22.75, 22.4, -22.75, 3.9, 0.4, { cables: 4 });
  for (const lx of [4.2, 6.6, 9.0, 10.6]) for (let k = 0; k < 2; k++) {
    const l = lx + k * 0.1;
    CBL([[l, NH, -35.35], [l, 3.2, -35.38], [l, 4.16, -35.3]], { seg: 8 });
  }

  // ---- USV-Reihe (modular, 1 Bypass-/IO-Schrank + 5 USV-Schränke) -------------
  const UZ = -29.5, UD = 1.0, UH = 2.0;
  for (let i = 0; i < 6; i++) {
    const lx = 14.1 + 0.6 * i;
    CAB(lx, UZ, 0.6, UD, UH, 0, { tile: i === 0 ? 'el_ups_io' : 'el_ups', color: 0x2b2e32, back: true });
    if (i > 0) for (let m = 0; m < 5; m++) {
      LT(lx, UZ, UD, 0, 72, 82 + 34 * m + 9, 96, 320, 0.6, UH, 0x3cff6e, 0, 0.007);
      if (detail) LT(lx, UZ, UD, 0, 72, 82 + 34 * m + 17, 96, 320, 0.6, UH, 0x3cff6e, m === 2 ? 1 : 0, 0.007);
    }
    if (i > 0) LT(lx, UZ, UD, 0, 36, 71, 96, 320, 0.6, UH, 0x3cff6e, 0, 0.01);
  }
  BK('paint', 13.8, UH - 0.05, UZ + UD / 2 + 0.004, 17.4, UH, UZ + UD / 2 + 0.014, { color: acc, ao: false });
  BK('paint', 13.8, UH, UZ - UD / 2, 17.4, UH + 0.08, UZ + UD / 2, { color: 0x1e2023, ao: false, skip: ['ny'] });
  for (let k = 0; k < 3; k++) { const l = 15.5 + k * 0.1; CBL([[l, 3.88, -29.6], [l, 3.0, -29.62], [l, UH + 0.08, -29.6]], { seg: 8 }); }
  SG({ de: `USV ${id} · 5 × 1000 kW · modular (N+1)`, en: `UPS ${id} · 5 × 1000 kW · modular (N+1)` }, 15.6, 2.72, -29.0, 0, { w: 2.8, h: 0.24, style: sty, double: true });
  BK('metal', 14.5, 2.85, -29.008, 14.515, 4.98, -28.992, { color: 0x8e959c, ao: false });
  BK('metal', 16.685, 2.85, -29.008, 16.7, 4.98, -28.992, { color: 0x8e959c, ao: false });
  if (detail) {
    kit.screen([0.4, 0.28], FP(14.7, UZ, UD, 0, 0, 1.78, 0.007), RY(0),
      (c, w, h, t, lang, app) => drawUps(c, w, h, t, lang, app, id), { px: [256, 180], fps: 2 });
  }

  // ---- Batterieraum (eigener Brandabschnitt F90 mit Brandschutzverglasung) ----
  const wc = 0xe2e0db, ZP = -28.5, PT = 0.075, WH = 4.98;
  BK('wall', 18.325, 0, -35.8, 18.475, WH, ZP + PT, { color: wc, ao: false });
  BK('wall', 18.475, 0, ZP - PT, 18.9, WH, ZP + PT, { color: wc, ao: false });
  BK('wall', 18.9, 2.2, ZP - PT, 20.1, WH, ZP + PT, { color: wc, ao: false });
  BK('wall', 20.1, 0, ZP - PT, 20.6, WH, ZP + PT, { color: wc, ao: false });
  BK('wall', 20.6, 0, ZP - PT, 23.4, 0.9, ZP + PT, { color: wc, ao: false });
  BK('wall', 20.6, 2.2, ZP - PT, 23.4, WH, ZP + PT, { color: wc, ao: false });
  BK('wall', 23.4, 0, ZP - PT, 23.875, WH, ZP + PT, { color: wc, ao: false });
  BK('glass', 20.6, 0.9, ZP - 0.012, 23.4, 2.2, ZP + 0.012, {});
  const fc = 0x8a9096;
  BK('metal', 20.56, 0.86, ZP - 0.09, 23.44, 0.9, ZP + 0.09, { color: fc, ao: false });
  BK('metal', 20.56, 2.2, ZP - 0.09, 23.44, 2.24, ZP + 0.09, { color: fc, ao: false });
  BK('metal', 20.56, 0.9, ZP - 0.09, 20.6, 2.2, ZP + 0.09, { color: fc, ao: false });
  BK('metal', 23.4, 0.9, ZP - 0.09, 23.44, 2.2, ZP + 0.09, { color: fc, ao: false });
  BK('metal', 18.86, 0, ZP - 0.1, 18.9, 2.24, ZP + 0.1, { color: 0x7d838a, ao: false });
  BK('metal', 20.1, 0, ZP - 0.1, 20.14, 2.24, ZP + 0.1, { color: 0x7d838a, ao: false });
  BK('metal', 18.86, 2.2, ZP - 0.1, 20.14, 2.24, ZP + 0.1, { color: 0x7d838a, ao: false });
  BK('paint', 20.04, 0.01, ZP - 1.26, 20.09, 2.18, ZP - 0.1, { color: 0xc4c8c4 });
  BK('metal', 20.0, 1.0, ZP - 1.18, 20.04, 1.04, ZP - 1.0, { color: 0x30343a, ao: false });
  COL(18.325, -35.8, 18.475, ZP + PT);
  COL(18.475, ZP - PT, 18.9, ZP + PT);
  COL(20.1, ZP - PT, 23.875, ZP + PT);
  BK('paint', 18.25, 4.05, -35.5, 18.55, 4.42, -34.9, { color: 0xc0392b, ao: false });
  // Batterie-Racks (2 Reihen à 6), Front nach Süden
  const BD = 0.7, BH = 2.0;
  for (const [bz, back] of [[-35.25, false], [-32.55, true]]) {
    for (let i = 0; i < 6; i++) {
      const lx = 20.4 + 0.6 * i;
      CAB(lx, bz, 0.6, BD, BH, 0, { tile: 'el_batt', color: 0x1c1d20, back });
      LT(lx, bz, BD, 0, 70, 18, 96, 320, 0.6, BH, 0x3cff6e, 0, 0.007);
      LT(lx, bz, BD, 0, 78, 18, 96, 320, 0.6, BH, 0x3cff6e, 1, 0.007);
      if (detail) for (let m = 0; m < 9; m++) LT(lx, bz, BD, 0, 64, 46 + 26 * m + 11, 96, 320, 0.6, BH, 0x3cff6e, 0, 0.006);
    }
    BK('paint', 20.1, BH - 0.05, bz + BD / 2 + 0.004, 23.7, BH, bz + BD / 2 + 0.014, { color: acc, ao: false });
  }
  for (let k = 0; k < 2; k++) {
    const l = 21.2 + k * 1.6;
    CBL([[l, BH, -35.3], [l, 3.2, -35.32], [l, 4.16, -35.25]], { seg: 8 });
    CBL([[l + 0.1, BH, -32.6], [l + 0.1, 3.6, -32.7], [l + 0.1, 4.1, -33.6], [l + 0.1, 4.16, -34.9]], { seg: 12 });
  }
  // BMS-Panel, Gaswarnanlage, Abluftgitter, Löschleitung
  kit.box('paint', [0.5, 0.5, 0.12], [X(18.54), 1.55, -31.0], { rotY: RY(HP), color: 0xffffff, faces: { pz: 'el_bmsbox' }, ao: false });
  for (let k = 0; k < 3; k++) leds.push({ p: FP(18.54, -31.0, 0.12, HP, -0.14 + k * 0.094, 1.456), c: k === 2 ? 0xffb000 : 0x3cff6e, m: k === 1 ? 1 : 0, s: 0.009 });
  kit.box('plastic', [0.06, 0.16, 0.12], [X(18.51), 2.8, -34.2], { color: 0xf2c200, ao: false });
  leds.push({ p: [X(18.545), 2.84, -34.2], c: 0x3cff6e, m: 1, s: 0.008 });
  kit.box('paint', [0.6, 0.35, 0.03], [X(22.0), 3.3, -35.785], { color: 0xffffff, faces: { pz: 'el_vent' }, ao: false });
  kit.pipe('metal', 0.03, [[X(21.9), 4.55, -35.4], [X(21.9), 4.55, -29.0]], { color: 0xc62828, seg: 8 });
  for (const z of [-33.8, -31.0]) kit.cyl('metal', 0.022, 0.09, [X(21.9), 4.47, z], { color: 0xb0b4b8, seg: 6 });
  SG({ de: `Li-Ionen-Batterieanlage USV ${id} · 12 Racks · 360 kWh`, en: `Li-ion battery system UPS ${id} · 12 racks · 360 kWh` }, 21.9, 2.55, -35.79, 0, { w: 3.3, h: 0.24, style: 'label' });
  SG({ de: 'Batterieraum – Zündquellen verboten', en: 'Battery room – no ignition sources' }, 22.0, 2.56, ZP + PT + 0.002, 0, { w: 2.1, h: 0.3, style: 'warn' });
  SG({ de: 'Feuer, offenes Licht\nund Rauchen verboten', en: 'No fire, open flame\nor smoking' }, 19.5, 2.58, ZP + PT + 0.002, 0, { w: 1.1, h: 0.32, style: 'danger' });

  // ---- USV-Ausgangsverteilung (UV-USV) an der Südwand, Front nach Norden -----
  const PZ = -22.725, PD = 0.8, PH = 2.2;
  for (let i = 0; i < 7; i++) {
    const lx = 18.3 + 0.8 * i;
    CAB(lx, PZ, 0.8, PD, PH, PI, { tile: 'el_pdu' });
    for (let f = 0; f < 8; f++) if (detail || f % 2 === 0) LT(lx, PZ, PD, PI, 110, 74 + 36 * f, 128, 384, 0.8, PH, 0x3cff6e, 0, 0.007);
  }
  BK('paint', 17.9, PH - 0.06, PZ - PD / 2 - 0.014, 23.5, PH, PZ - PD / 2 - 0.004, { color: acc, ao: false });
  for (const lx of [18.8, 20.4, 21.6]) for (let k = 0; k < 2; k++) {
    const l = lx + k * 0.1;
    CBL([[l, PH, -22.75], [l, 3.0, -22.74], [l, 3.86, -22.75]], { seg: 8 });
  }
  SG({ de: `USV-Ausgangsverteilung ${id} → Halle ${r.hall} (Schiene ${r.path})`, en: `UPS output switchboard ${id} → Hall ${r.hall} (busway ${r.path})` },
    20.6, 2.75, -22.136, PI, { w: 3.6, h: 0.28, style: sty });
  // Stromschiene: Steigleitung + Abgang durch die Südwand (y 4.3)
  const bb = 0xb4b9be;
  BK('paint', 22.89, PH, -22.85, 23.11, 4.45, -22.55, { color: bb, ao: false });
  BK('paint', 22.89, 4.15, -22.55, 23.11, 4.45, -22.125, { color: bb, ao: false });
  BK('paint', 22.885, 2.6, -22.86, 23.115, 2.68, -22.54, { color: acc, ao: false });
  BK('paint', 22.885, 3.6, -22.86, 23.115, 3.68, -22.54, { color: acc, ao: false });
  BK('paint', 22.79, 4.05, -22.175, 23.21, 4.55, -22.125, { color: 0xc0392b, ao: false });
  kit.box('paint', [0.2, 0.1, 0.004], [X(23.0), 3.15, -22.853], { rotY: PI, color: 0xffffff, faces: { pz: 'el_busplate' }, skip: ['px', 'nx', 'py', 'ny', 'nz'], ao: false });

  // ---- Kompensation / Aktivfilter / UV Kälte an der Westwand ----------------
  for (let k = 0; k < 3; k++) {
    const z = -30.3 + 0.6 * k;
    CAB(0.55, z, 0.6, 0.8, 2.0, HP, { tile: 'el_cap' });
    LT(0.55, z, 0.8, HP, 30, 104, 96, 320, 0.6, 2.0, 0x3cff6e, 0, 0.009);
    LT(0.55, z, 0.8, HP, 46, 104, 96, 320, 0.6, 2.0, 0xf2f2f2, 0, 0.009);
  }
  SG({ de: 'Kompensation · Aktivfilter · UV Kälte', en: 'PF correction · active filter · cooling sub-board' }, 0.965, 2.12, -29.7, HP, { w: 1.78, h: 0.15, style: 'label' });

  // ---- Haupterdungsschiene (HES) + Potentialausgleich -------------------------
  BK('metal', 0.17, 0.42, -26.4, 0.215, 0.48, -24.6, { color: 0xc07a3a, ao: false });
  for (const z of [-26.3, -24.7]) BK('plastic', 0.13, 0.4, z - 0.04, 0.17, 0.5, z + 0.04, { color: 0xb83a2a, ao: false });
  for (let k = 0; k < 7; k++) kit.cyl('metal', 0.012, 0.03, [X(0.228), 0.45, -26.2 + k * 0.25], { axis: 'x', color: 0x9aa1a8, seg: 6 });
  CBL([[0.2, 0.45, -26.2], [0.23, 0.6, -26.55], [0.2, 2.25, -27.2], [0.2, 2.3, -33.6], [0.9, 2.24, -34.95]], { r: 0.014, color: 0x2e8b3a, seg: 30 });
  CBL([[0.2, 0.45, -25.7], [0.23, 0.3, -25.85], [0.2, 0.05, -26.0], [0.2, -0.3, -26.0]], { r: 0.014, color: 0xd9c31f, seg: 8 });
  CBL([[0.2, 0.45, -24.8], [0.23, 0.7, -24.4], [0.2, 3.5, -24.0], [0.2, 4.98, -24.0]], { r: 0.012, color: 0x2e8b3a, seg: 14 });
  CBL([[0.2, 0.45, -25.2], [0.23, 0.75, -25.1], [0.2, 2.0, -25.05], [0.2, 4.98, -25.0]], { r: 0.012, color: 0xd9c31f, seg: 14 });
  SG({ de: 'Haupterdungsschiene (HES)\nPotentialausgleich', en: 'Main earthing terminal\nequipotential bonding' }, 0.137, 0.95, -25.5, HP, { w: 1.1, h: 0.26, style: 'label' });

  // ---- Isoliermatten, Feuerlöscher, Hinweise ----------------------------------
  const MT = (lxa, za, lxb, zb) => mat(kit, X(lxa), za, X(lxb), zb);
  MT(0.6, -34.8, 12.6, -33.8);
  MT(13.8, -29.0, 17.4, -28.0);
  MT(17.9, -24.1, 23.5, -23.13);
  MT(0.95, -30.7, 1.95, -28.7);
  extinguisher(kit, X(9.4), -22.125, RY(PI));
  SG({ de: 'Feuerlöscher CO₂', en: 'CO₂ extinguisher' }, 9.4, 1.45, -22.136, PI, { w: 0.55, h: 0.2, style: 'danger' });
  SG({ de: 'Zutritt nur für Elektrofachkräfte', en: 'Authorised electricians only' }, 14.6, 1.7, -22.136, PI, { w: 1.2, h: 0.32, style: 'mandatory' });

  kit.leds(leds);

  // ---- Hotspots, Anker, Teleportziele (nur A1) -------------------------------
  if (detail) {
    const bx = (lxa, y0, z0, lxb, y1, z1) => [Math.min(X(lxa), X(lxb)), y0, z0, Math.max(X(lxa), X(lxb)), y1, z1];
    kit.hotspot('el.overview', [X(12.0), 2.3, -31.6], {});
    kit.hotspot('el.nshv', [X(6.6), 1.75, -34.5], { box: bx(2.2, 0, -35.6, 12.6, NH, -34.8) });
    kit.hotspot('el.ats', [X(1.4), 1.75, -34.5], { box: bx(0.6, 0, -35.6, 2.2, NH, -34.8) });
    kit.hotspot('el.ups', [X(15.6), 1.75, -28.7], { box: bx(13.8, 0, -30.0, 17.4, UH + 0.08, -29.0) });
    kit.hotspot('el.battery', [X(21.9), 1.6, -31.9], { box: bx(20.1, 0, -35.6, 23.7, BH, -32.2) });
    kit.hotspot('el.pdu', [X(20.6), 1.75, -23.4], { box: bx(17.9, 0, -23.125, 23.5, PH, -22.325) });
    kit.hotspot('el.grounding', [X(0.5), 1.25, -25.5], { box: bx(0.13, 0.38, -26.45, 0.24, 0.52, -24.55) });
    kit.anchor('pwr.nshvA1', [X(12.2), 1.4, -34.79]);
    kit.anchor('pwr.upsA1', [X(15.6), 1.4, -28.99]);
    kit.anchor('pwr.battA1', [X(21.9), 1.4, -32.19]);
    kit.anchor('pwr.pduA1', [X(20.6), 1.4, -23.14]);
    kit.location('el_a1', { de: 'Elektroraum A1 (NSHV & USV)', en: 'Electrical room A1 (LV board & UPS)' }, [X(12.0), -24.6], [X(12.0), -34.5], 'power');
    kit.location('el_battA1', { de: 'Batterieraum A1', en: 'Battery room A1' }, [X(21.9), -29.9], [X(21.9), -35], 'power');
  }
}

// ---------------------------------------------------------------------------
// Live-Anzeige USV (Touch-Display, Telemetrie)
// ---------------------------------------------------------------------------
function drawUps(c, w, h, t, lang, app, id) {
  const T = (app && app.telemetry) || {};
  const de = lang !== 'en';
  const st = T.powerState || 'normal';
  const onBat = !!T.onBattery || st === 'onBattery' || st === 'gridFail';
  const onGen = st === 'onGen' || st === 'retransfer';
  vgrad(c, 0, 0, w, h, '#0f2f4f', '#08162a');
  fr(c, 0, 0, w, 26, '#1d3a5c');
  txt(c, `USV ${id}`, 8, 13, 14, '#e8f4ff', 'left', 700);
  const mode = onBat ? (de ? 'BATTERIEBETRIEB' : 'ON BATTERY') : onGen ? (de ? 'NEA-BETRIEB' : 'ON GENERATOR') : (de ? 'ONLINE · NORMAL' : 'ONLINE · NORMAL');
  txt(c, mode, w - 8, 13, 11, onBat ? '#ffb000' : '#62ffa0', 'right', 700);
  const yM = 64;
  const box = (x, s) => { fr(c, x, yM - 16, 40, 32, '#16324f'); sr(c, x, yM - 16, 40, 32, '#7fb8ff', 2); txt(c, s, x + 20, yM, 13, '#e8f4ff'); };
  line(c, [[8, yM], [60, yM]], onBat ? '#ff4030' : onGen ? '#ffd27f' : '#62ffa0', 4);
  box(60, '~/='); line(c, [[100, yM], [150, yM]], '#62ffa0', 4);
  box(150, '=/~'); line(c, [[190, yM], [248, yM]], '#62ffa0', 4);
  line(c, [[125, yM], [125, yM + 30]], onBat ? '#ffb000' : '#3aa655', 3);
  fr(c, 108, yM + 30, 34, 14, onBat ? '#ffb000' : '#3aa655'); fr(c, 142, yM + 34, 4, 6, onBat ? '#ffb000' : '#3aa655');
  txt(c, de ? 'Netz' : 'Grid', 10, yM - 12, 9, '#9fc4ee', 'left', 600);
  txt(c, de ? 'Last' : 'Load', 246, yM - 12, 9, '#9fc4ee', 'right', 600);
  const ph = (t * 0.8) % 1;
  for (let k = 0; k < 5; k++) {
    const x = 8 + ((k / 5 + ph) % 1) * 240;
    if (!(onBat && x < 60)) dot(c, x, yM, 2.6, '#ffffff');
  }
  if (onBat) dot(c, 125, yM + 30 - ph * 30, 2.6, '#ffffff');
  const itMW = (T.itMW && T.itMW.h1) || 4.6;
  const loadMW = itMW / 2;
  const pct = Math.round(loadMW / 5.0 * 100);
  const bat = Math.max(0, Math.min(100, Math.round(T.batteryPct ?? 100)));
  const autMin = (360 * bat / 100) / Math.max(0.1, loadMW * 1000) * 60;
  txt(c, `${de ? 'Last' : 'Load'} ${pct} %  ·  ${(loadMW * 1000).toFixed(0)} kW`, 8, 122, 13, '#e8f4ff', 'left', 600);
  fr(c, 8, 132, 240, 8, '#1d3550'); fr(c, 8, 132, 2.4 * pct, 8, '#62ffa0');
  txt(c, `${de ? 'Batterie' : 'Battery'} ${bat} %  ·  ${autMin.toFixed(1)} min`, 8, 156, 13, onBat ? '#ffb000' : '#e8f4ff', 'left', 600);
  fr(c, 8, 166, 240, 8, '#1d3550'); fr(c, 8, 166, 2.4 * bat, 8, onBat ? '#ffb000' : '#3aa655');
}

// ---------------------------------------------------------------------------
// Stromschienen-Querung durch den Nordflur (Zone 'corridors', y = 4.3)
// ---------------------------------------------------------------------------
function buildBusCrossings(kit, rooms) {
  const { COLORS, L } = kit;
  kit.zone('corridors');
  const y0 = L.ROUTES.busCross.y - 0.15, y1 = L.ROUTES.busCross.y + 0.15;
  for (const r of rooms) {
    const x = r.mirror ? r.x1 - 23.0 : r.x0 + 23.0;
    const acc = r.path === 'A' ? COLORS.powerA : COLORS.powerB;
    const sty = r.path === 'A' ? 'power' : 'powerB';
    kit.block('paint', [x - 0.11, y0, -21.875], [x + 0.11, y1, -19.0], { color: 0xb4b9be, ao: false });
    for (const z of [-21.0, -19.9]) kit.block('paint', [x - 0.13, y0 - 0.02, z - 0.08], [x + 0.13, y1 + 0.02, z + 0.08], { color: 0x9da3a9, ao: false });
    for (const z of [-21.45, -19.5]) kit.block('paint', [x - 0.115, y0 + 0.1, z - 0.05], [x + 0.115, y1 - 0.1, z + 0.05], { color: acc, ao: false });
    kit.block('paint', [x - 0.21, y0 - 0.1, -21.875], [x + 0.21, y1 + 0.1, -21.825], { color: 0xc0392b, ao: false });
    kit.block('paint', [x - 0.21, y0 - 0.1, -19.175], [x + 0.21, y1 + 0.1, -19.125], { color: 0xc0392b, ao: false });
    for (const z of [-21.3, -19.6]) {
      kit.block('metal', [x - 0.2, y0 - 0.05, z - 0.025], [x + 0.2, y0, z + 0.025], { color: 0x9aa1a8, ao: false });
      for (const sd of [-1, 1]) kit.block('metal', [x + sd * 0.18 - 0.007, y0 - 0.05, z - 0.007], [x + sd * 0.18 + 0.007, 4.6, z + 0.007], { color: 0x8e959c, ao: false });
    }
    const lbl = { de: `Stromschiene ${r.path} → Halle ${r.hall}`, en: `Busway ${r.path} → Hall ${r.hall}` };
    kit.sign(lbl, [x + 0.122, (y0 + y1) / 2, -20.45], HP, { w: 0.84, h: 0.15, style: sty });
    kit.sign(lbl, [x - 0.122, (y0 + y1) / 2, -20.45], -HP, { w: 0.84, h: 0.15, style: sty });
  }
  kit.hotspot('el.busCross', [-26.0, 3.2, -21.0], { box: [-27.2, y0 - 0.05, -21.9, -24.8, y1 + 0.05, -19.0] });
}

// ---------------------------------------------------------------------------
// Einstieg
// ---------------------------------------------------------------------------
export function build(kit) {
  defineTiles(kit);
  buildMV(kit);
  const rooms = [
    { id: 'A1', zone: 'elecA1', x0: -50, x1: -26, mirror: false, path: 'A', hall: 1, detail: true },
    { id: 'B1', zone: 'elecB1', x0: -26, x1: -2, mirror: true, path: 'B', hall: 1, detail: false },
    { id: 'A2', zone: 'elecA2', x0: 2, x1: 26, mirror: false, path: 'A', hall: 2, detail: false },
    { id: 'B2', zone: 'elecB2', x0: 26, x1: 50, mirror: true, path: 'B', hall: 2, detail: false },
  ];
  for (const r of rooms) buildElecRoom(kit, r);
  buildBusCrossings(kit, rooms);
}
