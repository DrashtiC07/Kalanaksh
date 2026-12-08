import type { Palette, PatternStyle, StyleOptions } from './types';

/** Guard direct style imports as well as the framework adapters. */
export function secureStyle(style: PatternStyle): PatternStyle {
  const render = style.render;
  return { ...style, render(options: StyleOptions, palette: Palette) {
    if (!palette || [palette.ground, palette.main, palette.accent, ...(palette.extra === undefined ? [] : [palette.extra])].some((color) => typeof color !== 'string' || !/^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color))) throw new Error('Invalid palette color');
    if (!options || typeof options !== 'object' || Array.isArray(options)) throw new Error('Invalid pattern options');
    for (const control of style.controls) {
      const value = options[control.key];
      if (value === undefined) continue;
      if (control.type === 'range' && typeof value === 'number' && Number.isFinite(value) && value >= control.min && value <= control.max) continue;
      if (control.type === 'select' && control.options.some((option) => option.value === value)) continue;
      if (control.type === 'toggle' && typeof value === 'boolean') continue;
      throw new Error('Invalid pattern parameter');
    }
    return render.call(style, options, palette);
  } };
}

/** Seeded PRNG (mulberry32) & compact SVG helpers for procedural craft tiles */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const r1 = (n: number): string => {
  const v = Math.round(n * 10) / 10;
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
};

export function jitter(rng: () => number, base: number, pct = 0.015): number {
  return base * (1 + (rng() * 2 - 1) * pct);
}

export function shortHex(hex: string): string {
  const m = /^#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3$/i.exec(hex);
  return m ? `#${m[1]}${m[2]}${m[3]}` : hex;
}

export function optimizeSvg(svg: string): string {
  return svg
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .replace(/"/g, "'")
    .replace(/#[0-9a-fA-F]{6}\b/g, (h) => shortHex(h))
    .replace(/(\d+\.\d{2,})/g, (m) => r1(Number(m)))
    .trim();
}

export function getDefaultOptions(style: PatternStyle): StyleOptions {
  const opts: StyleOptions = {};
  for (const ctrl of style.controls) {
    opts[ctrl.key] = ctrl.defaultValue;
  }
  return opts;
}
