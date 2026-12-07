import { describe, expect, it } from 'vitest';
import { PATTERN_STYLES, paletteId, patternCss, patternSvg, renderPattern } from '../index';

describe('pattern API', () => {
  it('renders every style deterministically with each available palette', () => {
    for (const style of PATTERN_STYLES) {
      for (const palette of style.lockedPalettes ?? style.presets) {
        const options = { palette: paletteId(palette.name!) };
        expect(renderPattern(style.id, options)).toEqual(renderPattern(style.id, options));
        expect(patternCss(style.id, options)).toContain('background-repeat: repeat');
        expect(patternSvg(style.id, options)).toMatch(/^<svg xmlns=/);
      }
    }
  });

  it('rejects unknown styles and palettes', () => {
    expect(() => renderPattern('missing')).toThrow();
    expect(() => renderPattern('bandhani', { palette: 'missing' })).toThrow();
  });
});
