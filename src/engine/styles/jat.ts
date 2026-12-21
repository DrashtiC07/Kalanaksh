import { secureStyle } from '../utils';
/**
 * Jat & Garasia Tribal Embroidery — lesser-documented yoke embroidery of Banni, Kutch.
 * Features dense geometric cross-stitch grids, pear-shaped mirror inlays, and rich bands.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';

export type JatMotif = 'yoke-grid' | 'pear-mirror' | 'star-band';

const craft: CraftInfo = {
  craftName: 'Jat Tribal Embroidery',
  region: 'Banni (Kutch), Gujarat',
  community: 'Garasia Jat & Dhaneta Jat communities',
  howMade:
    'Dense geometric cross-stitches and tiny chain stitches worked tightly across cotton yokes, ' +
    'punctuated with small round or pear-shaped mirrors (abhla) framed in bright silk thread.',
  giStatus: 'unknown',
  giNote: 'The registry lists Kutch Embroidery. A separate GI for Jat embroidery is unverified.',

  sources: [
    { label: 'Kutch Embroidery · Application 103 · Certificate 82', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/103' },
    { label: 'Jat embroidery · PDF, p. 200', url: 'https://ignca.gov.in/PDF_data/Report_Mapping_Indian_Textiles.pdf#page=200' },
  ],
};

const presets: Palette[] = [
  { name: 'Banni Yoke',   ground: '#7C1D1A', main: '#F4EAE0', accent: '#E6AF2E', extra: '#22577A' },
  { name: 'Dhaneta Dusk', ground: '#1E1B24', main: '#E85D04', accent: '#FFBA08', extra: '#F4F1DE' },
  { name: 'Ochre Tribe',  ground: '#3D2B1F', main: '#E09F3E', accent: '#9E2A2B', extra: '#FFF3B0' },
  { name: 'Indigo Yoke',  ground: '#1B2A4A', main: '#F2E8CF', accent: '#BC4749', extra: '#E9C46A' },
];

function cross(cx: number, cy: number, s: number, col: string): string {
  return `<path d="M${(cx - s).toFixed(1)} ${(cy - s).toFixed(1)}L${(cx + s).toFixed(1)} ${(cy + s).toFixed(1)}M${(cx + s).toFixed(1)} ${(cy - s).toFixed(1)}L${(cx - s).toFixed(1)} ${(cy + s).toFixed(1)}" stroke="${col}" stroke-width="1.3" stroke-linecap="round"/>`;
}

function renderJat(
  opts: Record<string, number | string | boolean>,
  palette: Palette,
): { tile: string; size: number } {
  const motif = (opts.motif as JatMotif) ?? 'yoke-grid';
  const scale = Math.round((opts.scale as number) ?? 80);
  const size = Math.round(scale * 1.4);
  const { ground, main, accent } = palette;
  const extra = palette.extra ?? accent;

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  if (motif === 'yoke-grid') {
    const cells = 6;
    const step = size / cells;
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const cx = (c + 0.5) * step;
        const cy = (r + 0.5) * step;
        if ((r + c) % 2 === 0) {
          parts.push(cross(cx, cy, step * 0.28, main));
        } else {
          parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(step * 0.24).toFixed(1)}" fill="${accent}"/>`);
          parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(step * 0.11).toFixed(1)}" fill="${extra}"/>`);
        }
      }
    }
  } else if (motif === 'pear-mirror') {
    const grid = 2;
    const cell = size / grid;
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const cx = (c + 0.5) * cell;
        const cy = (r + 0.5) * cell;
        const s = cell * 0.34;
        // Pear / teardrop mirror frame
        parts.push(`<path d="M ${cx} ${cy - s} Q ${cx + s} ${cy + s * 0.2} ${cx} ${cy + s * 0.85} Q ${cx - s} ${cy + s * 0.2} ${cx} ${cy - s} Z" fill="${accent}" stroke="${main}" stroke-width="1.5"/>`);
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${(cy + s * 0.18).toFixed(1)}" r="${(s * 0.36).toFixed(1)}" fill="${main}"/>`);
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${(cy + s * 0.18).toFixed(1)}" r="${(s * 0.18).toFixed(1)}" fill="${extra}"/>`);
      }
    }
  } else {
    const rows = 4;
    const rh = size / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      parts.push(`<line x1="0" y1="${y}" x2="${size}" y2="${y}" stroke="${accent}" stroke-width="1.4"/>`);
      const cols = 4;
      const cw = size / cols;
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * cw;
        const cy = y + rh / 2;
        parts.push(cross(cx, cy, rh * 0.24, r % 2 === 0 ? main : extra));
        parts.push(`<circle cx="${(c * cw).toFixed(1)}" cy="${cy.toFixed(1)}" r="2.2" fill="${accent}"/>`);
      }
    }
  }

  return { tile: parts.join(''), size };
}

export const jatStyle: PatternStyle = secureStyle({
  id: 'jat',
  name: 'Jat Yoke',
  shortDesc: 'Inspired by Dense Banni cross-stitch yokes and pear-shaped mirror inlays.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'motif',
      label: 'Motif',
      type: 'select',
      defaultValue: 'yoke-grid',
      options: [
        { label: 'Yoke Grid',   value: 'yoke-grid' },
        { label: 'Pear Mirror', value: 'pear-mirror' },
        { label: 'Star Band',   value: 'star-band' },
      ],
    },
    {
      key: 'scale',
      label: 'Scale',
      type: 'range',
      defaultValue: 80,
      min: 55,
      max: 125,
      step: 5,
      unit: 'px',
    },
  ],
  render: renderJat,
});
