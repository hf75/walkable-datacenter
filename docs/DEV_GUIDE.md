# Walkable Hyperscale Data Center — Developer Guide

This is the shared contract for everyone building this project (several agents in parallel).
Read it completely before writing code. **Do not edit files you do not own.** If you need an API
change in a shared file, implement a local workaround and describe the request in your final report.

## 1. What we build

A *walkable, real-scale (1 unit = 1 m)* 3D hyperscale data center for vocational IT apprentices
(German "IT-Azubis", Lernfeld 9 "Netzwerke und Dienste bereitstellen"). It runs in the desktop
browser **and on Meta Quest 3 (WebXR, standalone mobile GPU!)**. After the visit, students must
understand the complete data center: from the fiber cables coming out of the floor to the cooling,
and everything in between (racks, switches, load balancers, power chain, UPS, generators, cooling,
fire protection, operations). All visible text is bilingual German/English (switchable at runtime).

Tech: three.js r170 (ES modules via import map), **all geometry is procedural** (no model files),
textures are drawn on canvases at runtime. No build step.

Quality bar: this must look and feel like a real, modern hyperscale facility (think recent
Google/Microsoft/Meta/AWS designs, but vendor-neutral, no real company names or logos). Realistic
proportions, believable equipment details, coherent cable/pipe routing, proper signage and labels
(German primary, technical English terms are fine on equipment). Performance must stay Quest-friendly.

## 2. Files and ownership

| File | Owner | Content |
|---|---|---|
| `js/world/layout.js` | lead | master floor plan, rooms, walls, doors, zones, anchors, colors — **read-only for you** |
| `js/world/kit.js`, `js/world/textures.js` | lead | building kit API (below) — read-only |
| `js/core/*`, `js/sim/*`, `index.html` | lead | engine, UI, VR, simulations |
| `js/world/building.js` | lead | building shell: all walls, doors, floors, room ceilings + lights, room signs at doors |
| `js/world/hall1.js`, `js/world/heroRack.js` | lead | Data Hall 1 (cloud), detailed hero rack + exploded server |
| `js/world/site.js` | agent M1 | outdoor site |
| `js/world/mmr.js`, `js/world/corenet.js` | agent M2 | Meet-Me Rooms A+B, core network room, fiber tray in main corridor |
| `js/world/electrical.js`, `js/world/cooling.js` | agent M3 | MV room, 4 electrical rooms, busbar crossings; chiller plant, 4 air galleries incl. fan walls, corridor pipes, heat recovery room |
| `js/world/hall2.js`, `js/world/support.js` | agent M4 | Data Hall 2 (AI, liquid cooled); lobby, NOC, staging, dock, store, fire suppression room |
| `js/content/net.js` | agent C1 | texts: network & fiber |
| `js/content/compute.js` | agent C2 | texts: compute, racks, servers, AI hall, security & operations |
| `js/content/power.js` | agent C3 | texts: power, cooling, fire, sustainability |
| `js/content/diagrams.js` | agent C5 | schematic canvas diagrams (bilingual, some animated) |
| `js/content/tourStations.js`, `uiStrings.js` | lead | tour positions & UI strings |

The lead builds `building.js`: **every wall, door opening/door leaf, room floor (except `floor:'module'`),
room ceiling (numeric `ceil`) incl. ceiling lights, and a room-name sign next to each door**. Do not build
those again. You build everything *inside* your rooms (equipment, cable trays, pipes, local lighting
extras, local signs/labels, hotspots, anchors, locations, colliders for your equipment).

## 3. Coordinates and conventions

* Meters. `x` = east (+) / west (−), `z` = south (+) / north (−), `y` = up. Floor y = 0 everywhere
  inside; outdoor ground y = 0 (site agent: lay ground at y = −0.02 so building floors win).
* Building footprint x ∈ [−64, 64], z ∈ [−36, 36], walls 9 m high, roof slab 9.0–9.4.
* Interior walls are 0.25 m thick, centered on the room boundary lines from `layout.ROOMS`.
  Exterior walls 0.4 m. So usable room interior is boundary ± 0.125 (± 0.2 at exterior walls).
  Keep equipment ≥ 0.15 m away from boundary lines (≥ 0.25 m from exterior lines).
* **Rotation `rotY` (radians)**: `0` → the local +z face ("front") points south (+z);
  `Math.PI` → front points north; `Math.PI/2` → front points east (+x); `-Math.PI/2` → west.
  Equipment front textures go on face `pz` and you rotate the box.
