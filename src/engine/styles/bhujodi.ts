import { secureStyle } from '../utils';
/** Bhujodi — extra-weft handloom weaving of Kutch. */
import type { CraftInfo, Palette, PatternStyle } from '../types';
import { createRng, r1 } from '../utils';

export type BhujodiGround = 'plain' | 'stripe' | 'check';

const craft: CraftInfo = {
  craftName: 'Bhujodi Weaving',
  region: 'Bhujodi (Kutch), Gujarat',
  community: 'Vankar weavers',
  howMade: 'Extra-weft geometric motifs inlaid by hand on pit looms.',
  giStatus: 'unknown',
  giNote: 'The registration covers Kachchh Shawls. Broader Bhujodi weaving remains unverified.',

  sources: [
    { label: 'Kachchh Shawls · Application 174 · Certificate 157', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/174' },
  ],
};

const presets: Palette[] = [
  { name: 'Kutch Classic', ground: '#F4EFE4', main: '#1B2D4F', accent: '#8E2424', extra: '#2D6A4F' },
  { name: 'Undyed Wool',   ground: '#EFECE6', main: '#24211E', accent: '#6B655E', extra: '#11100E' },
  { name: 'Ash & Rose',    ground: '#E3E2DF', main: '#3D3B38', accent: '#C85A7C', extra: '#8A8782' },
];

function renderBhujodi(opts: Record<string, number | string | boolean>, palette: Palette) {
  const groundType = (opts.groundType as BhujodiGround) ?? 'plain';
  const seed = Math.round(Number(opts.seed ?? 1));
  const scale = Math.round(Number(opts.scale ?? 80));
  const size = Math.round(scale * 1.5);
  const rng = createRng(seed);
  const { ground, main, accent } = palette;
  const green = palette.extra ?? accent;
  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  // Subtle warp/weft grain
  for (let i = 0; i < size; i += 6) {
    parts.push(`<line x1="0" y1="${i}" x2="${size}" y2="${i}" stroke="${main}" stroke-width="0.4" opacity="${(0.06 + rng() * 0.04).toFixed(2)}"/>`);
  }
  if (groundType === 'stripe' || groundType === 'check') {
    for (let x = 0; x < size; x += size / 4) {
      parts.push(`<line x1="${r1(x)}" y1="0" x2="${r1(x)}" y2="${size}" stroke="${main}" stroke-width="1.4" opacity="0.22"/>`);
    }
  }
  if (groundType === 'check') {
    for (let y = 0; y < size; y += size / 4) {
      parts.push(`<line x1="0" y1="${r1(y)}" x2="${size}" y2="${r1(y)}" stroke="${accent}" stroke-width="1.2" opacity="0.2"/>`);
    }
  }

  // Extra-weft zigzag + stepped diamond + dot row
  const row1 = size * 0.25;
  const row2 = size * 0.55;
  const row3 = size * 0.85;
  const step = size / 4;

  // Zigzag band
  const zPts: string[] = [];
  for (let i = 0; i <= 4; i++) {
    zPts.push(`${r1(i * step)},${r1(i % 2 === 0 ? row1 - 8 : row1 + 8)}`);
  }
  parts.push(`<polyline points="${zPts.join(' ')}" fill="none" stroke="${main}" stroke-width="2.4" stroke-linejoin="miter"/>`);

  // Stepped diamonds
  for (let i = 0; i < 2; i++) {
    const cx = (i + 0.5) * (size / 2);
    const s = step * 0.42;
    parts.push(`<polygon points="${r1(cx)},${r1(row2 - s)} ${r1(cx + s)},${r1(row2)} ${r1(cx)},${r1(row2 + s)} ${r1(cx - s)},${r1(row2)}" fill="${accent}"/>`);
    parts.push(`<polygon points="${r1(cx)},${r1(row2 - s * 0.45)} ${r1(cx + s * 0.45)},${r1(row2)} ${r1(cx)},${r1(row2 + s * 0.45)} ${r1(cx - s * 0.45)},${r1(row2)}" fill="${green}"/>`);
  }

  // Raised dot row
  for (let i = 0; i < 8; i++) {
    const cx = (i + 0.5) * (size / 8);
    parts.push(`<circle cx="${r1(cx)}" cy="${r1(row3)}" r="2.4" fill="${i % 2 === 0 ? main : accent}"/>`);
  }

  return { tile: parts.join(''), size };
}

export const bhujodiStyle: PatternStyle = secureStyle({
  id: 'bhujodi',
  name: 'Bhujodi',
  shortDesc: 'Inspired by Extra-weft weaving, Kutch.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'groundType',
      label: 'Ground',
      type: 'select',
      defaultValue: 'plain',
      options: [
        { label: 'Plain', value: 'plain' },
        { label: 'Stripe', value: 'stripe' },
        { label: 'Check', value: 'check' },
      ],
    },
    { key: 'scale', label: 'Scale', type: 'range', defaultValue: 80, min: 60, max: 130, step: 5, unit: 'px' },
  ],
  render: renderBhujodi,
});
