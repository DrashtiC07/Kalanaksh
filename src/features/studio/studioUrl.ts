import type { Palette, PatternStyle, StyleOptions } from '../../engine/types';
import { getDefaultOptions } from '../../engine/utils';
import { paletteId } from '../../engine/pattern';

/** Read and validate shareable state against the selected craft's controls. */
export function readStudioState(search: string, style: PatternStyle): { options: StyleOptions; palette: Palette } {
  const query = new URLSearchParams(typeof search === 'string' && search.length <= 4096 ? search : '');
  const options = getDefaultOptions(style);
  const presets = style.lockedPalettes ?? style.presets;
  let palette = presets[0];
  if (query.get('craft') !== style.id) return { options, palette };
  try {
    const raw = JSON.parse(query.get('v') ?? query.get('params') ?? '{}');
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) for (const control of style.controls) {
      if (['__proto__', 'constructor', 'prototype'].includes(control.key) || !Object.hasOwn(raw, control.key)) continue;
      const value = raw[control.key];
      if (control.type === 'select' && control.options.some((option) => option.value === value)) options[control.key] = value;
      else if (control.type === 'range' && typeof value === 'number' && Number.isFinite(value)) options[control.key] = Math.min(control.max, Math.max(control.min, Number((control.min + Math.round((value - control.min) / control.step) * control.step).toFixed(8))));
      else if (control.type === 'toggle' && typeof value === 'boolean') options[control.key] = value;
    }
    const compact = query.get('c')?.split('.');
    const colors = query.has('p') ? query.get('p') : compact && (compact.length === 3 || compact.length === 4)
      ? { ground: `#${compact[0]}`, main: `#${compact[1]}`, accent: `#${compact[2]}`, ...(compact[3] ? { extra: `#${compact[3]}` } : {}) }
      : JSON.parse(query.get('palette') ?? 'null');
    if (typeof colors === 'string' && colors.length <= 128) palette = presets.find((item) => item.name && paletteId(item.name) === colors) ?? palette;
    const color = (value: unknown): value is string => typeof value === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value);
    if (colors && color(colors.ground) && color(colors.main) && color(colors.accent) && (colors.extra === undefined || color(colors.extra))) {
      const match = presets.find((p) => p.ground === colors.ground && p.main === colors.main && p.accent === colors.accent && p.extra === colors.extra);
      if (match) palette = match;
      else if (!style.lockedPalettes) palette = { ground: colors.ground, main: colors.main, accent: colors.accent, ...(colors.extra ? { extra: colors.extra } : {}) };
    }
  } catch { /* Ignore malformed shared state. */ }
  return { options, palette };
}

/** Preserve unrelated query parameters while encoding the current pattern. */
export function writeStudioState(url: string, styleId: string, options: StyleOptions, palette: Palette, style?: PatternStyle): string {
  const result = new URL(url);
  result.searchParams.set('craft', styleId);
  for (const key of ['params', 'palette', 'v', 'p', 'c']) result.searchParams.delete(key);
  const defaults = style ? getDefaultOptions(style) : {};
  const changed = Object.fromEntries(Object.entries(options).filter(([key, value]) => defaults[key] !== value));
  if (Object.keys(changed).length) result.searchParams.set('v', JSON.stringify(changed));
  const preset = (style?.lockedPalettes ?? style?.presets)?.find((item) => ['ground', 'main', 'accent', 'extra'].every((key) => item[key as keyof Palette]?.toLowerCase() === palette[key as keyof Palette]?.toLowerCase()));
  if (preset?.name) {
    if (preset !== (style?.lockedPalettes ?? style?.presets)?.[0]) result.searchParams.set('p', paletteId(preset.name));
  } else result.searchParams.set('c', [palette.ground, palette.main, palette.accent, palette.extra].filter(Boolean).map((value) => value!.slice(1)).join('.'));
  return result.toString();
}