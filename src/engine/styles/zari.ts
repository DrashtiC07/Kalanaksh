import { secureStyle } from '../utils';
/**
 * Surat Zari & Kinkhab — metallic gold/silver brocade and threadwork of Surat, Gujarat.
 * Features royal kinkhab floral medallions, scalloped buta lattices, and zari checks.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';

export type ZariMotif = 'kinkhab' | 'buta-jaal' | 'zari-check';

const craft: CraftInfo = {
  craftName: 'Surat Zari & Kinkhab',
  region: 'Surat, Gujarat',
  community: 'Surat Zari artisans',
  howMade:
    'Fine silver or copper wires plated with gold are twisted around silk core threads (kasab) ' +
    'and woven or couched into brocade medallions, floral creepers, and bridal borders.',
  giStatus: 'yes',
  giNote: 'Surat Zari Craft',
  sources: [
    { label: 'Surat Zari Craft · Application 171 · Certificate 141', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/171' },
  ],
};

const presets: Palette[] = [
  { name: 'Royal Kinkhab', ground: '#6A1419', main: '#E4BD5C', accent: '#FAF0D7', extra: '#3D0B0E' },
  { name: 'Emerald Zari',  ground: '#123328', main: '#E8C568', accent: '#F6EEDF', extra: '#8F1D1B' },
  { name: 'Midnight Gold', ground: '#151926', main: '#E2BA58', accent: '#C44536', extra: '#F5EFE0' },
  { name: 'Ivory Kasab',   ground: '#F5EFE2', main: '#B08535', accent: '#7D191E', extra: '#1E2D44' },
];

function renderZari(
  opts: Record<string, number | string | boolean>,
  palette: Palette,
): { tile: string; size: number } {
  const motif = (opts.motif as ZariMotif) ?? 'kinkhab';
  const scale = Math.round((opts.scale as number) ?? 85);
  const size = Math.round(scale * 1.5);
  const { ground, main, accent } = palette;

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  if (motif === 'kinkhab') {
    const centres: [number, number][] = [
      [size / 2, size / 2],
      [0, 0],
      [size, 0],
      [0, size],
      [size, size],
    ];
    const r = size * 0.24;
    for (const [cx, cy] of centres) {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${main}" stroke-width="1.3" stroke-dasharray="3 2"/>`);
      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        const px = cx + Math.cos(ang) * (r * 0.65);
        const py = cy + Math.sin(ang) * (r * 0.65);
        parts.push(`<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * 0.28).toFixed(1)}" ry="${(r * 0.14).toFixed(1)}" transform="rotate(${i * 45},${px.toFixed(1)},${py.toFixed(1)})" fill="${main}" opacity="0.9"/>`);
      }
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${(r * 0.22).toFixed(1)}" fill="${accent}"/>`);
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${(r * 0.1).toFixed(1)}" fill="${main}"/>`);
    }
  } else if (motif === 'buta-jaal') {
    const step = size / 2;
    for (let r = 0; r <= 2; r++) {
      for (let c = 0; c <= 2; c++) {
        const cx = c * step;
        const cy = r * step;
        const s = step * 0.46;
        parts.push(`<path d="M ${cx} ${cy - s} Q ${cx + s * 0.5} ${cy} ${cx} ${cy + s} Q ${cx - s * 0.5} ${cy} ${cx} ${cy - s} Z" fill="none" stroke="${main}" stroke-width="1.4"/>`);
        parts.push(`<path d="M ${cx - s} ${cy} Q ${cx} ${cy - s * 0.5} ${cx + s} ${cy} Q ${cx} ${cy + s * 0.5} ${cx - s} ${cy} Z" fill="none" stroke="${main}" stroke-width="1.4"/>`);
        parts.push(`<circle cx="${cx}" cy="${cy}" r="3.2" fill="${accent}"/>`);
      }
    }
  } else {
    // Zari check with corner rosettes
    const step = size / 3;
    for (let i = 0; i <= 3; i++) {
      const pos = i * step;
      parts.push(`<line x1="${pos}" y1="0" x2="${pos}" y2="${size}" stroke="${main}" stroke-width="1.5" opacity="0.85"/>`);
      parts.push(`<line x1="0" y1="${pos}" x2="${size}" y2="${pos}" stroke="${main}" stroke-width="1.5" opacity="0.85"/>`);
      parts.push(`<line x1="${pos + 3}" y1="0" x2="${pos + 3}" y2="${size}" stroke="${accent}" stroke-width="0.5" opacity="0.5"/>`);
      parts.push(`<line x1="0" y1="${pos + 3}" x2="${size}" y2="${pos + 3}" stroke="${accent}" stroke-width="0.5" opacity="0.5"/>`);
    }
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const cx = (c + 0.5) * step;
        const cy = (r + 0.5) * step;
        parts.push(`<polygon points="${cx},${cy - 5} ${cx + 5},${cy} ${cx},${cy + 5} ${cx - 5},${cy}" fill="${main}"/>`);
        parts.push(`<circle cx="${cx}" cy="${cy}" r="1.8" fill="${accent}"/>`);
      }
    }
  }

  return { tile: parts.join(''), size };
}

export const zariStyle: PatternStyle = secureStyle({
  id: 'zari',
  name: 'Zari Kinkhab',
  shortDesc: 'Inspired by Metallic gold threadwork, brocade medallions, and zari checks from Surat.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'motif',
      label: 'Motif',
      type: 'select',
      defaultValue: 'kinkhab',
      options: [
        { label: 'Kinkhab Medallion', value: 'kinkhab' },
        { label: 'Buta Jaal',         value: 'buta-jaal' },
        { label: 'Zari Check',        value: 'zari-check' },
      ],
    },
    {
      key: 'scale',
      label: 'Scale',
      type: 'range',
      defaultValue: 85,
      min: 60,
      max: 135,
      step: 5,
      unit: 'px',
    },
  ],
  render: renderZari,
});
