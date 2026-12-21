import { secureStyle } from '../utils';
/**
 * Rogan Painting — rare castor-oil art from Nirona, Kutch (Gujarat).
 * A 400-year-old craft where thickened castor oil and natural pigments
 * are drawn using a metal stylus (kalam) into intricate floral trellises,
 * concentric rosettes, and Tree of Life motifs.
 * GI-tagged craft practiced exclusively in Kutch.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';

export type RoganMotif = 'rosette' | 'trellis' | 'tree-petal' | 'border-arch';

const craft: CraftInfo = {
  craftName: 'Rogan Painting',
  region: 'Nirona (Kutch), Gujarat',
  community: 'Khatri artisan families',
  howMade:
    'Boiled castor oil residue (rogan) is mixed with mineral pigments. ' +
    'Artisans trail thread-like paste onto dark cotton using a 6-inch metal rod, ' +
    'then fold the fabric in half to mirror the design symmetrically.',
  giStatus: 'yes',
  giNote: 'Kutch Rogan Craft',

  sources: [
    { label: 'Kutch Rogan Craft · Application 718 · Certificate 566', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/718' },
  ],
};

const presets: Palette[] = [
  { name: 'Nirona Indigo', ground: '#121927', main: '#E8C547', accent: '#E0533C', extra: '#65A36A' },
  { name: 'Kutch Ochre',   ground: '#261C14', main: '#F2D388', accent: '#D9534F', extra: '#5B8C5A' },
  { name: 'Velvet Black',  ground: '#141416', main: '#FFFFFF', accent: '#E8C547', extra: '#C94B32' },
  { name: 'Madder Silk',   ground: '#6E1B1B', main: '#FAF2DA', accent: '#F0C05A', extra: '#284634' },
];

function renderRogan(
  opts: Record<string, number | string | boolean>,
  palette: Palette,
): { tile: string; size: number } {
  const motif = (opts.motif as RoganMotif) ?? 'rosette';
  const scale = Math.round((opts.scale as number) ?? 90);
  const size = Math.round(scale * 1.5);
  const { ground, main, accent } = palette;
  const green = palette.extra ?? '#65A36A';

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  if (motif === 'rosette') {
    // 4 mirrored corner medallions + 1 central rosette (Rogan folding symmetry)
    const centres: [number, number, number][] = [
      [size / 2, size / 2, size * 0.38],
      [0, 0, size * 0.38],
      [size, 0, size * 0.38],
      [0, size, size * 0.38],
      [size, size, size * 0.38],
    ];

    for (const [cx, cy, r] of centres) {
      // Concentric delicate rings
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r * 0.9}" fill="none" stroke="${main}" stroke-width="1.2" stroke-dasharray="3 3"/>`);
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="none" stroke="${accent}" stroke-width="1.4"/>`);
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r * 0.5}" fill="none" stroke="${main}" stroke-width="0.8"/>`);

      // 12 floral teardrop petals (stylus trail)
      const petals = 12;
      for (let i = 0; i < petals; i++) {
        const ang = (i * 2 * Math.PI) / petals;
        const px = cx + Math.cos(ang) * (r * 0.72);
        const py = cy + Math.sin(ang) * (r * 0.72);
        const col = i % 2 === 0 ? accent : green;
        parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(r * 0.08).toFixed(1)}" fill="${col}"/>`);
        parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(r * 0.035).toFixed(1)}" fill="${main}"/>`);
      }

      // Inner floral ring
      for (let i = 0; i < 6; i++) {
        const ang = (i * 2 * Math.PI) / 6 + Math.PI / 6;
        const px = cx + Math.cos(ang) * (r * 0.38);
        const py = cy + Math.sin(ang) * (r * 0.38);
        parts.push(`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(r * 0.06).toFixed(1)}" fill="${main}"/>`);
      }

      // Centre droplet
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r * 0.14}" fill="${main}"/>`);
      parts.push(`<circle cx="${cx}" cy="${cy}" r="${r * 0.07}" fill="${accent}"/>`);
    }

    // Connecting scroll lines
    parts.push(
      `<line x1="0" y1="${size / 2}" x2="${size}" y2="${size / 2}" stroke="${main}" stroke-width="0.5" stroke-dasharray="2 3" opacity="0.35"/>`,
    );
    parts.push(
      `<line x1="${size / 2}" y1="0" x2="${size / 2}" y2="${size}" stroke="${main}" stroke-width="0.5" stroke-dasharray="2 3" opacity="0.35"/>`,
    );

  } else if (motif === 'trellis') {
    // Floral ogival trellis lattice
    const step = size / 2;
    for (let r = 0; r <= 2; r++) {
      for (let c = 0; c <= 2; c++) {
        const cx = c * step;
        const cy = r * step;
        const s = step * 0.48;

        // Diamond trellis arch
        parts.push(
          `<path d="M ${cx - s} ${cy} Q ${cx} ${cy - s * 0.9} ${cx + s} ${cy} Q ${cx} ${cy + s * 0.9} ${cx - s} ${cy}" fill="none" stroke="${main}" stroke-width="1.2"/>`,
        );
        parts.push(
          `<path d="M ${cx - s * 0.75} ${cy} Q ${cx} ${cy - s * 0.65} ${cx + s * 0.75} ${cy} Q ${cx} ${cy + s * 0.65} ${cx - s * 0.75} ${cy}" fill="none" stroke="${accent}" stroke-width="0.8" stroke-dasharray="2 2"/>`,
        );

        // Petal bouquet inside trellis
        parts.push(`<circle cx="${cx}" cy="${cy}" r="3.5" fill="${accent}"/>`);
        parts.push(`<circle cx="${cx}" cy="${cy - 7}" r="2.2" fill="${main}"/>`);
        parts.push(`<circle cx="${cx}" cy="${cy + 7}" r="2.2" fill="${main}"/>`);
        parts.push(`<circle cx="${cx - 7}" cy="${cy}" r="2.2" fill="${green}"/>`);
        parts.push(`<circle cx="${cx + 7}" cy="${cy}" r="2.2" fill="${green}"/>`);
      }
    }

  } else if (motif === 'tree-petal') {
    // Tree of life stylized paisley / teardrop petals
    const cells = 3;
    const cw = size / cells;
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const cx = (c + 0.5) * cw;
        const cy = (r + 0.5) * cw;
        const flip = (r + c) % 2 === 0 ? 1 : -1;

        // Flowing petal curve
        parts.push(
          `<path d="M ${cx} ${cy + cw * 0.35 * flip} C ${cx + cw * 0.3} ${cy + cw * 0.1 * flip}, ${cx + cw * 0.25} ${cy - cw * 0.3 * flip}, ${cx} ${cy - cw * 0.35 * flip} C ${cx - cw * 0.25} ${cy - cw * 0.3 * flip}, ${cx - cw * 0.3} ${cy + cw * 0.1 * flip}, ${cx} ${cy + cw * 0.35 * flip}" fill="none" stroke="${main}" stroke-width="1.4"/>`,
        );
        parts.push(
          `<circle cx="${cx}" cy="${cy}" r="${cw * 0.1}" fill="${accent}"/>`,
        );
        parts.push(
          `<circle cx="${cx}" cy="${cy - cw * 0.18 * flip}" r="${cw * 0.05}" fill="${green}"/>`,
        );
        parts.push(
          `<circle cx="${cx}" cy="${cy + cw * 0.18 * flip}" r="${cw * 0.05}" fill="${main}"/>`,
        );
      }
    }

  } else { // border-arch
    // Consecutive ornate scalloped arches
    const rows = 4;
    const rh = size / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      const cols = 4;
      const cw = size / cols;
      for (let c = 0; c < cols; c++) {
        const x = c * cw;
        // Scalloped floral arch
        parts.push(
          `<path d="M ${x} ${y + rh} Q ${x + cw * 0.25} ${y + rh * 0.3} ${x + cw * 0.5} ${y + rh * 0.15} Q ${x + cw * 0.75} ${y + rh * 0.3} ${x + cw} ${y + rh}" fill="none" stroke="${main}" stroke-width="1.3"/>`,
        );
        parts.push(
          `<circle cx="${x + cw * 0.5}" cy="${y + rh * 0.38}" r="2.8" fill="${accent}"/>`,
        );
        parts.push(
          `<circle cx="${x + cw * 0.5}" cy="${y + rh * 0.6}" r="1.8" fill="${green}"/>`,
        );
      }
      parts.push(`<line x1="0" y1="${y + rh}" x2="${size}" y2="${y + rh}" stroke="${main}" stroke-width="0.8"/>`);
    }
  }

  return { tile: parts.join(''), size };
}

export const roganStyle: PatternStyle = secureStyle({
  id: 'rogan',
  name: 'Rogan Art',
  shortDesc: 'Inspired by Castor-oil stylus painted floral rosettes & trellises from Nirona.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'motif',
      label: 'Motif',
      type: 'select',
      defaultValue: 'rosette',
      options: [
        { label: 'Mirrored Rosette', value: 'rosette' },
        { label: 'Floral Trellis',   value: 'trellis' },
        { label: 'Tree of Life',     value: 'tree-petal' },
        { label: 'Scalloped Arch',   value: 'border-arch' },
      ],
    },
    {
      key: 'scale',
      label: 'Scale',
      type: 'range',
      defaultValue: 90,
      min: 60,
      max: 140,
      step: 5,
      unit: 'px',
    },
  ],
  render: renderRogan,
});
