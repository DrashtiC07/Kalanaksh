import { ajrakhStyle } from './styles/ajrakh';
import { bandhaniStyle } from './styles/bandhani';
import { kathiStyle } from './styles/kathi';
import { lippanStyle } from './styles/lippan';
import { mashruStyle } from './styles/mashru';
import { pachediStyle } from './styles/pachedi';
import { patolaStyle } from './styles/patola';
import { rabariStyle } from './styles/rabari';
import { roganStyle } from './styles/rogan';
import { sodagariStyle } from './styles/sodagari';
import { sujaniStyle } from './styles/sujani';
import { tangaliyaStyle } from './styles/tangaliya';
import type { PatternStyle, StyleOptions } from './types';

export * from './types';
export * from './export';
export {
  bandhaniStyle,
  patolaStyle,
  ajrakhStyle,
  sodagariStyle,
  sujaniStyle,
  lippanStyle,
  tangaliyaStyle,
  rabariStyle,
  kathiStyle,
  mashruStyle,
  roganStyle,
  pachediStyle,
};

export const PATTERN_STYLES: PatternStyle[] = [
  bandhaniStyle,
  patolaStyle,
  ajrakhStyle,
  sodagariStyle,
  sujaniStyle,
  lippanStyle,
  tangaliyaStyle,
  rabariStyle,
  kathiStyle,
  mashruStyle,
  roganStyle,
  pachediStyle,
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
