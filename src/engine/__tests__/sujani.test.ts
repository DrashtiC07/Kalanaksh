import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import { sujaniStyle, type SujaniTilePattern } from '../styles/sujani';

describe('Sujani seamless tile engine', () => {
  const patterns: SujaniTilePattern[] = ['square', 'diamond-cross'];

  it('renders valid SVG with dashed stitch strokes across patterns', () => {
    const palette = sujaniStyle.presets[0];
    for (const tilePattern of patterns) {
      const opts = {
        ...getDefaultOptions(sujaniStyle),
        tilePattern,
        stitchDensity: 3,
      };
      const { tile, size } = sujaniStyle.render(opts, palette);
      expect(size).toBeGreaterThan(0);
      expect(tile).toContain('stroke-dasharray="3 2.5"');
      expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
      expect(tileToCss(tile, size)).toContain('background-repeat: repeat;');
    }
  });

  it('draws corner stitch knots on all four edges in diamond-cross mode', () => {
    const palette = sujaniStyle.presets[0];
    const { tile, size } = sujaniStyle.render(
      { tilePattern: 'diamond-cross', stitchDensity: 3, scale: 72 },
      palette,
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
