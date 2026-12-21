import { secureStyle } from '../utils';
/**
 * Pure geometric patterns inspired by Warli mud-wall painting (rice-paste on geru ochre).
 * Strictly geometric: triangles, circles, dot chains, diamond borders, sun/moon, trees, creepers.
 * NO human figures, NO chowk, NO deities, NO ritual scenes.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';
import { createRng, jitter, r1 } from '../utils';

export type WarliMotif = 'trees' | 'border' | 'sun-moon';

const craft: CraftInfo = {
  craftName: 'Warli Geometry',
  region: 'Dang & Valsad border, Gujarat',
  community: 'Warli community',
  howMade: 'Geometry inspired by Warli painting, a living tradition.',
  giStatus: 'yes',
  giNote: 'Warli Painting',
  sources: [
    { label: 'Warli Painting · Application 239 · Certificate 208', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/239' },
  ],
};

const presets: Palette[] = [
  { name: 'Geru Ochre',   ground: '#8C3F27', main: '#FAF6EE', accent: '#E8D8C0', extra: '#5E2716' },
  { name: 'Red Mud',      ground: '#70291D', main: '#FFFFFF', accent: '#F2E4CE', extra: '#4B1910' },
  { name: 'Cowdung Slate', ground: '#4A433B', main: '#F7F3EA', accent: '#DCD4C6', extra: '#2F2A24' },
];

function renderWarli(opts: Record<string, number | string | boolean>, palette: Palette) {
  const motif = (opts.motif as WarliMotif) ?? 'trees';
  const seed = Math.round(Number(opts.seed ?? 1));
  const scale = Math.round(Number(opts.scale ?? 85));
  const size = Math.round(scale * 1.4);
  const rng = createRng(seed);
  const { ground, main, accent } = palette;

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  if (motif === 'trees') {
    const step = size / 2;
    for (let i = 0; i < 2; i++) {
      const cx = (i + 0.5) * step;
      const base = size * 0.85;
      parts.push(`<line x1="${r1(cx)}" y1="${r1(base)}" x2="${r1(cx)}" y2="${r1(size * 0.25)}" stroke="${main}" stroke-width="1.8" stroke-linecap="round"/>`);
      for (let t = 0; t < 3; t++) {
        const y = size * (0.28 + t * 0.16);
        const w = 12 + t * 6;
        parts.push(`<polygon points="${r1(cx)},${r1(jitter(rng, y - 10))} ${r1(cx - w)},${r1(y + 8)} ${r1(cx + w)},${r1(y + 8)}" fill="none" stroke="${main}" stroke-width="1.4" stroke-linejoin="round"/>`);
      }
    }
    // Dot chain horizon
    for (let x = 6; x < size; x += 10) {
      parts.push(`<circle cx="${x}" cy="${r1(size * 0.92)}" r="1.4" fill="${accent}"/>`);
    }
  } else if (motif === 'border') {
    const step = size / 4;
    for (let c = 0; c < 4; c++) {
      const cx = (c + 0.5) * step;
      const cy = size / 2;
      const s = step * 0.42;
      parts.push(`<polygon points="${r1(cx)},${r1(cy - s)} ${r1(cx + s)},${r1(cy)} ${r1(cx)},${r1(cy + s)} ${r1(cx - s)},${r1(cy)}" fill="none" stroke="${main}" stroke-width="1.5"/>`);
      parts.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="2.2" fill="${accent}"/>`);
    }
    parts.push(`<line x1="0" y1="${r1(size * 0.22)}" x2="${size}" y2="${r1(size * 0.22)}" stroke="${main}" stroke-width="1.2" stroke-dasharray="3 3"/>`);
    parts.push(`<line x1="0" y1="${r1(size * 0.78)}" x2="${size}" y2="${r1(size * 0.78)}" stroke="${main}" stroke-width="1.2" stroke-dasharray="3 3"/>`);
  } else {
    const cx = size / 2;
    const cy = size / 2;
    parts.push(`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(size * 0.16)}" fill="none" stroke="${main}" stroke-width="1.8"/>`);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      parts.push(`<line x1="${r1(cx + Math.cos(a) * size * 0.22)}" y1="${r1(cy + Math.sin(a) * size * 0.22)}" x2="${r1(cx + Math.cos(a) * size * 0.34)}" y2="${r1(cy + Math.sin(a) * size * 0.34)}" stroke="${main}" stroke-width="1.4" stroke-linecap="round"/>`);
    }
    for (let x = 8; x < size; x += 14) {
      parts.push(`<circle cx="${x}" cy="10" r="1.5" fill="${accent}"/>`);
      parts.push(`<circle cx="${x}" cy="${r1(size - 10)}" r="1.5" fill="${accent}"/>`);
    }
  }

  return { tile: parts.join(''), size };
}

export const warliStyle: PatternStyle = secureStyle({
  id: 'warli',
  name: 'Warli',
  shortDesc: 'Inspired by Warli painting, a living tradition.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'motif',
      label: 'Motif',
      type: 'select',
      defaultValue: 'trees',
      options: [
        { label: 'Trees', value: 'trees' },
        { label: 'Border', value: 'border' },
        { label: 'Sun', value: 'sun-moon' },
      ],
    },
    { key: 'scale', label: 'Scale', type: 'range', defaultValue: 85, min: 60, max: 130, step: 5, unit: 'px' },
  ],
  render: renderWarli,
});
