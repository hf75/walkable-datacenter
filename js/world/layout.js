// =============================================================================
// layout.js — Master-Gebäudeplan (alle Maße in Metern, Originalmaßstab)
// Koordinaten: x = Osten (+) / Westen (-), z = Süden (+) / Norden (-), y = oben.
// Fußboden im Gebäude: y = 0. Gelände außen: y = 0 (Bodenplatte liegt minimal darunter).
// Diese Datei ist der "Vertrag" zwischen allen Modulen. Nichts hier ohne Absprache ändern.
// =============================================================================

export const BUILDING = { x0: -64, x1: 64, z0: -36, z1: 36, height: 9.0, roofT: 0.4, parapet: 1.1, extT: 0.4, intT: 0.25 };

// ---------------------------------------------------------------------------
// Farben (sRGB hex) für Leitungen & Kennzeichnung – überall einheitlich benutzen
// ---------------------------------------------------------------------------
export const COLORS = {
  powerA: 0xf08c1a,      // Strompfad A (orange)
  powerB: 0x7b5cd6,      // Strompfad B (violett)
  mv: 0xc0392b,          // Mittelspannung (rot)
  chwSupply: 0x2d7dd2,   // Kaltwasser Vorlauf (blau)
  chwReturn: 0xd2452d,   // Kaltwasser Rücklauf (rot)
  glycol: 0x3aa655,      // Rückkühlkreis / Glykol (grün)
  heatReuse: 0xe8892b,   // Abwärme / Fernwärme (orange)
  tcsSupply: 0x2ec4d6,   // Flüssigkühlung TCS Vorlauf (cyan)
  tcsReturn: 0xc0479a,   // Flüssigkühlung TCS Rücklauf (magenta)
  fiberSM: 0xf2c500,     // Singlemode-Glasfaser (gelb)
  fiberMM: 0x3cc8c8,     // Multimode-Glasfaser (aqua)
  dac: 0x1c1c1e,         // Kupfer-DAC (schwarz)
  oob: 0x2f6fdb,         // Management-Netz Cat6 (blau)
  trayYellow: 0xf2c200,  // Glasfaser-Kabelkanal (gelb)
  trayWire: 0x9aa3ab,    // Gitterrinne (verzinkt)
  rack: 0x18191c,        // Rack schwarz
  rackWhite: 0xe8e8e8,   // Rack weiß (Netzwerk)
  safety: 0xf5c400,      // Sicherheitsgelb
  danger: 0xd0302b,      // Brandschutz-Rot
  exitGreen: 0x1f9d55,   // Fluchtweg-Grün
  wall: 0xe9e7e2,
  floor: 0xb9bcbf,
};

