import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import { roganStyle, type RoganMotif } from '../styles/rogan';

describe('Rogan seamless tile engine', () => {
  const motifs: RoganMotif[] = ['rosette', 'trellis', 'tree-petal', 'border-arch'];

  it('renders valid SVG and CSS for all motifs', () => {
    const palette = roganStyle.presets[0];
    for (const motif of motifs) {
      const { tile, size } = roganStyle.render(
        { ...getDefaultOptions(roganStyle), motif },
        palette,
      );
      expect(size).toBeGreaterThan(0);
      expect(tile).toContain(`<rect width="${size}" height="${size}"`);
      expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
      expect(tileToCss(tile, size)).toContain('background-repeat: repeat;');
    }
  });

  it('contains ground rect as first element', () => {
    const palette = roganStyle.presets[1];
    const { tile, size } = roganStyle.render(getDefaultOptions(roganStyle), palette);
    expect(tile.startsWith(`<rect width="${size}" height="${size}" fill="${palette.ground}"/>`)).toBe(true);
  });
});
