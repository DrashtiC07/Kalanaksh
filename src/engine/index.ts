import { bandhaniStyle } from './styles/bandhani';
import type { PatternStyle, StyleOptions } from './types';

export * from './types';
export * from './export';

export const PATTERN_STYLES: PatternStyle[] = [bandhaniStyle];

export function getStyleById(id: string): PatternStyle {
  return PATTERN_STYLES.find((s) => s.id === id) ?? PATTERN_STYLES[0];
}

export function getDefaultOptions(style: PatternStyle): StyleOptions {
  const opts: StyleOptions = {};
  for (const ctrl of style.controls) {
    opts[ctrl.key] = ctrl.defaultValue;
  }
  return opts;
}
