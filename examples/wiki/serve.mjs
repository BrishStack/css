import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(process.cwd());
const scriptDir = resolve(fileURLToPath(new URL('.', import.meta.url)));
const cssDist = resolve(scriptDir, '../../dist');
const port = Number(process.env.PORT ?? 2747);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function isInside(file, base) {
  return file === base || file.startsWith(base + sep);
}

createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
  const isRuntime = urlPath.startsWith('/@brishstack/css/');
  let file = isRuntime
    ? resolve(cssDist, urlPath.slice('/@brishstack/css/'.length))
    : resolve(root, urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, ''));

  const allowed = isRuntime ? isInside(file, cssDist) : isInside(file, root);
  if (!allowed) {
    res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  if (!isRuntime && existsSync(file) && statSync(file).isDirectory()) {
    file = resolve(file, 'index.html');
  }

  if (!existsSync(file)) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  res.writeHead(200, { 'content-type': TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
}).listen(port, () => {
  console.log(`Field Manual running at http://localhost:${port}/`);
});
