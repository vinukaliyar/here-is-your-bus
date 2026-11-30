// Here Is Your Bus - voice-first pickup coordinator. Zero-dependency Node server.
// HTTP on PORT (default 3000). If certs/key.pem + certs/cert.pem exist (or HTTPS_KEY/HTTPS_CERT
// are set), also serves HTTPS on HTTPS_PORT (default 3443) — phones need HTTPS for the microphone.
const http = require('http'), https = require('https'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000;
const HTTPS_PORT = process.env.HTTPS_PORT || 3443;
const DATA = path.join(__dirname, 'data', 'state.json');
let state = null;
try { state = JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch (e) { state = null; }
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css',
  '.csv': 'text/csv', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon'
};
function handler(req, res) {
  if (req.url === '/api/state' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(state));
  }
  if (req.url === '/api/state' && req.method === 'POST') {
    let b = ''; req.on('data', c => b += c);
    req.on('end', () => {
      try { state = JSON.parse(b); fs.mkdirSync(path.dirname(DATA), { recursive: true }); fs.writeFileSync(DATA, b); } catch (e) {}
      res.writeHead(200); res.end('ok');
    });
    return;
  }
  if (req.url === '/api/reset' && req.method === 'POST') { state = null; try { fs.unlinkSync(DATA); } catch (e) {} res.writeHead(200); return res.end('ok'); }
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  const root = path.join(__dirname, 'public');
  const f = path.join(root, path.normalize(p));
  if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, d) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    const h = { 'Content-Type': types[path.extname(f)] || 'text/plain' };
    if (p === '/sw.js') { h['Cache-Control'] = 'no-cache'; h['Service-Worker-Allowed'] = '/'; }
    res.writeHead(200, h); res.end(d);
  });
}
http.createServer(handler).listen(PORT, () => console.log('Here Is Your Bus running on http://localhost:' + PORT));
const keyPath = process.env.HTTPS_KEY || path.join(__dirname, 'certs', 'key.pem');
const certPath = process.env.HTTPS_CERT || path.join(__dirname, 'certs', 'cert.pem');
if (fs.existsSync(keyPath) && fs.existsSync(certPath)) {
  https.createServer({ key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) }, handler)
    .listen(HTTPS_PORT, () => console.log('HTTPS (for phones on your Wi-Fi) on https://<your-LAN-IP>:' + HTTPS_PORT));
}
