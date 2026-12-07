import { describe, expect, it } from 'vitest';
import packageJson from '../../../package.json';
import { PATTERN_STYLES, genSnippet, getDefaultOptions } from '../index';

describe('usage snippets', () => {
  const exports = packageJson.exports as Record<string, unknown>;
  for (const style of PATTERN_STYLES) {
    for (const tab of ['react', 'vue', 'svelte', 'js'] as const) {
      it(`${style.id} ${tab} references an exported entry`, () => {
        const palette = (style.lockedPalettes ?? style.presets)[0];
        const params = getDefaultOptions(style);
        const { tile, size } = style.render(params, palette);
        const snippet = genSnippet(tab, style.id, tile, size, params, palette, params);
        const path = snippet.match(/from "kalanaksh\/(.*?)"/)?.[1];
        expect(path && exports[`./${path}`]).toBeTruthy();
        expect(snippet).not.toContain('data:image');
        expect(snippet).not.toMatch(/npm (?:i|install)|pnpm add|yarn add|bun add/);
        expect(snippet.trimStart().startsWith(tab === 'vue' || tab === 'svelte' ? '<script' : 'import ')).toBe(true);
        expect(snippet).toContain(style.id);
        if (tab !== 'js') {
          expect(snippet).toContain(`craft="${style.id}"`);
          expect(snippet).not.toContain(`style="${style.id}"`);
        }
      });
    }
  }
});
