import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import { mashruStyle, type MashruVariant } from '../styles/mashru';

describe('Mashru seamless tile engine', () => {
  const variants: MashruVariant[] = ['stripe', 'ikat-stripe', 'panel'];

  it('renders valid SVG and CSS for all variants', () => {
    const palette = mashruStyle.presets[0];
    for (const variant of variants) {
      const { tile, size } = mashruStyle.render(
        { ...getDefaultOptions(mashruStyle), variant },
        palette,
      );
      expect(size).toBeGreaterThan(0);
      expect(tile).toContain(`<rect width="${size}" height="${size}"`);
      expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
      expect(tileToCss(tile, size)).toContain('background-repeat: repeat;');
    }
  });

  it('stripe count control changes output', () => {
    const palette = mashruStyle.presets[1];
    const r3 = mashruStyle.render({ variant: 'stripe', stripeCount: 3 }, palette);
    const r9 = mashruStyle.render({ variant: 'stripe', stripeCount: 9 }, palette);
    expect(r3.tile).not.toBe(r9.tile);
  });
});