// ---------------------------------------------------------------------------
// Räume. ceil: Zahl = Deckenhöhe (building.js baut Decke+Licht),
//        null = keine abgehängte Decke (Dach sichtbar), 'module' = Modul baut Decke.
// floor: 'epoxy' | 'concrete' | 'terrazzo' | 'module' (Modul baut Boden)
// ---------------------------------------------------------------------------
export const ROOMS = [
  { id: 'mv',      zone: 'mv',      x0: -64, x1: -50, z0: -36, z1: -22, ceil: 5.0, floor: 'epoxy',
    name: { de: 'Mittelspannungsraum', en: 'Medium-Voltage Room' } },
  { id: 'elecA1',  zone: 'elecA1',  x0: -50, x1: -26, z0: -36, z1: -22, ceil: 5.0, floor: 'epoxy',
    name: { de: 'Elektroraum A · Halle 1', en: 'Electrical Room A · Hall 1' } },
  { id: 'elecB1',  zone: 'elecB1',  x0: -26, x1: -2,  z0: -36, z1: -22, ceil: 5.0, floor: 'epoxy',
    name: { de: 'Elektroraum B · Halle 1', en: 'Electrical Room B · Hall 1' } },
  { id: 'crossN',  zone: 'corridors', x0: -2, x1: 2,  z0: -36, z1: -22, ceil: 4.6, floor: 'epoxy',
    name: { de: 'Querflur Nord', en: 'North Cross Corridor' } },
  { id: 'elecA2',  zone: 'elecA2',  x0: 2,   x1: 26,  z0: -36, z1: -22, ceil: 5.0, floor: 'epoxy',
    name: { de: 'Elektroraum A · Halle 2', en: 'Electrical Room A · Hall 2' } },
  { id: 'elecB2',  zone: 'elecB2',  x0: 26,  x1: 50,  z0: -36, z1: -22, ceil: 5.0, floor: 'epoxy',
    name: { de: 'Elektroraum B · Halle 2', en: 'Electrical Room B · Hall 2' } },
  { id: 'chiller', zone: 'chiller', x0: 50,  x1: 64,  z0: -36, z1: 15,  ceil: null, floor: 'concrete',
    name: { de: 'Kältezentrale', en: 'Chiller Plant' } },
  { id: 'corrN',   zone: 'corridors', x0: -64, x1: 50, z0: -22, z1: -19, ceil: 4.6, floor: 'epoxy',
    name: { de: 'Versorgungsflur Nord', en: 'North Service Corridor' } },
  { id: 'mmrA',    zone: 'mmrA',    x0: -64, x1: -50, z0: -19, z1: -4,  ceil: 4.0, floor: 'epoxy',
    name: { de: 'Meet-Me-Room A (West)', en: 'Meet-Me Room A (West)' } },
  { id: 'core',    zone: 'core',    x0: -64, x1: -50, z0: -4,  z1: 15,  ceil: 4.0, floor: 'module',
    name: { de: 'Kernnetzraum (MDA)', en: 'Core Network Room (MDA)' } },
  { id: 'galW1',   zone: 'galW1',   x0: -50, x1: -46, z0: -19, z1: 15,  ceil: null, floor: 'concrete',
    name: { de: 'Klimagalerie West · Halle 1', en: 'Air Gallery West · Hall 1' } },
  { id: 'hall1',   zone: 'hall1',   x0: -46, x1: -6,  z0: -19, z1: 15,  ceil: 'module', floor: 'epoxy',
    name: { de: 'Datenhalle 1 · Cloud', en: 'Data Hall 1 · Cloud' } },
  { id: 'galE1',   zone: 'galE1',   x0: -6,  x1: -2,  z0: -19, z1: 15,  ceil: null, floor: 'concrete',
    name: { de: 'Klimagalerie Ost · Halle 1', en: 'Air Gallery East · Hall 1' } },
  { id: 'crossM',  zone: 'corridors', x0: -2, x1: 2,  z0: -19, z1: 15,  ceil: 4.6, floor: 'epoxy',
    name: { de: 'Querflur', en: 'Cross Corridor' } },
  { id: 'galW2',   zone: 'galW2',   x0: 2,   x1: 6,   z0: -19, z1: 15,  ceil: null, floor: 'concrete',
    name: { de: 'Klimagalerie West · Halle 2', en: 'Air Gallery West · Hall 2' } },
  { id: 'hall2',   zone: 'hall2',   x0: 6,   x1: 46,  z0: -19, z1: 15,  ceil: 'module', floor: 'epoxy',
    name: { de: 'Datenhalle 2 · KI-Cluster', en: 'Data Hall 2 · AI Cluster' } },
  { id: 'galE2',   zone: 'galE2',   x0: 46,  x1: 50,  z0: -19, z1: 15,  ceil: null, floor: 'concrete',
    name: { de: 'Klimagalerie Ost · Halle 2', en: 'Air Gallery East · Hall 2' } },
  { id: 'corrS',   zone: 'corridors', x0: -64, x1: 64, z0: 15, z1: 19,  ceil: 4.0, floor: 'epoxy',
    name: { de: 'Hauptflur', en: 'Main Corridor' } },
  { id: 'lobby',   zone: 'lobby',   x0: -64, x1: -50, z0: 19, z1: 36,   ceil: 6.0, floor: 'terrazzo',
    name: { de: 'Empfang & Sicherheit', en: 'Lobby & Security' } },
  { id: 'noc',     zone: 'noc',     x0: -50, x1: -32, z0: 19, z1: 36,   ceil: 4.0, floor: 'epoxy',
    name: { de: 'Leitwarte (NOC)', en: 'Network Operations Center (NOC)' } },
  { id: 'staging', zone: 'staging', x0: -32, x1: -14, z0: 19, z1: 36,   ceil: 5.0, floor: 'epoxy',
    name: { de: 'Integration & Burn-in', en: 'Integration & Burn-in' } },
  { id: 'dock',    zone: 'dock',    x0: -14, x1: 8,   z0: 19, z1: 36,   ceil: 6.0, floor: 'concrete',
    name: { de: 'Anlieferung', en: 'Loading Dock' } },
  { id: 'store',   zone: 'store',   x0: 8,   x1: 20,  z0: 19, z1: 36,   ceil: 4.0, floor: 'epoxy',
    name: { de: 'Ersatzteillager & Datenträgervernichtung', en: 'Spares Store & Media Destruction' } },
  { id: 'mmrB',    zone: 'mmrB',    x0: 20,  x1: 34,  z0: 19, z1: 36,   ceil: 4.0, floor: 'epoxy',
    name: { de: 'Meet-Me-Room B (Süd)', en: 'Meet-Me Room B (South)' } },
  { id: 'fire',    zone: 'fire',    x0: 34,  x1: 50,  z0: 19, z1: 36,   ceil: 4.0, floor: 'epoxy',
    name: { de: 'Löschgaszentrale', en: 'Fire Suppression Room' } },
  { id: 'heat',    zone: 'heat',    x0: 50,  x1: 64,  z0: 19, z1: 36,   ceil: 6.0, floor: 'concrete',
    name: { de: 'Wärmerückgewinnung', en: 'Heat Recovery Station' } },
];

