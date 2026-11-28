# =============================================================================
# tools/bake/bake.py — Light-Baking für das Begehbare Rechenzentrum (Blender 5.x, Cycles)
#
#   blender -b --factory-startup --python tools/bake/bake.py -- <workdir> <outdir> [Optionen]
#     --only a,b,c      nur diese Lightmap-Gruppen (Zonen) backen
#     --samples N       Cycles-Samples für das GI-Bake (Std. 256)
#     --texel M         Ziel-Texelgröße in Metern (Std. 0.025)
#     --maxres N        maximale Lightmap-Kantenlänge (Std. 4096)
#     --device HIP|CUDA|OPTIX|ONEAPI|CPU (Std. HIP)
#     --oidn <pfad>     oidnDenoise.exe (Std. aus <workdir>/../tools/...)
#
# Ablauf: Szene aus scene.json/scene.bin aufbauen (alle Meshes als Licht-Blocker,
# Leuchten als Emitter, Himmel + Sonne) -> je Gruppe Lightmap-UVs (Smart UV + Pack)
# -> Cycles DIFFUSE (direkt + indirekt, ohne Albedo) + AO bake -> OIDN (RTLightmap)
# -> Normierung/Belichtung -> PNG (sRGB, 8 bit) + UV1-Daten + lightmaps.json
# =============================================================================
import bpy, bmesh, json, os, sys, time, math, struct, zlib, subprocess
import numpy as np
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
WORK = os.path.abspath(argv[0]); OUT = os.path.abspath(argv[1])
def opt(name, default=None):
    if name in argv:
        i = argv.index(name); return argv[i + 1]
    return default
ONLY = set(opt('--only').split(',')) if opt('--only') else None
SAMPLES = int(opt('--samples', 256))
AO_SAMPLES = int(opt('--ao-samples', 64))
TEXEL = float(opt('--texel', 0.025))
MAXRES = int(opt('--maxres', 4096))
DEVICE = opt('--device', 'HIP')
OIDN = opt('--oidn', os.path.join(WORK, '..', 'tools', 'oidn-2.5.1.x64.windows', 'bin', 'oidnDenoise.exe'))
EMIT_BASE = float(opt('--emit', 30.0))
RES_OVERRIDE = {k: int(v) for k, v in (x.split(':') for x in opt('--res', '').split(',') if ':' in x)}
KEEP_EXPOSURE = '--keep-exposure' in argv   # bei Teil-Nachbakes die bisherige Belichtung beibehalten
os.makedirs(OUT, exist_ok=True)
TMP = os.path.join(WORK, 'tmp'); os.makedirs(TMP, exist_ok=True)
T0 = time.time()
def log(*a):
    print(f'[bake {time.time() - T0:7.1f}s]', *a, flush=True)

INDOOR_EXCLUDE = {'site', 'siteN', 'siteE', 'siteW', 'roof', '__ground', 'campus', 'shell', 'roofSlab'}  # = Außen-Belichtung

# -----------------------------------------------------------------------------
# Szene vorbereiten
# -----------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
cyc = scene.cycles
prefs = bpy.context.preferences.addons['cycles'].preferences
if DEVICE != 'CPU':
    try:
        prefs.compute_device_type = DEVICE
        prefs.get_devices()
        for d in prefs.devices:
            d.use = True   # GPU + CPU gemeinsam
        cyc.device = 'GPU'
        log('Gerät:', DEVICE, [d.name for d in prefs.devices if d.use])
    except Exception as e:
        log('GPU nicht verfügbar, nutze CPU:', e); cyc.device = 'CPU'
else:
    cyc.device = 'CPU'
cyc.samples = SAMPLES
cyc.use_denoising = False
cyc.max_bounces = 6; cyc.diffuse_bounces = 4; cyc.glossy_bounces = 0
cyc.transmission_bounces = 0; cyc.transparent_max_bounces = 4; cyc.volume_bounces = 0
cyc.caustics_reflective = False; cyc.caustics_refractive = False
try: cyc.use_light_tree = True
except Exception: pass
try: cyc.sample_clamp_indirect = 8.0
except Exception: pass

data = json.load(open(os.path.join(WORK, 'scene.json'), encoding='utf-8'))
raw = np.fromfile(os.path.join(WORK, 'scene.bin'), dtype=np.uint8)
def arr(off, count, dt):
    return np.frombuffer(raw, dtype=dt, count=count, offset=off)

