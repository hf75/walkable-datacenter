# Light baking (Blender Cycles → lightmaps)

Baked lighting makes the scene much more realistic: soft shadows under racks and equipment, pools of light under the
luminaires, ambient occlusion in corners and sun shadows outside. It costs almost nothing at runtime, which matters
for the Meta Quest 3.

## Pipeline

```
App code (procedural)  ──export.mjs──▶  scene.json + scene.bin   (all meshes, luminaires, occluders)
                        ──bake.py────▶  lightmap UVs (Smart UV + pack), Cycles bake DIFFUSE (direct + indirect)
                                        + AO, denoising with Intel OIDN (filter "RTLightmap"),
                                        exposure, PNG (sRGB) + UV1 data + lightmaps.json
                        ──encode.mjs──▶ KTX2 (UASTC + RDO + Zstd, mipmaps) → bakes/
App (js/core/bakes.js)  loads a room's lightmap as soon as the room becomes visible, attaches UV1 and
                        switches to an unlit lightmap material (albedo × lightmap).
```

The geometry is generated identically on every start (deterministic), so the baked UV1 data matches the app's meshes
exactly. **After changes to the 3D world you have to bake again.** The app detects outdated data (vertex count) and
simply leaves the affected meshes unbaked.

## Requirements
* Blender 5.x (GPU: HIP/CUDA/OptiX, otherwise CPU)
* Node.js 20+, three.js 0.170.0 in a working folder (`npm install three@0.170.0`)
* Intel Open Image Denoise (oidnDenoise.exe, https://github.com/RenderKit/oidn/releases)
* Basis Universal as a WASI build (`basisu_st.wasm`) + `run_basisu.mjs` (Node WASI launcher)

## Commands (example)
```
set RZ_THREE_DIR=C:\bake\node_modules\three
node --import ./tools/bake/hooks.mjs tools/bake/export.mjs C:\bake\work
blender -b --factory-startup --python tools/bake/bake.py -- C:\bake\work C:\bake\out --samples 256
node tools/bake/encode.mjs C:\bake\out C:\bake\tools\run_basisu.mjs --jobs 8
```

Options of `bake.py`:
- `--only group1,group2`
- `--samples`, `--ao-samples`
- `--texel` (meters), `--maxres`
- `--res group:2048` forces a resolution.
- `--keep-exposure` keeps the exposure of the other lightmaps when you re-bake only some groups.
- `--device HIP|CUDA|OPTIX|CPU`
- `--emit` sets the luminaire strength.

`finalize.py` rewrites the PNGs from the stored bake data without baking again (e.g. at a different resolution):
```
blender -b --factory-startup --python tools/bake/finalize.py -- C:\bake\out "C:\bake\work\tmp" --res group:2048
```

### Groups and quality (as delivered)
* Each room has two lightmaps: fittings (`hall1`) and floor (`hall1~floor`, finer texels for contact shadows).
* Further groups:
  * walls (`interior`), ceilings (`ceilings`), facade (`shell`), roof (`roofSlab`)
  * site ground (`__ground`, top-down projection over the fenced site)
  * outdoor facilities (`site`, `siteN`, `siteE`, `roof`)

  Neighboring buildings and wind turbines stay unbaked.
* Empty lightmap areas are filled with neighboring colors (push-pull), so there are no dark edges in mipmaps.
* **Tip:** split very long, thin surfaces (e.g. 100 m floor lines) into pieces. Otherwise they decide the resolution of
  the whole group.
* The LED light strips of the data halls are boosted while baking (export.mjs), so the halls are lit like real halls
  (~500 lx).

In the app, baked lighting can be switched off and its brightness adjusted under **Menu → Settings**.

## Switching it on and off (development)
The main switch is `BAKED_LIGHTING_ENABLED` in `js/core/bakes.js`. While geometry or textures are being changed, it is
`false`, because the lightmaps no longer fit everywhere. Afterwards:
1. Bake again (commands above) and copy the result to `bakes/`.
2. Set `BAKED_LIGHTING_ENABLED = true`.
3. Check: the browser console must not show any "geometry does not match the lightmap" messages.

Independent of the switch: `?baked=1` forces baked lighting, `?baked=0` turns it off.
