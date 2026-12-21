import { secureStyle } from '../utils';
/**
 * Moti Bharat (Beadwork) — geometric beadwork of Khambhat and Saurashtra, Gujarat.
 * Glass beads are threaded in dense interlocking rows to form glossy diamond lattices,
 * toran scallops, and stepped medallions.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';

export type MotiMotif = 'bead-lattice' | 'toran-diamond' | 'stepped-rosette';

const craft: CraftInfo = {
  craftName: 'Moti Bharat (Beadwork)',
  region: 'Khambhat & Saurashtra, Gujarat',
  community: 'Kathiawar & Khambhat beadwork artisans',
  howMade:
    'Opaque white and coloured glass beads are strung on cotton thread using a single needle, ' +
    'locking each bead at an angle so geometric bands and diamonds hold crisp structural tension.',
  giStatus: 'yes',
  giNote: 'Saurashtra Moti Bharatkam (Bead Work) of Gujarat',
  sources: [
    { label: 'Saurashtra Moti Bharatkam (Bead Work) of Gujarat · Application 1280', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/1280' },
  ],
};

const presets: Palette[] = [
  { name: 'Original',       ground: '#141A29', main: '#F7F3EA', accent: '#D64933', extra: '#E9B949' },
  { name: 'Khambhat Chalk', ground: '#F7F3EA', main: '#B92B27', accent: '#1D3557', extra: '#E09F3E' },
  { name: 'Kathiawar Sky',  ground: '#1D3557', main: '#F7F3EA', accent: '#E09F3E', extra: '#C83E37' },
  { name: 'Obsidian Bead',  ground: '#171513', main: '#FAF6EE', accent: '#D64933', extra: '#457B9D' },
];

function bead(cx: number, cy: number, r: number, fill: string, shine: string): string {
  return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${fill}"/><circle cx="${(cx - r * 0.28).toFixed(1)}" cy="${(cy - r * 0.28).toFixed(1)}" r="${(r * 0.28).toFixed(1)}" fill="${shine}" opacity="0.55"/>`;
}

function renderMoti(
  opts: Record<string, number | string | boolean>,
  palette: Palette,
): { tile: string; size: number } {
  const motif = (opts.motif as MotiMotif) ?? 'bead-lattice';
  const beadSize = Number(opts.beadSize ?? 3.6);
  const cols = 12;
  const step = Math.round(beadSize * 2.8);
  const size = cols * step;
  const { ground, main, accent } = palette;
  const extra = palette.extra ?? accent;

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  for (let r = 0; r < cols; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = (c + 0.5) * step;
      const cy = (r + 0.5) * step;
      const dx = Math.abs(c - (cols - 1) / 2);
      const dy = Math.abs(r - (cols - 1) / 2);
      const manhattan = Math.round(dx + dy);

      let col = ground;
      if (motif === 'bead-lattice') {
        if (manhattan === 5 || manhattan === 6) col = main;
        else if (manhattan === 3) col = accent;
        else if (manhattan <= 1) col = extra;
        else col = main; // subtle border beads
        if (col === main && manhattan !== 5 && manhattan !== 6) {
          parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(beadSize * 0.45).toFixed(1)}" fill="${accent}" opacity="0.25"/>`);
          continue;
        }
      } else if (motif === 'toran-diamond') {
        const mod = (r + c) % 4;
        if (mod === 0) col = main;
        else if (mod === 2) col = accent;
        else if (r % 6 === 0 || c % 6 === 0) col = extra;
        else continue;
      } else {
        // Stepped rosette
        if (manhattan <= 1) col = extra;
        else if (manhattan === 2 || manhattan === 3) col = main;
        else if (manhattan === 4) col = accent;
        else if (r === 0 || c === 0 || r === cols - 1 || c === cols - 1) col = main;
        else continue;
      }
      parts.push(bead(cx, cy, beadSize, col, '#FFFFFF'));
    }
  }

  return { tile: parts.join(''), size };
}

export const motiStyle: PatternStyle = secureStyle({
  id: 'moti',
  name: 'Moti Bharat',
  shortDesc: 'Inspired by Glass beadwork, Kutch and Saurashtra.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'motif',
      label: 'Pattern',
      type: 'select',
      defaultValue: 'bead-lattice',
      options: [
        { label: 'Bead Lattice',    value: 'bead-lattice' },
        { label: 'Toran Diamond',   value: 'toran-diamond' },
        { label: 'Stepped Rosette', value: 'stepped-rosette' },
      ],
    },
    {
      key: 'beadSize',
      label: 'Bead size',
      type: 'range',
      defaultValue: 3.6,
      min: 2.5,
      max: 5,
      step: 0.2,
      unit: 'px',
    },
  ],
  render: renderMoti,
});
