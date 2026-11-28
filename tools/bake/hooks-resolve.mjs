import path from 'node:path';
import { pathToFileURL } from 'node:url';
const dir = process.env.RZ_THREE_DIR;
if (!dir) throw new Error('RZ_THREE_DIR ist nicht gesetzt (Pfad zu node_modules/three).');
export async function resolve(specifier, context, next) {
  if (specifier === 'three') return { url: pathToFileURL(path.join(dir, 'build', 'three.module.js')).href, shortCircuit: true };
  if (specifier.startsWith('three/addons/')) return { url: pathToFileURL(path.join(dir, 'examples', 'jsm', specifier.slice('three/addons/'.length))).href, shortCircuit: true };
  return next(specifier, context);
}
