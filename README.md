# Begehbares Rechenzentrum – Hyperscale im Originalmaßstab

> **English · Work in progress.** A complete hyperscale data center you can walk through at true 1:1 scale, built for
> teaching IT apprentices. It runs in the browser and in VR on Meta Quest 3 (WebXR), in English and German.
> You follow the fiber from the manhole into the building, then see the meet-me room, the core network, data halls with
> 384 racks, the AI cluster with liquid cooling, power and cooling. It has 105 info points, simulations and a quiz.
> **Try it:** https://hf75.github.io/walkable-datacenter/ (in the app, press `L` to switch the language).
> Feedback is very welcome as a GitHub issue.

Ein vollständiges, begehbares 3D-Rechenzentrum eines (fiktiven, markenneutralen) Hyperscalers –
im **Browser am PC/Tablet** und in **VR auf der Meta Quest 3**. Alle Texte sind **Deutsch und Englisch**
(umschaltbar). Zielgruppe: IT-Auszubildende (Fachinformatik, IT-Systemelektronik), z. B. Lernfeld 9.

Die Lernenden verfolgen den kompletten Weg: **von der Glasfaser, die aus dem Boden kommt** (Kabelschacht,
Leerrohre, Hauseinführung, Spleißschrank, ODF, Cross-Connect, Carrier), über **Edge-Router, DDoS-Schutz,
Firewall, Load Balancer, Super-Spine, Spine und ToR-Switch** bis in den **Server** – und weiter zu
**Stromversorgung** (Umspannwerk, Mittelspannung, Trafo, NSHV, USV, Batterien, Notstromaggregate, Stromschienen,
Rack-PDUs) und **Kühlung** (Kaltgang/Warmgang, Fan Walls, Kühlregister, Kaltwasser, Kältemaschinen, freie Kühlung,
Rückkühler, Flüssigkühlung, Abwärmenutzung) sowie **Brandschutz, Sicherheit und Betrieb (NOC)**.

---

## Schnellstart

### Am PC (Windows)
1. Einmalig **Node.js** (LTS) installieren: https://nodejs.org
2. Doppelklick auf **`Start (PC).cmd`** – der Browser öffnet sich automatisch (`http://localhost:8765`; ist der Port belegt, nimmt das Skript den nächsten freien).
3. „Geführte Tour starten“ oder „Frei erkunden“.

> Hinweis: `index.html` nicht direkt per Doppelklick öffnen – moderne JavaScript-Module brauchen einen Webserver.
> Die 3D-Bibliothek three.js wird beim Start aus dem Internet geladen (cdn.jsdelivr.net). Ohne Internet: siehe „Offline-Betrieb“.

### Auf der Meta Quest 3 (VR)
WebXR funktioniert nur über **HTTPS** (oder `localhost`). Drei Wege:

| Weg | Aufwand | Geeignet für |
|---|---|---|
| **A · Auf einen HTTPS-Webserver hochladen** (Schul-Webserver, GitHub Pages, Netlify Drop …) und die Adresse im Quest-Browser öffnen | einmalig | Unterricht mit vielen Brillen – **empfohlen** |
| **B · Lokal im WLAN:** Doppelklick auf **`Start (Quest 3 im WLAN).cmd`** → erzeugt ein Zertifikat und zeigt `https://<IP-des-PCs>:8443`. Diese Adresse im Quest-Browser öffnen, Warnung mit „Erweitert → Weiter zu …“ bestätigen | wenige Minuten | Test, einzelne Brille |
| **C · USB-Kabel + `adb reverse tcp:8765 tcp:8765`** (Entwicklermodus) → `http://localhost:8765` in der Quest | für Technikaffine | Entwicklung |

Bei Weg B müssen PC und Quest im selben Netz sein; ggf. in der Windows-Firewall Port 8443 freigeben.
Dann auf der Startseite **„In VR betreten“** wählen.

---

## Bedienung

**PC/Laptop:** `W A S D` gehen · `Shift` schneller · Maus gedrückt ziehen = umsehen · Mausrad = Zoom ·
**Doppelklick auf den Boden = dorthin gehen** · Klick auf **ⓘ** oder Geräte = Erklärung ·
`M` Karte · `T` Tour · `N`/`B` Tour weiter/zurück · `L` Sprache · `X` Röntgenblick · `Esc` Menü.

