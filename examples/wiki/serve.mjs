import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(process.cwd());
const scriptDir = resolve(fileURLToPath(new URL('.', import.meta.url)));
const cssDist = resolve(scriptDir, '../../dist');
const port = Number(process.env.PORT ?? 2747);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
};

createServer((req, res) => {
  const path = (req.url ?? '/').split('?')[0];
  const file = path.startsWith('/@brishstack/css/')
    ? resolve(cssDist, path.slice('/@brishstack/css/'.length))
    : resolve(root, path === '/' ? 'index.html' : path.slice(1));
  const allowed = file.startsWith(root) || file.startsWith(cssDist);
  if (!allowed || !existsSync(file)) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(port, () => console.log(`No-build example running at http://localhost:${port}/`));
