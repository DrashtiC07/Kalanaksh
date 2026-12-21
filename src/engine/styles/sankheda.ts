import { secureStyle } from '../utils';
/** Sankheda — lathe-turned lacquered wood with tin-foil floral bands. */
import type { CraftInfo, Palette, PatternStyle } from '../types';
import { r1 } from '../utils';

const craft: CraftInfo = {
  craftName: 'Sankheda Lacquer',
  region: 'Sankheda (Chhota Udaipur), Gujarat',
  community: 'Sankheda Kharadi artisans',
  howMade: 'Teak wood turned on a lathe, painted with floral sprigs, and burnished with tin-foil lacquer.',
  giStatus: 'yes',
  giNote: 'Sankheda Furniture',
  sources: [
    { label: 'Sankheda Furniture · Application 100 · Certificate 79', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/100' },
  ],
};

const presets: Palette[] = [
  { name: 'Maroon & Foil',    ground: '#6E181E', main: '#E8C55A', accent: '#FAF2DA', extra: '#1C4E3A' },
  { name: 'Vermilion Gold',   ground: '#B93224', main: '#F2D06B', accent: '#FFFFFF', extra: '#3D1E14' },
  { name: 'Emerald Lacquer',  ground: '#164234', main: '#E5E7EB', accent: '#E8C55A', extra: '#8F241E' },
];

function renderSankheda(opts: Record<string, number | string | boolean>, palette: Palette) {
  const bands = Number(opts.bands ?? 3);
  const scale = Math.round(Number(opts.scale ?? 80));
  const size = Math.round(scale * 1.4);
  const { ground, main, accent } = palette;
  const bh = size / bands;

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];
  for (let b = 0; b < bands; b++) {
    const y0 = b * bh;
    const cy = y0 + bh / 2;
    parts.push(`<line x1="0" y1="${r1(y0 + 3)}" x2="${size}" y2="${r1(y0 + 3)}" stroke="${main}" stroke-width="1.6"/>`);
    parts.push(`<line x1="0" y1="${r1(y0 + bh - 3)}" x2="${size}" y2="${r1(y0 + bh - 3)}" stroke="${main}" stroke-width="1.2" opacity="0.7"/>`);
    for (let x = 16; x < size; x += 28) {
      parts.push(`<circle cx="${x}" cy="${r1(cy)}" r="4.5" fill="none" stroke="${main}" stroke-width="1.2"/>`);
      parts.push(`<circle cx="${x}" cy="${r1(cy)}" r="2" fill="${accent}"/>`);
    }
  }
  // Glossy specular sheen band
  parts.push(`<rect x="0" y="${r1(size * 0.15)}" width="${size}" height="${r1(size * 0.12)}" fill="#ffffff" opacity="0.09"/>`);

  return { tile: parts.join(''), size };
}

export const sankhedaStyle: PatternStyle = secureStyle({
  id: 'sankheda',
  name: 'Sankheda',
  shortDesc: 'Inspired by Lacquered wood, Sankheda.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'bands',
      label: 'Rings',
      type: 'select',
      defaultValue: '3',
      options: [
        { label: '2 rings', value: '2' },
        { label: '3 rings', value: '3' },
        { label: '4 rings', value: '4' },
      ],
    },
    { key: 'scale', label: 'Scale', type: 'range', defaultValue: 80, min: 60, max: 130, step: 5, unit: 'px' },
  ],
  render: renderSankheda,
});
