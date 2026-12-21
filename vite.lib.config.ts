import { resolve } from 'node:path';
import { readdirSync, copyFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { defineConfig } from 'vite';

// Builds the zero-dependency pattern engine for `npm i kalanaksh`.
export default defineConfig({
  publicDir: false,
  plugins: [{
    name: 'copy-svelte-component',
    closeBundle() {
      const component = readFileSync(resolve(import.meta.dirname, 'src/engine/Pattern.svelte'), 'utf8')
        .replace("'./pattern'", "'./pattern.js'")
        .replace("'./types'", "'./types/types'");
      writeFileSync(resolve(import.meta.dirname, 'dist-lib/Pattern.svelte'), component);
      mkdirSync(resolve(import.meta.dirname, 'dist-lib/types'), { recursive: true });
      copyFileSync(resolve(import.meta.dirname, 'src/engine/svelte.d.ts'), resolve(import.meta.dirname, 'dist-lib/types/svelte.d.ts'));
    },
  }],
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    lib: {
      entry: Object.fromEntries([
        ['index', 'index.ts'], ['react', 'react.tsx'], ['vue', 'vue.ts'],
        ['brand', 'brand.ts'], ['css', 'css.ts'], ['svg', 'svg.ts'], ['pattern', 'pattern.ts'], ['tailwind', 'tailwind.ts'], ['crafts', 'crafts.ts'],
        ...readdirSync(resolve(import.meta.dirname, 'src/engine/styles')).filter((name) => name.endsWith('.ts')).map((name) => [`styles/${name.slice(0, -3)}`, `styles/${name}`]),
      ].map(([name, file]) => [name, resolve(import.meta.dirname, 'src/engine', file)])),
      name: 'Kalanaksh',
      fileName: (_format, entryName) => `${entryName}.js`,
      formats: ['es'],
    },
    rolldownOptions: { external: ['react', 'react/jsx-runtime', 'vue'] },
  },
});