* Door openings (from `layout.WALLS`) must stay clear: keep ≥ 1.2 m free space in front of each door on
  both sides, and never place colliders across door openings or main walkways.
* Walkways: keep at least 1.2 m (better 1.5–2.4 m) wide paths so VR users can walk without bumping.
* Heights: eye height 1.65 m. Hotspot markers at 1.3–2.2 m, slightly in front of the object
  (0.2–0.4 m towards where the visitor stands).
* Use deterministic randomness only: `const R = kit.rng(42); R()` (never `Math.random()` for geometry).

## 4. Kit API (`build(kit)`)

Each world module exports exactly one function:

```js
// js/world/<name>.js
export function build(kit) {
  const { THREE, L, COLORS } = kit;   // THREE namespace, layout module, color table
  kit.zone('mmrA');                    // ALWAYS set a zone before adding objects
  // ...
}
```

### 4.1 Static geometry (merged per zone+material → cheap)

All arrays: `size = [sx, sy, sz]`, `pos = [x, y, z]` (center), `pos2 = [x, z]`.

* `kit.box(mat, size, pos, o)` — box. Options `o`:
  * `color` (hex, default white) – vertex color (tints the material/tile)
  * `rotY` (rad) or `rot: [rx, ry, rz]`
  * `faces: { pz: 'tileName', nz: ..., px, nx, py, ny }` – atlas tiles per face (atlas materials only)
  * `flip: ['pz']` – mirror tile horizontally on these faces
  * `ao` – fake ambient occlusion at the bottom (auto 0.72 for floor-standing boxes ≥ 0.4 m; `false` to disable)
  * `skip: ['ny', ...]` – omit faces (saves triangles; e.g. skip `ny` for floor-standing items)
  * `collide: true` – registers the footprint as walking obstacle (only if bottom < 1.6 m)
  * `xray: true` – only visible in "X-ray" mode (underground ducts, hidden cables)
  * `zone` – override current zone
  * `worldUV: true` – (surface materials) UVs from world position (seamless over many boxes)
* `kit.block(mat, [x0,y0,z0], [x1,y1,z1], o)` – axis-aligned box from min/max corners.
* `kit.onFloor(mat, size, [x, z], o)` – box standing on the floor (bottom y = `o.y ?? 0`).
* `kit.cyl(mat, r, h, pos, o)` – cylinder, vertical by default; `o.axis: 'x'|'y'|'z'`, `o.rTop` (cone),
  `o.seg` (default 16; use 8–12 for small parts), `o.open` (no caps), `o.rot`, `o.collide`.
* `kit.sphere(mat, r, pos, o)`.
* `kit.pipe(mat, r, points, o)` – straight segments through `points` (`[[x,y,z],...]`) with ball joints.
  **Point order = flow direction** (flow arrows animate from first to last point in "cooling loop" mode).
  Use material `'pipe'` + `color: COLORS.chwSupply` etc. for water pipes. `o.seg` default 12.
* `kit.cable(mat, r, points, o)` – smooth Catmull-Rom tube (cables, hoses). `o.seg`, `o.radial` (default 5).
* `kit.geometry(mat, bufferGeometry, o)` – merge any THREE geometry (`o.position`, `o.rotation`, `o.rotY`,
  `o.scale`, `o.matrix`, `o.color`, `o.tile` for atlas materials (geometry UV 0..1 mapped into the tile)).
  Useful for `LatheGeometry`, `ExtrudeGeometry`, `TorusGeometry`, etc. Dispose your geometry afterwards.
* `kit.floorQuad(mat, [w, d], [x, y, z], o)` – flat top-only quad (floor markings).
* `kit.shadow([x, z], [w, d], o)` – soft blob shadow on the ground (outdoor objects; `o.rotY`, `o.y`).

### 4.2 Materials (`mat` keys)

Atlas materials (vertex color × atlas tile, **use these for almost everything**):
* `'paint'` matte painted surfaces (cabinets, walls of equipment, plastic housings)
* `'metal'` metallic (stainless, galvanized, aluminium, chrome, copper with color)
* `'plastic'` semi-gloss plastic
* `'rubber'` very matte (cables, rubber, tires, insulation)
* `'glow'` unlit / emissive (lamps, indicator panels, screens, status bars). Not affected by light.
* `'cutout'` alpha-tested, double-sided (grilles, wire mesh, perforated doors, fences, fan guards).
  Needs a tile with transparent pixels; transparent where alpha < 0.5.

