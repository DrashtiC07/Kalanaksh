import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import { tangaliyaStyle } from '../styles/tangaliya';

describe('Tangaliya seamless tile engine', () => {
  it('renders valid SVG and CSS across dana densities', () => {
    const palette = tangaliyaStyle.presets[0];
    for (const danaDensity of [3, 4, 5]) {
      const { tile, size } = tangaliyaStyle.render(
        { ...getDefaultOptions(tangaliyaStyle), danaDensity },
        palette,
      );
      expect(size).toBeGreaterThan(0);
      expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
      expect(tileToCss(tile, size)).toContain('background-repeat: repeat;');
    }
  });

  it('wraps corner dana dots symmetrically on all four corners', () => {
    const { tile, size } = tangaliyaStyle.render(
      { danaDensity: 4, scale: 80 },
      tangaliyaStyle.presets[0],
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
