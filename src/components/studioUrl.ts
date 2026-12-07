import type { Palette, PatternStyle, StyleOptions } from '../engine/types';
import { getDefaultOptions } from '../engine/utils';

/** Read and validate shareable state against the selected craft's controls. */
export function readStudioState(search: string, style: PatternStyle): { options: StyleOptions; palette: Palette } {
  const query = new URLSearchParams(search);
  const options = getDefaultOptions(style);
  const presets = style.lockedPalettes ?? style.presets;
  let palette = presets[0];
  if (query.get('craft') !== style.id) return { options, palette };
  try {
    const raw = JSON.parse(query.get('params') ?? '{}');
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) for (const control of style.controls) {
      const value = raw[control.key];
      if (control.type === 'select' && control.options.some((option) => option.value === value)) options[control.key] = value;
      else if (control.type === 'range' && typeof value === 'number' && Number.isFinite(value) && value >= control.min && value <= control.max) options[control.key] = value;
      else if (control.type === 'toggle' && typeof value === 'boolean') options[control.key] = value;
    }
    const colors = JSON.parse(query.get('palette') ?? 'null');
    const color = (value: unknown): value is string => typeof value === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
    if (colors && color(colors.ground) && color(colors.main) && color(colors.accent) && (colors.extra === undefined || color(colors.extra))) {
      const match = presets.find((p) => p.ground === colors.ground && p.main === colors.main && p.accent === colors.accent && p.extra === colors.extra);
      if (match) palette = match;
      else if (!style.lockedPalettes) palette = { ground: colors.ground, main: colors.main, accent: colors.accent, ...(colors.extra ? { extra: colors.extra } : {}) };
    }
  } catch { /* Ignore malformed shared state. */ }
  return { options, palette };
}

/** Preserve unrelated query parameters while encoding the current pattern. */
export function writeStudioState(url: string, styleId: string, options: StyleOptions, palette: Palette): string {
  const result = new URL(url);
  result.searchParams.set('craft', styleId);
  result.searchParams.set('params', JSON.stringify(options));
  result.searchParams.set('palette', JSON.stringify({ ground: palette.ground, main: palette.main, accent: palette.accent, ...(palette.extra ? { extra: palette.extra } : {}) }));
  return result.toString();
}
