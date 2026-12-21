import { secureStyle } from '../utils';
/** Zardozi — raised metallic coil & sequin embroidery on satin/velvet. */
import type { CraftInfo, Palette, PatternStyle } from '../types';
import { r1 } from '../utils';

export type ZardoziMotif = 'jaal' | 'butti' | 'border';

const craft: CraftInfo = {
  craftName: 'Zardozi',
  region: 'Surat & Ahmedabad, Gujarat',
  community: 'Zardozi & Kasab artisans',
  howMade: 'Salma coils, badla ribbons, and sitara sequins couched onto rich velvet.',
  giStatus: 'unknown',
  sources: [
    { label: 'Zardozi technique · PDF, p. 246', url: 'https://ignca.gov.in/PDF_data/Report_Mapping_Indian_Textiles.pdf#page=246' },
  ],
};

const presets: Palette[] = [
  { name: 'Crimson Gold',   ground: '#5A1118', main: '#E4BD5C', accent: '#FAF0D7', extra: '#B8862D' },
  { name: 'Emerald Silver', ground: '#102F26', main: '#DCE1E7', accent: '#FFFFFF', extra: '#8F9AA6' },
  { name: 'Indigo Rose',    ground: '#161F36', main: '#E3A49C', accent: '#FAF2EE', extra: '#C47E74' },
];

function renderZardozi(opts: Record<string, number | string | boolean>, palette: Palette) {
  const motif = (opts.motif as ZardoziMotif) ?? 'jaal';
  const scale = Math.round(Number(opts.scale ?? 85));
  const size = Math.round(scale * 1.4);
  const { ground, main, accent } = palette;
  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  if (motif === 'jaal') {
    const h = size / 2;
    parts.push(`<path d="M0 ${h} Q${h / 2} 0 ${h} ${h} T${size} ${h}" fill="none" stroke="${main}" stroke-width="2" stroke-dasharray="2 1.5"/>`);
    parts.push(`<path d="M${h} 0 Q${size} ${h / 2} ${h} ${h} T${h} ${size}" fill="none" stroke="${main}" stroke-width="2" stroke-dasharray="2 1.5"/>`);
    parts.push(`<circle cx="${h}" cy="${h}" r="5.5" fill="${main}" stroke="${accent}" stroke-width="1"/>`);
  } else if (motif === 'butti') {
    const step = size / 2;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const cx = (c + 0.5) * step;
        const cy = (r + 0.5) * step;
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3;
          parts.push(`<circle cx="${r1(cx + Math.cos(ang) * 9)}" cy="${r1(cy + Math.sin(ang) * 9)}" r="2.6" fill="${main}"/>`);
        }
        parts.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="3.4" fill="${accent}"/>`);
      }
    }
  } else {
    for (const y of [size * 0.25, size * 0.75]) {
      parts.push(`<line x1="0" y1="${r1(y)}" x2="${size}" y2="${r1(y)}" stroke="${main}" stroke-width="2.4"/>`);
      for (let x = 10; x < size; x += 20) {
        parts.push(`<circle cx="${x}" cy="${r1(y)}" r="3" fill="${accent}"/>`);
      }
    }
  }

  return { tile: parts.join(''), size };
}

export const zardoziStyle: PatternStyle = secureStyle({
  id: 'zardozi',
  name: 'Zardozi',
  shortDesc: 'Inspired by Metal thread embroidery, Surat.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'motif',
      label: 'Motif',
      type: 'select',
      defaultValue: 'jaal',
      options: [
        { label: 'Jaal', value: 'jaal' },
        { label: 'Butti', value: 'butti' },
        { label: 'Border', value: 'border' },
      ],
    },
    { key: 'scale', label: 'Scale', type: 'range', defaultValue: 85, min: 60, max: 130, step: 5, unit: 'px' },
  ],
  render: renderZardozi,
});
