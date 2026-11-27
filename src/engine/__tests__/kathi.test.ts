import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import { kathiStyle, type KathiLayout } from '../styles/kathi';

describe('Kathi seamless tile engine', () => {
  const layouts: KathiLayout[] = ['zigzag', 'stepped-square', 'pinwheel'];

  it('renders valid SVG and CSS for all layouts', () => {
    const palette = kathiStyle.presets[0];
    for (const layout of layouts) {
      const { tile, size } = kathiStyle.render(
        { ...getDefaultOptions(kathiStyle), layout },
        palette,
      );
      expect(size).toBeGreaterThan(0);
      expect(tile).toContain(`<rect width="${size}" height="${size}"`);
      expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
      expect(tileToCss(tile, size)).toContain('background-repeat: repeat;');
    }
  });

  it('contains ground rect as first element', () => {
    const palette = kathiStyle.presets[2];
    const { tile, size } = kathiStyle.render(getDefaultOptions(kathiStyle), palette);
    expect(tile.startsWith(`<rect width="${size}" height="${size}" fill="${palette.ground}"/>`)).toBe(true);
  });
});