**Tablet/Smartphone:** Wischen = umsehen · Joystick unten links = gehen · Tippen auf ⓘ = Erklärung · Tippen auf den Boden = hingehen.

**Meta Quest 3:** Linker Stick = gehen · Rechter Stick links/rechts = drehen (30°-Schritte) · rechter Stick nach vorne = **Teleport-Bogen** ·
Trigger = auswählen (ⓘ-Punkte, Knöpfe in Panels) · `X` = Menü · `Y` = Panel schließen · `A`/`B` = Tour weiter/zurück.

---

## Was alles drin ist

* **Originalmaßstab:** Gebäude 128 × 72 m, Datenhalle 1 mit 40 × 34 m und **384 Rack-Positionen** (19″, 48 HE, 600 × 1200 mm),
  Raumhöhen, Gänge, Kabeltrassen, Rohre – alles in echten Metern.
* **Rund 120 Erklärpunkte (ⓘ)** mit Text, Fakten-Tabelle und teils animierten Schaubildern (DE/EN).
* **Geführte Tour mit 31 Stationen** – jede mit Erklärung und **Beobachtungsauftrag** für die Lernenden.
* **Simulationen:** Reise einer HTTPS-Anfrage (14 Schritte) · Stromausfall mit USV, Batterie, Notstrom und Rückschaltung ·
  Luftströmung (kalt/warm) · Kühlkreisläufe · Röntgenblick ins Erdreich · Leaf-Spine-Verbindungen · Spine-Ausfall mit ECMP.
* **Detail-Rack** (H1-R08-24): Tür öffnen, Server herausziehen, **Explosionsansicht** mit CPU, RAM, SSD, NIC, Netzteilen, Lüftern, BMC.
* **Gebäude von oben (Schnitt)** am PC: Dach ausblenden und das ganze Rechenzentrum wie ein Modell betrachten.
* **Quiz** (Zufallsrunden) und **Glossar** mit Suche – beides auch in VR.
* **Leitwarte (NOC)** mit Live-Dashboards, die auf die Simulationen reagieren (z. B. Stromausfall).
* Fortschritt (entdeckte Punkte, Tour-Station) wird im Browser gespeichert.

### Raumprogramm (Gebäude A)
Mittelspannungsraum · 4 Elektroräume (Pfad A/B je Halle) · Versorgungsflur Nord · Meet-Me-Room A (West) ·
Kernnetzraum mit Doppelboden · 4 Klimagalerien mit Fan Walls · **Datenhalle 1 (Cloud)** · **Datenhalle 2 (KI-Cluster,
flüssigkeitsgekühlt)** · Kältezentrale · Hauptflur · Empfang mit Personenvereinzelung · Leitwarte (NOC) · Integration & Burn-in ·
Anlieferung · Ersatzteillager & Datenträgervernichtung · Meet-Me-Room B (Süd) · Löschgaszentrale · Wärmerückgewinnung.
Außen: Zaun, Tor, Kabelschächte mit Leerrohrtrassen, Umspannwerk, Trafos, 8 Notstromaggregate, Rückkühler, Parkplatz mit PV, Nachbargebäude, Windräder.

---

## Vorschlag für den Unterricht

1. **Einstieg (10 min):** Startbild am Beamer – „Was passiert, wenn du eine Webseite aufrufst?“
2. **Geführte Tour (45–60 min)** in Kleingruppen (PC) oder mit der Quest (Wechsel alle 10 min).
   Die Beobachtungsaufträge eignen sich als Arbeitsblatt.
3. **Simulationen (20 min):** Paketreise und Stromausfall gemeinsam ansehen und besprechen.
4. **Sicherung (15 min):** Quiz, danach Glossar-Begriffe in eigenen Worten erklären lassen.
5. **Transfer:** Vergleich mit dem Serverraum des Ausbildungsbetriebs (Redundanz, PUE, Sicherheit).

---

## Technik

* **three.js r170** (ES-Module über Import-Map), **WebXR** für VR. Kein Build-Schritt nötig.
* **Alle 3D-Objekte werden im Code erzeugt** (prozedural), Texturen werden zur Laufzeit gezeichnet –
  es gibt keine Modelldateien. Dadurch ist das Projekt klein, schnell geladen und läuft auf der Quest 3.
