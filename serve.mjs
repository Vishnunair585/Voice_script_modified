// Tiny local web server for the built app. Uses only Node itself: no internet, no packages.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname, join, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('./dist', import.meta.url)));
// Saved answers belong to this exact address. Changing the port would hide them.
const PORT = Number(process.env.PORT) || 3000;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
};

const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file = join(ROOT, path === '/' ? 'index.html' : path);
    if (!file.startsWith(ROOT + sep)) throw new Error('outside app folder');
    const body = await readFile(file);
    res.writeHead(200, {'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache'});
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found. Did you run "npm run build"?');
  }
});

server.on('error', (err) => {
  console.log(err.code === 'EADDRINUSE' ? `VoiceScript is already running at http://localhost:${PORT}` : err.message);
});
server.listen(PORT, '0.0.0.0', () => console.log(`VoiceScript running at http://0.0.0.0:${PORT}`));
