import { secureStyle } from '../utils';
import type { Palette, PatternRenderResult, PatternStyle, StyleOptions } from '../types';

export type AjrakhMotif = 'star' | 'trefoil' | 'jaal' | 'floral';

const AJRAKH_LOCKED_PALETTES: Palette[] = [
  {
    name: 'Kutch Indigo & Madder',
    ground: '#1A2B49',
    main: '#F4EDE0',
    accent: '#9E2A2B',
    extra: '#151515',
  },
  {
    name: 'Madder Red & Black',
    ground: '#8C2323',
    main: '#F6EFE2',
    accent: '#1B2D4F',
    extra: '#161616',
  },
  {
    name: 'Charcoal & Indigo',
    ground: '#18181A',
    main: '#F4EDE0',
    accent: '#A42B2B',
    extra: '#233B63',
  },
  {
    name: 'Cream Resist & Indigo',
    ground: '#F3EBDD',
    main: '#1A2B49',
    accent: '#9E2A2B',
    extra: '#171717',
  },
];

function n(val: number): string {
  return Number(val.toFixed(2)).toString();
}

function renderStarMedallion(cx: number, cy: number, r: number, palette: Palette): string {
  const black = palette.extra || '#151515';
  const s = r * 0.72;
  return [
    `<rect x="${n(cx - s)}" y="${n(cy - s)}" width="${n(s * 2)}" height="${n(s * 2)}" fill="${palette.accent}" stroke="${palette.main}" stroke-width="1.2" />`,
    `<rect x="${n(cx - s)}" y="${n(cy - s)}" width="${n(s * 2)}" height="${n(s * 2)}" transform="rotate(45 ${n(cx)} ${n(cy)})" fill="${palette.accent}" stroke="${palette.main}" stroke-width="1.2" />`,
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.36)}" fill="${black}" stroke="${palette.main}" stroke-width="1.1" />`,
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.14)}" fill="${palette.main}" />`,
  ].join('');
}

function renderTrefoil(cx: number, cy: number, r: number, palette: Palette): string {
  // Three sun discs (trefoil)
  const black = palette.extra || '#151515';
  const d = r * 0.34;
  const discR = r * 0.28;
  return [
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.85)}" fill="none" stroke="${palette.main}" stroke-width="1.1" stroke-dasharray="2.5 2" />`,
    `<circle cx="${n(cx)}" cy="${n(cy - d)}" r="${n(discR)}" fill="${palette.accent}" stroke="${palette.main}" stroke-width="1.1" />`,
    `<circle cx="${n(cx - d * 0.87)}" cy="${n(cy + d * 0.5)}" r="${n(discR)}" fill="${palette.accent}" stroke="${palette.main}" stroke-width="1.1" />`,
    `<circle cx="${n(cx + d * 0.87)}" cy="${n(cy + d * 0.5)}" r="${n(discR)}" fill="${palette.accent}" stroke="${palette.main}" stroke-width="1.1" />`,
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.14)}" fill="${black}" stroke="${palette.main}" stroke-width="0.9" />`,
  ].join('');
}

function renderJaal(cx: number, cy: number, r: number, palette: Palette): string {
  const black = palette.extra || '#151515';
  const pts = `${n(cx)},${n(cy - r)} ${n(cx + r)},${n(cy)} ${n(cx)},${n(cy + r)} ${n(cx - r)},${n(cy)}`;
  const inner = `${n(cx)},${n(cy - r * 0.55)} ${n(cx + r * 0.55)},${n(cy)} ${n(cx)},${n(cy + r * 0.55)} ${n(cx - r * 0.55)},${n(cy)}`;
  return [
    `<polygon points="${pts}" fill="none" stroke="${palette.main}" stroke-width="1.4" />`,
    `<polygon points="${inner}" fill="${palette.accent}" stroke="${black}" stroke-width="1" />`,
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.18)}" fill="${palette.main}" />`,
  ].join('');
}

