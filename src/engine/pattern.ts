import { getStyleById } from './index';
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

/** Render a deterministic tile from a pattern and its options. */
export function renderPattern(style: PatternName | (string & {}) | PatternStyle, options: PatternOptions = {}) {
  const selected = typeof style === 'string' ? getStyleById(style) : style;
  if (typeof style === 'string' && selected.id !== style) throw new Error(`Unknown style: ${style}`);
  const palettes = selected.lockedPalettes ?? selected.presets;
  const palette = typeof options.palette === 'string'
    ? palettes.find((item) => item.name && paletteId(item.name) === options.palette)
    : options.palette;
  if (typeof options.palette === 'string' && !palette) throw new Error(`Unknown palette: ${options.palette}`);
  const resolved = palette ?? palettes[0];
  if (!resolved || [resolved.ground, resolved.main, resolved.accent, ...(resolved.extra === undefined ? [] : [resolved.extra])].some(color => typeof color !== 'string' || !/^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color))) throw new Error('Invalid palette color');
  if (options.scale !== undefined && (!Number.isFinite(options.scale) || options.scale <= 0 || options.scale > 100)) {
    throw new Error('Scale must be a positive finite number');
  }
  const params = getDefaultOptions(selected);
  for (const control of selected.controls) {
    const value = options.params?.[control.key];
    if (value === undefined) continue;
    if (control.type === 'range' && typeof value === 'number' && Number.isFinite(value) && value >= control.min && value <= control.max) params[control.key] = value;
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
  const { tile, size } = renderPattern(style, options);
  return tileToSvg(tile, size);
}
