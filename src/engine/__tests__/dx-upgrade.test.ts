import { describe, expect, it } from 'vitest';
import { fromBrand, patternSvg } from '../pattern';
import { crafts } from '../crafts';

describe('package DX', () => {
  it('exports craft metadata for all styles', () => { expect(crafts).toHaveLength(24); expect(crafts[0].credit).toBeTruthy(); });
  it('derives a readable brand palette', () => {
    for (const color of ['#fff', '#000', '#8d293b', '#f4b942']) {
      const p = fromBrand(color);
      const lum = (hex: string) => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126*c[0] + .7152*c[1] + .0722*c[2]; };
      const a = lum(p.ground), b = lum(p.main);
      expect((Math.max(a,b) + .05) / (Math.min(a,b) + .05)).toBeGreaterThanOrEqual(3);
    }
  });
  it('uses CSS variables in inline SVG', () => { expect(patternSvg('bandhani', { palette: 'css-vars' })).toContain('var(--kalanaksh-ground'); });
});
