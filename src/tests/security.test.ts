import { describe, expect, it } from 'vitest';
import { patternCss, patternSvg } from '../engine/pattern';
import { tileToSvg, tileToPatternSvg } from '../engine/export';
import { PATTERN_STYLES } from '../engine/index';
import { readStudioState } from '../features/studio/studioUrl';
import { postcardText } from '../features/studio/exportPresets';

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
  it.each(['</style>', '</svg>', '\"/><script>', 'url(javascript:alert(1))', 'x'.repeat(10000)])('rejects hostile craft and palette values', value => {
    expect(() => patternCss(value)).toThrow();
    expect(() => patternSvg('bandhani', { palette: { ground: value, main: '#fff', accent: '#000' } })).toThrow();
  });
  it.each(['{', '{"__proto__":{"polluted":true},"constructor":{},"dotSize":1e300}', '{"dotSize":"\\u202e<script>"}', 'x'.repeat(10000)])('ignores hostile URL state', value => {
    const style = PATTERN_STYLES.find(item => item.id === 'bandhani')!;
    const query = `?craft=bandhani&params=${encodeURIComponent(value)}&c=bad.bad.bad`;
    const state = readStudioState(query, style);
    expect(Object.prototype).not.toHaveProperty('polluted');
    expect(state.palette.ground).toMatch(/^#[0-9a-f]{3,8}$/i);
    expect(JSON.stringify(state)).not.toContain('<script>');
  });
  it.each(['Hello\u202e world', 'e\u0301\u2066ok', '??'.repeat(10000), '</svg>\u0000'])('sanitizes postcard length and controls', value => {
    const clean = postcardText(value, 60);
    expect(Array.from(clean).length).toBeLessThanOrEqual(60);
    expect(clean).not.toMatch(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/);
    expect(clean).toBe(clean.normalize('NFC'));
  });
});