Surface materials (world-scale tiling textures, UV in meters; `color` tints):
`'concrete'`, `'epoxy'`, `'terrazzo'`, `'raised'` (60 cm raised-floor tiles), `'asphalt'`, `'grass'`,
`'gravel'`, `'wall'`, `'cladding'` (exterior metal ribs), `'roof'`, `'pavers'`, `'ceiling'`.

Special: `'glass'` (transparent; use sparingly, big panes only), `'pipe'` (flow-arrow material for
water pipes), `'shadow'` (internal).

### 4.3 Atlas tiles (equipment fronts, panels, grilles)

`kit.tile(name, w, h, (ctx, w, h) => { ... })` defines a tile once (logical pixels; it returns the tile,
later calls with the same name return the existing tile). Draw with the 2D canvas API in `0..w × 0..h`.
Use it on boxes via `faces: { pz: name }`. A tile is shown upright when the face is viewed from outside.
* Atlas is 4096×4096 logical px shared by everyone. **Budget (w×h sum)**: site 1.5 M px², network 2.5 M,
  power+cooling 2.0 M, AI hall+support 2.5 M. Prefer tile heights that are multiples of 64, define tiles
  of the same height consecutively (shelf packing), reuse one tile for many identical devices.
* Typical resolution ~200–300 px per meter for fronts you look at closely; 64–128 px for far details.
* Prefix your tile names with your module (`'mmr_odf_front'`) to avoid collisions.
* Draw convincing details: vents, screws, handles, LEDs, displays, ports (e.g. 48 SFP cages), labels,
  logos-free vendor-neutral fronts, warning stickers. Text on tiles is static (language-neutral or
  technical English/German labels such as "USV A1-2", "400 V", "ODF A-03"). Language-dependent text →
  use `kit.sign`.

### 4.4 Signs and labels (bilingual, redrawn on language change)

`kit.sign(text, pos, rotY, o)` – text: `'Plain'` or `{ de: 'Deutsch', en: 'English' }`, `\n` for new lines.
`pos` = center of the sign; for wall signs put it 1 cm in front of the wall surface. `o.w`, `o.h` in meters,
`o.style`: `'room'` (dark blue door sign), `'info'` (white), `'label'` (light gray equipment label),
`'warn'` (yellow warning with triangle), `'danger'` (red), `'exit'` (green escape sign with pictogram),
`'mandatory'` (blue PPE sign), `'rack'` (small black/white mono), `'screen'` (cyan on dark), `'floor'`
(yellow floor paint, use with `o.floor: true`), `'dark'`, `'power'` (orange path A), `'powerB'` (violet path B),
`'cold'` (blue), `'hot'` (red). `o.double: true` = two-sided hanging sign, `o.plate: false` = no backing plate.
Signs are cheap (all merged), but keep each ≥ 0.06 m high and use reasonable counts (≤ 120 per module).

### 4.5 Repeated or animated objects

* `kit.instanced(mat, geometry, matrices, o)` → `THREE.InstancedMesh` (added to current zone).
  `kit.matrix([x,y,z], rotY, scale)` builds a matrix. `kit.makeBoxGeometry(size, {faces, color, mat})`
  builds a box geometry with atlas UVs. `o.colors` per-instance colors. Update `mesh.setMatrixAt(...)` +
  `instanceMatrix.needsUpdate = true` in an updater if you animate.
* `kit.fans(centers, radius, o)` – rotating fan rotors (GPU-animated, ~free). `o.rotY` orientation like box
  (rotor plane faces the local +z direction), `o.axis: 'y'` for horizontal fans (dry coolers, roof units),
  `o.speed` revolutions/s (default 4), `o.color`. Put a static fan-guard grille (`'cutout'` tile) in front.
* `kit.leds(list, o)` – LED dots: `[{ p: [x,y,z], c: 0x30ff60, m: mode, s: size }]`;
  modes: 0 steady, 1 slow blink, 2 network activity flicker, 3 fast blink, 4 alarm pulse. Size default
  0.012 m. Cheap (one draw call per zone) — use them generously on network gear, UPS, panels.
* `kit.led(p, color, mode, size)` – single LED.
* `kit.ceilingLight([x, y, z], [w, d], o)` – ceiling luminaire (the lead already lights all rooms with a
  numeric ceiling; you may add task lighting).
* `kit.screen([w, h], pos, rotY, draw, o)` – live canvas screen (NOC video wall, HMI panels).
  `draw(ctx, pxW, pxH, t, lang, app)` is called `o.fps` times per second (default 2) while the zone is
  visible; `app.telemetry` holds live values (see §8). Each screen is one draw call — use ≤ 6 per module.
