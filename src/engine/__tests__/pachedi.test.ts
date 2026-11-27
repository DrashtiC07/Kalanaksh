import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import { pachediStyle, type PachediMotif } from '../styles/pachedi';

describe('Mata ni Pachedi seamless tile engine', () => {
  const motifs: PachediMotif[] = ['shrine-canopy', 'sacred-jaal', 'border-frieze'];

  it('renders valid SVG and CSS for all motifs', () => {
    const palette = pachediStyle.presets[0];
    for (const motif of motifs) {
      const { tile, size } = pachediStyle.render(
        { ...getDefaultOptions(pachediStyle), motif },
        palette,
      );
      expect(size).toBeGreaterThan(0);
      expect(tile).toContain(`<rect width="${size}" height="${size}"`);
      expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
      expect(tileToCss(tile, size)).toContain('background-repeat: repeat;');
    }
  });

  it('contains ground rect as first element', () => {
    const palette = pachediStyle.presets[2];
    const { tile, size } = pachediStyle.render(getDefaultOptions(pachediStyle), palette);
    expect(tile.startsWith(`<rect width="${size}" height="${size}" fill="${palette.ground}"/>`)).toBe(true);
  });
});
