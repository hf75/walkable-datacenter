// Node-Loader-Hooks: leitet 'three' und 'three/addons/...' auf eine lokale three.js-Installation um.
// Pfad über Umgebungsvariable RZ_THREE_DIR (Ordner .../node_modules/three).
import { register } from 'node:module';
register('./hooks-resolve.mjs', import.meta.url);
