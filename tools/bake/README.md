# Light-Baking (Blender Cycles → Lightmaps)

Gebackenes Licht macht die Szene deutlich realistischer: weiche Schatten unter Racks und Geräten,
Lichtinseln unter den Leuchten, Umgebungsverdeckung (AO) in Ecken, Sonnenschatten draußen – und das
praktisch ohne Rechenaufwand zur Laufzeit (wichtig für die Meta Quest 3).

## Ablauf

```
App-Code (prozedural)  ──export.mjs──▶  scene.json + scene.bin   (alle Meshes, Leuchten, Verdecker)
                        ──bake.py────▶  Lightmap-UVs (Smart UV + Pack), Cycles-Bake DIFFUSE (direkt+indirekt)
                                        + AO, Entrauschen mit Intel OIDN (Filter „RTLightmap“),
                                        Belichtung, PNG (sRGB) + UV1-Daten + lightmaps.json
                        ──encode.mjs──▶ KTX2 (UASTC + RDO + Zstd, Mipmaps) → bakes/
App (js/core/bakes.js)  lädt je Raum die Lightmap, sobald der Raum sichtbar wird, hängt UV1 an und
                        stellt auf ein unbeleuchtetes Lightmap-Material um (Albedo × Lightmap).
```

Die Geometrie wird bei jedem Start identisch erzeugt (deterministisch). Deshalb passen die gebackenen
UV1-Daten exakt auf die Meshes der App. **Nach Änderungen an der 3D-Welt muss neu gebacken werden**;
die App erkennt veraltete Daten (Vertexanzahl) und lässt betroffene Meshes dann einfach ungebacken.

## Voraussetzungen
* Blender 5.x (GPU: HIP/CUDA/OptiX, sonst CPU)
* Node.js 20+, three.js 0.170.0 in einem Arbeitsordner (`npm install three@0.170.0`)
* Intel Open Image Denoise (oidnDenoise.exe, https://github.com/RenderKit/oidn/releases)
* Basis Universal als WASI-Build (`basisu_st.wasm`) + `run_basisu.mjs` (Node-WASI-Starter)

## Befehle (Beispiel)
```
set RZ_THREE_DIR=C:\bake\node_modules\three
node --import ./tools/bake/hooks.mjs tools/bake/export.mjs C:\bake\work
blender -b --factory-startup --python tools/bake/bake.py -- C:\bake\work C:\bake\out --samples 256
node tools/bake/encode.mjs C:\bake\out C:\bake\tools\run_basisu.mjs --jobs 8
```
Optionen von `bake.py`: `--only gruppe1,gruppe2`, `--samples`, `--ao-samples`, `--texel` (m), `--maxres`,
`--res gruppe:2048` (Auflösung erzwingen), `--keep-exposure` (bei Teil-Nachbakes die Belichtung der übrigen
Lightmaps beibehalten), `--device HIP|CUDA|OPTIX|CPU`, `--emit` (Leuchtenstärke).

`finalize.py` schreibt die PNGs aus den gespeicherten Bake-Daten neu (z. B. andere Auflösung), ohne neu zu backen:
```
blender -b --factory-startup --python tools/bake/finalize.py -- C:\bake\out "C:\bake\work\tmp" --res gruppe:2048
```

### Gruppen und Qualität (Stand der Auslieferung)
* Je Raum zwei Lightmaps: Einbauten (`hall1`) und Boden (`hall1~floor`, feinere Texel für Kontaktschatten).
* Wände (`interior`), Decken (`ceilings`), Fassade (`shell`), Dach (`roofSlab`), Gelände-Boden (`__ground`, Draufsicht-Projektion
  über das umzäunte Gelände) und Außenanlagen (`site`, `siteN`, `siteE`, `roof`). Nachbargebäude und Windräder bleiben ungebacken.
* Leere Lightmap-Bereiche werden per Push-Pull mit Nachbarfarben gefüllt (keine dunklen Ränder in Mipmaps).
* **Tipp:** Sehr lange, dünne Flächen (z. B. 100-m-Bodenlinien) in Stücke teilen – sonst bestimmen sie die Auflösung der ganzen Gruppe.
* Die LED-Lichtbänder der Datenhallen werden beim Backen verstärkt (export.mjs), damit die Hallen wie reale Hallen (~500 lx) beleuchtet sind.

In der App lässt sich das gebackene Licht unter **Menü → Einstellungen** abschalten und in der Helligkeit anpassen.

## Ein- und Ausschalten (Entwicklung)
Der Hauptschalter ist `BAKED_LIGHTING_ENABLED` in `js/core/bakes.js`. Während an Geometrie oder Texturen
gearbeitet wird, steht er auf `false` (die Lightmaps passen dann nicht mehr überall). Ablauf danach:
1. Neu backen (Befehle oben), Ergebnis nach `bakes/` kopieren.
2. `BAKED_LIGHTING_ENABLED = true` setzen.
3. Prüfen: In der Browser-Konsole dürfen keine Meldungen „Geometrie passt nicht zur Lightmap“ erscheinen.

Unabhängig vom Schalter: `?baked=1` erzwingt das gebackene Licht, `?baked=0` schaltet es aus.
