import { describe, expect, it } from 'vitest';
import { shouldRotate, swatchCode, swatchIndex } from '../features/archive/HomeView';

describe('archive swatches', () => {
  it('switches swatches with arrow keys and wraps', () => {
    expect(swatchIndex(0, 'ArrowLeft')).toBe(3);
    expect(swatchIndex(3, 'ArrowRight')).toBe(0);
    expect(swatchIndex(1, 'End')).toBe(3);
  });
  it('reflects the selected pattern and palette in code', () => {
    expect(swatchCode('patola', 'Patan Crimson & Indigo')).toContain('patan-crimson-indigo');
    expect(swatchCode('ajrakh', 'Kutch Indigo')).toContain('"ajrakh"');
  });
  it('stops rotation for reduced motion, hidden tabs and interaction', () => {
    expect(shouldRotate(false, false, false)).toBe(true);
    expect(shouldRotate(true, false, false)).toBe(false);
    expect(shouldRotate(false, true, false)).toBe(false);
    expect(shouldRotate(false, false, true)).toBe(false);
  });
});
