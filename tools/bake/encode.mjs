// =============================================================================
// tools/bake/encode.mjs — wandelt die gebackenen PNG-Lightmaps in KTX2 (UASTC + RDO + Zstd,
// Mipmaps) um und kopiert alles für die App nach <projekt>/bakes/.
//   node tools/bake/encode.mjs <bake-out-dir> <basisu-runner.mjs> [--jobs 8] [--groups a,b]
// Die GPU der Quest 3 dekodiert UASTC direkt als ASTC, Desktop-GPUs als BC7.
// =============================================================================
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [outDir, runner, ...rest] = process.argv.slice(2);
const opt = (n, d) => { const i = rest.indexOf(n); return i >= 0 ? rest[i + 1] : d; };
const JOBS = Number(opt('--jobs', 8));
const only = opt('--groups') ? new Set(opt('--groups').split(',')) : null;
const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const dest = path.join(project, 'bakes');
fs.mkdirSync(dest, { recursive: true });

const mfile = path.join(outDir, 'lightmaps.json');
const man = JSON.parse(fs.readFileSync(mfile, 'utf8'));
const todo = Object.entries(man.groups).filter(([g, i]) => i.file && (!only || only.has(g)));

function encode(g) {
  return new Promise((resolve) => {
    const png = `${g}.png`, ktx = `${g}.ktx2`;
    if (!fs.existsSync(path.join(outDir, png))) { resolve(false); return; }
    const t0 = Date.now();
    const p = spawn(process.execPath, ['--no-warnings', runner, outDir, '-ktx2', '-uastc', '-uastc_level', '2', '-uastc_rdo_l', '2.0',
      '-mipmap', '-mip_srgb', '-srgb', '-ktx2_zstandard_level', '18', '-output_file', ktx, png], { stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d; });
    p.stdout.on('data', () => {});
    p.on('close', (code) => {
      const ok = code === 0 && fs.existsSync(path.join(outDir, ktx));
      console.log(`[encode] ${g}: ${ok ? 'ok' : 'FEHLER ' + code} (${((Date.now() - t0) / 1000).toFixed(0)} s)${ok ? '' : ' ' + err.slice(-200)}`);
      resolve(ok);
    });
  });
}

const queue = todo.map(([g]) => g);
const results = {};
await Promise.all(Array.from({ length: Math.min(JOBS, queue.length) }, async () => {
  while (queue.length) { const g = queue.shift(); results[g] = await encode(g); }
}));

// Manifest für die App: KTX2 bevorzugen, PNG bleibt nur im Arbeitsordner
for (const [g, info] of Object.entries(man.groups)) {
  if (!info.file) continue;
  const ktx = `${g}.ktx2`;
  if (fs.existsSync(path.join(outDir, ktx))) {
    info.file = ktx;
    fs.copyFileSync(path.join(outDir, ktx), path.join(dest, ktx));
  } else if (fs.existsSync(path.join(outDir, `${g}.png`))) {
    fs.copyFileSync(path.join(outDir, `${g}.png`), path.join(dest, `${g}.png`));
  }
  const uv = path.join(outDir, `${g}.uv1.bin`);
  if (fs.existsSync(uv)) fs.copyFileSync(uv, path.join(dest, `${g}.uv1.bin`));
}
fs.writeFileSync(path.join(dest, 'lightmaps.json'), JSON.stringify(man));
const size = fs.readdirSync(dest).reduce((a, f) => a + fs.statSync(path.join(dest, f)).size, 0);
console.log(`[encode] fertig: ${Object.values(results).filter(Boolean).length}/${todo.length} KTX2, bakes/ = ${(size / 1e6).toFixed(1)} MB`);