* `kit.add(object3D)` – add your own Mesh/Group to the current zone (avoid; each mesh is a draw call).
* `kit.onUpdate((dt, t, app) => {...}, { zone })` – per-frame callback (only runs while zone is visible).

#### Rack patching (network racks, `netParts(kit)` in `mmr.js`)

Patch cords at racks follow one tidy scheme. Do **not** draw free-hanging loops. Each cord does this:

1. The plug or transceiver sits on a real port of the tile (`PORTS` table, keep it in sync with the drawing).
2. The cord comes straight out of the port, then drops or rises into a horizontal lane next to the port row.
3. It runs sideways into the cable management and joins a vertical bundle with hook-and-loop straps.

Lanes are crossing-free because the port nearest to the cable guide gets the lane closest to the port row.

* `P.cableRack(Rk, jobs, o)` – one call per rack. `jobs: [{ d, row, ports, dir, color, r?, side? }]`
  (`d` = device from `P.stack`, `dir` +1 lane above / −1 below). `o.vcm = { [-1]: bool, [1]: bool }` uses the
  vertical cable manager next to the rack; otherwise D-rings on the rack post. The bundle end is set by `o.end`:
  * `'top'` – over the roof into the raceway drop.
  * `'floor'` – into the raised floor (copper).
  * `'panel'` – into the ports of `o.panel[side] = { d, row }`.
* `P.xconnect(row, [{ a, n }])` – cross-connects between neighbouring ODF/XC frames. Each cord runs through
  the manager and stores its slack as a loop around a spool.
* `P.jumper(Rk, portA, portB, color)` – short direct cord (e.g. firewall HA link). `P.portXY(d, row, i)` gives
  a port position.
* Colours: yellow = single-mode fibre, blue = management copper, grey = console. The MMR and core room use
  single-mode only.

### 4.6 Interaction and references

* `kit.hotspot(id, [x, y, z], { box: [x0,y0,z0,x1,y1,z1], r })` – info marker. `id` from §7. `box` = the
  object to highlight (outline) and to make clickable. Every id in your list of §7 must be placed once
  (some ids may be placed several times where it makes sense).
* `kit.clickable(id, [x,y,z], { de, en }, (app) => {...}, { box })` – action marker (e.g. open a door).
* `kit.anchor(name, [x, y, z])` – set the true position of a simulation anchor (§6) at your equipment.
* `kit.location(id, { de, en }, [x, z], [lookX, lookZ], area)` – teleport destination for menu/map
  (area keys: `outside`, `network`, `halls`, `power`, `cooling`, `ops`). 1–3 per room.
* `kit.collider([x0, z0], [x1, z1])` – walking obstacle footprint (or `collide: true` on boxes).
  Add colliders for all floor-standing equipment taller than ~0.4 m.
* `kit.t({de, en})` current language text, `kit.app.i18n.lang`.

### 4.7 Zones (visibility & performance)

Call `kit.zone(name)` before adding objects. Zone names: `site`, `siteN`, `siteE`, `siteW`, `campus`, `roof`
(site agent), room zones = room `zone` field in `layout.ROOMS` (`mv`, `elecA1`, `elecB1`, `elecA2`, `elecB2`,
`chiller`, `mmrA`, `core`, `galW1`, `hall1`, `galE1`, `galW2`, `hall2`, `galE2`, `lobby`, `noc`, `staging`,
`dock`, `store`, `mmrB`, `fire`, `heat`), `corridors` (always visible inside; for corridor trays/pipes) and
`ceilings` (hidden in overview mode; **put hall ceilings + ceiling lights here**). Room zones are only
drawn when the visitor is in/near the room, so put things in the zone of the room where they stand.

## 5. Performance rules (Meta Quest 3)

* Everything static goes through `box/cyl/pipe/cable/geometry` (merged). No per-object meshes.
* Triangle budget per module: ≤ 250 k (site ≤ 350 k). Use `seg` 6–12 for small cylinders, skip invisible
  faces (`skip: ['ny']` on floor-standing boxes, back faces against walls), no tiny details far away.
* Max ~10 own meshes (`kit.add`, screens, instanced) per module. No real-time lights, no shadows.
* Detail where people look (eye level, fronts, labels) and simplify above 3 m / far away.
* Do not allocate per frame in `onUpdate` callbacks; keep them light.

## 6. Simulation anchors (set with `kit.anchor`)

