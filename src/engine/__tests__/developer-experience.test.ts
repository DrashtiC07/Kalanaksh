import { describe, expect, it } from 'vitest';
import { PATTERN_STYLES, patternCss } from '../index';
import kalanaksh from '../tailwind';
import { readStudioState, writeStudioState } from '../../components/studioUrl';
import type { PatternName, PaletteName } from '../types';

const pattern: PatternName = 'bandhani';
const palette: PaletteName = 'kumkum-cream';

describe('developer experience', () => {
  it('imports the engine in a Node environment without browser globals', () => {
    expect(typeof globalThis.window).toBe('undefined');
    expect(patternCss('bandhani')).toContain('background-image:');
  });
  it('provides typed names and optional palette variables', () => {
    const css = patternCss(pattern, { palette, variables: true });
    expect(css).toContain('--kalanaksh-ground:');
    expect(css).toContain('background-image: url("data:image/svg+xml,');
    expect(patternCss(pattern, { palette })).not.toContain('--kalanaksh-ground:');
  });
  it('registers every pattern as a Tailwind background utility', () => {
    let utilities: Record<string, Record<string, string>> = {};
    kalanaksh({ addUtilities: (value) => { utilities = value; } });
    expect(Object.keys(utilities)).toHaveLength(PATTERN_STYLES.length);
    expect(utilities['.bg-kalanaksh-bandhani']['background-image']).toContain('data:image/svg+xml');
    expect(utilities['.bg-kalanaksh-bandhani']['--kalanaksh-ground']).toBeTruthy();
  });
  it('round-trips a selected craft, parameters, and custom palette', () => {
    const style = PATTERN_STYLES.find((item) => item.id === pattern)!;
    const colors = { ground: '#112233', main: '#445566', accent: '#778899' };
    const url = writeStudioState('https://example.test/?keep=1', pattern, { dotSize: 4, spacing: 60 }, colors);
    const result = readStudioState(new URL(url).search, style);
    expect(new URL(url).searchParams.get('keep')).toBe('1');
    expect(result.options.dotSize).toBe(4);
    expect(result.options.spacing).toBe(60);
    expect(result.palette).toEqual(colors);
  });
  it('ignores malformed and out-of-range shared state', () => {
    const style = PATTERN_STYLES[0];
    const result = readStudioState(`?craft=${style.id}&params=%7B`, style);
    expect(result.palette).toEqual((style.lockedPalettes ?? style.presets)[0]);
  });
  it('creates short preset links and preserves legacy shared links', () => {
    const style = PATTERN_STYLES.find((item) => item.id === 'bandhani')!;
    const preset = style.presets[0];
    const defaults = Object.fromEntries(style.controls.map((control) => [control.key, control.defaultValue]));
    const short = writeStudioState('https://example.test/studio/', style.id, defaults, preset, style);
    expect(new URL(short).search).toBe('?craft=bandhani');
    const old = new URLSearchParams({ craft: style.id, params: JSON.stringify(defaults), palette: JSON.stringify(preset) });
    expect(readStudioState(`?${old}`, style)).toEqual(readStudioState(new URL(short).search, style));
    const changed = { ...defaults, dotSize: 4 };
    const link = writeStudioState('https://example.test/studio/', style.id, changed, style.presets[1], style);
    expect(link).not.toContain('params=');
    expect(readStudioState(new URL(link).search, style).options.dotSize).toBe(4);
    expect(readStudioState(new URL(link).search, style).palette).toEqual(style.presets[1]);
  });
});
