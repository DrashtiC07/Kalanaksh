import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import {
  patolaStyle,
  type PatolaMotifFamily,
  type PatolaMotifSlot,
} from '../styles/patola';

describe('Patola seamless tile engine', () => {
  const families: PatolaMotifFamily[] = [
    'chhabdi',
    'paan',
    'phulwadi',
    'ratan-chowk',
    'navratna',
  ];
  const slots: PatolaMotifSlot[] = ['none', 'flower', 'bird', 'elephant'];

  it('renders valid SVG and CSS across all motif families and slots', () => {
    const palette = patolaStyle.presets[0];
    for (const motifFamily of families) {
      for (const motifSlot of slots) {
        const opts = {
          ...getDefaultOptions(patolaStyle),
          motifFamily,
          motifSlot,
        };
        const { tile, size } = patolaStyle.render(opts, palette);
        expect(size).toBeGreaterThan(0);
        expect(tile).toContain(`<rect width="${size}" height="${size}"`);
        expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
        expect(tileToCss(tile, size)).toContain('background-repeat: repeat;');
      }
    }
  });

  it('places matching corner intersection dots on all four tile boundaries', () => {
    const palette = patolaStyle.presets[0];
    const { tile, size } = patolaStyle.render(
      { motifFamily: 'chhabdi', motifSlot: 'flower', latticeSize: 68 },
      palette,
    );

    const corners = [
      [0, 0],
      [size, 0],
      [0, size],
      [size, size],
    ];
    for (const [cx, cy] of corners) {
      expect(tile).toContain(`<circle cx="${cx}" cy="${cy}"`);
    }
  });
});
