// Local server for trying the app on your computer: serves public/ and runs the api/ functions.
// Run with: npm run dev   (or npm run practice to fake emails and texts in this window)
import http from 'node:http';
import { readFile, existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

// Load .env if there is one (KEY=value lines)
if (existsSync(join(root, '.env'))) {
  for (const line of readFileSync(join(root, '.env'), 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

await import('./build.js');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };
const routes = {};

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const api = url.pathname.match(/^\/api\/([a-z-]+)$/);
  if (api) {
    try {
      routes[api[1]] ||= (await import(`./api/${api[1]}.js`)).default;
      return routes[api[1]](req, res);
    } catch {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end('{"error":"Not found"}');
    }
  }
  const path = normalize(url.pathname === '/' ? '/index.html' : url.pathname).replace(/^(\.\.[/\\])+/, '');
  readFile(join(root, 'public', path), (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(Number(process.env.PORT) || 3000, '127.0.0.1', function () {
  const mode = process.env.DEV_DRY_RUN === '1' ? ' (practice mode: emails and texts print here instead of sending)' : '';
  console.log(`Between Sessions running at http://localhost:${this.address().port}${mode}`);
});
