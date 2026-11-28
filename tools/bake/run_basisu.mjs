// Führt basisu (WASI-Build) mit Node aus: node run_basisu.mjs <workdir> <args...>
import { readFile } from 'node:fs/promises';
import { WASI } from 'node:wasi';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const [workdir, ...args] = process.argv.slice(2);
const wasi = new WASI({ version: 'preview1', args: ['basisu', ...args], env: {}, preopens: { '.': workdir }, returnOnExit: true });
const wasm = await WebAssembly.compile(await readFile(path.join(here, 'basisu_st.wasm')));
const inst = await WebAssembly.instantiate(wasm, wasi.getImportObject());
const code = wasi.start(inst);
process.exit(code ?? 0);
