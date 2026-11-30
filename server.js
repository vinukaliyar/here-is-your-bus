// Here Is Your Bus - voice-first pickup coordinator. Zero-dependency Node server.
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, 'data', 'state.json');
let state = null;
try { state = JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch (e) { state = null; }
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.csv': 'text/csv', '.json': 'application/json' };
http.createServer((req, res) => {
  if (req.url === '/api/state' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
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
  let p = req.url.split('?')[0]; if (p === '/') p = '/index.html';
  const f = path.join(__dirname, 'public', path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
  fs.readFile(f, (err, d) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'text/plain' }); res.end(d);
  });
}).listen(PORT, () => console.log('Here Is Your Bus running on http://localhost:' + PORT));