Defaults are in `layout.ANCHORS`. Update the ones you own to the exact device positions (front face center,
~1.2–1.6 m high unless noted):
* M1 site: `fiber.manholeW`, `fiber.manholeS` (manhole center, y −1), `pwr.substation`, `pwr.trafoA1`
  (transformer for electrical room A1, at x≈−38), `pwr.genA1` (generator serving A1), `cool.dryCooler`.
* M2 network: `fiber.entryA` (floor duct entry in MMR A), `fiber.spliceA`, `fiber.odfA`, `fiber.xconA`,
  `fiber.carrierA`, `fiber.dwdmA`, `fiber.entryB`, `fiber.odfB`, `net.edge`, `net.firewall`, `net.lb`,
  `net.superSpine`, `net.oob`.
* M3 power/cooling: `pwr.mv`, `pwr.nshvA1`, `pwr.upsA1`, `pwr.battA1`, `pwr.pduA1`, `cool.chiller`,
  `cool.hex`, `cool.pumps`, `cool.buffer`, `cool.coilW1`, `cool.fanW1`, `cool.heatReuse`.
* M4: `net.h2Spine`, `cool.cdu`.

## 7. Hotspot ids (placement by module agents, texts by content agents)

Format: `id` — where/what (owner of placement) — teaching points for the text.

**Site (M1)**
* `site.campus` — viewpoint at parking/start — hyperscale campus: several identical buildings, region & availability zones, scale (MW, servers), why campuses.
* `site.fence` — perimeter fence with cameras — layered physical security (fence, anti-climb, detection, CCTV, lighting, bollards).
* `site.gate` — gate + guard house — vehicle access control, ID check, delivery approval, crash barriers.
* `site.manholeW` — fiber manhole west (open lid, ducts visible) — carrier route 1, manhole/handhole, cable reserve loops, splice point.
* `site.manholeS` — fiber manhole south — route diversity (two physically separate paths, different carriers).
* `site.ducts` — underground duct bank between manhole W and building (x-ray) — HDPE conduits, microducts, blown fiber, high-fiber-count cables (864–6912 fibers), depth ~0.8–1 m, warning tape.
* `site.substation` — substation (Umspannwerk) — 110 kV/20 kV, two independent grid feeds, transformers, switchgear.
* `site.transformer` — MV/LV transformer at the north wall — 20 kV → 400 V, ~2.5–3.15 MVA, oil catch pit, why near the electrical rooms.
* `site.generator` — diesel generator container — emergency power (Netzersatzanlage), 2.5–3.5 MW, start ≤ 10–15 s, HVO fuel, monthly test runs, N+1.
* `site.fuel` — fuel tank — 48–72 h autonomy, double-walled tank, refuelling contracts, fuel quality.
* `site.dryCooler` — dry cooler / adiabatic cooler — rejects heat to outside air, free cooling, fans, adiabatic spray = water use (WUE).
* `site.renewables` — wind turbines / PV carport view — renewable power, PPAs, EnEfG (100 % renewable from 2027).
* `site.truck` — truck at the loading dock (outside) — deliveries of pre-integrated racks, logistics, security escort.

**Meet-Me Rooms & core network (M2)**
* `mmr.overview` — MMR A room view — what an MMR is, neutral meeting point of carriers and operator, two MMRs for redundancy.
* `mmr.entry` — cables rising from the floor at the west wall — sealed building entry (gas/water tight), bend radius, cable vault, labeling.
* `mmr.splice` — splice cabinet / closures — fusion splicing outdoor→indoor, splice trays, ~0.02–0.05 dB loss, 1728/3456-fiber cables.
* `mmr.odf` — Optical Distribution Frame — fiber termination, LC/MPO, patch fields, documentation & labeling.
* `mmr.xcon` — cross-connect patch area — cross-connect between carrier and operator, ordering (LOA/CFA), color codes.
* `mmr.carrier` — carrier cage with carrier racks — carrier equipment, demarcation point, cage security.
* `mmr.dwdm` — DWDM line system racks — wavelengths on one fiber pair, coherent 400G/800G optics, data-center interconnect (DCI) between buildings/AZs, encryption.
* `mmr.optics` — transceiver/fiber display board — SFP/QSFP/OSFP, single-mode vs multimode, LC vs MPO, DAC/AOC.
* `mmrB.overview` — MMR B — second MMR at the other side of the building, different carriers, diversity.
* `core.overview` — core network room view — MDA role: edge, security, load balancing, fabric core, management.
* `core.raisedFloor` — open raised-floor tiles — raised floor (Doppelboden), 60×60 cm tiles, cable/air plenum, perforated tiles.
* `core.edge` — edge/border routers — BGP, peering at internet exchanges (e.g. DE-CIX), IP transit, anycast, full routing table.
* `core.security` — DDoS/firewall racks — DDoS mitigation, stateful firewalls/ACLs, segmentation, zero trust.
* `core.lb` — L4 load balancer racks — software load balancers on servers, VIP, ECMP, consistent hashing, health checks, direct server return.
* `core.superSpine` — super-spine switches — fabric spine connecting halls/pods, 400/800G, ECMP, oversubscription.
* `core.oob` — out-of-band management racks — separate management network, console servers, BMC access.
* `core.time` — time server rack (GPS/PTP) — GPS antenna on the roof, PTP/NTP, why exact time matters.
* `core.cabling` — patch frames & cable management — structured cabling, MPO trunks, cassettes, labeling, standards (EN 50173/50600, TIA-942).
* `core.crac` — CRAC/CRAH unit at the room wall — downflow unit blowing into raised floor, classic cooling (contrast to fan walls).

