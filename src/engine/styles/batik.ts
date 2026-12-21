import { secureStyle } from '../utils';
/**
 * Gujarat Batik — wax-resist dyed textiles from Mundra, Bhuj, and Vadodara.
 * Characterised by organic wax-crackle veins, concentric resist rings, and wave bands.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';

export type BatikMotif = 'crackle-ring' | 'resist-wave' | 'wax-petal';

const craft: CraftInfo = {
  craftName: 'Gujarat Batik',
  region: 'Mundra & Bhuj (Kutch), Gujarat',
  community: 'Kutch & Vadodara batik artisans',
  howMade:
    'Molten beeswax and paraffin are applied by brush or block onto cotton; ' +
    'when dipped in cold dye baths, fine cracks in the wax allow dye to seep in as delicate veins.',
  giStatus: 'unknown',
  giNote: 'Application stage · New Application',
  sources: [
    { label: 'Kutch Batik · Application 2212', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/2212' },
  ],
};

const presets: Palette[] = [
  { name: 'Mundra Indigo', ground: '#1B365D', main: '#F4EFE4', accent: '#4A7C9B', extra: '#D99B38' },
  { name: 'Terracotta Wax', ground: '#8F3224', main: '#FAF3E6', accent: '#D98A4E', extra: '#3D261C' },
  { name: 'Forest Resist', ground: '#1E4035', main: '#F2ECE1', accent: '#8FA98F', extra: '#D4A843' },
  { name: 'Ochre Crackle', ground: '#C88D32', main: '#2B1E14', accent: '#FAF3E6', extra: '#8F3224' },
];

function renderBatik(
  opts: Record<string, number | string | boolean>,
  palette: Palette,
): { tile: string; size: number } {
  const motif = (opts.motif as BatikMotif) ?? 'crackle-ring';
  const scale = Math.round((opts.scale as number) ?? 85);
  const size = Math.round(scale * 1.5);
  const { ground, main, accent } = palette;

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  // Subtle crackle veins across tile (seamless wrap at edges)
  parts.push(
    `<path d="M0 ${(size * 0.25).toFixed(1)} Q${(size * 0.35).toFixed(1)} ${(size * 0.1).toFixed(1)} ${(size * 0.6).toFixed(1)} ${(size * 0.32).toFixed(1)} T${size} ${(size * 0.25).toFixed(1)}" fill="none" stroke="${accent}" stroke-width="0.7" opacity="0.45"/>`,
    `<path d="M0 ${(size * 0.75).toFixed(1)} Q${(size * 0.4).toFixed(1)} ${(size * 0.9).toFixed(1)} ${(size * 0.7).toFixed(1)} ${(size * 0.68).toFixed(1)} T${size} ${(size * 0.75).toFixed(1)}" fill="none" stroke="${accent}" stroke-width="0.7" opacity="0.45"/>`,
  );

  if (motif === 'crackle-ring') {
    const centres: [number, number][] = [
      [size / 2, size / 2],
      [0, 0],
      [size, 0],
      [0, size],
      [size, size],
    ];
    const r = size * 0.26;
    for (const [cx, cy] of centres) {
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="${main}" stroke-width="1.6"/>`);
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${(r * 0.65).toFixed(1)}" fill="none" stroke="${accent}" stroke-width="1.2" stroke-dasharray="4 2"/>`);
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${(r * 0.3).toFixed(1)}" fill="${main}" opacity="0.9"/>`);
    }
  } else if (motif === 'resist-wave') {
    const rows = 5;
    const rh = size / rows;
    for (let r = 0; r < rows; r++) {
      const y = (r + 0.5) * rh;
      parts.push(
        `<path d="M0 ${y.toFixed(1)} Q${(size * 0.25).toFixed(1)} ${(y - rh * 0.45).toFixed(1)} ${(size * 0.5).toFixed(1)} ${y.toFixed(1)} T${size} ${y.toFixed(1)}" fill="none" stroke="${r % 2 === 0 ? main : accent}" stroke-width="2" stroke-linecap="round"/>`,
      );
      parts.push(`<circle cx="${(size * 0.25).toFixed(1)}" cy="${(y - rh * 0.1).toFixed(1)}" r="2.2" fill="${main}"/>`);
      parts.push(`<circle cx="${(size * 0.75).toFixed(1)}" cy="${(y + rh * 0.1).toFixed(1)}" r="2.2" fill="${accent}"/>`);
    }
  } else {
    const step = size / 2;
    for (let r = 0; r <= 2; r++) {
      for (let c = 0; c <= 2; c++) {
        const cx = c * step;
        const cy = r * step;
        const pr = step * 0.34;
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3;
          const px = cx + Math.cos(ang) * (pr * 0.58);
          const py = cy + Math.sin(ang) * (pr * 0.58);
          parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(pr * 0.26).toFixed(1)}" fill="none" stroke="${main}" stroke-width="1.3"/>`);
        }
        parts.push(`<circle cx="${cx}" cy="${cy}" r="${(pr * 0.22).toFixed(1)}" fill="${accent}"/>`);
      }
    }
  }

  return { tile: parts.join(''), size };
}

export const batikStyle: PatternStyle = secureStyle({
  id: 'batik',
  name: 'Batik',
  shortDesc: 'Inspired by Wax-resist rings, crackle veins, and fluid wave motifs.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'motif',
      label: 'Motif',
      type: 'select',
      defaultValue: 'crackle-ring',
      options: [
        { label: 'Crackle Ring', value: 'crackle-ring' },
        { label: 'Resist Wave',  value: 'resist-wave' },
        { label: 'Wax Petal',    value: 'wax-petal' },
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
  render: renderBatik,
});
