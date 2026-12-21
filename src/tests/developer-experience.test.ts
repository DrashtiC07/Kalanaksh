import { loadStickers, stickersAllowed } from './legacy-postcard/postcardAssets';
import { blendPixel, waterFade } from './legacy-postcard/motifBlending';
import { describe, expect, it } from 'vitest';
import { PATTERN_STYLES, patternCss } from '../engine/index';
import kalanaksh from '../engine/tailwind';
import { readStudioState, writeStudioState } from '../features/studio/studioUrl';
import type { PatternName, PaletteName } from '../engine/types';
import { EXPORT_PRESETS, capCanvas, cmToPx, contrastInk, exportDimensions, postcardText } from '../features/studio/exportPresets';
import { fitLines, papers, intersectsLabel, portraitCardRect } from './legacy-postcard/postcardDrawing';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LibraryTiles } from '../features/studio/StudioLayout';
import { craftCollection } from '../shared/craftCatalog';

const pattern: PatternName = 'bandhani';
const palette: PaletteName = 'kumkum-cream';

describe('motif blending', () => {
  it('gently harmonizes colours without flattening artwork', () => { const result=blendPixel(180,100,80,'#f8d9e0'); expect(result[0]).toBeGreaterThan(result[1]); expect(result[0]).toBeLessThanOrEqual(180); expect(result[0]).toBeGreaterThan(150); });
  it('fades only the lower water boundary', () => { expect(waterFade(20,100)).toBe(1); expect(waterFade(100,100)).toBe(0); expect(waterFade(93,100)).toBeCloseTo(.5); });
});
describe('developer experience', () => {
  it('renders uniform library buttons without story links', () => {
    const html = renderToStaticMarkup(createElement(LibraryTiles, { items: craftCollection, selected: 'bandhani', onSelect: () => {} }));
    expect((html.match(/<button/g) ?? [])).toHaveLength(24);
    expect((html.match(/studio-library__swatch/g) ?? [])).toHaveLength(24);
    expect(html).not.toContain('Craft story');
  });
  it('provides print A6 sizes and sanitizes postcard text', () => {
    expect(EXPORT_PRESETS.a6portrait).toMatchObject({ width: 1240, height: 1748 });
    expect(EXPORT_PRESETS.a6landscape).toMatchObject({ width: 1748, height: 1240 });
    expect(postcardText('Hi\n\u0000there', 60)).toBe('Hithere');
    expect(postcardText('a'.repeat(80), 60)).toHaveLength(60);
  });
  it('strips bidi controls and normalizes postcard text', () => {
    expect(postcardText('safe\u202Etext\u2066!', 60)).toBe('safetext!');
    expect(postcardText('e\u0301', 60)).toBe('\u00e9');
    expect(postcardText('x'.repeat(10000), 60)).toHaveLength(60);
  });
  it('provides the requested export sizes', () => {
    expect(EXPORT_PRESETS.phone).toMatchObject({ width: 1170, height: 2532 });
    expect(EXPORT_PRESETS.desktop).toMatchObject({ width: 1920, height: 1080 });
    expect(EXPORT_PRESETS['1x']).toMatchObject({ width: 1080, height: 1080 });
    expect(EXPORT_PRESETS.story).toMatchObject({ width: 1080, height: 1920 });
  });
  it('converts centimetres at 300 DPI', () => { expect(cmToPx(2.54)).toBe(300); });
  it('limits canvas area and omits 4K', () => { expect(capCanvas(6000, 4000).width * capCanvas(6000, 4000).height).toBeLessThanOrEqual(4_000_000); expect(EXPORT_PRESETS).not.toHaveProperty('4k'); expect(exportDimensions('desktop', 10)).toMatchObject({ width: 1920, height: 1080 }); });
  it('shrinks a long postcard message to two fitting lines', () => {
    const measure = (text: string, size: number) => text.length * size * .5;
    const result = fitLines('A very long greeting for everyone celebrating together', 400, measure);
    expect(result.size).toBeLessThan(100);
    expect(result.lines).toHaveLength(2);
    expect(result.lines.every(line => measure(line, result.size) <= 400)).toBe(true);
  });
  it('fits common and Gujarati greetings without ellipsis', () => {
    const measure=(text:string,size:number)=>Array.from(text).length*size*.45;
    for(const greeting of ['Happy Navratri', 'Happy Uttarayan and best wishes', '\u0aa8\u0ab5\u0ab0\u0abe\u0aa4\u0acd\u0ab0\u0ac0\u0aa8\u0ac0 \u0ab6\u0ac1\u0aad\u0ac7\u0a9a\u0acd\u0a9b\u0abe']) { const result=fitLines(greeting,350,measure,100); expect(result.overflow).toBe(false); expect(result.lines.length).toBeLessThanOrEqual(2); expect(result.lines.join('')).not.toContain('\u2026'); }
  });
  it('selects AA text for every postcard paper', () => {
    const luminance = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    for (const paper of Object.values(papers)) { const a = luminance(paper), b = luminance(contrastInk(paper)); expect((Math.max(a, b) + .05) / (Math.min(a, b) + .05)).toBeGreaterThanOrEqual(4.5); }
  });
  it('rejects sticker placement that touches the text label', () => {
    expect(intersectsLabel(400, 400, 90, 300, 350, 480, 200)).toBe(true);
    expect(intersectsLabel(40, 40, 90, 300, 350, 480, 200)).toBe(false);
  });
  it('chooses a contrasting light or dark ink', () => { expect(contrastInk('#f3f1ec')).toBe('#000000'); expect(contrastInk('#111111')).toBe('#ffffff'); });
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


describe('portrait card liner', () => {
  it.each([[1080, 1920], [1170, 2532]])('keeps a square card in the safe zone at %s x %s', (width, height) => {
    const card = portraitCardRect(width, height);
    expect(card.size / width).toBeCloseTo(.86);
    expect(card.x).toBeCloseTo((width - card.size) / 2);
    expect(card.y).toBeGreaterThanOrEqual(height * .14);
    expect(card.y + card.size).toBeLessThanOrEqual(height * .82);
  });
});

describe('disabled postcard stickers', () => {
  it('skips asset loading and rendering for every selection', async () => {
    expect(stickersAllowed()).toBe(false);
    expect(await loadStickers('Auto', 'Happy Navratri')).toEqual([]);
    expect(await loadStickers('Floral', 'Happy Holi')).toEqual([]);
  });
});
