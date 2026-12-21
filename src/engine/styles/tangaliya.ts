import { secureStyle } from '../utils';
import type { Palette, PatternRenderResult, PatternStyle, StyleOptions } from '../types';

const TANGALIYA_PRESETS: Palette[] = [
  {
    name: 'Charcoal & Dana White',
    ground: '#222120',
    main: '#F6F1E7',
    accent: '#C9442E',
    extra: '#E2B454',
  },
  {
    name: 'Maroon & Mustard',
    ground: '#6E1E26',
    main: '#F8F2E6',
    accent: '#E3A73B',
    extra: '#2B5B4A',
  },
  {
    name: 'Ivory & Terracotta',
    ground: '#F5EFE2',
    main: '#25211E',
    accent: '#B03D27',
    extra: '#D49A37',
  },
  {
    name: 'Indigo & Saffron',
    ground: '#1D2F4C',
    main: '#F6F0E4',
    accent: '#E09A34',
    extra: '#C54430',
  },
];

function n(val: number): string {
  return Number(val.toFixed(2)).toString();
}

export const tangaliyaStyle: PatternStyle = secureStyle({
  id: 'tangaliya',
  name: 'Tangaliya',
  shortDesc: 'Inspired by Surendranagar woven dana dot-and-chevron geometry.',
  craft: {
    craftName: 'Tangaliya Shawl Weaving',
    region: 'Surendranagar, Gujarat',
    community: 'Dangasia weaving community',
    giStatus: 'yes',
    giNote: 'Tangaliya Shawl',

    howMade:
      'Extra coloured weft threads are twisted by hand around warp yarns during weaving to create raised bead-like dots (dana) on both sides.',
    sources: [
      { label: 'Tangaliya Shawl · Application 127 · Certificate 111', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/127' },
    ],
  },
  controls: [
    {
      key: 'danaDensity',
      label: 'Dana steps',
      type: 'range',
      min: 3,
      max: 5,
      step: 1,
      defaultValue: 4,
    },
    {
      key: 'scale',
      label: 'Weave scale',
      type: 'range',
      min: 64,
      max: 104,
      step: 8,
      unit: 'px',
      defaultValue: 80,
    },
  ],
  presets: TANGALIYA_PRESETS,
  render(opts: StyleOptions, palette: Palette): PatternRenderResult {
    const steps = Number(opts.danaDensity ?? 4);
    const size = Number(opts.scale ?? 80);
    const half = size * 0.5;
    const gold = palette.extra || palette.accent;
    const dotR = Math.max(1.8, size * 0.028);

    const shapes: string[] = [];
    shapes.push(`<rect width="${size}" height="${size}" fill="${palette.ground}" />`);

    // Subtle woven selvedge bands
    shapes.push(
      `<line x1="0" y1="${n(half)}" x2="${size}" y2="${n(half)}" stroke="${palette.main}" stroke-width="0.6" opacity="0.2" />`,
    );
    shapes.push(
      `<line x1="${n(half)}" y1="0" x2="${n(half)}" y2="${size}" stroke="${palette.main}" stroke-width="0.6" opacity="0.2" />`,
    );

    // Stepped woven dana dots forming a diamond pyramid
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const offset = t * (half * 0.85);
      const yTop = half - offset;
      const yBot = half + offset;
      const xLeft = half - (half * 0.85 - offset);
      const xRight = half + (half * 0.85 - offset);

      const dotColor = i % 2 === 0 ? palette.main : palette.accent;
      for (const [px, py] of [
        [xLeft, yTop],
        [xRight, yTop],
        [xLeft, yBot],
        [xRight, yBot],
      ]) {
        shapes.push(
          `<circle cx="${n(px)}" cy="${n(py)}" r="${n(dotR)}" fill="${dotColor}" />`,
        );
      }
    }

    // Center & corner accent dana clusters (wrapped on all 4 corners)
    shapes.push(
      `<circle cx="${n(half)}" cy="${n(half)}" r="${n(dotR * 1.4)}" fill="${gold}" />`,
    );
    for (const [cx, cy] of [
      [0, 0],
      [size, 0],
      [0, size],
      [size, size],
    ]) {
      shapes.push(
        `<circle cx="${cx}" cy="${cy}" r="${n(dotR * 1.4)}" fill="${palette.accent}" />`,
      );
    }

    return {
      tile: shapes.join(''),
      size,
    };
  },
});
