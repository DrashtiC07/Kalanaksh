import { secureStyle } from '../utils';
import type { Palette, PatternRenderResult, PatternStyle, StyleOptions } from '../types';

export type BandhaniClusterType = 'ekdali' | 'trikunti' | 'chaubundi' | 'satbundi';
export type BandhaniLayout = 'grid' | 'half-drop' | 'gharchola';

interface Point {
  x: number;
  y: number;
}

const BANDHANI_PRESETS: Palette[] = [
  {
    name: 'Kumkum & Cream',
    ground: '#A8382B',
    main: '#FAF4E8',
    accent: '#E9B949',
    extra: '#D8A63E',
  },
  {
    name: 'Haldi & Ivory',
    ground: '#C98A1E',
    main: '#FFFDF7',
    accent: '#6F2417',
    extra: '#8C3B24',
  },
  {
    name: 'Kutch Indigo',
    ground: '#1F3556',
    main: '#F8F3E8',
    accent: '#D9644A',
    extra: '#E2B659',
  },
  {
    name: 'Gharchola Maroon',
    ground: '#6B1C23',
    main: '#FBF5E9',
    accent: '#E2B659',
    extra: '#E2B659',
  },
];

function getClusterOffsets(clusterType: BandhaniClusterType, dotSize: number): Point[] {
  const spread = dotSize * 1.65;
  switch (clusterType) {
    case 'ekdali':
      return [{ x: 0, y: 0 }];
    case 'trikunti':
      return [
        { x: 0, y: -spread * 0.78 },
        { x: -spread * 0.72, y: spread * 0.48 },
        { x: spread * 0.72, y: spread * 0.48 },
      ];
    case 'chaubundi':
      return [
        { x: 0, y: -spread },
        { x: spread, y: 0 },
        { x: 0, y: spread },
        { x: -spread, y: 0 },
      ];
    case 'satbundi': {
      const ringRadius = spread * 1.45;
      const points: Point[] = [{ x: 0, y: 0 }];
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i;
        points.push({
          x: Math.cos(angle) * ringRadius,
          y: Math.sin(angle) * ringRadius,
        });
      }
      return points;
    }
  }
}

function n(val: number): string {
  return Number(val.toFixed(2)).toString();
}

/**
 * Render a Bandhani tie-knot dot (outer dye halo, crisp main dot, and tiny
 * center pinhole) wrapped across tile edges whenever it lies near a boundary.
 */
function renderWrappedBandhaniDot(
  cx: number,
  cy: number,
  r: number,
  size: number,
  fill: string,
  ringColor: string,
  groundColor: string,
  withPinhole = true,
): string[] {
  const margin = r * 1.6 + 2;
  const xOffsets = [0];
  const yOffsets = [0];

  if (cx < margin) xOffsets.push(size);
  if (cx > size - margin) xOffsets.push(-size);
  if (cy < margin) yOffsets.push(size);
  if (cy > size - margin) yOffsets.push(-size);

  const elements: string[] = [];
  for (const dx of xOffsets) {
    for (const dy of yOffsets) {
      const wx = n(cx + dx);
      const wy = n(cy + dy);
      elements.push(
        `<circle cx="${wx}" cy="${wy}" r="${n(r * 1.38)}" fill="none" stroke="${ringColor}" stroke-width="0.65" opacity="0.55" />`,
      );
      elements.push(
        `<circle cx="${wx}" cy="${wy}" r="${n(r)}" fill="${fill}" />`,
      );
      if (withPinhole && r >= 2.5) {
        elements.push(
          `<circle cx="${wx}" cy="${wy}" r="${n(Math.max(0.75, r * 0.24))}" fill="${groundColor}" opacity="0.72" />`,
        );
      }
    }
  }
  return elements;
}

