import { secureStyle } from '../utils';
/**
 * Mata ni Pachedi — sacred narrative textile art from the banks of Sabarmati, Ahmedabad.
 * A 300-year-old GI-tagged craft created by the Vaghari community using bamboo kalam
 * and hand-carved woodblocks with natural alum-madder red and iron black dyes.
 * Features temple shrine canopies, floral vines (jaal), and sacred border friezes.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';

export type PachediMotif = 'shrine-canopy' | 'sacred-jaal' | 'border-frieze';

const craft: CraftInfo = {
  craftName: 'Mata ni Pachedi',
  region: 'Ahmedabad (Sabarmati banks), Gujarat',
  community: 'Vaghari community artisans',
  howMade:
    'Cotton is treated with harda (myrobalan) and drawn with bamboo kalam or carved blocks. ' +
    'Lines are mordanted with iron rust and tamarind seed paste, boiled in madder root (majith) ' +
    'in large copper cauldrons on the riverbanks to reveal deep sacred reds and blacks.',
  giStatus: 'yes',
  giNote: 'Mata ni Pachedi',

  sources: [
    { label: 'Mata ni Pachedi · Application 694 · Certificate 455', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/694' },
  ],
};

const presets: Palette[] = [
  { name: 'Sabarmati Crimson', ground: '#F7EFE2', main: '#8A1C14', accent: '#1C1815', extra: '#D4A03C' },
  { name: 'Midnight Shrine',  ground: '#181412', main: '#C9382B', accent: '#F5EFE4', extra: '#D4AF37' },
  { name: 'Raw Madder',       ground: '#821D17', main: '#F7EFE2', accent: '#1A1614', extra: '#E5B858' },
  { name: 'Alum Ivory',       ground: '#FAF4EB', main: '#241E1C', accent: '#9E241A', extra: '#B8860B' },
];

function renderPachedi(
  opts: Record<string, number | string | boolean>,
  palette: Palette,
): { tile: string; size: number } {
  const motif = (opts.motif as PachediMotif) ?? 'shrine-canopy';
  const scale = Math.round((opts.scale as number) ?? 85);
  const size = Math.round(scale * 1.5);
  const { ground, main, accent } = palette;
  const ochre = palette.extra ?? '#D4A03C';

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  if (motif === 'shrine-canopy') {
    // 4 Corner temple shrine crenellations + 1 central canopy
    const grid = 2;
    const cell = size / grid;

    for (let r = 0; r <= grid; r++) {
      for (let c = 0; c <= grid; c++) {
        const cx = c * cell;
        const cy = r * cell;
        const s = cell * 0.44;

        // Stepped temple shikhara arch
        parts.push(
          `<polygon points="${cx},${cy - s} ${cx + s * 0.75},${cy - s * 0.3} ${cx + s * 0.75},${cy + s * 0.75} ${cx - s * 0.75},${cy + s * 0.75} ${cx - s * 0.75},${cy - s * 0.3}" fill="none" stroke="${main}" stroke-width="1.8"/>`,
        );
        parts.push(
          `<polygon points="${cx},${cy - s * 0.65} ${cx + s * 0.45},${cy - s * 0.15} ${cx + s * 0.45},${cy + s * 0.5} ${cx - s * 0.45},${cy + s * 0.5} ${cx - s * 0.45},${cy - s * 0.15}" fill="${accent}" opacity="0.9"/>`,
        );

        // Floral sun medallion
        parts.push(`<circle cx="${cx}" cy="${cy + s * 0.1}" r="${s * 0.22}" fill="${ochre}"/>`);
        parts.push(`<circle cx="${cx}" cy="${cy + s * 0.1}" r="${s * 0.1}" fill="${main}"/>`);

        // Spire pinnacle
        parts.push(`<line x1="${cx}" y1="${cy - s}" x2="${cx}" y2="${cy - s * 1.25}" stroke="${main}" stroke-width="1.4"/>`);
        parts.push(`<circle cx="${cx}" cy="${cy - s * 1.3}" r="2" fill="${ochre}"/>`);
      }
    }

    // Lattice grid dividing shrines
    parts.push(`<line x1="0" y1="${size / 2}" x2="${size}" y2="${size / 2}" stroke="${accent}" stroke-width="0.8" stroke-dasharray="3 3"/>`);
    parts.push(`<line x1="${size / 2}" y1="0" x2="${size / 2}" y2="${size}" stroke="${accent}" stroke-width="0.8" stroke-dasharray="3 3"/>`);

  } else if (motif === 'sacred-jaal') {
    // Intricate floral vine trellis (Bel-buti)
    const step = size / 3;
    for (let r = 0; r <= 3; r++) {
      for (let c = 0; c <= 3; c++) {
        const cx = c * step;
        const cy = r * step;

        // Flowing diagonal vine curves
        parts.push(
          `<path d="M ${cx - step / 2} ${cy} Q ${cx} ${cy - step / 3} ${cx + step / 2} ${cy}" fill="none" stroke="${main}" stroke-width="1.5"/>`,
        );
        parts.push(
          `<path d="M ${cx} ${cy - step / 2} Q ${cx + step / 3} ${cy} ${cx} ${cy + step / 2}" fill="none" stroke="${accent}" stroke-width="1.2"/>`,
        );

        // Lotus bud node
        parts.push(`<circle cx="${cx}" cy="${cy}" r="4" fill="${main}"/>`);
        parts.push(`<circle cx="${cx}" cy="${cy}" r="2.2" fill="${ochre}"/>`);

        // Leaf sprouts
        parts.push(
          `<ellipse cx="${(cx + 6).toFixed(1)}" cy="${(cy - 6).toFixed(1)}" rx="3.5" ry="1.8" transform="rotate(-45,${(cx + 6).toFixed(1)},${(cy - 6).toFixed(1)})" fill="${accent}"/>`,
        );
        parts.push(
          `<ellipse cx="${(cx - 6).toFixed(1)}" cy="${(cy + 6).toFixed(1)}" rx="3.5" ry="1.8" transform="rotate(-45,${(cx - 6).toFixed(1)},${(cy + 6).toFixed(1)})" fill="${accent}"/>`,
        );
      }
    }

  } else { // border-frieze
    // Continuous narrative temple frieze register
    const bands = 3;
    const bh = size / bands;

    for (let b = 0; b < bands; b++) {
      const y0 = b * bh;
      const cols = 5;
      const cw = size / cols;

      // Band divider
      parts.push(`<line x1="0" y1="${y0}" x2="${size}" y2="${y0}" stroke="${main}" stroke-width="1.2"/>`);
      parts.push(`<line x1="0" y1="${y0 + 4}" x2="${size}" y2="${y0 + 4}" stroke="${accent}" stroke-width="0.6"/>`);

      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * cw;
        const cy = y0 + bh / 2;

        // Fish / sacred swan stylization
        parts.push(
          `<path d="M ${cx - cw * 0.35} ${cy} Q ${cx} ${cy - bh * 0.28} ${cx + cw * 0.3} ${cy} Q ${cx} ${cy + bh * 0.28} ${cx - cw * 0.35} ${cy} Z" fill="${(b + c) % 2 === 0 ? main : accent}" stroke="${ochre}" stroke-width="0.8"/>`,
        );
        // Eye
        parts.push(`<circle cx="${cx - cw * 0.18}" cy="${cy}" r="1.5" fill="${ground}"/>`);
        // Tail
        parts.push(
          `<polygon points="${cx + cw * 0.3},${cy} ${cx + cw * 0.45},${cy - 5} ${cx + cw * 0.45},${cy + 5}" fill="${ochre}"/>`,
        );
      }
    }
    // Bottom border
    parts.push(`<line x1="0" y1="${size}" x2="${size}" y2="${size}" stroke="${main}" stroke-width="1.2"/>`);
  }

  return { tile: parts.join(''), size };
}

export const pachediStyle: PatternStyle = secureStyle({
  id: 'pachedi',
  name: 'Mata ni Pachedi',
  shortDesc: 'Inspired by Sacred shrine narrative art with madder red & iron black from Ahmedabad.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'motif',
      label: 'Motif',
      type: 'select',
      defaultValue: 'shrine-canopy',
      options: [
        { label: 'Temple Shrine',  value: 'shrine-canopy' },
        { label: 'Sacred Jaal',    value: 'sacred-jaal' },
        { label: 'Temple Frieze',  value: 'border-frieze' },
      ],
    },
    {
      key: 'scale',
      label: 'Scale',
      type: 'range',
      defaultValue: 85,
      min: 55,
      max: 135,
      step: 5,
      unit: 'px',
    },
  ],
  render: renderPachedi,
});
