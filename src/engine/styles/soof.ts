import { secureStyle } from '../utils';
/**
 * Soof Embroidery — counted-thread geometric embroidery of Kutch (Sodha, Meghwal & Jat).
 * Worked from the reverse side of the cloth by counting warp and weft threads,
 * creating crisp triangle-based stars, chevrons, and stepped diamonds without outlines.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';

export type SoofMotif = 'triangle-star' | 'chevron-net' | 'stepped-diamond';

const craft: CraftInfo = {
  craftName: 'Soof Embroidery',
  region: 'Kutch, Gujarat',
  community: 'Sodha, Meghwal & Jat communities',
  howMade:
    'Artisans count warp and weft threads from the back of fine cotton cloth using a surface satin stitch, ' +
    'building symmetrical triangles and diamonds purely by geometry without any drawn pattern.',
  giStatus: 'yes',
  giNote: 'Gujarat Suf Embroidery',

  sources: [
    { label: 'Gujarat Suf Embroidery · Application 997 · Certificate 620', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/997' },
  ],
};

const presets: Palette[] = [
  { name: 'Sodha Crimson', ground: '#8F1D1B', main: '#FAF3E3', accent: '#E5B842', extra: '#1C2D4A' },
  { name: 'Banni Indigo',  ground: '#182640', main: '#F5EFE2', accent: '#D64531', extra: '#E5B842' },
  { name: 'Desert Ivory',  ground: '#F3ECE0', main: '#8F1D1B', accent: '#182640', extra: '#C49A38' },
  { name: 'Kohl & Gold',   ground: '#171412', main: '#E5B842', accent: '#D64531', extra: '#FAF3E3' },
];

function tri(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, fill: string): string {
  return `<polygon points="${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${x3.toFixed(1)},${y3.toFixed(1)}" fill="${fill}"/>`;
}

function renderSoof(
  opts: Record<string, number | string | boolean>,
  palette: Palette,
): { tile: string; size: number } {
  const motif = (opts.motif as SoofMotif) ?? 'triangle-star';
  const scale = Math.round((opts.scale as number) ?? 80);
  const size = Math.round(scale * 1.5);
  const { ground, main, accent } = palette;
  const extra = palette.extra ?? accent;

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  if (motif === 'triangle-star') {
    const grid = 2;
    const cell = size / grid;
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const cx = (c + 0.5) * cell;
        const cy = (r + 0.5) * cell;
        const h = cell * 0.42;
        const w = cell * 0.22;
        // 4 inward-pointing counted-thread triangles forming a Soof star
        parts.push(tri(cx, cy - 3, cx - w, cy - h, cx + w, cy - h, main));
        parts.push(tri(cx, cy + 3, cx - w, cy + h, cx + w, cy + h, main));
        parts.push(tri(cx - 3, cy, cx - h, cy - w, cx - h, cy + w, accent));
        parts.push(tri(cx + 3, cy, cx + h, cy - w, cx + h, cy + w, accent));
        // Diagonal accent triangles
        const d = cell * 0.34;
        parts.push(tri(cx - d, cy - d, cx - d * 0.45, cy - d, cx - d, cy - d * 0.45, extra));
        parts.push(tri(cx + d, cy - d, cx + d * 0.45, cy - d, cx + d, cy - d * 0.45, extra));
        parts.push(tri(cx - d, cy + d, cx - d * 0.45, cy + d, cx - d, cy + d * 0.45, extra));
        parts.push(tri(cx + d, cy + d, cx + d * 0.45, cy + d, cx + d, cy + d * 0.45, extra));
        // Centre jewel
        parts.push(`<rect x="${(cx - 3).toFixed(1)}" y="${(cy - 3).toFixed(1)}" width="6" height="6" transform="rotate(45,${cx.toFixed(1)},${cy.toFixed(1)})" fill="${accent}"/>`);
      }
    }
  } else if (motif === 'chevron-net') {
    const rows = 4;
    const rh = size / rows;
    const cols = 4;
    const cw = size / cols;
    for (let r = 0; r < rows; r++) {
      const y0 = r * rh;
      for (let c = 0; c < cols; c++) {
        const x0 = c * cw;
        const col = (r + c) % 2 === 0 ? main : accent;
        parts.push(tri(x0, y0 + rh, x0 + cw / 2, y0 + 2, x0 + cw, y0 + rh, col));
        parts.push(tri(x0 + cw * 0.22, y0 + rh, x0 + cw / 2, y0 + rh * 0.42, x0 + cw * 0.78, y0 + rh, ground));
        parts.push(`<circle cx="${(x0 + cw / 2).toFixed(1)}" cy="${(y0 + rh * 0.76).toFixed(1)}" r="2" fill="${extra}"/>`);
      }
    }
  } else {
    // Stepped diamond counted grid
    const step = size / 2;
    for (let r = 0; r <= 2; r++) {
      for (let c = 0; c <= 2; c++) {
        const cx = c * step;
        const cy = r * step;
        const s = step * 0.44;
        parts.push(`<polygon points="${cx},${cy - s} ${cx + s},${cy} ${cx},${cy + s} ${cx - s},${cy}" fill="none" stroke="${main}" stroke-width="1.6"/>`);
        parts.push(`<polygon points="${cx},${cy - s * 0.62} ${cx + s * 0.62},${cy} ${cx},${cy + s * 0.62} ${cx - s * 0.62},${cy}" fill="${accent}" opacity="0.9"/>`);
        parts.push(`<polygon points="${cx},${cy - s * 0.28} ${cx + s * 0.28},${cy} ${cx},${cy + s * 0.28} ${cx - s * 0.28},${cy}" fill="${extra}"/>`);
      }
    }
  }

  return { tile: parts.join(''), size };
}

export const soofStyle: PatternStyle = secureStyle({
  id: 'soof',
  name: 'Soof',
  shortDesc: 'Inspired by Counted-thread geometric triangles and stars from Kutch.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'motif',
      label: 'Motif',
      type: 'select',
      defaultValue: 'triangle-star',
      options: [
        { label: 'Triangle Star', value: 'triangle-star' },
        { label: 'Chevron Net',   value: 'chevron-net' },
        { label: 'Stepped Diamond', value: 'stepped-diamond' },
      ],
    },
    {
      key: 'scale',
      label: 'Scale',
      type: 'range',
      defaultValue: 80,
      min: 55,
      max: 130,
      step: 5,
      unit: 'px',
    },
  ],
  render: renderSoof,
});
