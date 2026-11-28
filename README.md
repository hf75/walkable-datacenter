# Walkable Data Center – a hyperscale data center at true scale

**Work in progress.** A complete, walkable 3D data center of a (fictional, vendor-neutral) hyperscaler. You can explore it
in the **browser on PC or tablet** and in **VR on Meta Quest 3**. All texts are available in **English and German**
(switchable). It is built for teaching IT apprentices, for example in the German vocational IT programs.

**Try it:** https://hf75.github.io/walkable-datacenter/. Press `L` in the app to switch the language.
**Feedback** is very welcome, please open a GitHub issue.

Learners follow the complete path:
- **Fiber coming out of the ground:** manhole, ducts, building entry, splice cabinet, ODF, cross-connect, carriers.
- **The network:** edge router, DDoS protection, firewall, load balancer, super-spine, spine and ToR switch, all the way
  into the **server**.
- **Power:** substation, medium voltage, transformer, main switchboard, UPS, batteries, generators, busways, rack PDUs.
- **Cooling:** cold/hot aisle, fan walls, cooling coils, chilled water, chillers, free cooling, dry coolers, liquid cooling,
  heat reuse.
- **Fire protection, security and operations (NOC).**

---

## Quick start

### On a PC (Windows)
1. Install **Node.js** (LTS) once: https://nodejs.org
2. Double-click **`Start (PC).cmd`**. The browser opens automatically at `http://localhost:8765`. If the port is in use,
   the script picks the next free one.
3. Choose "Start guided tour" or "Explore freely".

> Note: do not open `index.html` directly by double-clicking. Modern JavaScript modules need a web server.
> The 3D library three.js is loaded from the internet at start-up (cdn.jsdelivr.net). Without internet: see "Offline use".

### On Meta Quest 3 (VR)
WebXR only works over **HTTPS** (or `localhost`). There are three ways:

| Way | Effort | Suited for |
|---|---|---|
| **A · Use an HTTPS web server.** Open https://hf75.github.io/walkable-datacenter/ in the Quest browser, or upload the files to your own HTTPS server (school server, GitHub Pages, Netlify Drop …). | none / once | Lessons with many headsets – **recommended** |
| **B · Locally on Wi-Fi.** Double-click **`Start (Quest 3 im WLAN).cmd`** ("on Wi-Fi"). It creates a certificate and shows `https://<PC-IP>:8443`. Open this address in the Quest browser and confirm the warning with "Advanced → Proceed to …". | a few minutes | Testing, single headset |
| **C · USB cable** with `adb reverse tcp:8765 tcp:8765` (developer mode), then open `http://localhost:8765` on the Quest. | for tech-savvy users | Development |

For way B, the PC and the Quest must be on the same network. If needed, allow port 8443 in the Windows firewall.
Then choose **"Enter VR"** on the start page.

---

## Controls

**PC / laptop:**
- `W A S D` walk, `Shift` faster.
- Drag with the mouse to look around, mouse wheel to zoom.
- **Double-click the floor to walk there.** Click an **ⓘ** or a device for an explanation.
- `M` map · `T` tour · `N`/`B` next/previous station · `L` language · `X` x-ray view · `Esc` menu.

**Tablet / smartphone:** swipe to look around · joystick bottom left to walk · tap an ⓘ for an explanation ·
tap the floor to walk there.

**Meta Quest 3:**
- Left stick moves. Right stick left/right turns in 30° steps. Right stick forward shows the **teleport arc**.
- Trigger selects (ⓘ points, buttons in panels).
- `X` opens the menu, `Y` closes a panel, `A`/`B` go to the next/previous tour station.

---

## What's inside

* **True scale:** the building is 128 × 72 m. Data Hall 1 measures 40 × 34 m and has **384 rack positions**
  (19″, 48 U, 600 × 1200 mm). Room heights, aisles, cable trays and pipes are all in real meters.
* **105 info points (ⓘ)** with text, a fact table and partly animated diagrams (EN/DE).
* **Guided tour with 31 stations**, each with an explanation and an **observation task** for the learners.
* **Simulations:**
  * journey of an HTTPS request (14 steps)
  * power failure with UPS, batteries, generators and switch-back
  * airflow (cold/hot)
  * cooling loops
  * x-ray view into the ground
  * leaf-spine links
  * spine failure with ECMP