coll = bpy.data.collections.new('rz'); scene.collection.children.link(coll)

# Welt: Himmel + Sonne (Außenlicht). Innenräume sind geschlossen (Türen zu).
world = bpy.data.worlds.new('sky'); scene.world = world
world.use_nodes = True
wn = world.node_tree.nodes; bg = wn.get('Background') or wn.new('ShaderNodeBackground')
bg.inputs['Color'].default_value = (0.42, 0.56, 0.82, 1.0)
bg.inputs['Strength'].default_value = 1.4
sd = Vector((data['sun'][0], -data['sun'][2], data['sun'][1])).normalized()
sun_data = bpy.data.lights.new('sun', 'SUN'); sun_data.energy = 4.5; sun_data.angle = math.radians(0.8)
sun_data.color = (1.0, 0.96, 0.9)
sun = bpy.data.objects.new('sun', sun_data); coll.objects.link(sun)
sun.rotation_euler = sd.to_track_quat('Z', 'Y').to_euler()

# Materialien
def attr_node(nt, name):
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = name; a.attribute_type = 'GEOMETRY'; return a
def mat_receiver(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes.get('Principled BSDF')
    a = attr_node(nt, 'col'); nt.links.new(a.outputs['Color'], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.85
    p.inputs['Metallic'].default_value = 0.0
    try: p.inputs['Specular IOR Level'].default_value = 0.25
    except Exception: pass
    return m
def mat_emitter():
    m = bpy.data.materials.new('emitter'); m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != 'OUTPUT_MATERIAL': nt.nodes.remove(n)
    out = nt.nodes.get('Material Output')
    em = nt.nodes.new('ShaderNodeEmission')
    a = attr_node(nt, 'col'); e = attr_node(nt, 'emit')
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = EMIT_BASE
    nt.links.new(e.outputs['Fac'], mul.inputs[0])
    nt.links.new(a.outputs['Color'], em.inputs['Color'])
    nt.links.new(mul.outputs['Value'], em.inputs['Strength'])
    nt.links.new(em.outputs['Emission'], out.inputs['Surface'])
    return m
M_OCC = mat_receiver('occluder')
M_EMIT = mat_emitter()

# -----------------------------------------------------------------------------
# Meshes aufbauen (three.js y-oben -> Blender z-oben: (x, y, z) -> (x, -z, y))
# -----------------------------------------------------------------------------
objs = []
for i, e in enumerate(data['entries']):
    n = e['vcount']; m = e['icount']
    pos = arr(e['pos'], n * 3, np.float32).reshape(-1, 3)
    co = np.empty_like(pos); co[:, 0] = pos[:, 0]; co[:, 1] = -pos[:, 2]; co[:, 2] = pos[:, 1]
    idx = arr(e['idx'], m, np.uint32)
    me = bpy.data.meshes.new(f"m{i}")
    me.vertices.add(n); me.vertices.foreach_set('co', co.ravel())
    me.loops.add(m); me.loops.foreach_set('vertex_index', idx.astype(np.int32))
    nf = m // 3
    me.polygons.add(nf)
    me.polygons.foreach_set('loop_start', np.arange(0, m, 3, dtype=np.int32))
    try: me.polygons.foreach_set('loop_total', np.full(nf, 3, dtype=np.int32))
    except Exception: pass
    me.update(calc_edges=True)
    col = arr(e['col'], n * 3, np.float32).reshape(-1, 3)
    rgba = np.ones((n, 4), dtype=np.float32); rgba[:, :3] = col
    ca = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', rgba.ravel())
    if e['role'] == 'emitter':
        em = arr(e['emit'], n, np.float32)
        at = me.attributes.new('emit', 'FLOAT', 'POINT'); at.data.foreach_set('value', em)
    me.shade_smooth()
    ob = bpy.data.objects.new(f"o{i}", me); coll.objects.link(ob)
    ob['rz_index'] = i
    if e['role'] == 'emitter':
        me.materials.append(M_EMIT)
    else:
        me.materials.append(M_OCC)
    if e.get('mat') == 'cutout':
        try: ob.visible_shadow = False
        except Exception: pass
    objs.append((ob, e))
log(f"{len(objs)} Objekte geladen, {sum(e['icount'] for _, e in objs) // 3} Dreiecke")

# -----------------------------------------------------------------------------
# Gruppen bilden
# -----------------------------------------------------------------------------
groups = {}
for ob, e in objs:
    if e['role'] in ('target', 'ground'):
        groups.setdefault(e['group'], []).append((ob, e))
if ONLY:
    groups = {k: v for k, v in groups.items() if k in ONLY}
log('Gruppen:', ', '.join(f"{k}({len(v)})" for k, v in groups.items()))

def tri_area(ob):
    me = ob.data
    return sum(p.area for p in me.polygons)

def pow2(x):
    # nächstgelegene Zweierpotenz (statt immer aufzurunden) -> spart Speicher ohne sichtbaren Verlust
    return 1 << max(0, int(round(math.log2(max(1, x)))))

def select_only(obs, active=None):
    bpy.ops.object.mode_set(mode='OBJECT') if bpy.context.object and bpy.context.object.mode != 'OBJECT' else None
    for o in bpy.context.view_layer.objects: o.select_set(False)
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = active or obs[0]

def unwrap(obs, res, ground_rect=None):
    for o in obs:
        me = o.data
        uv = me.uv_layers.get('lm') or me.uv_layers.new(name='lm')
        me.uv_layers.active = uv
    if ground_rect:
        x0, z0, x1, z1 = ground_rect
        for o in obs:
            me = o.data
            co = np.empty(len(me.vertices) * 3, dtype=np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
            vi = np.empty(len(me.loops), dtype=np.int32); me.loops.foreach_get('vertex_index', vi)
            # Blender (x, y=-z3, z=y3): u = (x - x0)/(x1 - x0), v = (z3 - z0)/(z1 - z0) mit z3 = -y
            u = (co[vi, 0] - x0) / (x1 - x0); v = ((-co[vi, 1]) - z0) / (z1 - z0)
            uvs = np.stack([u, 1.0 - v], axis=1).astype(np.float32)
            me.uv_layers['lm'].data.foreach_set('uv', uvs.ravel())
        return
    select_only(obs)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    margin = 6.0 / res
    try:
        bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=margin, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    except TypeError:
        bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=margin)
    bpy.ops.uv.select_all(action='SELECT')
    packed = False
    for kwargs in (dict(udim_source='CLOSEST_UDIM', rotate=True, scale=True, margin_method='FRACTION', margin=margin, shape_method='CONCAVE'),
                   dict(rotate=True, margin=margin), dict(margin=margin)):
        try:
            bpy.ops.uv.pack_islands(**kwargs); packed = True; break
        except Exception as ex:
            log('pack_islands Variante fehlgeschlagen:', ex)
    bpy.ops.object.mode_set(mode='OBJECT')
    if not packed: log('WARNUNG: Packen fehlgeschlagen')

def bake_image(obs, img, btype, samples):
    # Bildknoten als aktives Bake-Ziel in einem Gruppenmaterial
    mat = mat_receiver('lm_' + img.name)
    nt = mat.node_tree
    tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = img; tex.interpolation = 'Linear'
    for n in nt.nodes: n.select = False
    tex.select = True; nt.nodes.active = tex
    old = []
    for o in obs:
        old.append(list(o.data.materials))
        o.data.materials.clear(); o.data.materials.append(mat)
    select_only(obs)
    cyc.samples = samples
    kw = dict(type=btype, margin=10, margin_type='EXTEND', use_clear=True, target='IMAGE_TEXTURES')
    if btype == 'DIFFUSE': kw['pass_filter'] = {'DIRECT', 'INDIRECT'}
    bpy.ops.object.bake(**kw)
    for o, mats in zip(obs, old):
        o.data.materials.clear()
        for mm in mats: o.data.materials.append(mm)

def write_pfm(path, rgb):
    h, w, _ = rgb.shape
    with open(path, 'wb') as f:
        f.write(f'PF\n{w} {h}\n-1.0\n'.encode('ascii'))
        f.write(np.ascontiguousarray(rgb, dtype='<f4').tobytes())
def read_pfm(path):
    with open(path, 'rb') as f:
        assert f.readline().strip() == b'PF'
        w, h = map(int, f.readline().split())
        scale = float(f.readline())
        d = np.frombuffer(f.read(), dtype='<f4' if scale < 0 else '>f4').reshape(h, w, 3)
    return d.copy()

def denoise(rgb, name):
    if not os.path.exists(OIDN):
        log('OIDN fehlt, überspringe Entrauschen:', OIDN); return rgb
    src = os.path.join(TMP, name + '_in.pfm'); dst = os.path.join(TMP, name + '_out.pfm')
    write_pfm(src, rgb)
    for dev in (['-d', 'hip'], ['-d', 'cpu'], []):
        try:
            r = subprocess.run([OIDN, '-f', 'RTLightmap', '--hdr', src, '-o', dst] + dev, capture_output=True, text=True, timeout=1800)
            if r.returncode == 0 and os.path.exists(dst):
                return read_pfm(dst)
            log('OIDN Rückgabe', r.returncode, (r.stderr or r.stdout)[-300:])
        except Exception as ex:
            log('OIDN Fehler', ex)
    return rgb

def write_png(path, rgb8):
    # rgb8: (h, w, 3) uint8, Zeile 0 = UV v=0 (Blender-Reihenfolge) -> passt zu flipY=false
    h, w, _ = rgb8.shape
    raw_rows = b''.join(b'\x00' + rgb8[y].tobytes() for y in range(h))
    def chunk(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw_rows, 6)) + chunk(b'IEND', b'')
    open(path, 'wb').write(png)

def pushpull(img, mask):
    # füllt nicht abgedeckte Texel mit weich gemittelten Nachbarfarben (gegen dunkle Ränder in Mipmaps)
    levels = []
    c = img * mask[..., None]; w = mask.astype(np.float32)
    while c.shape[0] > 1 and c.shape[1] > 1:
        levels.append((c, w))
        h2, w2 = c.shape[0] // 2, c.shape[1] // 2
        c = c[:h2 * 2, :w2 * 2].reshape(h2, 2, w2, 2, 3).sum((1, 3))
        w = w[:h2 * 2, :w2 * 2].reshape(h2, 2, w2, 2).sum((1, 3))
    coarse = c / np.maximum(w, 1e-6)[..., None]
    for cf, wf in reversed(levels):
        up = np.repeat(np.repeat(coarse, 2, 0), 2, 1)[:cf.shape[0], :cf.shape[1]]
        coarse = np.where((wf > 0)[..., None], cf / np.maximum(wf, 1e-6)[..., None], up)
    return np.where(mask[..., None], img, coarse)

def srgb_encode(x):
    x = np.clip(x, 0.0, 1.0)
    return np.where(x <= 0.0031308, 12.92 * x, 1.055 * np.power(x, 1 / 2.4) - 0.055)

# -----------------------------------------------------------------------------
# Backen
# -----------------------------------------------------------------------------
results = {}
gr = data['groundRect']
for gname, items in groups.items():
    t1 = time.time()
    obs = [o for o, _ in items]
    area = sum(tri_area(o) for o in obs)
    if gname in RES_OVERRIDE:
        res = RES_OVERRIDE[gname]
    elif gname == '__ground':
        res = MAXRES
    else:
        tex = TEXEL * (0.8 if gname.endswith('~floor') else 1.0)
        res = int(min(MAXRES, max(256, pow2(math.sqrt(area) / tex * 1.15))))
    log(f"Gruppe {gname}: {len(obs)} Meshes, {area:.0f} m² -> {res}px")
    unwrap(obs, res, gr if gname == '__ground' else None)
    img = bpy.data.images.new('lm_' + gname, res, res, alpha=True, float_buffer=True)
    bake_image(obs, img, 'DIFFUSE', SAMPLES)
    px = np.empty(res * res * 4, dtype=np.float32); img.pixels.foreach_get(px)
    gi = px.reshape(res, res, 4)[:, :, :3].copy()
    cover = px.reshape(res, res, 4)[:, :, 3].copy()
    # AO
    img_ao = bpy.data.images.new('ao_' + gname, res, res, alpha=True, float_buffer=True)
    try:
        scene.world.light_settings.distance = 1.2
    except Exception:
        pass
    bake_image(obs, img_ao, 'AO', AO_SAMPLES)
    pa = np.empty(res * res * 4, dtype=np.float32); img_ao.pixels.foreach_get(pa)
    ao = pa.reshape(res, res, 4)[:, :, 0].copy()
    gi = denoise(gi, gname)
    ao3 = denoise(np.repeat(ao[:, :, None], 3, axis=2), gname + '_ao')[:, :, 0]
    ao3 = np.clip(ao3, 0.0, 1.0)
    final = gi * (0.55 + 0.45 * ao3)[:, :, None]
    final = np.maximum(final, 0.0)
    np.save(os.path.join(TMP, gname + '_final.npy'), final.astype(np.float16))
    np.save(os.path.join(TMP, gname + '_cover.npy'), (cover > 0.5))
    # UV1 je Mesh (pro Dreiecksecke, Reihenfolge = Indexpuffer)
    uvchunks = []; meshes = {}
    off = 0
    for o, e in items:
        me = o.data
        uv = np.empty(len(me.loops) * 2, dtype=np.float32); me.uv_layers['lm'].data.foreach_get('uv', uv)
        q = np.clip(np.round(uv * 65535.0), 0, 65535).astype('<u2')
        uvchunks.append(q.tobytes())
        meshes[e['key']] = {'offset': off, 'count': int(len(me.loops)), 'vcount': e['vcount'], 'icount': e['icount']}
        off += q.nbytes
    with open(os.path.join(OUT, f'{gname}.uv1.bin'), 'wb') as f:
        f.write(b''.join(uvchunks))
    results[gname] = {'res': res, 'meshes': meshes, 'area': area, 'outdoor': gname in INDOOR_EXCLUDE}
    for im in (img, img_ao): bpy.data.images.remove(im)
    log(f"  fertig in {time.time() - t1:.0f}s")
    json.dump({'partial': True, 'groups': results}, open(os.path.join(OUT, 'lightmaps.partial.json'), 'w'))

# -----------------------------------------------------------------------------
# Belichtung festlegen (innen/außen getrennt) und PNGs schreiben
# -----------------------------------------------------------------------------
def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
prev = {}
mpath = os.path.join(OUT, 'lightmaps.json')
if os.path.exists(mpath):
    try: prev = json.load(open(mpath, encoding='utf-8'))
    except Exception: prev = {}
allg = dict(prev.get('groups', {})); allg.update(results)
ref = {'in': [], 'out': []}
for gname in results:
    f = np.load(os.path.join(TMP, gname + '_final.npy')).astype(np.float32)
    L_ = lum(f); L_ = L_[L_ > 1e-5]
    if L_.size: ref['out' if results[gname]['outdoor'] else 'in'].append(L_[:: max(1, L_.size // 200000)])
exposure = prev.get('exposure', {})
for k in ('in', 'out'):
    if ref[k] and not (KEEP_EXPOSURE and k in exposure):
        v = np.concatenate(ref[k])
        exposure[k] = {'p75': float(np.percentile(v, 75)), 'p995': float(np.percentile(v, 99.5))}
for gname in results:
    k = 'out' if results[gname]['outdoor'] else 'in'
    ex = exposure.get(k) or {'p75': 1.0, 'p995': 4.0}
    f = np.load(os.path.join(TMP, gname + '_final.npy')).astype(np.float32)
    cp = os.path.join(TMP, gname + '_cover.npy')
    f = pushpull(f, np.load(cp) if os.path.exists(cp) else (lum(f) > 1e-6))
    scale = max(ex['p995'], 1e-6) * 1.15            # Kodierbereich: 0..scale
    mul = 1.0 / max(ex['p75'], 1e-6)                # Laufzeit: p75 -> Albedo × 1
    enc = srgb_encode(f / scale)
    rgb8 = np.clip(np.round(enc * 255.0), 0, 255).astype(np.uint8)
    write_png(os.path.join(OUT, f'{gname}.png'), rgb8)
    allg[gname]['scale'] = scale
    allg[gname]['mul'] = mul
    Lg = lum(f); Lg = Lg[Lg > 1e-5]
    allg[gname]['p75'] = float(np.percentile(Lg, 75)) if Lg.size else ex['p75']
    allg[gname]['file'] = f'{gname}.png'
manifest = {'version': 1, 'created': time.strftime('%Y-%m-%d %H:%M'), 'exposure': exposure, 'groups': allg,
            'settings': {'samples': SAMPLES, 'texel': TEXEL, 'maxres': MAXRES, 'device': DEVICE}}
json.dump(manifest, open(mpath, 'w', encoding='utf-8'))
log('Fertig:', len(results), 'Gruppen ->', OUT)
