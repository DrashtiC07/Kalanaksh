import { secureStyle } from '../utils';
import type { Palette, PatternRenderResult, PatternStyle, StyleOptions } from '../types';

export type LippanMotif = 'abhla-diamond' | 'kutch-arch';

const LIPPAN_PRESETS: Palette[] = [
  {
    name: 'Limestone & Mirror',
    ground: '#F3EDE2',
    main: '#C5B8A5',
    accent: '#FFFFFF',
    extra: '#9A8A75',
  },
  {
    name: 'Terracotta Mud & Glass',
    ground: '#9B4834',
    main: '#E6D6C3',
    accent: '#FFFDF8',
    extra: '#6B2E20',
  },
  {
    name: 'Desert Dusk & Silver',
    ground: '#2B2420',
    main: '#B5A695',
    accent: '#F7F4EE',
    extra: '#786B5E',
  },
  {
    name: 'Ochre Clay & Ivory',
    ground: '#C78E45',
    main: '#F7EFE2',
    accent: '#FFFFFF',
    extra: '#7C511E',
  },
];

function n(val: number): string {
  return Number(val.toFixed(2)).toString();
}

export const lippanStyle: PatternStyle = secureStyle({
  id: 'lippan',
  name: 'Lippan',
  shortDesc: 'Inspired by Kutch mud-relief geometry with sparkling mirror accents.',
  craft: {
    craftName: 'Lippan Kaam (Mud & Mirror Work)',
    region: 'Kutch, Gujarat',
    community: 'Mud and mirror work artisans of Kutch',
    giStatus: 'unknown',
    giNote: 'Application stage · Pre Examination',
    howMade:
      'Local clay and camel dung paste is sculpted into raised geometric ridges on walls and inlaid with small cut mirrors (abhla).',
    sources: [
      { label: 'Kutch Lippan (Mud Mirror) Craft of Gujarat · Application 1768', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/1768' },
    ],
  },
  controls: [
    {
      key: 'motif',
      label: 'Relief motif',
      type: 'select',
      defaultValue: 'abhla-diamond',
      options: [
        { value: 'abhla-diamond', label: 'Abhla diamond' },
        { value: 'kutch-arch', label: 'Kutch lattice' },
      ],
    },
    {
      key: 'scale',
      label: 'Tile scale',
      type: 'range',
      min: 64,
      max: 112,
      step: 8,
      unit: 'px',
      defaultValue: 80,
    },
  ],
  presets: LIPPAN_PRESETS,
  render(opts: StyleOptions, palette: Palette): PatternRenderResult {
    const motif = (opts.motif as LippanMotif) || 'abhla-diamond';
    const size = Number(opts.scale ?? 80);
    const half = size * 0.5;
    const ridgeShadow = palette.extra || palette.main;

    const shapes: string[] = [];
    shapes.push(`<rect width="${size}" height="${size}" fill="${palette.ground}" />`);

    // Sculpted clay ridge lines
    shapes.push(
      `<path d="M0 ${n(half)} L${n(half)} 0 L${size} ${n(half)} L${n(half)} ${size} Z" fill="none" stroke="${ridgeShadow}" stroke-width="3.2" />`,
    );
    shapes.push(
      `<path d="M0 ${n(half)} L${n(half)} 0 L${size} ${n(half)} L${n(half)} ${size} Z" fill="none" stroke="${palette.main}" stroke-width="1.6" />`,
    );

    if (motif === 'abhla-diamond') {
      // Central mirror diamond + 4 petal mirrors
      const r = size * 0.16;
      shapes.push(
        `<polygon points="${n(half)},${n(half - r)} ${n(half + r)},${n(half)} ${n(half)},${n(half + r)} ${n(half - r)},${n(half)}" fill="${palette.accent}" stroke="${ridgeShadow}" stroke-width="1.2" />`,
      );
      for (const [dx, dy] of [
        [0, -size * 0.28],
        [size * 0.28, 0],
        [0, size * 0.28],
        [-size * 0.28, 0],
      ]) {
        shapes.push(
          `<circle cx="${n(half + dx)}" cy="${n(half + dy)}" r="${n(size * 0.055)}" fill="${palette.accent}" stroke="${ridgeShadow}" stroke-width="1" />`,
        );
      }
    } else {
      shapes.push(
        `<path d="M0 0 L${size} ${size} M${size} 0 L0 ${size}" stroke="${palette.main}" stroke-width="1.8" />`,
      );
      shapes.push(
        `<circle cx="${n(half)}" cy="${n(half)}" r="${n(size * 0.13)}" fill="${palette.accent}" stroke="${ridgeShadow}" stroke-width="1.4" />`,
      );
    }

    // Corner mirror inlays wrapped across all 4 corners
    for (const [cx, cy] of [
      [0, 0],
      [size, 0],
      [0, size],
      [size, size],
    ]) {
      shapes.push(
        `<circle cx="${cx}" cy="${cy}" r="${n(size * 0.09)}" fill="${palette.accent}" stroke="${ridgeShadow}" stroke-width="1.2" />`,
      );
    }

    return {
      tile: shapes.join(''),
      size,
    };
  },
});
