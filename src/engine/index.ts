import { ajrakhStyle } from './styles/ajrakh';
import { bandhaniStyle } from './styles/bandhani';
import { batikStyle } from './styles/batik';
import { bhujodiStyle } from './styles/bhujodi';
import { jatStyle } from './styles/jat';
import { katabStyle } from './styles/katab';
import { kathiStyle } from './styles/kathi';
import { khadiStyle } from './styles/khadi';
import { lippanStyle } from './styles/lippan';
import { mashruStyle } from './styles/mashru';
import { motiStyle } from './styles/moti';
import { pachediStyle } from './styles/pachedi';
import { patolaStyle } from './styles/patola';
import { rabariStyle } from './styles/rabari';
import { roganStyle } from './styles/rogan';
import { sadeliStyle } from './styles/sadeli';
import { sankhedaStyle } from './styles/sankheda';
import { sodagariStyle } from './styles/sodagari';
import { soofStyle } from './styles/soof';
import { sujaniStyle } from './styles/sujani';
import { tangaliyaStyle } from './styles/tangaliya';
import { warliStyle } from './styles/warli';
import { zardoziStyle } from './styles/zardozi';
import { zariStyle } from './styles/zari';
import type { PatternStyle, StyleOptions } from './types';

export * from './types';
export * from './export';
export {
  bandhaniStyle,
  patolaStyle,
  ajrakhStyle,
  bhujodiStyle,
  sodagariStyle,
  sujaniStyle,
  lippanStyle,
  tangaliyaStyle,
  rabariStyle,
  kathiStyle,
  mashruStyle,
  roganStyle,
  pachediStyle,
  soofStyle,
  zariStyle,
  motiStyle,
  jatStyle,
  khadiStyle,
  batikStyle,
  sadeliStyle,
  katabStyle,
  zardoziStyle,
  sankhedaStyle,
  warliStyle,
};

export const PATTERN_STYLES: PatternStyle[] = [
  bandhaniStyle,
  patolaStyle,
  ajrakhStyle,
  bhujodiStyle,
  motiStyle,
  katabStyle,
  zardoziStyle,
  warliStyle,
  sankhedaStyle,
  sadeliStyle,
  sodagariStyle,
  sujaniStyle,
  lippanStyle,
  tangaliyaStyle,
  rabariStyle,
  kathiStyle,
  mashruStyle,
  roganStyle,
  pachediStyle,
  soofStyle,
  zariStyle,
  jatStyle,
  khadiStyle,
  batikStyle,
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