**Data Hall 1 & hero rack (lead)** — `h1.overview`, `h1.coldAisle`, `h1.hotAisle`, `h1.busway`, `h1.fiberTray`,
`h1.networkRow`, `h1.leafSpine`, `h1.computeRow`, `h1.storageRow`, `h1.frontend`, `h1.reserve`, `h1.sensors`,
`h1.fire`, `h1.labels`, `h1.safety`, `rack.overview`, `rack.tor`, `rack.oob`, `rack.patch`, `rack.server`,
`rack.pdu`, `rack.cabling`, `rack.blanking`, `rack.door`, `rack.rails`, `srv.cpu`, `srv.ram`, `srv.ssd`,
`srv.nic`, `srv.psu`, `srv.fans`, `srv.bmc`, `srv.board`.
* h1.overview — hall size 1 360 m², 384 rack positions, ~15 kW/rack, ~5 MW IT; slab floor + overhead.
* h1.coldAisle — cold aisle: flooded supply air from fan walls, inlet 18–27 °C (ASHRAE), front-to-back airflow.
* h1.hotAisle — inside a contained hot aisle: 35–45 °C, chimney to ceiling plenum, why containment raises efficiency.
* h1.busway — overhead busway A/B with tap-off boxes.
* h1.fiberTray — yellow overhead fiber trays, separated from power.
* h1.networkRow — spine switches in the network row along the north wall.
* h1.leafSpine — leaf-spine (Clos) fabric explanation at the network row.
* h1.computeRow — compute racks: virtualization/containers, multi-tenancy, what runs here.
* h1.storageRow — storage racks: HDD/SSD, object & block storage, replication, erasure coding.
* h1.frontend — frontend racks: L7 load balancers/reverse proxies, TLS termination, routing.
* h1.reserve — empty rack positions: capacity planning, phased build-out.
* h1.sensors — temperature/humidity/pressure sensors, leak detection.
* h1.fire — VESDA pipes and gas nozzles in the hall.
* h1.labels — naming convention hall/row/rack/U.
* h1.safety — safety in the hall: noise (hearing protection), ESD, lifting, PPE, never work alone.
* rack.* — 19″ 48U rack anatomy, ToR (leaf) switch, OOB switch, fiber patch cassette, 1U server, rack PDUs A/B,
  in-rack cabling (DAC/AOC, management), blanking panels, perforated doors & locks, rails & hot-swap service.
* srv.* — CPU (2 sockets, cores, heatsinks), RAM (DDR5 ECC, channels), SSD (NVMe E1.S/U.2), NIC/SmartNIC/DPU,
  PSU (redundant, 80 PLUS Titanium), fans, BMC (Redfish/IPMI), mainboard/PCIe/TPM/root of trust.

**Electrical (M3)**
* `el.overview` — electrical room A1 overview — 2N power architecture (paths A & B), redundancy levels N / N+1 / 2N, EN 50600 availability classes vs Uptime Tiers.
* `el.mv` — MV switchgear in MV room — 20 kV switchgear, two utility feeds, protection relays, interlocks, safety (only qualified electricians).
* `el.nshv` — LV main switchboard (NSHV) — 400 V main distribution, air circuit breakers, selectivity, metering.
* `el.ats` — transfer section (grid/generator) — automatic transfer: grid failure detection, generator start, transfer, retransfer.
* `el.ups` — UPS modules — online double conversion, modular, efficiency vs ECO mode, bridging time.
* `el.battery` — Li-ion battery racks — autonomy 5–10 min, BMS, safety (thermal runaway), separate fire compartment.
* `el.pdu` — output distribution / PDU — distribution to busways, metering per circuit (input for PUE).
* `el.grounding` — earthing bar / equipotential bonding — protective earth, equipotential bonding, lightning protection, ESD.
* `el.busCross` — busbar trunking crossing the north corridor — how power gets from the electrical room into the hall.

