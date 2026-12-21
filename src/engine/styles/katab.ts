import { secureStyle } from '../utils';
/** Katab — Saurashtra & Kutch cloth appliqué & ralli patchwork. */
import type { CraftInfo, Palette, PatternStyle } from '../types';
import { r1 } from '../utils';

export type KatabLayout = 'ralli' | 'toran' | 'medallion';

const craft: CraftInfo = {
  craftName: 'Katab Appliqué',
  region: 'Saurashtra & Kutch, Gujarat',
  community: 'Kathiawar & Kutch women artisans',
  howMade: 'Cut fabric shapes with turned edges hand-tacked with running stitches.',
  giStatus: 'unknown',
  sources: [
    { label: 'Appliqué in Kathiawar · PDF, p. 254', url: 'https://ignca.gov.in/PDF_data/Report_Mapping_Indian_Textiles.pdf#page=254' },
  ],
};

const presets: Palette[] = [
  { name: 'Ralli Classic', ground: '#F5EFE2', main: '#B92B27', accent: '#1E3A5F', extra: '#D99B26' },
  { name: 'Mustard & Leaf', ground: '#D99B26', main: '#1E4D3B', accent: '#FAF4E8', extra: '#8F241E' },
  { name: 'Midnight Patch', ground: '#1E1B18', main: '#C83E37', accent: '#2D6A4F', extra: '#F4EDE0' },
];

function renderKatab(opts: Record<string, number | string | boolean>, palette: Palette) {
  const layout = (opts.layout as KatabLayout) ?? 'ralli';
  const reverse = Boolean(opts.reverse ?? false);
  const size = 120;
  const gCol = reverse ? palette.main : palette.ground;
  const mCol = reverse ? palette.ground : palette.main;
  const { accent } = palette;
  const gold = palette.extra ?? accent;

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${gCol}"/>`];

  if (layout === 'ralli') {
    const h = size / 2;
    parts.push(`<polygon points="0,0 ${h},0 ${h},${h}" fill="${mCol}"/>`);
    parts.push(`<polygon points="${h},0 ${size},0 ${h},${h}" fill="${accent}"/>`);
    parts.push(`<polygon points="0,${h} ${h},${h} ${h},${size}" fill="${gold}"/>`);
    parts.push(`<polygon points="${h},${h} ${size},${h} ${size},${size}" fill="${mCol}"/>`);
    parts.push(`<rect x="2" y="2" width="${size - 4}" height="${size - 4}" fill="none" stroke="${gCol}" stroke-width="1.2" stroke-dasharray="3 2.5"/>`);
  } else if (layout === 'toran') {
    for (let i = 0; i < 3; i++) {
      const cx = (i + 0.5) * (size / 3);
      parts.push(`<path d="M${r1(i * (size / 3))} 0 L${r1(cx)} ${size * 0.68} L${r1((i + 1) * (size / 3))} 0 Z" fill="${i % 2 === 0 ? mCol : accent}" stroke="${gold}" stroke-width="1.2" stroke-dasharray="3 2"/>`);
      parts.push(`<circle cx="${r1(cx)}" cy="${r1(size * 0.78)}" r="4" fill="${gold}"/>`);
    }
  } else {
    const c = size / 2;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const px = c + Math.cos(a) * 30;
      const py = c + Math.sin(a) * 30;
      parts.push(`<ellipse cx="${r1(px)}" cy="${r1(py)}" rx="14" ry="7" transform="rotate(${i * 45},${r1(px)},${r1(py)})" fill="${i % 2 === 0 ? mCol : accent}" stroke="${gCol}" stroke-width="1" stroke-dasharray="2 2"/>`);
    }
    parts.push(`<circle cx="${c}" cy="${c}" r="10" fill="${gold}" stroke="${gCol}" stroke-width="1.2"/>`);
  }

  return { tile: parts.join(''), size };
}

export const katabStyle: PatternStyle = secureStyle({
  id: 'katab',
  name: 'Katab',
  shortDesc: 'Inspired by Applique, Kutch and Saurashtra.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'layout',
      label: 'Layout',
      type: 'select',
      defaultValue: 'ralli',
      options: [
        { label: 'Ralli', value: 'ralli' },
        { label: 'Toran', value: 'toran' },
        { label: 'Medallion', value: 'medallion' },
      ],
    },
    { key: 'reverse', label: 'Reverse', type: 'toggle', defaultValue: false },
  ],
  render: renderKatab,
});
