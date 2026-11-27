import { ajrakhStyle } from './styles/ajrakh';
import { bandhaniStyle } from './styles/bandhani';
import { patolaStyle } from './styles/patola';
import { sodagariStyle } from './styles/sodagari';
import { sujaniStyle } from './styles/sujani';
import type { PatternStyle, StyleOptions } from './types';

export * from './types';
export * from './export';
export {
  bandhaniStyle,
  patolaStyle,
  ajrakhStyle,
  sodagariStyle,
  sujaniStyle,
};

export const PATTERN_STYLES: PatternStyle[] = [
  bandhaniStyle,
  patolaStyle,
  ajrakhStyle,
  sodagariStyle,
  sujaniStyle,
];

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
