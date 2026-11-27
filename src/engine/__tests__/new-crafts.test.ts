import { describe, expect, it } from 'vitest';
import {
  batikStyle,
  getDefaultOptions,
  jatStyle,
  khadiStyle,
  motiStyle,
  soofStyle,
  tileToCss,
  tileToSvg,
  zariStyle,
} from '../index';

describe('Extended Gujarati heritage styles (Soof, Zari, Moti, Jat, Khadi, Batik)', () => {
  const styles = [soofStyle, zariStyle, motiStyle, jatStyle, khadiStyle, batikStyle];

  it('renders valid SVG and CSS across all options for each new style', () => {
    for (const style of styles) {
      const palette = style.presets[0];
      const baseOpts = getDefaultOptions(style);
      const selectCtrl = style.controls.find((c) => c.type === 'select');
      const variants =
        selectCtrl && selectCtrl.type === 'select'
          ? selectCtrl.options.map((o) => o.value)
          : ['default'];

      for (const variant of variants) {
        const opts = selectCtrl ? { ...baseOpts, [selectCtrl.key]: variant } : baseOpts;
        const { tile, size } = style.render(opts, palette);
        expect(size).toBeGreaterThan(0);
        expect(tile).toContain(`<rect width="${size}" height="${size}"`);
        expect(tileToSvg(tile, size)).toContain(`viewBox="0 0 ${size} ${size}"`);
        expect(tileToCss(tile, size)).toContain('background-repeat: repeat;');
      }
    }
  });
});
