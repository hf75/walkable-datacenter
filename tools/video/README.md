# Präsentationsvideo aufnehmen (z. B. für X / Social Media)

Das Video wird **Bild für Bild** gerendert (feste Zeitschritte, 1920 × 1080, 60 fps) – es läuft deshalb immer
flüssig, egal wie schnell der Rechner ist. Kamerafahrten, Einblendungen und Schnitte stehen in einem **Plan**
(`wip-x.js`), die Musik wird synthetisch erzeugt (`music.js`, keine fremden Rechte).

## Ablauf
1. App starten (`node tools/serve.mjs`) und im Browser öffnen.
2. Aufnahme-Server starten (Ausgabeordner außerhalb von OneDrive wählen, die Bilder brauchen ~1 GB):
   ```
   node tools/video/capture-server.mjs C:\temp\video-wip
   ```
3. In der Browser-Konsole (F12) – Musik erzeugen und Aufnahme starten:
   ```js
   const { renderMusic } = await import('./tools/video/music.js');
   await fetch('http://127.0.0.1:8790/audio', { method: 'POST', body: await renderMusic({ duration: 62, bpm: 120 }) });
   const { Director } = await import('./tools/video/director.js');
   const { plan } = await import('./tools/video/wip-x.js');
   const d = new Director(rzApp, plan); d.record();      // Fortschritt: d.progress
   ```
   Einzelbild zur Kontrolle: `d.preview(Sekunde)` (zeigt die Szene im Fenster; danach Seite neu laden).
4. MP4 für X erzeugen (H.264, AAC, `faststart`):
   ```
   ffmpeg -framerate 60 -i C:\temp\video-wip\frames\f_%05d.jpg -i C:\temp\video-wip\music.wav ^
     -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -profile:v high -c:a aac -b:a 192k -shortest -movflags +faststart wip.mp4
   ```

## Eigenen Plan schreiben
Ein Shot: `{ t0, dur, cam: [[x,y,z]…], look: [[x,y,z]…], fov: [a, b], mode: 'walk'|'overview', sims: { air, water, xray },
enter(app), cap: [Kicker, Titel, Untertitel] }`. Kamera und Blickziel laufen als Spline durch die Punkte.
`mode: 'overview'` blendet Dach und Decken aus (Gebäudeschnitt). Koordinaten findet man über die Teleport-Ziele
(`kit.location` in `js/world/*.js`) oder in der Konsole mit `rzApp.playerXZ()`.
