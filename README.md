# Taana Baana

Seamless geometric SVG & CSS patterns inspired by Gujarat's textile crafts. Pick a craft style, tune its geometry and colours, preview it as a tile, wallpaper, website hero, or cloth layout, and copy CSS / React / Vue / JS snippets or download SVG & PNG files.

> **Important:** Taana Baana creates simple geometric patterns *inspired by* Gujarat's crafts. It is not a handmade textile and never claims to produce authentic or traditional craftwork.

---

## Install the engine (`npm i taana-baana`)

The pattern engine (`src/engine/`) is zero-dependency pure TypeScript:

```bash
npm i taana-baana
```

```ts
import { bandhaniStyle, tileToCss, tileToSvg } from "taana-baana";

const { tile, size } = bandhaniStyle.render(
  { clusterType: "chaubundi", layout: "half-drop", dotSize: 3.5, spacing: 56 },
  bandhaniStyle.presets[0],
);

const css = tileToCss(tile, size);
const svg = tileToSvg(tile, size);
```

---

## Five included styles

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

| Path | What it is |
| :--- | :--- |
| `src/engine/` | Pure TypeScript pattern styles, export helpers, and Vitest seamless-tiling tests |
| `src/components/` | React UI (`HomeView`, `StudioLayout`, `CraftCard`, `CreditsView`, `Header`) |
| `src/styles/` | Light & dark theme CSS tokens and responsive layout |
| `vite.lib.config.ts` | Library build config (`dist-lib/`) for `npm i taana-baana` |
| `.github/workflows/deploy.yml` | GitHub Actions workflow for GitHub Pages |

---

## Run locally (Node 22+)

```bash
npm install
npm run dev
```

| Script | What it does |
| :--- | :--- |
| `npm run dev` | Start local Vite dev server |
| `npm test` | Run Vitest seamless-tiling tests |
| `npm run build` | Type-check (`tsc`) and build the web app into `dist/` |
| `npm run build:lib` | Build the zero-dependency `taana-baana` npm library into `dist-lib/` |

---

## How to add a new style

1. Create `src/engine/styles/my-style.ts` implementing `PatternStyle` from `src/engine/types.ts`.
2. Keep `render(opts, palette)` pure (no `document` or `window`) and ensure shapes near any edge wrap onto the opposite edge.
3. Include accurate `craft` metadata (`craftName`, `region`, `community`, `giStatus`, `howMade`, `sources`).
4. Register the style in `PATTERN_STYLES` in `src/engine/index.ts`.
5. Add a seamless-tiling test in `src/engine/__tests__/my-style.test.ts` and run `npm test`.

---

## License

MIT — see [LICENSE](./LICENSE).