* Performance: statische Geometrie wird je Raum und Material zusammengefasst, wiederholte Objekte sind instanziert,
  Räume werden nur in der Nähe gezeichnet. Auf der Quest wird automatisch „Niedrig“ gewählt (änderbar in den Einstellungen).
* Ton wird ebenfalls synthetisch erzeugt (Lüfterrauschen, Trafo-Brummen, Notstrom, Alarm).
* **Gebackenes Licht (Blender Cycles):** Alle festen Flächen haben vorberechnete Lightmaps – globale
  Beleuchtung mit mehreren Lichtreflexionen, Ambient Occlusion, Sonnenschatten draußen, entrauscht mit
  Intel Open Image Denoise und als KTX2 (UASTC) komprimiert, damit die Quest 3 sie direkt als ASTC nutzt.
  Die Lightmaps eines Raums werden erst geladen, wenn er in Sichtweite kommt. Abschaltbar und in der
  Helligkeit regelbar unter *Menü → Einstellungen*. Neu backen nach Änderungen: siehe `tools/bake/README.md`.
  (Ohne den Ordner `bakes/` läuft die App mit normaler Echtzeitbeleuchtung.)
  **Derzeit ausgeschaltet**, solange Geometrie und Texturen überarbeitet werden – die vorhandenen Lightmaps
  passen nicht mehr zu allen Flächen. Schalter: `BAKED_LIGHTING_ENABLED` in `js/core/bakes.js`
  (nach dem Neu-Backen wieder auf `true`). Zum Vergleich per URL erzwingbar: `?baked=1` bzw. `?baked=0`.

### Projektstruktur
```
index.html            Einstieg, Import-Map, Oberfläche
css/style.css         Gestaltung der Oberfläche
js/main.js            Start
js/core/              Engine: App, Steuerung, VR (xr.js, vrui.js), Tour, Hotspots, Ton, Kollision
js/world/             3D-Welt: layout.js (Gebäudeplan), kit.js (Baukasten), building, site, mmr, corenet,
                      electrical, cooling, hall1, heroRack, hall2, support
js/content/           Texte (DE/EN): net.js, compute.js, power.js, Tour, Quiz, Glossar, Diagramme, UI
js/sim/sims.js        Simulationen
bakes/                gebackene Lightmaps (KTX2) + UV-Daten + lightmaps.json
tools/                Webserver (serve.mjs), Zertifikat (make-cert.ps1), tools/bake/ (Light-Baking-Pipeline)
docs/DEV_GUIDE.md     Technische Doku (Koordinaten, Baukasten-API, Inhaltsformat)
```

### Texte anpassen
Alle Erklärtexte stehen in `js/content/net.js`, `compute.js`, `power.js` (jeweils `de`/`en`). Einfache Auszeichnung:
`**fett**`, Zeilen mit `- ` werden Aufzählungen. Nach dem Speichern genügt ein Neuladen der Seite.

### Offline-Betrieb
Ohne Internet muss three.js lokal liegen: Paket `three@0.170.0` (Ordner `build/` und `examples/jsm/`) nach
`vendor/three/` kopieren und in `index.html` die Import-Map auf `./vendor/three/build/three.module.js` bzw.
`./vendor/three/examples/jsm/` umstellen.

### Warum keine NVIDIA-Assets?
NVIDIA bietet im Rahmen der Omniverse-Blueprints für „AI Factories“ OpenUSD-Modelle (SimReady) von GPU-Racks
sowie Strom- und Kühltechnik an. Diese sind für Omniverse/RTX-Grafikkarten gebaut (sehr detailreich, große Dateien),
decken fast nur die KI-Technik ab und haben eigene Lizenzbedingungen. Für ein flüssiges Erlebnis auf der Quest 3 und
einen vollständigen Rundgang wurde deshalb alles prozedural modelliert. Einzelne Modelle könnten bei passender Lizenz
später über Blender (USD-Import → glTF, vereinfacht) als „Showcase“ ergänzt werden.

---

*Fiktives Rechenzentrum zu Lehrzwecken. Zahlen und Abläufe orientieren sich an realen Hyperscale-Anlagen (Stand 2025/2026),
Herstellernamen werden nur als Beispiele genannt.*
