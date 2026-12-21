import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import doomsdayTrailer from './api/doomsday-trailer.js';

const pages = ['index', 'movies', 'movie-details', 'booking', 'checkout', 'ticket'];

const notices = {
  'CREDITS.md': 'CREDITS.md',
  'licenses/Cinzel-OFL.txt': 'assets/fonts/Cinzel-OFL.txt',
  'licenses/DM-Sans-OFL.txt': 'assets/fonts/DM-Sans-OFL.txt',
  'licenses/Oswald-OFL.txt': 'assets/fonts/Oswald-OFL.txt',
  'licenses/Three-MIT.txt': 'node_modules/three/LICENSE',
  'licenses/Lucide-ISC.txt': 'node_modules/lucide/LICENSE',
  'licenses/QRCode-MIT.txt': 'node_modules/qrcode/license',
};

function mountTrailerApi(server) {
  server.middlewares.use('/api/doomsday-trailer', doomsdayTrailer);
}

export default defineConfig({
  plugins: [
    {
      name: 'local-trailer-api',
      configureServer: mountTrailerApi,
      configurePreviewServer: mountTrailerApi,
    },
    {
      name: 'asset-license-notices',
      apply: 'build',
      generateBundle() {
        for (const [fileName, path] of Object.entries(notices)) {
          const source = readFileSync(resolve(import.meta.dirname, path));
          this.emitFile({ type: 'asset', fileName, source });
        }
      },
    },
  ],
  base: './',
  build: {
    rollupOptions: {
      // Keep Three's stable runtime cacheable across UI and auditorium edits.
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core';
          if (id.endsWith('/three/build/three.module.js')) return 'three-webgl';
        },
      },
      input: Object.fromEntries(pages.map((page) => [page, resolve(import.meta.dirname, `${page}.html`)])),
    },
  },
});