export const roomById = Object.fromEntries(ROOMS.map(r => [r.id, r]));

/** Raum an Position (x,z) – oder null (außen). */
export function roomAt(x, z) {
  // Korridore zuletzt prüfen, damit Räume Vorrang haben
  let corr = null;
  for (const r of ROOMS) {
    if (x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1) {
      if (r.zone === 'corridors') corr = r; else return r;
    }
  }
  return corr;
}

export function insideBuilding(x, z) {
  return x > BUILDING.x0 && x < BUILDING.x1 && z > BUILDING.z0 && z < BUILDING.z1;
}

// ---------------------------------------------------------------------------
// Wände. axis 'x' = Wand läuft entlang x (bei fester z = at); axis 'z' = entlang z (bei fester x = at).
// doors: at = Mittelpunkt der Öffnung entlang der Wand, w = Breite, h = Höhe,
// type: 'slide' (Schiebetür, automatisch) | 'swing' (Drehtür) | 'roll' (Rolltor) |
//       'open' (offene Öffnung) | 'facade' (Glasfassade, building.js) | 'mantrap' (Vereinzelung, Modul)
// kind: 'fanwall' = keine Wand-Geometrie (Kühlmodul baut Lüfterwand), nur Kollision.
// ---------------------------------------------------------------------------
export const WALLS = [
  // --- horizontale Wände (konstantes z) ---
  { axis: 'x', at: -36, from: -64, to: 64, ext: true, doors: [
    { at: 0, w: 1.8, h: 2.4, type: 'swing', id: 'exitN' },
    { at: 57, w: 4.0, h: 4.5, type: 'roll', id: 'chillerN' } ] },
  { axis: 'x', at: -22, from: -64, to: 50, doors: [
    { at: -57, w: 2.0, h: 2.6, type: 'slide', id: 'mv' },
    { at: -38, w: 2.4, h: 2.8, type: 'slide', id: 'elecA1' },
    { at: -14, w: 2.4, h: 2.8, type: 'slide', id: 'elecB1' },
    { at: 0,   w: 4.0, h: 4.6, type: 'open',  id: 'crossN' },
    { at: 14,  w: 2.4, h: 2.8, type: 'slide', id: 'elecA2' },
    { at: 38,  w: 2.4, h: 2.8, type: 'slide', id: 'elecB2' } ] },
  { axis: 'x', at: -19, from: -64, to: 50, doors: [
    { at: -57, w: 2.0, h: 2.6, type: 'slide', id: 'mmrA' },
    { at: -49, w: 1.6, h: 2.4, type: 'swing', id: 'galW1N' },
    { at: -26, w: 3.2, h: 3.2, type: 'slide', id: 'hall1N' },
    { at: -3,  w: 1.6, h: 2.4, type: 'swing', id: 'galE1N' },
    { at: 0,   w: 4.0, h: 4.6, type: 'open',  id: 'crossMN' },
    { at: 3,   w: 1.6, h: 2.4, type: 'swing', id: 'galW2N' },
    { at: 26,  w: 3.2, h: 3.2, type: 'slide', id: 'hall2N' },
    { at: 49,  w: 1.6, h: 2.4, type: 'swing', id: 'galE2N' } ] },
  { axis: 'x', at: -4, from: -64, to: -50, doors: [
    { at: -57, w: 2.0, h: 2.6, type: 'slide', id: 'mmrA_core' } ] },
  { axis: 'x', at: 15, from: -64, to: 64, doors: [
    { at: -57, w: 2.0, h: 2.6, type: 'slide', id: 'core' },
    { at: -49, w: 1.6, h: 2.4, type: 'swing', id: 'galW1S' },
    { at: -26, w: 3.2, h: 3.2, type: 'slide', id: 'hall1S' },
    { at: -3,  w: 1.6, h: 2.4, type: 'swing', id: 'galE1S' },
    { at: 0,   w: 4.0, h: 4.0, type: 'open',  id: 'crossMS' },
    { at: 3,   w: 1.6, h: 2.4, type: 'swing', id: 'galW2S' },
    { at: 26,  w: 3.2, h: 3.2, type: 'slide', id: 'hall2S' },
    { at: 49,  w: 1.6, h: 2.4, type: 'swing', id: 'galE2S' },
    { at: 57,  w: 2.4, h: 3.0, type: 'slide', id: 'chillerS' } ] },
  { axis: 'x', at: 19, from: -64, to: 64, doors: [
    { at: -57, w: 1.6, h: 2.5, type: 'mantrap', id: 'mantrap' },
    { at: -41, w: 2.0, h: 2.6, type: 'slide', id: 'noc' },
    { at: -23, w: 3.0, h: 3.0, type: 'slide', id: 'staging' },
    { at: -3,  w: 3.6, h: 3.6, type: 'slide', id: 'dock' },
    { at: 14,  w: 2.0, h: 2.6, type: 'slide', id: 'store' },
    { at: 27,  w: 2.0, h: 2.6, type: 'slide', id: 'mmrB' },
    { at: 42,  w: 2.0, h: 2.6, type: 'slide', id: 'fire' },
    { at: 57,  w: 2.0, h: 2.6, type: 'slide', id: 'heat' } ] },
  { axis: 'x', at: 36, from: -64, to: 64, ext: true, doors: [
    { at: -57, w: 13.0, h: 6.0, type: 'facade', id: 'facadeS' },
    { at: -10, w: 3.4, h: 4.0, type: 'roll', id: 'dock1' },
    { at: -3,  w: 3.4, h: 4.0, type: 'roll', id: 'dock2', open: true },
    { at: 4,   w: 3.4, h: 4.0, type: 'roll', id: 'dock3' } ] },

  // --- vertikale Wände (konstantes x) ---
  { axis: 'z', at: -64, from: -36, to: 36, ext: true, doors: [
    { at: 27.5, w: 15.0, h: 6.0, type: 'facade', id: 'facadeW' } ] },
  { axis: 'z', at: 64, from: -36, to: 36, ext: true, doors: [
    { at: -10, w: 4.0, h: 4.5, type: 'roll', id: 'chillerE' } ] },
  { axis: 'z', at: -50, from: -36, to: -22, doors: [] },
  { axis: 'z', at: -50, from: -19, to: 15, doors: [] },
  { axis: 'z', at: -50, from: 19, to: 36, doors: [] },
  { axis: 'z', at: -26, from: -36, to: -22, doors: [] },
  { axis: 'z', at: -2, from: -36, to: -22, doors: [] },
  { axis: 'z', at: -2, from: -19, to: 15, doors: [] },
  { axis: 'z', at: 2, from: -36, to: -22, doors: [] },
  { axis: 'z', at: 2, from: -19, to: 15, doors: [] },
  { axis: 'z', at: 26, from: -36, to: -22, doors: [] },
  { axis: 'z', at: 50, from: -36, to: 15, doors: [
    { at: -20.5, w: 2.0, h: 2.6, type: 'slide', id: 'chillerW' } ] },
  { axis: 'z', at: 50, from: 19, to: 36, doors: [] },
  { axis: 'z', at: -32, from: 19, to: 36, doors: [] },
  { axis: 'z', at: -14, from: 19, to: 36, doors: [
    { at: 27.5, w: 3.0, h: 3.0, type: 'slide', id: 'staging_dock' } ] },
  { axis: 'z', at: 8, from: 19, to: 36, doors: [] },
  { axis: 'z', at: 20, from: 19, to: 36, doors: [] },
  { axis: 'z', at: 34, from: 19, to: 36, doors: [] },

  // --- Lüfterwände (Fan Walls) zwischen Galerie und Halle: Optik baut cooling.js ---
  { axis: 'z', at: -46, from: -19, to: 15, kind: 'fanwall', doors: [] },
  { axis: 'z', at: -6,  from: -19, to: 15, kind: 'fanwall', doors: [] },
  { axis: 'z', at: 6,   from: -19, to: 15, kind: 'fanwall', doors: [] },
  { axis: 'z', at: 46,  from: -19, to: 15, kind: 'fanwall', doors: [] },
];

