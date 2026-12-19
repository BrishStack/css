import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve } from 'node:path';

const root = resolve(process.cwd());
const port = Number(process.env.PORT ?? 2747);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
};

const server = createServer((req, res) => {
  const urlPath = (req.url ?? '/').split('?')[0];
  const relative = urlPath === '/' ? 'index.html' : urlPath.slice(1);
  let file = resolve(root, relative);
  if (existsSync(file) && statSync(file).isDirectory()) {
    file = resolve(file, 'index.html');
  }
  if (!file.startsWith(root) || !existsSync(file)) {
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }
  const type = TYPES[extname(file)] ?? 'application/octet-stream';
  res.writeHead(200, { 'content-type': type });
  res.end(readFileSync(file));
});

server.listen(port, () => {
  console.log(`Relay landing example running at http://localhost:${port}/`);
});
