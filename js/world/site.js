// =============================================================================
// site.js — Außengelände (Einstieg). Ruft die Teilmodule nacheinander auf:
//   site_ground   Gelände, Straßen, Parkplatz, PV-Carport, Bäume, Andockgrube + Lkw, Dach
//   site_security Zaun, CCTV, Zufahrt mit Tor/Schranken, Pforte
//   site_north    Trafos, NEA-Hof, Tanks, Umspannwerk, 110-kV-Leitung, MS-Kabel (Röntgen)
//   site_east     Rückkühlwerk, Glykol-Rohrbrücke, Fernwärme
//   site_fiber    Kabelschächte, Leerrohr-Bänke (Röntgen), Trassenpfähle
//   site_campus   Nachbargebäude, Baustelle mit Kran, Windenergieanlagen
// Gemeinsame Maße, Kacheln und Helfer: site_common.js
// =============================================================================
import { defineTiles } from './site_common.js';
import { buildGround } from './site_ground.js';
import { buildSecurity } from './site_security.js';
import { buildNorth } from './site_north.js';
import { buildEast } from './site_east.js';
import { buildFiber } from './site_fiber.js';
import { buildCampus } from './site_campus.js';

export function build(kit) {
  defineTiles(kit);
  const parts = { ground: buildGround, security: buildSecurity, north: buildNorth, east: buildEast, fiber: buildFiber, campus: buildCampus };
  for (const [name, fn] of Object.entries(parts)) {
    try {
      fn(kit);
    } catch (e) {
      // Ein fehlerhaftes Teilmodul soll den Rest des Geländes nicht verhindern
      console.error(`[site] Fehler in ${name}:`, e);
      kit.app.moduleErrors?.push({ name: 'site/' + name, error: e.message, stack: e.stack });
    }
  }
  kit.zone('site');
}
