import { secureStyle } from '../utils';
/**
 * Mashru — warp-stripe woven textile from Patan & Ahmedabad, Gujarat.
 * A silk-cotton weave with vertical stripes and supplementary weft ikat-like
 * colour transitions; traditionally worn by communities that allowed silk
 * only on the outer (non-skin) surface.
 * TODO(verify): production details via NIFT Gandhinagar textile research.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';

export type MashruVariant = 'stripe' | 'ikat-stripe' | 'panel';

const craft: CraftInfo = {
  craftName: 'Mashru Weave',
  region: 'Patan & Ahmedabad, Gujarat',
  community: 'Mashru weavers of Patan and Ahmedabad',
  howMade:
    'A warp-faced satin weave with silk warp and cotton weft. ' +
    'The silk surface shows rich colour stripes while the cotton weft lies against the skin. ' +
    'Patan centres are known for the finest examples; Ahmedabad for wider panels.',
  giStatus: 'yes',
  giNote: 'Patan Mashru Saree & Fabrics',

  sources: [
    { label: 'Patan Mashru Saree & Fabrics · Application 1266', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/1266' },
  ],
};

const presets: Palette[] = [
  { name: 'Patan Sapphire', ground: '#1A3060', main: '#E8C842', accent: '#C0392B', extra: '#F5EFE2' },
  { name: 'Ahmedabad Rose', ground: '#B93060', main: '#F5EFE2', accent: '#1A3060', extra: '#E8C842' },
  { name: 'Saffron Cream',  ground: '#E8842C', main: '#F5EFE2', accent: '#1A3060', extra: '#8B2020' },
  { name: 'Forest Velvet',  ground: '#1E4030', main: '#E8C842', accent: '#C0392B', extra: '#F5EFE2' },
  { name: 'Ivory Stripe',   ground: '#F2EBDB', main: '#1A3060', accent: '#C0392B', extra: '#E8C842' },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    parseInt(h.substring(0, 2), 16),
    parseInt(h.substring(2, 4), 16),
    parseInt(h.substring(4, 6), 16),
  ];
}

function blendHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const r = Math.round(lerp(ar, br, t)).toString(16).padStart(2, '0');
  const g = Math.round(lerp(ag, bg, t)).toString(16).padStart(2, '0');
  const bv = Math.round(lerp(ab, bb, t)).toString(16).padStart(2, '0');
  return `#${r}${g}${bv}`;
}

function renderMashru(opts: Record<string, number | string | boolean>, palette: Palette): { tile: string; size: number } {
  const variant = (opts.variant as MashruVariant) ?? 'stripe';
  const stripeCount = Math.round((opts.stripeCount as number) ?? 7);
  const size = 120;
  const { ground, main, accent } = palette;
  const ivory = palette.extra ?? '#F5EFE2';

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  const colours = [ground, main, accent, ivory, main, accent, ground];
  const palette7 = Array.from({ length: stripeCount }, (_, i) => colours[i % colours.length]);

  if (variant === 'stripe') {
    const sw = size / stripeCount;
    for (let s = 0; s < stripeCount; s++) {
      parts.push(`<rect x="${(s * sw).toFixed(1)}" y="0" width="${sw.toFixed(1)}" height="${size}" fill="${palette7[s]}"/>`);
      // Thin divider line
      if (s > 0) {
        parts.push(`<line x1="${(s * sw).toFixed(1)}" y1="0" x2="${(s * sw).toFixed(1)}" y2="${size}" stroke="${ivory}" stroke-width="0.5" opacity="0.4"/>`);
      }
    }
    // Horizontal texture lines (simulating weft)
    const lineGap = 4;
    for (let y = lineGap; y < size; y += lineGap) {
      parts.push(`<line x1="0" y1="${y}" x2="${size}" y2="${y}" stroke="${ivory}" stroke-width="0.3" opacity="0.12"/>`);
    }

  } else if (variant === 'ikat-stripe') {
    const sw = size / stripeCount;
    const steps = 12; // ikat blur steps per stripe
    for (let s = 0; s < stripeCount; s++) {
      const colA = palette7[s];
      const colB = palette7[(s + 1) % stripeCount];
      const x0 = s * sw;
      // Each stripe fades at top and bottom → ikat effect
      for (let step = 0; step < steps; step++) {
        const t = step / (steps - 1);
        const h = size / steps;
        const y0 = step * h;
        // Blend colour based on distance from stripe centre
        const edgeFade = Math.min(t, 1 - t) * 2; // 0 at edges, 1 at centre
        const col = blendHex(colB, colA, edgeFade);
        parts.push(`<rect x="${x0.toFixed(1)}" y="${y0.toFixed(1)}" width="${sw.toFixed(1)}" height="${(h + 0.5).toFixed(1)}" fill="${col}"/>`);
      }
      // Divider
      if (s > 0) {
        parts.push(`<line x1="${x0.toFixed(1)}" y1="0" x2="${x0.toFixed(1)}" y2="${size}" stroke="${ivory}" stroke-width="0.4" opacity="0.3"/>`);
      }
    }

  } else { // panel
    // 3 vertical panels with decorative borders
    const panels = 3;
    const pw = size / panels;
    const panelCols = [ground, main, accent];
    for (let p = 0; p < panels; p++) {
      const x0 = p * pw;
      const col = panelCols[p % panelCols.length];
      parts.push(`<rect x="${x0.toFixed(1)}" y="0" width="${pw.toFixed(1)}" height="${size}" fill="${col}"/>`);
      // Inner stripe lines
      const lc = 4;
      const ls = pw / (lc + 1);
      for (let l = 1; l <= lc; l++) {
        const lx = x0 + l * ls;
        const lCol = p % 2 === 0 ? ivory : ground;
        parts.push(`<line x1="${lx.toFixed(1)}" y1="4" x2="${lx.toFixed(1)}" y2="${size - 4}" stroke="${lCol}" stroke-width="0.9" opacity="0.5"/>`);
      }
      // Panel border line
      parts.push(`<line x1="${x0.toFixed(1)}" y1="0" x2="${x0.toFixed(1)}" y2="${size}" stroke="${ivory}" stroke-width="1.2" opacity="0.6"/>`);
    }
    // Horizontal accent bands at top / bottom
    for (const y of [0, size - 10]) {
      parts.push(`<rect x="0" y="${y}" width="${size}" height="10" fill="${ivory}" opacity="0.15"/>`);
      parts.push(`<line x1="0" y1="${y + 5}" x2="${size}" y2="${y + 5}" stroke="${accent}" stroke-width="1" opacity="0.6"/>`);
    }
  }

  return { tile: parts.join(''), size };
}

export const mashruStyle: PatternStyle = secureStyle({
  id: 'mashru',
  name: 'Mashru',
  shortDesc: 'Inspired by Warp-stripe silk-cotton weave from Patan & Ahmedabad.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'variant',
      label: 'Variant',
      type: 'select',
      defaultValue: 'stripe',
      options: [
        { label: 'Stripe',      value: 'stripe' },
        { label: 'Ikat stripe', value: 'ikat-stripe' },
        { label: 'Panel',       value: 'panel' },
      ],
    },
    {
      key: 'stripeCount',
      label: 'Stripes',
      type: 'range',
      defaultValue: 7,
      min: 3,
      max: 12,
      step: 1,
      unit: '',
    },
  ],
  render: renderMashru,
});
