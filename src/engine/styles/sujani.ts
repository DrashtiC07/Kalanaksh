import { secureStyle } from '../utils';
import type { Palette, PatternRenderResult, PatternStyle, StyleOptions } from '../types';

export type SujaniTilePattern = 'square' | 'diamond-cross';

const SUJANI_PRESETS: Palette[] = [
  {
    name: 'Bharuch Cream & Rust',
    ground: '#F6EFE0',
    main: '#9E3723',
    accent: '#23425C',
    extra: '#D19332',
  },
  {
    name: 'Ochre & Indigo Stitch',
    ground: '#E7B448',
    main: '#211B16',
    accent: '#8D2B1F',
    extra: '#FAF3E4',
  },
  {
    name: 'Indigo Quilt & Ivory',
    ground: '#223650',
    main: '#F5EFE2',
    accent: '#D87552',
    extra: '#E5B85C',
  },
  {
    name: 'Sage & Maroon Thread',
    ground: '#DCE3D5',
    main: '#6B2127',
    accent: '#2D5242',
    extra: '#B87A2B',
  },
];

function n(val: number): string {
  return Number(val.toFixed(2)).toString();
}

export const sujaniStyle: PatternStyle = secureStyle({
  id: 'sujani',
  name: 'Sujani',
  shortDesc: 'Inspired by Interlocking geometry with a stitched-line texture.',
  craft: {
    craftName: 'Bharuch Sujani Weaving',
    region: 'Bharuch, Gujarat',
    community: 'Local women weavers (TODO: verify guild/community details)',
    giStatus: 'unknown',

    howMade:
      'Two layers of cotton cloth are woven together with spacers to form cotton-stuffed pockets, finished with geometric hand-stitched threads.',
    sources: [
      {
        label: 'GI Registry of India (GI 2024 — TODO: verify exact certificate URL)',
        url: 'https://ipindia.gov.in/',
        todo: true,
      },
    ],
  },
  controls: [
    {
      key: 'tilePattern',
      label: 'Tile pattern',
      type: 'select',
      defaultValue: 'square',
      options: [
        { value: 'square', label: 'Square quilt' },
        { value: 'diamond-cross', label: 'Diamond cross' },
      ],
    },
    {
      key: 'stitchDensity',
      label: 'Stitch density',
      type: 'range',
      min: 2,
      max: 6,
      step: 1,
      unit: 'px',
      defaultValue: 3,
    },
    {
      key: 'scale',
      label: 'Quilt scale',
      type: 'range',
      min: 56,
      max: 96,
      step: 8,
      unit: 'px',
      defaultValue: 72,
    },
  ],
  presets: SUJANI_PRESETS,
  render(opts: StyleOptions, palette: Palette): PatternRenderResult {
    const tilePattern = (opts.tilePattern as SujaniTilePattern) || 'square';
    const dash = Number(opts.stitchDensity ?? 3);
    const size = Number(opts.scale ?? 72);
    const half = size * 0.5;
    const gold = palette.extra || palette.accent;
    const dashArray = `${dash} ${Math.max(2, dash - 0.5)}`;

    const shapes: string[] = [];
    shapes.push(`<rect width="${size}" height="${size}" fill="${palette.ground}" />`);

    if (tilePattern === 'square') {
      // Interlocking quilt pockets (nested stitched squares)
      shapes.push(
        `<rect x="0" y="0" width="${size}" height="${size}" fill="none" stroke="${palette.main}" stroke-width="1.6" stroke-dasharray="${dashArray}" />`,
      );
      shapes.push(
        `<line x1="${n(half)}" y1="0" x2="${n(half)}" y2="${size}" stroke="${palette.accent}" stroke-width="1.3" stroke-dasharray="${dashArray}" />`,
      );
      shapes.push(
        `<line x1="0" y1="${n(half)}" x2="${size}" y2="${n(half)}" stroke="${palette.accent}" stroke-width="1.3" stroke-dasharray="${dashArray}" />`,
      );

      // Inner quilted pockets in all 4 quadrants
      const q = size * 0.25;
      const pad = size * 0.14;
      for (const [cx, cy] of [
        [q, q],
        [q * 3, q],
        [q, q * 3],
        [q * 3, q * 3],
      ]) {
        shapes.push(
          `<rect x="${n(cx - pad)}" y="${n(cy - pad)}" width="${n(pad * 2)}" height="${n(pad * 2)}" fill="none" stroke="${gold}" stroke-width="1.2" stroke-dasharray="${dashArray}" />`,
        );
        shapes.push(
          `<polygon points="${n(cx)},${n(cy - pad * 0.55)} ${n(cx + pad * 0.55)},${n(cy)} ${n(cx)},${n(cy + pad * 0.55)} ${n(cx - pad * 0.55)},${n(cy)}" fill="${palette.main}" opacity="0.85" />`,
        );
      }
    } else {
      // Interlocking diamond-cross quilt stitch
      shapes.push(
        `<path d="M0 ${n(half)} L${n(half)} 0 L${size} ${n(half)} L${n(half)} ${size} Z" fill="none" stroke="${palette.main}" stroke-width="1.5" stroke-dasharray="${dashArray}" />`,
      );
      shapes.push(
        `<path d="M0 0 L${size} ${size} M${size} 0 L0 ${size}" fill="none" stroke="${palette.accent}" stroke-width="1.3" stroke-dasharray="${dashArray}" />`,
      );
      shapes.push(
        `<circle cx="${n(half)}" cy="${n(half)}" r="${n(size * 0.15)}" fill="none" stroke="${gold}" stroke-width="1.4" stroke-dasharray="${dashArray}" />`,
      );
      shapes.push(
        `<circle cx="${n(half)}" cy="${n(half)}" r="${n(size * 0.06)}" fill="${palette.main}" />`,
      );
      // Corner stitch knots
      for (const [cx, cy] of [
        [0, 0],
        [size, 0],
        [0, size],
        [size, size],
      ]) {
        shapes.push(
          `<circle cx="${cx}" cy="${cy}" r="${n(size * 0.06)}" fill="${palette.accent}" />`,
        );
      }
    }

    return {
      tile: shapes.join(''),
      size,
    };
  },
});
