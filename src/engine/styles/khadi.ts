import { secureStyle } from '../utils';
/**
 * Khadi Handloom — hand-spun and hand-woven cotton textures of Gujarat.
 * Features basketweave slubs, subtle herringbone twills, and natural undyed checks.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';

export type KhadiWeave = 'basket' | 'herringbone' | 'slub-check';

const craft: CraftInfo = {
  craftName: 'Khadi Handloom',
  region: 'Sabarmati & Saurashtra, Gujarat',
  community: 'Gujarat Khadi & Village weavers',
  howMade:
    'Cotton is hand-spun on the charkha into irregular slub yarn and woven on pit looms, ' +
    'giving every square inch a breathable, tactile warp-and-weft rhythm.',
  giStatus: 'unknown',
  sources: [
    { label: 'Khadi Utsav at Sabarmati, Ahmedabad', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1854871' },
  ],
};

const presets: Palette[] = [
  { name: 'Raw Kapas',    ground: '#F3ECE0', main: '#D5C7B2', accent: '#A68E72', extra: '#7D6852' },
  { name: 'Indigo Khadi', ground: '#24344D', main: '#384E6E', accent: '#D8CFC0', extra: '#8CA0BA' },
  { name: 'Geru Earth',   ground: '#9E4733', main: '#B85C46', accent: '#F2E8D9', extra: '#6E2D1E' },
  { name: 'Charcoal Loom', ground: '#262320', main: '#3A3530', accent: '#C8B9A6', extra: '#6E6459' },
];

function renderKhadi(
  opts: Record<string, number | string | boolean>,
  palette: Palette,
): { tile: string; size: number } {
  const weave = (opts.weave as KhadiWeave) ?? 'basket';
  const density = Math.round((opts.density as number) ?? 8);
  const size = 96;
  const step = size / density;
  const { ground, main, accent } = palette;

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  if (weave === 'basket') {
    for (let r = 0; r < density; r++) {
      for (let c = 0; c < density; c++) {
        const x = c * step;
        const y = r * step;
        const horizontal = (r + c) % 2 === 0;
        if (horizontal) {
          parts.push(`<rect x="${(x + 1).toFixed(1)}" y="${(y + step * 0.2).toFixed(1)}" width="${(step - 2).toFixed(1)}" height="${(step * 0.6).toFixed(1)}" rx="1" fill="${main}" opacity="0.75"/>`);
        } else {
          parts.push(`<rect x="${(x + step * 0.2).toFixed(1)}" y="${(y + 1).toFixed(1)}" width="${(step * 0.6).toFixed(1)}" height="${(step - 2).toFixed(1)}" rx="1" fill="${accent}" opacity="0.45"/>`);
        }
      }
    }
  } else if (weave === 'herringbone') {
    for (let r = 0; r < density; r++) {
      const y = r * step;
      for (let c = 0; c < density; c++) {
        const x = c * step;
        const flip = c % 2 === 0;
        const d = flip
          ? `M${x.toFixed(1)} ${(y + step).toFixed(1)} L${(x + step).toFixed(1)} ${y.toFixed(1)}`
          : `M${x.toFixed(1)} ${y.toFixed(1)} L${(x + step).toFixed(1)} ${(y + step).toFixed(1)}`;
        parts.push(`<path d="${d}" stroke="${(r + c) % 2 === 0 ? main : accent}" stroke-width="1.6" stroke-linecap="round" opacity="0.65"/>`);
      }
    }
  } else {
    // Slub check
    for (let i = 0; i < density; i++) {
      const pos = i * step;
      const sw = i % 3 === 0 ? 1.8 : 0.8;
      parts.push(`<line x1="${pos.toFixed(1)}" y1="0" x2="${pos.toFixed(1)}" y2="${size}" stroke="${main}" stroke-width="${sw}" opacity="0.6"/>`);
      parts.push(`<line x1="0" y1="${pos.toFixed(1)}" x2="${size}" y2="${pos.toFixed(1)}" stroke="${accent}" stroke-width="${sw}" opacity="0.4"/>`);
    }
  }

  return { tile: parts.join(''), size };
}

export const khadiStyle: PatternStyle = secureStyle({
  id: 'khadi',
  name: 'Khadi Loom',
  shortDesc: 'Inspired by Hand-spun basketweave, herringbone, and natural slub textures.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'weave',
      label: 'Weave',
      type: 'select',
      defaultValue: 'basket',
      options: [
        { label: 'Basketweave', value: 'basket' },
        { label: 'Herringbone', value: 'herringbone' },
        { label: 'Slub Check',  value: 'slub-check' },
      ],
    },
    {
      key: 'density',
      label: 'Thread count',
      type: 'range',
      defaultValue: 8,
      min: 6,
      max: 14,
      step: 2,
      unit: '',
    },
  ],
  render: renderKhadi,
});