export const bandhaniStyle: PatternStyle = secureStyle({
  id: 'bandhani',
  name: 'Bandhani',
  shortDesc: 'Inspired by Dot clusters: Ekdali, Trikunti, Chaubundi, Satbundi.',
  craft: {
    craftName: 'Bandhani (Tie-and-Dye)',
    region: 'Jamnagar & Kutch, Gujarat',
    community: 'Khatri community',
    giStatus: 'yes',
    giNote: 'Jamnagari Bandhani and Kutch Bandhani of Gujarat',

    howMade:
      'Cloth is pinched and tied tightly into tiny knots before dyeing, so the bound spots resist the dye and reveal dot clusters when untied.',
    sources: [
      { label: 'Jamnagari Bandhani · Application 221 · Certificate 273', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/221' },
      { label: 'Kutch Bandhani of Gujarat · Application 756 · Certificate 576', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/756' },
    ],
  },
  controls: [
    {
      key: 'clusterType',
      label: 'Dot cluster',
      type: 'select',
      defaultValue: 'chaubundi',
      options: [
        { value: 'ekdali', label: 'Ekdali (1 dot)' },
        { value: 'trikunti', label: 'Trikunti (3 dots)' },
        { value: 'chaubundi', label: 'Chaubundi (4 dots)' },
        { value: 'satbundi', label: 'Satbundi (7 dots)' },
      ],
    },
    {
      key: 'layout',
      label: 'Layout',
      type: 'select',
      defaultValue: 'half-drop',
      options: [
        { value: 'grid', label: 'Grid' },
        { value: 'half-drop', label: 'Half-drop' },
        { value: 'gharchola', label: 'Gharchola grid' },
      ],
    },
    {
      key: 'dotSize',
      label: 'Dot size',
      type: 'range',
      min: 2,
      max: 6.5,
      step: 0.5,
      unit: 'px',
      defaultValue: 3.5,
    },
    {
      key: 'spacing',
      label: 'Spacing',
      type: 'range',
      min: 40,
      max: 92,
      step: 4,
      unit: 'px',
      defaultValue: 56,
    },
  ],
  presets: BANDHANI_PRESETS,
  render(opts: StyleOptions, palette: Palette): PatternRenderResult {
    const clusterType = (opts.clusterType as BandhaniClusterType) || 'chaubundi';
    const layout = (opts.layout as BandhaniLayout) || 'half-drop';
    const dotSize = Number(opts.dotSize ?? 3.5);
    const spacing = Number(opts.spacing ?? 56);

    const size = spacing * 2;
    const offsets = getClusterOffsets(clusterType, dotSize);
    const shapes: string[] = [];

    // Ground fill + subtle woven warp/weft grain lines
    shapes.push(`<rect width="${size}" height="${size}" fill="${palette.ground}" />`);
    shapes.push(
      `<path d="M0 ${n(spacing * 0.5)} H${size} M0 ${n(spacing * 1.5)} H${size} M${n(spacing * 0.5)} 0 V${size} M${n(spacing * 1.5)} 0 V${size}" stroke="${palette.main}" stroke-width="0.4" opacity="0.1" />`,
    );

    // Gharchola gold-coloured square grid with double zari lines & corner diamonds
    if (layout === 'gharchola') {
      const gold = palette.extra || palette.accent || '#D8A63E';
      const lines = [0, spacing, size];
      for (const pos of lines) {
        shapes.push(
          `<line x1="${pos}" y1="0" x2="${pos}" y2="${size}" stroke="${gold}" stroke-width="2.2" />`,
        );
        shapes.push(
          `<line x1="0" y1="${pos}" x2="${size}" y2="${pos}" stroke="${gold}" stroke-width="2.2" />`,
        );
      }
      for (const cx of [0, spacing]) {
        for (const cy of [0, spacing]) {
          shapes.push(
            `<rect x="${cx + 4.5}" y="${cy + 4.5}" width="${spacing - 9}" height="${spacing - 9}" fill="none" stroke="${gold}" stroke-width="0.8" opacity="0.75" />`,
          );
        }
      }
      // Corner zari diamonds at intersections (wrapped across edges)
      for (const ix of [0, spacing, size]) {
        for (const iy of [0, spacing, size]) {
          shapes.push(
            `<polygon points="${ix},${iy - 4} ${ix + 4},${iy} ${ix},${iy + 4} ${ix - 4},${iy}" fill="${gold}" />`,
          );
        }
      }
    } else {
      // Subtle diamond boond micro-dot jaal connecting clusters
      const microR = Math.max(0.9, dotSize * 0.3);
      const steps = 4;
      for (let i = 0; i < steps; i++) {
        const t = (i + 0.5) / steps;
        const mx = t * spacing;
        const my = t * spacing;
        for (const base of [
          { x: mx, y: my },
          { x: spacing + mx, y: spacing - my },
          { x: spacing - mx, y: spacing + my },
          { x: spacing + mx, y: spacing + my },
        ]) {
          shapes.push(
            ...renderWrappedBandhaniDot(
              base.x % size,
              base.y % size,
              microR,
              size,
              palette.accent,
              palette.main,
              palette.ground,
              false,
            ),
          );
        }
      }
    }

    // Main cluster centers
    const centers: Point[] =
      layout === 'half-drop'
        ? [
            { x: spacing * 0.5, y: spacing * 0.5 },
            { x: spacing * 0.5, y: spacing * 1.5 },
            { x: spacing * 1.5, y: 0 },
            { x: spacing * 1.5, y: spacing },
          ]
        : [
            { x: spacing * 0.5, y: spacing * 0.5 },
            { x: spacing * 1.5, y: spacing * 0.5 },
            { x: spacing * 0.5, y: spacing * 1.5 },
            { x: spacing * 1.5, y: spacing * 1.5 },
          ];

    for (const center of centers) {
      offsets.forEach((pt, idx) => {
        const dotX = (((center.x + pt.x) % size) + size) % size;
        const dotY = (((center.y + pt.y) % size) + size) % size;
        const fill =
          clusterType === 'satbundi' && idx === 0 ? palette.accent : palette.main;
        shapes.push(
          ...renderWrappedBandhaniDot(
            dotX,
            dotY,
            dotSize,
            size,
            fill,
            palette.accent,
            palette.ground,
            true,
          ),
        );
      });
    }

    return {
      tile: shapes.join(''),
      size,
    };
  },
});
