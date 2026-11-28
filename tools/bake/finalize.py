# =============================================================================
# tools/bake/finalize.py — schreibt die Lightmap-PNGs aus den gespeicherten Bake-Daten (*.npy)
# neu, ohne neu zu backen: Push-Pull-Füllung leerer Texel (keine dunklen Ränder in Mipmaps),
# optional Verkleinerung (--res gruppe:2048). Nutzt Skalierung/Belichtung aus lightmaps.json.
#   blender -b --factory-startup --python tools/bake/finalize.py -- <outdir> <tmpdir1;tmpdir2> [--skip a,b] [--res g:2048]
# =============================================================================
import sys, os, json, struct, zlib
import numpy as np

argv = sys.argv[sys.argv.index('--') + 1:]
OUT = argv[0]; TMPS = argv[1].split(';')
def opt(n, d=None):
    return argv[argv.index(n) + 1] if n in argv else d
SKIP = set((opt('--skip') or '').split(',')) - {''}
RES = {k: int(v) for k, v in (x.split(':') for x in (opt('--res') or '').split(',') if ':' in x)}

def lum(a): return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
def pushpull(img, mask):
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
def write_png(path, rgb8):
    h, w, _ = rgb8.shape
    raw = b''.join(b'\x00' + rgb8[y].tobytes() for y in range(h))
    def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 6)) + chunk(b'IEND', b''))

man = json.load(open(os.path.join(OUT, 'lightmaps.json'), encoding='utf-8'))
done = []
for g, info in man['groups'].items():
    if g in SKIP or 'scale' not in info: continue
    src = next((os.path.join(t, g + '_final.npy') for t in TMPS if os.path.exists(os.path.join(t, g + '_final.npy'))), None)
    if not src: print('FEHLT', g); continue
    f = np.load(src).astype(np.float32)
    cp = src.replace('_final.npy', '_cover.npy')
    mask = np.load(cp) if os.path.exists(cp) else (lum(f) > 1e-6)
    f = pushpull(f, mask)
    r = RES.get(g)
    if r and f.shape[0] > r:
        k = f.shape[0] // r
        f = f.reshape(r, k, r, k, 3).mean((1, 3))
        info['res'] = r
    enc = srgb_encode(f / info['scale'])
    write_png(os.path.join(OUT, g + '.png'), np.clip(np.round(enc * 255.0), 0, 255).astype(np.uint8))
    info['file'] = g + '.png'
    done.append(g)
json.dump(man, open(os.path.join(OUT, 'lightmaps.json'), 'w', encoding='utf-8'))
print('FINALIZED', len(done), ','.join(done))
