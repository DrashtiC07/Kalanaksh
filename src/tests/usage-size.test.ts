import { describe, expect, it } from 'vitest';
import { sizeMenuNextIndex } from '../features/studio/StudioLayout';
import { PNG_PRESETS } from '../engine/export';

describe('Usage export sizes', () => {
  it('cycles and jumps between menu options with the keyboard', () => {
    expect(sizeMenuNextIndex('ArrowDown', 0, 3)).toBe(1);
    expect(sizeMenuNextIndex('ArrowDown', 2, 3)).toBe(0);
    expect(sizeMenuNextIndex('ArrowUp', 0, 3)).toBe(2);
    expect(sizeMenuNextIndex('Home', 1, 3)).toBe(0);
    expect(sizeMenuNextIndex('End', 1, 3)).toBe(2);
    expect(sizeMenuNextIndex('Enter', 1, 3)).toBeNull();
  });
  it('retains the export dimensions represented by each option', () => {
    expect(PNG_PRESETS['1x']).toMatchObject({ width: 1080, height: 1080 });
    expect(PNG_PRESETS['2x']).toMatchObject({ width: 2160, height: 2160 });
    expect(PNG_PRESETS['4k']).toMatchObject({ width: 3840, height: 2160 });
  });
});