* **Detail rack** (H1-R08-24): open the door, pull out a server and see an **exploded view** with CPU, RAM, SSD, NIC,
  power supplies, fans and BMC.
* **Building from above (cutaway)** on the PC: hide the roof and look at the whole data center like a model.
* **Quiz** (random rounds) and **glossary** with search, both also in VR.
* **Network operations center (NOC)** with live dashboards that react to the simulations (e.g. power failure).
* Progress (discovered points, tour station) is saved in the browser.

### Room program (Building A)
Medium-voltage room · 4 electrical rooms (paths A/B per hall) · north utility corridor · Meet-Me Room A (west) ·
core network room with raised floor · 4 air galleries with fan walls · **Data Hall 1 (cloud)** · **Data Hall 2 (AI cluster,
liquid-cooled)** · chiller plant · main corridor · lobby with security mantrap · NOC · integration & burn-in ·
loading dock · spares store & media destruction · Meet-Me Room B (south) · fire suppression room · heat recovery.

Outside: fence, gate, fiber manholes with duct banks, substation, transformers, 8 generators, dry coolers, parking with a
solar canopy, neighboring buildings and wind turbines.

---

## Suggested lesson plan

1. **Warm-up (10 min):** show the start screen on the projector and ask: "What happens when you open a web page?"
2. **Guided tour (45–60 min)** in small groups on PCs, or with the Quest (switch every 10 min).
   The observation tasks work well as a worksheet.
3. **Simulations (20 min):** watch the packet journey and the power failure together and discuss them.
4. **Review (15 min):** do the quiz, then let learners explain glossary terms in their own words.
5. **Transfer:** compare with the server room of the training company (redundancy, PUE, security).

---

## Technology

* **three.js r170** (ES modules via an import map) and **WebXR** for VR. No build step is needed.
* **All 3D objects are generated in code** (procedural), and textures are drawn at runtime. There are no model files,
  so the project is small, loads fast and runs on the Quest 3.
* Performance: static geometry is merged per room and material, repeated objects are instanced, and rooms are only drawn
  when you are nearby. On the Quest, "Low" quality is chosen automatically (changeable in the settings).
* Sound is synthesized as well (fan noise, transformer hum, generators, alarms).
* **Baked lighting (Blender Cycles):** there is a pipeline that pre-computes lightmaps with global illumination,
  ambient occlusion and sun shadows. The lightmaps are denoised with Intel Open Image Denoise and compressed as KTX2
  (UASTC) for the Quest. Baking is **currently switched off** while geometry and textures are being reworked, and the
  lightmaps are not part of this repository. The switch is `BAKED_LIGHTING_ENABLED` in `js/core/bakes.js`, and
  re-baking is described in `tools/bake/README.md`. Without lightmaps the app uses normal real-time lighting.

### Project structure
```
index.html            entry point, import map, user interface
css/style.css         styling of the user interface
js/main.js            start-up
js/core/              engine: app, controls, VR (xr.js, vrui.js), tour, hotspots, sound, collision
js/world/             3D world: layout.js (building plan), kit.js (building kit), building, site, mmr, corenet,
                      electrical, cooling, hall1, heroRack, hall2, support
js/content/           texts (EN/DE): net.js, compute.js, power.js, tour, quiz, glossary, diagrams, UI
js/sim/sims.js        simulations
tools/                web server (serve.mjs), certificate (make-cert.ps1), tools/bake/ (light baking),
                      tools/video/ (presentation videos)
docs/DEV_GUIDE.md     technical documentation (coordinates, building-kit API, content format)
```

### Editing texts
All explanations are in `js/content/net.js`, `compute.js` and `power.js` (each with `de`/`en`). Simple markup:
`**bold**`, and lines starting with `- ` become bullet lists. After saving, just reload the page.

### Offline use
Without internet, three.js must be available locally:
1. Copy the package `three@0.170.0` (folders `build/` and `examples/jsm/`) to `vendor/three/`.
2. In `index.html`, point the import map to `./vendor/three/build/three.module.js` and `./vendor/three/examples/jsm/`.

---

*Fictional data center for teaching purposes. Figures and processes are based on real hyperscale facilities
(as of 2025/2026). Vendor names are only mentioned as examples.*
