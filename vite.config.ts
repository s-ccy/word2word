import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { DICTIONARIES, dictionaryUrl, dictionarySourceFile } from './src/services/dictionaryCatalog.js';

// Serves every dictionary listed in DICTIONARIES from the project root, without copying it.
function serveRootDictionaries(): Plugin {
  return {
    name: 'serve-root-dictionaries',
    configureServer(server) {
      for (const { file } of DICTIONARIES) {
        server.middlewares.use(dictionaryUrl(file, server.config.base), (_req, res) => {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          res.end(readFileSync(resolve(import.meta.dirname, dictionarySourceFile(file))));
        });
      }
    },
    generateBundle() {
      for (const { file } of DICTIONARIES) {
        this.emitFile({
          type: 'asset',
          fileName: file,
          source: readFileSync(resolve(import.meta.dirname, dictionarySourceFile(file))),
        });
      }
    },
  };
}

export default defineConfig({
  base: '/word2word/',
  plugins: [react(), serveRootDictionaries()],
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // Running files one at a time avoids worker start-up timeouts on slower machines.
    fileParallelism: false,
  },
});

