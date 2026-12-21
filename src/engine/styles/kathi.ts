import { secureStyle } from '../utils';
/**
 * Kathi — geometric embroidery from Saurashtra (Bhavnagar / Junagadh districts).
 * Worked in bold satin-stitch squares and stepped zigzags on a plain-weave ground.
 * TODO(verify): GI status via Geographical Indications Registry India.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';

export type KathiLayout = 'zigzag' | 'stepped-square' | 'pinwheel';

const craft: CraftInfo = {
  craftName: 'Kathi Embroidery',
  region: 'Saurashtra (Bhavnagar & Junagadh), Gujarat',
  community: 'Embroidery artisans of Saurashtra',
  howMade:
    'Bold satin-stitch squares and stepped outlines stitched in silk on a cotton base. ' +
    'Large, graphic geometry distinguishes it from finer Kutch embroidery. ' +
    'Traditionally used on horse accessories and domestic textiles.',
  giStatus: 'unknown',

  sources: [
    { label: 'Related technique · Kathi appliqué · PDF, p. 253', url: 'https://ignca.gov.in/PDF_data/Report_Mapping_Indian_Textiles.pdf#page=253' },
  ],
};

const presets: Palette[] = [
  { name: 'Saurashtra Sun',  ground: '#D94F2A', main: '#F5EFE2', accent: '#1A2D52', extra: '#E8C842' },
  { name: 'Junagadh Stone',  ground: '#3B3028', main: '#E8C842', accent: '#C0392B', extra: '#F5EFE2' },
  { name: 'Bhavnagar Cream', ground: '#F2EBDB', main: '#8B2020', accent: '#1A2D52', extra: '#D4A843' },
  { name: 'Indigo Step',     ground: '#1A2744', main: '#E8C842', accent: '#C0392B', extra: '#F5EFE2' },
];

/** Axis-aligned rectangle */
function rect(x: number, y: number, w: number, h: number, fill: string): string {
  return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}"/>`;
}

function renderKathi(
  opts: Record<string, number | string | boolean>,
  palette: Palette,
): { tile: string; size: number } {
  const layout = (opts.layout as KathiLayout) ?? 'zigzag';
  const scale = Math.round((opts.scale as number) ?? 80);
  const size = Math.round(scale * 1.5);
  const { ground, main, accent } = palette;
  const gold = palette.extra ?? accent;

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  if (layout === 'zigzag') {
    const bands = 4;
    const bh = size / bands;
    for (let b = 0; b < bands; b++) {
      const y0 = b * bh;
      const steps = Math.round(size / (bh * 0.6));
      const sw = size / steps;
      for (let s = 0; s < steps; s++) {
        const x0 = s * sw;
        const up = (b + s) % 2 === 0;
        const col = up ? main : accent;
        const col2 = up ? accent : main;
        parts.push(rect(x0, y0 + bh * 0.1, sw * 0.45, bh * 0.8, col));
        parts.push(rect(x0 + sw * 0.5, y0 + (up ? bh * 0.4 : bh * 0.1), sw * 0.45, bh * 0.5, col2));
        parts.push(`<circle cx="${(x0 + sw * 0.5).toFixed(1)}" cy="${(y0 + bh * 0.5).toFixed(1)}" r="${(bh * 0.08).toFixed(1)}" fill="${gold}"/>`);
      }
      parts.push(rect(0, y0, size, bh * 0.06, gold).replace('/>', ` opacity="0.5"/>`));
      parts.push(rect(0, y0 + bh * 0.94, size, bh * 0.06, gold).replace('/>', ` opacity="0.5"/>`));
    }

  } else if (layout === 'stepped-square') {
    const grid = 4;
    const cell = size / grid;
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const x0 = c * cell;
        const y0 = r * cell;
        const col = (r + c) % 2 === 0 ? main : accent;
        const bg  = (r + c) % 2 === 0 ? accent : main;
        const p = cell * 0.06;
        // Outer
        parts.push(rect(x0 + p, y0 + p, cell - p * 2, cell - p * 2, bg));
        // Mid
        const p2 = cell * 0.14;
        parts.push(rect(x0 + p2, y0 + p2, cell - p2 * 2, cell - p2 * 2, col));
        // Inner
        const p3 = cell * 0.22;
        parts.push(rect(x0 + p3, y0 + p3, cell - p3 * 2, cell - p3 * 2, bg));
        // Centre dot
        parts.push(`<circle cx="${(x0 + cell / 2).toFixed(1)}" cy="${(y0 + cell / 2).toFixed(1)}" r="${(cell * 0.1).toFixed(1)}" fill="${gold}"/>`);
      }
    }

  } else { // pinwheel
    const grid = 3;
    const cell = size / grid;
    const half = cell / 2;
    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const cx = c * cell + half;
        const cy = r * cell + half;
        const arm = half * 0.72;
        const w = half * 0.26;
        for (let a = 0; a < 4; a++) {
          const col = a % 2 === 0 ? main : accent;
          parts.push(
            `<rect x="${(cx - w / 2).toFixed(1)}" y="${(cy - arm).toFixed(1)}" width="${w.toFixed(1)}" height="${arm.toFixed(1)}" fill="${col}" transform="rotate(${a * 90},${cx.toFixed(1)},${cy.toFixed(1)})"/>`,
          );
        }
        parts.push(`<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(half * 0.14).toFixed(1)}" fill="${gold}"/>`);
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as [number, number][]) {
          const px = (cx + dx * half * 0.72).toFixed(1);
          const py = (cy + dy * half * 0.72).toFixed(1);
          parts.push(`<circle cx="${px}" cy="${py}" r="${(half * 0.07).toFixed(1)}" fill="${main}" opacity="0.5"/>`);
        }
      }
    }
  }

  return { tile: parts.join(''), size };
}

export const kathiStyle: PatternStyle = secureStyle({
  id: 'kathi',
  name: 'Kathi',
  shortDesc: 'Inspired by Bold satin-stitch geometry from Saurashtra.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'layout',
      label: 'Layout',
      type: 'select',
      defaultValue: 'zigzag',
      options: [
        { label: 'Zigzag band',    value: 'zigzag' },
        { label: 'Stepped square', value: 'stepped-square' },
        { label: 'Pinwheel',       value: 'pinwheel' },
      ],
    },
    {
      key: 'scale',
      label: 'Scale',
      type: 'range',
      defaultValue: 80,
      min: 50,
      max: 130,
      step: 5,
      unit: 'px',
    },
  ],
  render: renderKathi,
});
