import { describe, expect, it } from 'vitest';
import { patternCss, patternSvg } from '../pattern';
import { tileToSvg, tileToPatternSvg } from '../export';
import { PATTERN_STYLES } from '../index';

describe('untrusted pattern inputs', () => {
  it.each(['"/><script>alert(1)</script>', "');}", 'javascript:alert(1)', 'url(https://evil.test)', 'x'.repeat(10000)])('rejects unsafe palette colors', (color) => {
    expect(() => patternCss('bandhani', { palette: { ground: color, main: '#fff', accent: '#000' } })).toThrow();
  });
  it.each([NaN, Infinity, -1, 1e100])('rejects invalid sizes', (size) => {
    expect(() => tileToSvg('<rect/>', size)).toThrow();
    expect(() => tileToPatternSvg('<rect/>', 10, size, 10)).toThrow();
  });
  it('rejects script markup and invalid numeric parameters', () => {
    expect(() => tileToSvg('<script>alert(1)</script>', 10)).toThrow();
    expect(() => patternSvg('bandhani', { params: { dotSize: NaN } })).toThrow();
  });
  it('rejects hostile colors through every direct style renderer', () => {
    for (const style of PATTERN_STYLES) {
      const palette = { ...style.presets[0], ground: '\"/><script>alert(1)</script>' };
      expect(() => style.render({}, palette)).toThrow();
    }
  });
});
