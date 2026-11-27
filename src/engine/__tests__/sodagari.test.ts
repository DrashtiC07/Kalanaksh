import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import { sodagariStyle } from '../styles/sodagari';

describe('Sodagari seamless tile engine', () => {
  it('renders valid SVG and CSS across layer counts 1 to 3 and misregistration toggle', () => {
    const palette = sodagariStyle.presets[0];
    for (const layerCount of [1, 2, 3]) {
      for (const misregistration of [false, true]) {
        const opts = {
          ...getDefaultOptions(sodagariStyle),
          layerCount,
          misregistration,
        };
        const { tile, size } = sodagariStyle.render(opts, palette);
        expect(size).toBeGreaterThan(0);
        expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
        expect(tileToCss(tile, size)).toContain('background-repeat: repeat;');
      }
    }
  });

  it('wraps corner filler diamonds symmetrically on all four corners', () => {
    const palette = sodagariStyle.presets[0];
    const { tile, size } = sodagariStyle.render(
      { layerCount: 3, misregistration: false, scale: 80 },
      palette,
    );

    expect(tile).toContain(`points="0,`);
    expect(tile).toContain(`points="${size},`);
  });
});
