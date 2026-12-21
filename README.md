# Kalanaksh Studio

[Live demo](https://kalanaksh.vercel.app) | [GitHub](https://github.com/DrashtiC07/Kalanaksh) | [![npm version](https://img.shields.io/npm/v/kalanaksh)](https://www.npmjs.com/package/kalanaksh) [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE) ![ESM entry: 0.72 kB gzip](https://img.shields.io/badge/ESM%20entry-0.72%20kB%20gzip-blue)

```sh
npm i kalanaksh
pnpm add kalanaksh
yarn add kalanaksh
bun add kalanaksh
```
```js
import { patternCss } from 'kalanaksh/css';
const css = patternCss('bandhani');
document.querySelector('.hero').style.cssText = css;
```

> Unpublished: install from a local package build until the package is available on npm. ESM only; Node 22.12+.

Deployment metadata uses the URL in `site.config.json`; set `VITE_SITE_URL` to override it when building.

For theme colors, `patternSvg('bandhani', { palette: 'css-vars' })` returns SVG markup intended to be inserted inline. Set `--kalanaksh-ground`, `--kalanaksh-main`, and `--kalanaksh-accent` on its container; preset colors are the fallbacks. SVG inside a data URI cannot inherit page variables, so `patternCss` continues to use fixed colors.

`fromBrand('#8d293b')` derives a high-contrast palette. `import { crafts } from 'kalanaksh/crafts'` loads craft metadata without generators.

| Built file | gzip size | Note |
| --- | ---: | --- |
| Root entry | 0.73 kB | Entry file only; shared chunks excluded |
| Individual styles | 1.10–2.23 kB | Per file; shared chunks excluded |
| Craft metadata | 1.68 kB | No generators |

## Recipes

### Using Kalanaksh? Add a credit

```html
<a href="https://kalanaksh.vercel.app/"><img src="https://kalanaksh.vercel.app/badge-light.svg" alt="Patterns by Kalanaksh" width="176" height="28"></a>
```

Use `badge-dark.svg` for dark backgrounds.

Use `patternCss('ajrakh', { palette: 'kutch-indigo-madder', variables: true })` on a hero, or apply the result to a card element. Increase `scale` for a wallpaper repeat; swap palette IDs for dark mode. Palette variables include `--kalanaksh-ground`, `--kalanaksh-main`, and `--kalanaksh-accent`.

For Tailwind CSS v3, add the plugin to `tailwind.config.js`:

```js
import kalanaksh from 'kalanaksh/tailwind';
export default { content: ['./src/**/*.{html,js,jsx,ts,tsx}'], plugins: [kalanaksh] };
```

For Tailwind CSS v4, add `@plugin "kalanaksh/tailwind";` to your CSS. For a card or wallpaper, apply `patternCss('ajrakh')` to the element's inline style; use `scale` to adjust the repeat.

Framework adapters: `import { Pattern } from 'kalanaksh/react'` or `'kalanaksh/vue'`; Svelte uses `import Pattern from 'kalanaksh/svelte'`. Render with `craft="bandhani"`.

Use `class="bg-kalanaksh-bandhani"` on an element with dimensions. Generated utility classes use each pattern's default palette.

## Attribution

Patterns are digital interpretations inspired by Gujarat's living craft traditions; see the Credits page for communities and sources.

<!-- Demo GIF placeholder -->

Seamless geometric SVG & CSS patterns inspired by Gujarat's textile crafts. Pick a craft style, tune its geometry and colours, preview it as a tile, wallpaper, website hero, or cloth layout, and copy CSS / React / Vue / JS snippets or download SVG & PNG files.

> **Important:** Kalanaksh Studio creates simple geometric patterns *inspired by* Gujarat's crafts. It is not a handmade textile and never claims to produce authentic or traditional craftwork.

---

## Install the engine

The package is not published yet; use a local build until it is available on npm.

The pattern engine (`src/engine/`) is zero-dependency pure TypeScript.

ESM only, Node 22.12+.

For React, import the adapter as an ES module:

```tsx
import { Pattern } from 'kalanaksh/react';

<Pattern craft="ajrakh" style={{ height: 120 }} />
```

```ts
import { bandhaniStyle, tileToCss, tileToSvg } from "kalanaksh";

const { tile, size } = bandhaniStyle.render(
  { clusterType: "chaubundi", layout: "half-drop", dotSize: 3.5, spacing: 56 },
  bandhaniStyle.presets[0],
);

const css = tileToCss(tile, size);
const svg = tileToSvg(tile, size);
```

---

## Included styles

The studio includes 24 styles. The examples below show five of the available generators.

1. **Bandhani** (`bandhaniStyle`) — Dot clusters (`Ekdali`, `Trikunti`, `Chaubundi`, `Satbundi`) with `Grid`, `Half-drop`, and `Gharchola grid` layouts.
2. **Patola** (`patolaStyle`) — Double-ikat inspired diamond lattice (`Chhabdi`, `Paan`, `Phulwadi`, `Ratan Chowk`, `Navratna`) with alternating geometric motif slots.
3. **Ajrakh** (`ajrakhStyle`) — Kutch resist-print inspired tile (`Eight-point star`, `Trefoil`, `Jaal`, `Floral corners`) with locked indigo/madder/black/cream palettes and Cloth preview.
4. **Sodagari** (`sodagariStyle`) — Layered floral *jaal* (`1–3` block layers) with optional `<= 1px` hand-printed shift toggle.
5. **Sujani** (`sujaniStyle`) — Bharuch quilt-weave inspired interlocking geometry with dashed stitch strokes.

---

## Ethics & representation rules

- Always say **"inspired by [craft]"**—never "authentic" or "genuine".
- Never generate deities, religious figures, sacred textile imagery (e.g. Mata ni Pachedi), or human figures.
- All geometry is original code; never trace artisan photos or copyrighted designs.
- Never invent facts, community names, GI status, or URLs—mark unverified items with `TODO(verify)`.
- No analytics, trackers, or external network calls.

---

## What's in this repo

Start in the project root with `npm run dev`. Archive, Studio, Letters and Credits share one app, one package manifest and one dependency installation.

| To change | Start here |
| --- | --- |
| Navigation, routing and page metadata | `src/App.tsx`, `src/components/Header.tsx`, `src/siteMetadata.ts`, `site.config.json` |
| Archive and installation examples | `src/features/archive/` |
| Pattern controls, library, mockups and image exports | `src/features/studio/` |
| Letter editor, stationery, sharing and keepsakes | `src/features/letters/` |
| Craft stories and attribution | `src/features/credits/` |
| Shared UI and non-visual helpers | `src/components/` and `src/shared/` |
| Theme, layout and responsive styles | `src/styles/` and CSS beside each feature |
| Craft generators, colourways and library APIs | `src/engine/` and `src/engine/styles/` |
| Public images, icons, fonts and licences | `public/` |
| Website tests and engine tests | `src/tests/` and `src/engine/__tests__/` |
| Pack exporter, metadata generation and size checks | `scripts/` |
| Integration samples and optional services | `examples/` and `docs/` |
| CI and release configuration | `.github/workflows/ci.yml` and `.github/workflows/release.yml` |

The website builds into `dist/`. The npm library builds into `dist-lib/`. Both are generated. Edit source files and rebuild. The library entry configuration lives in `vite.lib.config.ts`.

Scheduled email is inactive. Its handler and tests live under `src/features/letters/server/`. The postcard helpers under `src/tests/legacy-postcard/` support regression tests only.

---

## Run locally (Node 22+)

```bash
npm install
npm run dev
```

| Script | What it does |
| :--- | :--- |
| `npm run dev` | Start local Vite dev server |
| `npm test` | Run all Vitest suites |
| `npm run build` | Type-check (`tsc`) and build the web app into `dist/` |
| `npm run build:lib` | Build the zero-dependency `kalanaksh` npm library into `dist-lib/` |

---

## How to add a new style

1. Create `src/engine/styles/my-style.ts` implementing `PatternStyle` from `src/engine/types.ts`.
2. Keep `render(opts, palette)` pure (no `document` or `window`) and ensure shapes near any edge wrap onto the opposite edge.
3. Include accurate `craft` metadata (`craftName`, `region`, `community`, `giStatus`, `howMade`, `sources`).
4. Register the style in `PATTERN_STYLES` in `src/engine/index.ts` and the lazy loader in `src/shared/craftCatalog.ts`. Update `src/engine/crafts.ts` and run `npm run gen:routes` to refresh the Credits data.
5. Add a seamless-tiling test in `src/engine/__tests__/my-style.test.ts` and run `npm test`.

---

## License

MIT — see [LICENSE](./LICENSE).

## Notes

Code is MIT licensed. The footer illustrations on the demo site are not part of the library and are provided as-is.
