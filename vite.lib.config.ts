import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Builds the zero-dependency pattern engine for `npm i taana-baana`.
export default defineConfig({
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    lib: {
      entry: resolve(__dirname, 'src/engine/index.ts'),
      name: 'TaanaBaana',
      fileName: (format) =>
        format === 'es' ? 'taana-baana.js' : 'taana-baana.cjs',
      formats: ['es', 'cjs'],
    },
  },
});