**Cooling (M3)**
* `cool.overview` — chiller plant overview — heat chain chip → air/liquid → water → outside; redundancy.
* `cool.chiller` — chiller — refrigeration cycle (compressor, condenser, expansion, evaporator), COP, low-GWP refrigerants.
* `cool.freeCooling` — plate heat exchanger for free cooling — when outside air is cold enough the chillers stay off.
* `cool.pumps` — pump group — N+1 pumps, variable speed drives, flow & pressure.
* `cool.buffer` — buffer tanks — thermal storage bridging chiller restart after power failure.
* `cool.pipes` — pipes in the north corridor — supply/return temperatures, color coding, insulation.
* `cool.water` — water treatment — water quality, corrosion, WUE.
* `cool.coil` — coil bank in an air gallery — air-to-water heat exchanger, filters, condensate.
* `cool.fanWall` — fan wall (hall side) — EC fans, pressure-controlled supply air, redundancy.
* `cool.heatReuse` — heat recovery station — heat pump + exchanger to district heating, EnEfG energy reuse factor.

**AI hall (M4)**
* `h2.overview` — AI hall overview — GPU clusters for training/inference, 100+ kW per rack, why liquid cooling.
* `h2.gpuRack` — GPU rack (rack-scale system) — 72 GPUs + CPUs in compute trays, ~1.4 t, ~120 kW.
* `h2.nvlink` — back of GPU rack with NVLink copper spine — scale-up domain, GPU-to-GPU bandwidth.
* `h2.scaleOut` — scale-out network racks (InfiniBand / Ethernet RoCE) — rail-optimized topology, 400/800G optics, lots of fiber.
* `h2.cdu` — in-row CDU — liquid-to-liquid heat exchanger, facility water vs technology cooling loop.
* `h2.coldPlate` — opened compute tray cutaway with cold plates, manifolds, quick disconnects.
* `h2.power` — power shelves / 48–54 V DC busbar in rack, high-amp busways.
* `h2.storage` — high-performance storage (parallel file system, NVMe-oF).

**Security & operations (M4)**
* `sec.lobby` — reception desk — visitor registration, ID check, NDA, escort.
* `sec.mantrap` — mantrap (Personenvereinzelung) — one person at a time, badge + PIN + biometrics, anti-tailgating.
* `sec.control` — security control room/desk in lobby — CCTV, alarms, 24/7 staff.
* `ops.noc` — NOC room — monitoring, incident management, on-call, change management.
* `ops.videowall` — NOC video wall — PUE, power, temperatures, traffic (live).
* `ops.dcim` — DCIM/BMS workstation — telemetry, alarms, capacity management.
* `ops.dock` — loading dock inside — receiving, inspection, rack-and-roll.
* `ops.staging` — integration & burn-in area — racks built/tested before moving into the hall.
* `ops.workbench` — repair workbench (ESD) — component swap, RMA.
* `ops.spares` — spare parts shelves — disks, DIMMs, PSUs, fans, optics.
* `ops.destruction` — shredder/degausser — media destruction, chain of custody, data protection.
* `fire.gas` — inert gas cylinders — inert gas extinguishing (IG-55/IG-541), how it works, safety, pressure relief.
* `fire.panel` — fire alarm panel (BMZ) — detection (VESDA, multi-sensor), alarm stages, fire brigade.

## 8. Live telemetry (`kit.app.telemetry`)

`itMW.h1`, `itMW.h2`, `facilityMW`, `pue`, `gridOk`, `onBattery`, `gensRunning`, `batteryPct`,
`powerState` (`'normal'|'gridFail'|'onBattery'|'genStart'|'onGen'|'retransfer'`), `outsideC`,
`chwSupplyC`, `chwReturnC`, `freeCoolingPct`, `h1ColdC`, `h1HotC`, `h2LiquidInC`, `h2LiquidOutC`,
`trafficInTbps`, `trafficOutTbps`, `rps`, `heatReuseMW`, `alarms` (array of `{level, text:{de,en}, t}`).
Simulations change these (e.g. power failure). Screens should visualize them.

