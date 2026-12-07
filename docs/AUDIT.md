# Product audit

| Severity | File | Issue | Fix / status |
| --- | --- | --- | --- |
| High | `src/engine/export.ts`, `package.json` | Generated snippets referenced unavailable framework components. | Adapters and subpaths implemented. Local React and Vue server rendering and Svelte compilation passed; packed consumer verification remains incomplete. |
| High | `src/engine/styles/` | GI badges were applied beyond the requested scope. | Done. Labels restricted to the requested verified craft categories; Bhujodi remains unverified. |
| Medium | `src/engine/styles/` | Style summaries did not consistently identify their inspiration. | Done. Summaries start with “Inspired by”. |
| Medium | `src/components/CreditsView.tsx` | Footer illustration attribution was missing. | Done. Added AI artwork attribution and interpretation statement. |
| Medium | `src/components/StudioLayout.tsx` | Framework tabs lacked arrow-key roving focus. | Done. Added ARIA tabs with arrow, Home and End navigation. |
| Medium | `src/styles/` | Styles contain overlapping rules; full 24-style light/dark contrast and target audit is outstanding. | Not done. Consolidate tokens and verify in browser. |
| Medium | `src/components/` | Motion transitions, shared dropdown, and responsive product upgrade requested. | Not done. |
| Medium | `src/engine/__tests__/` | Requested snippet, SVG, contrast and complete tiling coverage is missing. | Not done. Add regression and browser smoke tests. |
| Medium | `README.md`, `package.json` | Requested framework APIs and per-style exports are not implemented. | Not done. Avoid documenting them as available. |
| Info | `index.html` | CSP meta is present. | Review against all new features. |
| Info | `src/components/StudioLayout.tsx` | Palette storage accesses are guarded. | Done. |
| Info | `src/components/` | Existing external links use `noopener noreferrer`. | Recheck after changes. |
| Info | `package.json` | `sideEffects` is false. | Per-style tree-shaking and package sizes remain unverified. |
| Info | `dist/` | Initial entry is 80.42 kB gzip; Studio chunk 5.26 kB; styles are lazy chunks. | Motion bundle, throttled opening time, CLS, INP and Lighthouse not measured. |
| Info | `src/engine/` | Human/deity generation and all metadata still need a complete ethics audit. | Not done. |
| Info | Dependencies | Current npm audit and external request audit were not run. | Not done. |

## Verification

- ESM-only package with `craft` framework props. Type audit reports Node16 ESM and bundler resolution passing; Node10 resolution and CommonJS require are unsupported.

- Done: TypeScript check, production build, library build, 25 existing tests.
- Not done: requested new tests, Playwright, axe, npm pack, npm audit, Lighthouse and browser measurements.
