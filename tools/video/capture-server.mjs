// tools/video/capture-server.mjs — nimmt Einzelbilder (JPEG) und Ton (WAV) aus dem Browser entgegen.
//   node tools/video/capture-server.mjs <Ausgabeordner> [--port=8790]
// Nur lokal erreichbar (127.0.0.1). Die Bilder landen in <Ausgabeordner>/frames/f_00000.jpg …,
// der Ton in <Ausgabeordner>/music.wav. Danach mit ffmpeg zu MP4 zusammenfügen (siehe README.md).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve(process.argv[2] || 'video-out');
const portArg = process.argv.find(a => a.startsWith('--port='));
const port = portArg ? Number(portArg.split('=')[1]) : 8790;
fs.mkdirSync(path.join(out, 'frames'), { recursive: true });

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' };
let frames = 0;

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS); res.end(); return; }
  const u = new URL(req.url, 'http://x');
  if (req.method === 'GET') { res.writeHead(200, { ...CORS, 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true, frames, out })); return; }
  let file = null;
  if (u.pathname === '/frame') {
    const i = Number(u.searchParams.get('i'));
    if (Number.isInteger(i) && i >= 0 && i < 100000) file = path.join(out, 'frames', `f_${String(i).padStart(5, '0')}.jpg`);
  } else if (u.pathname === '/audio') file = path.join(out, 'music.wav');
  if (!file) { res.writeHead(404, CORS); res.end(); return; }
  const chunks = [];
  req.on('data', c => chunks.push(c));
  req.on('end', () => {
    fs.writeFile(file, Buffer.concat(chunks), (e) => {
      if (!e && u.pathname === '/frame') frames++;
      res.writeHead(e ? 500 : 200, CORS); res.end(e ? String(e) : 'ok');
    });
  });
}).listen(port, '127.0.0.1', () => console.log(`Aufnahme-Server läuft: http://127.0.0.1:${port}  →  ${out}`));
