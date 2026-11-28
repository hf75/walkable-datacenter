// tools/serve.mjs — kleiner Webserver ohne Abhängigkeiten
//   node tools/serve.mjs [--open]   -> http://localhost:8765 (oder nächster freier Port)
//   node tools/serve.mjs --https    -> zusätzlich https://<IP>:8443 (für Meta Quest 3 im WLAN)
// Für HTTPS werden tools/cert/key.pem + cert.pem benötigt (siehe tools/make-cert.ps1).
import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.md': 'text/markdown; charset=utf-8',
  '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};

function handler(req, res) {
  try {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    const file = path.resolve(root, '.' + p);
    if (!file.startsWith(root)) { res.writeHead(403); res.end('403'); return; }
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('404 ' + p); return; }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
        'Cross-Origin-Opener-Policy': 'same-origin',
      });
      fs.createReadStream(file).pipe(res);
    });
  } catch (e) { res.writeHead(500); res.end(String(e)); }
}

// Prüft, ob auf 127.0.0.1:port schon ein anderes Programm antwortet (auch wenn es nur lokal lauscht).
function answers(port) {
  return new Promise((resolve) => {
    const sock = net.connect({ host: '127.0.0.1', port });
    const done = (v) => { sock.destroy(); resolve(v); };
    sock.setTimeout(400, () => done(false));
    sock.once('connect', () => done(true));
    sock.once('error', () => done(false));
  });
}
// Startet auf dem gewünschten Port; ist er belegt, wird automatisch der nächste freie genommen.
async function listen(server, port, tries = 20) {
  for (let p = port; p < port + tries; p++) {
    if (await answers(p)) { console.log(`Port ${p} ist schon belegt – versuche ${p + 1} …`); continue; }
    const ok = await new Promise((resolve) => {
      server.once('error', () => resolve(false));
      server.listen(p, () => resolve(true));
    });
    if (ok) return p;
    console.log(`Port ${p} ist schon belegt – versuche ${p + 1} …`);
  }
  throw new Error('Kein freier Port gefunden.');
}

const port = await listen(http.createServer(handler), Number(process.env.PORT || 8765));
const url = `http://localhost:${port}`;
console.log(`HTTP:  ${url}`);
console.log('Dieses Fenster offen lassen, solange das Rechenzentrum genutzt wird (beenden mit Strg+C).');
if (process.argv.includes('--open')) {
  const { exec } = await import('node:child_process');
  const cmd = process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd);
}

if (process.argv.includes('--https')) {
  const keyF = path.join(root, 'tools', 'cert', 'key.pem'), certF = path.join(root, 'tools', 'cert', 'cert.pem');
  if (!fs.existsSync(keyF) || !fs.existsSync(certF)) {
    console.log('Kein Zertifikat gefunden. Erst "powershell -File tools/make-cert.ps1" ausführen.');
  } else {
    const sp = await listen(https.createServer({ key: fs.readFileSync(keyF), cert: fs.readFileSync(certF) }, handler), Number(process.env.HTTPS_PORT || 8443));
    // wahrscheinlichste WLAN/LAN-Adresse zuerst (virtuelle Adapter von VMware, Hyper-V, WSL … nach hinten)
    const cands = [];
    for (const [name, list] of Object.entries(os.networkInterfaces())) for (const i of list || []) {
      if (i.family !== 'IPv4' || i.internal) continue;
      const virtual = /vEthernet|VMware|VirtualBox|WSL|Hyper-V|Loopback|Bluetooth|Docker|ZeroTier|Tailscale|VPN|TAP/i.test(name);
      const score = (virtual ? 0 : 4) + (/\.1$/.test(i.address) ? 0 : 2) + (/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address) ? 1 : 0);
      cands.push({ name, address: i.address, score });
    }
    cands.sort((a, b) => b.score - a.score);
    console.log(`HTTPS: https://localhost:${sp}`);
    console.log('');
    if (cands.length) {
      console.log(`  >>> Auf der Quest 3 im Browser öffnen:  https://${cands[0].address}:${sp}   (${cands[0].name})`);
      for (const c of cands.slice(1)) console.log(`      falls das nicht klappt:           https://${c.address}:${sp}   (${c.name})`);
    }
    console.log('');
  }
}