function renderFloral(cx: number, cy: number, r: number, palette: Palette): string {
  const black = palette.extra || '#151515';
  const parts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i;
    const px = cx + Math.cos(a) * r * 0.48;
    const py = cy + Math.sin(a) * r * 0.48;
    parts.push(
      `<circle cx="${n(px)}" cy="${n(py)}" r="${n(r * 0.22)}" fill="${i % 2 === 0 ? palette.main : palette.accent}" />`,
    );
  }
  parts.push(
    `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.24)}" fill="${black}" stroke="${palette.main}" stroke-width="1" />`,
  );
  return parts.join('');
}

function renderMotif(motif: AjrakhMotif, cx: number, cy: number, r: number, palette: Palette): string {
  switch (motif) {
    case 'star':
      return renderStarMedallion(cx, cy, r, palette);
    case 'trefoil':
      return renderTrefoil(cx, cy, r, palette);
    case 'jaal':
      return renderJaal(cx, cy, r, palette);
    case 'floral':
      return renderFloral(cx, cy, r, palette);
  }
}

export const ajrakhStyle: PatternStyle = secureStyle({
  id: 'ajrakh',
  name: 'Ajrakh',
  shortDesc: 'Inspired by Trefoil, star, jaal and borders in indigo, red and cream.',
  supportsClothPreview: true,
  craft: {
    craftName: 'Kutch Ajrakh Block Print',
    region: 'Kutch, Gujarat',
    community: 'Khatri community',
    giStatus: 'yes',
    giNote: 'Kutch Ajrakh Print of Gujarat',

    howMade:
      'Carved wooden blocks apply resist paste and natural dyes—indigo, madder red, and iron black—across multiple washing and dyeing stages.',
    sources: [
      { label: 'Kutch Ajrakh Print of Gujarat · Application 1050', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/1050' },
    ],
  },
  controls: [
    {
      key: 'motif',
      label: 'Central motif',
      type: 'select',
      defaultValue: 'star',
      options: [
        { value: 'star', label: 'Eight-point star' },
        { value: 'trefoil', label: 'Trefoil (sun discs)' },
        { value: 'jaal', label: 'Jaal (lattice)' },
        { value: 'floral', label: 'Floral corners' },
      ],
    },
    {
      key: 'scale',
      label: 'Block scale',
      type: 'range',
      min: 64,
      max: 112,
      step: 8,
      unit: 'px',
      defaultValue: 80,
    },
  ],
  presets: AJRAKH_LOCKED_PALETTES,
  lockedPalettes: AJRAKH_LOCKED_PALETTES,
  render(opts: StyleOptions, palette: Palette): PatternRenderResult {
    const motif = (opts.motif as AjrakhMotif) || 'star';
    const size = Number(opts.scale ?? 80);
    const half = size * 0.5;
    const black = palette.extra || '#151515';

    const shapes: string[] = [];
    shapes.push(`<rect width="${size}" height="${size}" fill="${palette.ground}" />`);

    // Subtle geometric border frame repeating on all 4 tile edges
    shapes.push(
      `<rect x="0" y="0" width="${size}" height="${size}" fill="none" stroke="${black}" stroke-width="2.5" />`,
    );
    shapes.push(
      `<rect x="4" y="4" width="${size - 8}" height="${size - 8}" fill="none" stroke="${palette.main}" stroke-width="0.8" stroke-dasharray="2 2" opacity="0.7" />`,
    );

    // Central medallion
    shapes.push(renderMotif(motif, half, half, size * 0.34, palette));

    // Corner rosettes placed at all 4 corners so 2x2 tiling forms full corner medallions
    const cornerR = size * 0.14;
    for (const [cx, cy] of [
      [0, 0],
      [size, 0],
      [0, size],
      [size, size],
    ]) {
      shapes.push(
        `<circle cx="${cx}" cy="${cy}" r="${n(cornerR)}" fill="${palette.accent}" stroke="${palette.main}" stroke-width="1" />`,
      );
      shapes.push(
        `<circle cx="${cx}" cy="${cy}" r="${n(cornerR * 0.42)}" fill="${palette.main}" />`,
      );
    }

    return {
      tile: shapes.join(''),
      size,
    };
  },
});
