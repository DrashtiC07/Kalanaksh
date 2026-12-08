import { getStyleById, PATTERN_STYLES } from './index';
import { getDefaultOptions } from './utils';
import { tileToDataUri, tileToSvg } from './export';
import type { Palette, PaletteName, PatternName, PatternStyle, StyleOptions } from './types';

export interface PatternOptions {
  palette?: PaletteName | (string & {}) | Palette;
  scale?: number;
  params?: StyleOptions;
  /** Include CSS custom properties for the selected palette. */
  variables?: boolean;
}

/** Convert a palette name to its stable preset identifier. */
export function paletteId(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function nearest(input: string, values: string[]): string | undefined {
  if (typeof input !== 'string' || input.length > 128) return undefined;
  const distance = (a: string, b: string) => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 0; i < a.length; i++) { const next = [i + 1]; for (let j = 0; j < b.length; j++) next.push(Math.min(next[j] + 1, row[j + 1] + 1, row[j] + (a[i] === b[j] ? 0 : 1))); row = next; }
    return row[b.length];
  };
  return values.map(value => ({ value, score: distance(input, value) })).sort((a, b) => a.score - b.score)[0]?.value;
}

/** Derive a readable palette from a hexadecimal brand color. */
export function fromBrand(hex: string): Palette {
  if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) throw new Error('Brand color must be hexadecimal');
  const value = hex.length === 4 ? '#' + [...hex.slice(1)].map((c) => c + c).join('') : hex;
  const rgb = [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255).map((c) => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  const luminance = .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
  return { ground: value, main: luminance > .179 ? '#000000' : '#ffffff', accent: luminance > .179 ? '#000000' : '#ffffff' };
}

/** Render a deterministic tile from a pattern and its options. */
export function renderPattern(style: PatternName | (string & {}) | PatternStyle, options: PatternOptions = {}) {
  const selected = typeof style === 'string' ? getStyleById(style) : style;
  if (typeof style === 'string' && selected.id !== style) throw new Error(`Unknown style: ${style}. Did you mean ${nearest(style, PATTERN_STYLES.map(item => item.id))}?`);
  const palettes = selected.lockedPalettes ?? selected.presets;
  const palette = typeof options.palette === 'string'
    ? palettes.find((item) => item.name && paletteId(item.name) === options.palette)
    : options.palette;
  if (typeof options.palette === 'string' && !palette) throw new Error(`Unknown palette: ${options.palette}. Did you mean ${nearest(options.palette, palettes.flatMap(item => item.name ? [paletteId(item.name)] : []))}?`);
  const resolved = palette ?? palettes[0];
  if (!resolved || [resolved.ground, resolved.main, resolved.accent, ...(resolved.extra === undefined ? [] : [resolved.extra])].some(color => typeof color !== 'string' || !/^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color))) throw new Error('Invalid palette color');
  if (options.scale !== undefined && (!Number.isFinite(options.scale) || options.scale <= 0 || options.scale > 100)) {
    throw new Error('Scale must be a positive finite number');
  }
  const params = getDefaultOptions(selected);
  for (const control of selected.controls) {
    const value = options.params?.[control.key];
    if (value === undefined) continue;
    if (control.type === 'range' && typeof value === 'number' && Number.isFinite(value)) params[control.key] = Math.min(control.max, Math.max(control.min, value));
    else if (control.type === 'select' && control.options.some(option => option.value === value)) params[control.key] = value;
    else if (control.type === 'toggle' && typeof value === 'boolean') params[control.key] = value;
    else throw new Error('Invalid pattern parameter');
  }
  return selected.render(params, resolved);
}

/** Return repeating background declarations, optionally including palette variables. */
export function patternCss(style: PatternName | (string & {}) | PatternStyle, options: PatternOptions = {}): string {
  const { tile, size } = renderPattern(style, options);
  const scaled = size * (options.scale ?? 1);
  let variables = '';
  if (options.variables) {
    const selected = typeof style === 'string' ? getStyleById(style) : style;
    const presets = selected.lockedPalettes ?? selected.presets;
    const palette = typeof options.palette === 'string' ? presets.find((p) => p.name && paletteId(p.name) === options.palette) : options.palette;
    const resolved = palette ?? presets[0];
    const values = Object.entries({ ground: resolved.ground, main: resolved.main, accent: resolved.accent, ...(resolved.extra ? { extra: resolved.extra } : {}) });
    if (values.some(([, value]) => !/^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value))) throw new Error('Palette variables require hexadecimal colors');
    variables = values.map(([key, value]) => `--kalanaksh-${key}: ${value};`).join('\n') + '\n';
  }
  return `${variables}background-image: url("${tileToDataUri(tile, size)}");\nbackground-size: ${scaled}px ${scaled}px;\nbackground-repeat: repeat;`;
}

/** Return an SVG document for a pattern tile. */
export function patternSvg(style: PatternName | (string & {}) | PatternStyle, options: PatternOptions = {}): string {
  if (options.palette === 'css-vars') {
    const selected = typeof style === 'string' ? getStyleById(style) : style;
    if (typeof style === 'string' && selected.id !== style) throw new Error(`Unknown style: ${style}`);
    const palette = (selected.lockedPalettes ?? selected.presets)[0];
    const { tile, size } = renderPattern(style, { ...options, palette });
    let svg = tileToSvg(tile, size);
    for (const key of ['ground', 'main', 'accent'] as const) svg = svg.replaceAll(palette[key], `var(--kalanaksh-${key}, ${palette[key]})`);
    return svg;
  }
  const { tile, size } = renderPattern(style, options);
  return tileToSvg(tile, size);
}