/** Alle Türen mit Weltposition (Mitte der Öffnung, Fußboden). */
export function allDoors() {
  const out = [];
  for (const w of WALLS) for (const d of (w.doors || [])) {
    const x = w.axis === 'x' ? d.at : w.at;
    const z = w.axis === 'x' ? w.at : d.at;
    out.push({ ...d, x, z, axis: w.axis, ext: !!w.ext, wall: w });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Klimagalerien: Außen-(Rückluft-)Bereich ist begehbar, Zuluftkammer nicht.
// fanX = Lage der Lüfterwand, coilX = Lage des Kühlregisters, walk = begehbarer Streifen
// dir = Blasrichtung der Lüfter in die Halle (+1 = nach Osten, -1 = nach Westen)
// ---------------------------------------------------------------------------
export const GALLERIES = {
  galW1: { hall: 'hall1', fanX: -46, coilX: -48, walk: [-50, -48], dir: +1, z0: -19, z1: 15 },
  galE1: { hall: 'hall1', fanX: -6,  coilX: -4,  walk: [-4, -2],   dir: -1, z0: -19, z1: 15 },
  galW2: { hall: 'hall2', fanX: 6,   coilX: 4,   walk: [2, 4],     dir: +1, z0: -19, z1: 15 },
  galE2: { hall: 'hall2', fanX: 46,  coilX: 48,  walk: [48, 50],   dir: -1, z0: -19, z1: 15 },
};

// ---------------------------------------------------------------------------
// Datenhalle 1 (Cloud) – Raster (wird von hall1.js, heroRack.js und Simulationen genutzt)
// Reihen laufen Ost-West (entlang x), senkrecht zu den Lüfterwänden.
// Pod = Reihe A | Warmgang | Reihe B. Reihe A zeigt mit der Front nach Norden (-z),
// Reihe B mit der Front nach Süden (+z). Warmgänge sind eingehaust (Kamin bis zur Decke).
// ---------------------------------------------------------------------------
export const HALL1 = {
  x0: -46, x1: -6, z0: -19, z1: 15, ceil: 5.0,
  rackW: 0.6, rackD: 1.2, rackH: 2.3, units: 48,
  halves: [{ x0: -42.7, x1: -28.3 }, { x0: -23.7, x1: -9.3 }],
  racksPerHalf: 24,
  pods: [
    { rowA: [-12.6, -11.4], hot: [-11.4, -10.2], rowB: [-10.2, -9.0] },
    { rowA: [-6.6, -5.4],   hot: [-5.4, -4.2],   rowB: [-4.2, -3.0] },
    { rowA: [-0.6, 0.6],    hot: [0.6, 1.8],     rowB: [1.8, 3.0] },
    { rowA: [5.4, 6.6],     hot: [6.6, 7.8],     rowB: [7.8, 9.0] },
  ],
  coldAisles: [[-15.0, -12.6], [-9.0, -6.6], [-3.0, -0.6], [3.0, 5.4], [9.0, 11.4]],
  crossAisle: [-28.3, -23.7],
  networkRow: { x0: -32, x1: -20, z0: -18.4, z1: -17.2 },   // Front nach Süden
  hero: { half: 0, pod: 3, row: 'B', index: 23, x: -28.6, z: 8.4 }, // Detail-Rack (Front nach Süden)
  busY: 3.2, trayY: 2.75, lightY: 4.6,
  feedA: [-27.0, 4.3, -19], feedB: [-25.0, 4.3, -19],      // Stromschienen-Einspeisung (Nordwand)
  fiberIn: [-26, 3.5, 15],                                   // Glasfaser-Trasse vom Hauptflur
};

// Datenhalle 2 (KI) – Rahmenbedingungen für hall2.js
export const HALL2 = {
  x0: 6, x1: 46, z0: -19, z1: 15, ceil: 5.0,
  doors: { north: [26, -19], south: [26, 15] },
  feedA: [25.0, 4.3, -19], feedB: [27.0, 4.3, -19],          // Stromschienen-Einspeisung
  fwsSupply: [19.5, 3.4, -19], fwsReturn: [20.5, 3.4, -19],  // Facility Water (von cooling.js bis Wand)
  fiberIn: [26, 3.5, 15],
};

// Trassen in den Fluren (wer baut was):
export const ROUTES = {
  // cooling.js: Kaltwasser im Nordflur, entlang x, an der Südseite des Flurs
  chwCorrN: { y: 3.4, zSupply: -19.55, zReturn: -20.15, r: 0.17 },
  // electrical.js: Stromschienen queren den Nordflur von Nord nach Süd in y = 4.3
  busCross: { y: 4.3 },
  // mmr.js/corenet.js: gelbe Glasfaser-Trasse im Hauptflur (Süd), entlang x
  fiberCorrS: { y: 3.5, z: 15.55, w: 0.3, h: 0.1 },
};

// ---------------------------------------------------------------------------
// Außengelände – Rahmen für site.js
// ---------------------------------------------------------------------------
export const SITE = {
  fence: { x0: -130, x1: 130, z0: -110, z1: 95 },
  gate: [-20, 95],
  publicRoad: { z: 106, w: 8 },
  ringRoad: { south: [44, 52], north: [-86, -78], west: [-86, -78], east: [122, 128] },
  parking: { x0: -110, x1: -30, z0: 56, z1: 84 },
  dockApron: { x0: -16, x1: 10, z0: 36, z1: 58 },
  genYard: { x0: -60, x1: 60, z0: -74, z1: -46 },
  trafoLine: { z: -41 },                       // Trafos vor der Nordwand
  substation: { x0: -126, x1: -88, z0: -106, z1: -80 },
  coolYard: { x0: 72, x1: 118, z0: -40, z1: 30 },
  manholeW: [-72, -11.5],                       // Kabelschacht West (Trasse 1)
  manholeS: [27, 40.5],                         // Kabelschacht Süd (Trasse 2)
};

// ---------------------------------------------------------------------------
// Zonen: steuern Sichtbarkeit (Performance auf der Quest). Jedes statische Objekt
// gehört zu genau einer Zone. rect = [x0,z0,x1,z1], margin = Sichtbarkeits-Puffer.
// always: immer sichtbar. outdoor: sichtbar, wenn man draußen ist (oder nahe rect).
// ---------------------------------------------------------------------------
export const ZONES = {
  // Gelände: draußen sichtbar; drinnen nur dort, wo man hinaussehen kann (Lobby-Glas, offenes Ladetor, Notausgang Nord)
  site:      { outdoor: true, extra: [[-64, 19, -50, 36], [-14, 19, 8, 36], [-3, -40, 3, -30]] },
  shell:     { always: true },
  interior:  { always: true },
  ceilings:  { always: true, ceiling: true },
  corridors: { always: true },
  siteN:     { outdoor: true, rect: [-130, -110, 130, -36], margin: 3 },
  siteE:     { outdoor: true, rect: [64, -110, 130, 95], margin: 3 },
  siteW:     { outdoor: true, rect: [-130, -110, -64, 95], margin: 3 },
  campus:    { outdoor: true, rect: [-2000, -2000, 2000, 2000], margin: 0, outdoorOnly: true },
  roof:      { outdoor: true, rect: [-64, -36, 64, 36], margin: 0, outdoorOnly: true },
};
for (const r of ROOMS) {
  if (r.zone === 'corridors') continue;
  const heavy = r.zone === 'hall1' || r.zone === 'hall2';
  ZONES[r.zone] = { rect: [r.x0, r.z0, r.x1, r.z1], margin: heavy ? 5.5 : 9, room: r.id,
    // Lobby & Anlieferung sind von außen sichtbar (Glas / offenes Tor)
    visibleOutside: r.zone === 'lobby' || r.zone === 'dock' };
}

// ---------------------------------------------------------------------------
// Anker: benannte Punkte für Simulationen (Datenpaket, Stromfluss, Kühlkreislauf).
// Module überschreiben die Standardwerte mit kit.anchor(name, [x,y,z]) an der
// tatsächlichen Position ihrer Geräte.
// ---------------------------------------------------------------------------
export const ANCHORS = {
  'fiber.manholeW': [-72, -1.0, -11.5],
  'fiber.entryA':   [-62.6, 0.1, -11.5],
  'fiber.spliceA':  [-61.5, 1.2, -16.5],
  'fiber.odfA':     [-57.0, 1.4, -17.8],
  'fiber.xconA':    [-55.0, 1.4, -15.0],
  'fiber.carrierA': [-53.0, 1.4, -10.0],
  'fiber.dwdmA':    [-61.0, 1.4, -6.5],
  'fiber.manholeS': [27, -1.0, 40.5],
  'fiber.entryB':   [27, 0.1, 34.6],
  'fiber.odfB':     [24, 1.4, 33],
  'net.edge':       [-61.5, 1.4, 0],
  'net.firewall':   [-61.5, 1.4, 4],
  'net.lb':         [-61.5, 1.4, 8],
  'net.superSpine': [-55, 1.4, 4],
  'net.oob':        [-55, 1.4, 10],
  'net.h1Spine':    [-26, 1.4, -17.2],
  'net.h1Proxy':    [-40.0, 1.4, -12.6],
  'net.h1Tor':      [-28.6, 2.15, 9.0],
  'net.h1Server':   [-28.6, 1.1, 9.0],
  'net.h1Storage':  [-35.0, 1.4, -0.6],
  'net.h2Spine':    [26, 1.4, -17.2],
  'pwr.substation': [-107, 3, -93],
  'pwr.mv':         [-57, 1.4, -30],
  'pwr.trafoA1':    [-38, 1.6, -41],
  'pwr.genA1':      [-38, 1.6, -62],
  'pwr.nshvA1':     [-44, 1.4, -34.6],
  'pwr.upsA1':      [-36, 1.4, -29],
  'pwr.battA1':     [-30, 1.4, -34],
  'pwr.pduA1':      [-29, 1.4, -24],
  'pwr.h1FeedA':    [-27.0, 4.3, -19],
  'cool.dryCooler': [90, 2.5, -10],
  'cool.chiller':   [57, 1.6, -28],
  'cool.hex':       [57, 1.6, -14],
  'cool.pumps':     [57, 0.9, -4],
  'cool.buffer':    [60, 3.0, 8],
  'cool.coilW1':    [-48, 2.0, -2],
  'cool.fanW1':     [-46, 2.0, -2],
  'cool.cdu':       [26, 1.2, 0],
  'cool.heatReuse': [57, 1.6, 28],
};

// ---------------------------------------------------------------------------
// Bereiche für Menü/Karte (Gruppierung der Teleport-Ziele)
// ---------------------------------------------------------------------------
export const AREAS = {
  outside:  { de: 'Außengelände', en: 'Outdoor Site' },
  network:  { de: 'Netzwerk & Glasfaser', en: 'Network & Fiber' },
  halls:    { de: 'Datenhallen', en: 'Data Halls' },
  power:    { de: 'Energie', en: 'Power' },
  cooling:  { de: 'Kühlung', en: 'Cooling' },
  ops:      { de: 'Betrieb & Sicherheit', en: 'Operations & Security' },
};

// Standard-Teleportziele (Module ergänzen eigene mit kit.location)
export const DEFAULT_LOCATIONS = [
  { id: 'start',   area: 'outside', pos: [-30, 66], look: [-20, 20],  name: { de: 'Parkplatz (Start)', en: 'Parking (Start)' } },
  { id: 'corrS',   area: 'ops',     pos: [-40, 17], look: [0, 17],    name: { de: 'Hauptflur', en: 'Main Corridor' } },
  { id: 'corrN',   area: 'power',   pos: [-20, -20.5], look: [20, -20.5], name: { de: 'Versorgungsflur Nord', en: 'North Service Corridor' } },
];
