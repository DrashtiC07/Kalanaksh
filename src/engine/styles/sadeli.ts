import { secureStyle } from '../utils';
/** Sadeli — Surat geometric wood & bone marquetry. */
import type { CraftInfo, Palette, PatternStyle } from '../types';
import { r1 } from '../utils';

const craft: CraftInfo = {
  craftName: 'Sadeli Marquetry',
  region: 'Surat, Gujarat',
  community: 'Surat inlay artisans',
  howMade: 'Bundled rods of ebony, rosewood, bone, and tin sliced into geometric tiles.',
  giStatus: 'yes',
  giNote: 'Surat Sadeli Craft',
  sources: [
    { label: 'Surat Sadeli Craft · Application 1064 · Certificate 629', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/1064' },
  ],
};

const presets: Palette[] = [
  { name: 'Rosewood & Bone', ground: '#4A2518', main: '#F2EAD7', accent: '#1D1815', extra: '#C4C9CE' },
  { name: 'Teak & Silver',   ground: '#7A4B2A', main: '#E5E7EB', accent: '#231A14', extra: '#F5EFE2' },
  { name: 'Ebony Star',      ground: '#1D1815', main: '#F4EDE0', accent: '#8F3E28', extra: '#B8BFC7' },
];

function renderSadeli(opts: Record<string, number | string | boolean>, palette: Palette) {
  const symmetry = Number(opts.symmetry ?? 6);
  const scale = Math.round(Number(opts.scale ?? 80));
  const size = Math.round(scale * 1.5);
  const { ground, main, accent } = palette;
  const silver = palette.extra ?? '#C4C9CE';

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];
  const centres: [number, number][] = [[size / 2, size / 2], [0, 0], [size, 0], [0, size], [size, size]];
  const r = size * 0.34;

  for (const [cx, cy] of centres) {
    for (let i = 0; i < symmetry; i++) {
      const a1 = (i * 2 * Math.PI) / symmetry;
      const a2 = ((i + 0.5) * 2 * Math.PI) / symmetry;
      const a3 = ((i + 1) * 2 * Math.PI) / symmetry;
      const x1 = cx + Math.cos(a1) * r;
      const y1 = cy + Math.sin(a1) * r;
      const x2 = cx + Math.cos(a2) * (r * 0.52);
      const y2 = cy + Math.sin(a2) * (r * 0.52);
      const x3 = cx + Math.cos(a3) * r;
      const y3 = cy + Math.sin(a3) * r;
      parts.push(`<polygon points="${r1(cx)},${r1(cy)} ${r1(x1)},${r1(y1)} ${r1(x2)},${r1(y2)}" fill="${i % 2 === 0 ? main : silver}" stroke="${accent}" stroke-width="0.7"/>`);
      parts.push(`<polygon points="${r1(cx)},${r1(cy)} ${r1(x2)},${r1(y2)} ${r1(x3)},${r1(y3)}" fill="${i % 2 === 0 ? accent : ground}" stroke="${main}" stroke-width="0.6"/>`);
    }
    parts.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 0.14)}" fill="${main}" stroke="${accent}" stroke-width="0.8"/>`);
  }

  return { tile: parts.join(''), size };
}

export const sadeliStyle: PatternStyle = secureStyle({
  id: 'sadeli',
  name: 'Sadeli',
  shortDesc: 'Inspired by Surat marquetry.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'symmetry',
      label: 'Symmetry',
      type: 'select',
      defaultValue: '6',
      options: [
        { label: '4-fold', value: '4' },
        { label: '6-fold', value: '6' },
        { label: '8-fold', value: '8' },
      ],
    },
    { key: 'scale', label: 'Scale', type: 'range', defaultValue: 80, min: 55, max: 130, step: 5, unit: 'px' },
  ],
  render: renderSadeli,
});
