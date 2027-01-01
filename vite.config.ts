import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import {defineConfig} from 'vite';

/** After a build, writes into sw.js the list of every file to keep for offline use. */
function offlinePrecache() {
  return {
    name: 'offline-precache',
    apply: 'build' as const,
    closeBundle() {
      const dist = path.resolve(import.meta.dirname || '.', 'dist');
      const files = (fs.readdirSync(dist, {recursive: true}) as string[])
        .filter((f) => fs.statSync(path.join(dist, f)).isFile() && f !== 'sw.js')
        .sort();
      const hash = crypto.createHash('sha256');
      files.forEach((f) => hash.update(f).update(fs.readFileSync(path.join(dist, f))));
      const sw = path.join(dist, 'sw.js');
      fs.writeFileSync(
        sw,
        fs.readFileSync(sw, 'utf8')
          .replace('__VERSION__', hash.digest('hex').slice(0, 12))
          .replace('__FILES__', JSON.stringify(files.map((f) => '/' + f.split(path.sep).join('/')))),
      );
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), offlinePrecache()],
    server: {host: '0.0.0.0', port: 3000, allowedHosts: true as const},
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname || '.', '.'),
      },
    },
  };
});
