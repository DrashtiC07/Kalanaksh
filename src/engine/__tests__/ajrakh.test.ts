import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import { ajrakhStyle, type AjrakhMotif } from '../styles/ajrakh';

describe('Ajrakh seamless tile engine', () => {
  const motifs: AjrakhMotif[] = ['star', 'trefoil', 'jaal', 'floral'];

  it('renders valid SVG and CSS for all motifs and locks palettes', () => {
    expect(ajrakhStyle.lockedPalettes).toBeDefined();
    expect(ajrakhStyle.lockedPalettes?.length).toBeGreaterThanOrEqual(4);

    const palette = ajrakhStyle.presets[0];
    for (const motif of motifs) {
      const opts = {
        ...getDefaultOptions(ajrakhStyle),
        motif,
      };
      const { tile, size } = ajrakhStyle.render(opts, palette);
      expect(size).toBeGreaterThan(0);
      expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
      expect(tileToCss(tile, size)).toContain(`background-size: ${size}px ${size}px;`);
    }
  });

  it('matches corner medallions symmetrically on all four edges', () => {
    const palette = ajrakhStyle.presets[0];
    const { tile, size } = ajrakhStyle.render({ motif: 'star', scale: 80 }, palette);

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