## 9. Content format (content agents)

`js/content/<file>.js`:

```js
export default {
  hotspots: {
    'mmr.odf': {
      title: { de: 'ODF – optischer Verteiler', en: 'ODF – Optical Distribution Frame' },
      subtitle: { de: 'Hier enden die Glasfasern ...', en: '...' },      // one sentence
      body: { de: `Absatz mit **Fachbegriff** ...\n\n- Aufzählung\n- Aufzählung`, en: `...` },
      facts: { de: [['Steckverbinder', 'LC, MPO-12/16'], ...], en: [[..., ...]] }, // 3–6 rows, optional
      diagram: 'fiberPath',                                                // optional, key from §10
      related: ['mmr.splice', 'mmr.xcon'],                                 // optional
    },
  },
  tour: {
    mmr: {                       // station id (§11)
      title: { de, en },
      text: { de, en },          // 90–160 words narrative ("Du stehst jetzt ...")
      task: { de, en },          // observation task for students ("Finde ...", "Zähle ...")
    },
  },
  quiz: [ { id: 'net1', q: { de, en }, options: { de: [4 strings], en: [4 strings] }, correct: 2,
            explain: { de, en } } ],                 // 10 questions per content file
  glossary: { 'BGP': { term: { de: 'BGP', en: 'BGP' }, def: { de, en } } },   // ~30 terms
};
```

Markup in `body`: paragraphs separated by a blank line, `**bold**` for key terms, lines starting with
`- ` are bullets, `## ` short sub-heading. No HTML. Length: 120–220 words per language per hotspot.
Audience: German vocational IT apprentices (~17–25 years), B1/B2 language level, address them with "du".
Explain every technical term at first use, connect to their curriculum (OSI layers, IP, routing, switching,
VLAN, redundancy, energy efficiency). Be technically exact and current (2025/2026). Give realistic numbers
with units (German number format in DE texts: "1.360 m²", "2,5 MW"; English format in EN). English texts
are full equivalents (not shorter). Vendor-neutral: you may mention well-known examples ("z. B. DE-CIX
Frankfurt", "z. B. NVIDIA GB200 NVL72") factually, but the facility itself is fictional and unbranded.

## 10. Diagram keys (agent C5 implements, content agents reference)

`fiberPath`, `dwdm`, `leafSpine`, `requestFlow`, `loadBalancer`, `osiDc`, `rackElevation`, `serverTop`,
`power2N`, `powerFailure`, `airflow`, `coolingLoop`, `liquidCooling`, `pue`, `redundancy`.

## 11. Tour stations (ids; positions are set by the lead)

Network (C1): `fiberRoute` (manhole W, x-ray), `mmr`, `crossConnect` (carriers, DWDM), `edge` (edge routers,
BGP), `firewallLb` (DDoS, firewall, L4 LB), `coreFabric` (super-spine, raised floor, OOB), `networkRow`
(Hall 1 spine row, leaf-spine), `torCabling` (ToR, DAC, OOB in the hero rack), `packetJourney` (simulation:
follow one HTTP request from the internet to a server and back).
Compute/Ops (C2): `welcome` (outside, campus), `security` (gate/fence), `lobby` (mantrap), `hallIntro`
(Hall 1 entrance), `rack` (hero rack anatomy), `server` (exploded server), `storage`, `aiHall`, `noc`,
`lifecycle` (dock, staging, spares, destruction), `finale` (summary + quiz invitation).
Power/Cooling (C3): `rackPower` (rack back: PDUs, busway), `hotAisle`, `fanWall` (gallery), `liquid` (CDU,
cold plates), `electrical` (NSHV, UPS, batteries), `generators` (+ power failure simulation), `grid`
(transformer, substation), `chiller`, `freeCooling` (dry coolers), `heatReuse` (+ PUE, EnEfG), `fire`.

## 12. Checks before you finish

* `node --check js/world/<yourfile>.js` (syntax). The repo has `"type": "module"`.
* Re-read your coordinates against `layout.js` (rooms, doors, walls). Nothing inside walls or doorways.
* Every assigned hotspot id placed; anchors set; locations added; colliders for equipment.
* Do **not** open the browser (the lead does visual QA). Do not modify other files.
* Final report: what you built (short), hotspot ids placed with positions, anchors, tile budget used,
  approximate triangle count, anything the lead must know (e.g. API wishes, assumptions).
