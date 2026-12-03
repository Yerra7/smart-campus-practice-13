import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize, join } from 'node:path';

const PORT = 5173;
const HOST = '0.0.0.0';
const ROOT = new URL('.', import.meta.url).pathname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8'
};

const ALLOWED = new Set(['/index.html', '/src/app.mjs', '/src/availability.mjs', '/src/room.mjs', '/src/validate.mjs']);

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${HOST}`);
  const path = normalize(url.pathname) === '/' ? '/index.html' : normalize(url.pathname);

  if (!ALLOWED.has(path)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  try {
    const body = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Preview serving on http://${HOST}:${PORT}`);
});
