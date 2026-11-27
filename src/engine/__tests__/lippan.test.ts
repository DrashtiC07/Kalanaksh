import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import { lippanStyle, type LippanMotif } from '../styles/lippan';

describe('Lippan seamless tile engine', () => {
  const motifs: LippanMotif[] = ['abhla-diamond', 'kutch-arch'];

  it('renders valid SVG and CSS across motifs', () => {
    const palette = lippanStyle.presets[0];
    for (const motif of motifs) {
      const { tile, size } = lippanStyle.render(
        { ...getDefaultOptions(lippanStyle), motif },
        palette,
      );
      expect(size).toBeGreaterThan(0);
      expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
      expect(tileToCss(tile, size)).toContain('background-repeat: repeat;');
    }
  });

  it('wraps corner mirror inlays symmetrically on all four corners', () => {
    const { tile, size } = lippanStyle.render(
      { motif: 'abhla-diamond', scale: 80 },
      lippanStyle.presets[0],
    );
    for (const [cx, cy] of [
      [0, 0],
      [size, 0],
      [0, size],
      [size, size],
    ]) {
      expect(tile).toContain(`<circle cx="${cx}" cy="${cy}"`);
    }
  });
});
