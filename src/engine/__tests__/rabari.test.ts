import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import { rabariStyle, type RabariMotif } from '../styles/rabari';

describe('Rabari seamless tile engine', () => {
  const motifs: RabariMotif[] = ['chevron', 'diamond', 'triangle-row', 'petal'];

  it('renders valid SVG and CSS for all motifs', () => {
    const palette = rabariStyle.presets[0];
    for (const motif of motifs) {
      const { tile, size } = rabariStyle.render(
        { ...getDefaultOptions(rabariStyle), motif },
        palette,
      );
      expect(size).toBeGreaterThan(0);
      expect(tile).toContain(`<rect width="${size}" height="${size}"`);
      expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
      expect(tileToCss(tile, size)).toContain('background-repeat: repeat;');
    }
  });

  it('contains ground rect as first element', () => {
    const palette = rabariStyle.presets[1];
    const { tile, size } = rabariStyle.render(getDefaultOptions(rabariStyle), palette);
    expect(tile.startsWith(`<rect width="${size}" height="${size}" fill="${palette.ground}"/>`)).toBe(true);
  });
});
