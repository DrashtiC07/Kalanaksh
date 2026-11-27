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
    ground: '#D69E2E',
    main: '#FFFDF7',
    accent: '#7A2E1D',
    extra: '#8C3B24',
  },
  {
    name: 'Kutch Indigo',
    ground: '#223A5E',
    main: '#F8F3E8',
    accent: '#D4624B',
    extra: '#D8A63E',
  },
  {
    name: 'Gharchola Maroon',
    ground: '#6E1E24',
    main: '#FBF5E9',
    accent: '#E2B659',
    extra: '#E2B659',
  },
];

function getClusterOffsets(clusterType: BandhaniClusterType, dotSize: number): Point[] {
  const spread = dotSize * 1.55;
  switch (clusterType) {
    case 'ekdali':
      return [{ x: 0, y: 0 }];
    case 'trikunti':
      return [
        { x: 0, y: -spread * 0.72 },
        { x: -spread * 0.65, y: spread * 0.45 },
        { x: spread * 0.65, y: spread * 0.45 },
      ];
    case 'chaubundi':
      return [
        { x: 0, y: -spread },
        { x: spread, y: 0 },
        { x: 0, y: spread },
        { x: -spread, y: 0 },
      ];
    case 'satbundi': {
      const ringRadius = spread * 1.35;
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

function roundCoord(n: number): string {
  return Number(n.toFixed(2)).toString();
}

/**
 * Render a single dot with a subtle tie-resist ring, wrapped across tile edges
 * whenever it lies near a boundary so 2x2 tiling has zero seams.
 */
function renderWrappedDot(
  cx: number,
  cy: number,
  r: number,
  size: number,
  fill: string,
  ringColor: string,
): string[] {
  const margin = r + 2;
  const xOffsets = [0];
  const yOffsets = [0];

  if (cx < margin) xOffsets.push(size);
  if (cx > size - margin) xOffsets.push(-size);
  if (cy < margin) yOffsets.push(size);
  if (cy > size - margin) yOffsets.push(-size);

  const elements: string[] = [];
  for (const dx of xOffsets) {
    for (const dy of yOffsets) {
      const wx = roundCoord(cx + dx);
      const wy = roundCoord(cy + dy);
      elements.push(
        `<circle cx="${wx}" cy="${wy}" r="${roundCoord(r * 1.25)}" fill="none" stroke="${ringColor}" stroke-width="0.6" opacity="0.55" />`,
      );
      elements.push(
        `<circle cx="${wx}" cy="${wy}" r="${roundCoord(r)}" fill="${fill}" />`,
      );
    }
  }
  return elements;
}

export const bandhaniStyle: PatternStyle = {
  id: 'bandhani',
  name: 'Bandhani',
  shortDesc: 'Dot clusters: Ekdali, Trikunti, Chaubundi, Satbundi.',
  craft: {
    craftName: 'Bandhani (Tie-and-Dye)',
    region: 'Jamnagar & Kutch, Gujarat',
    community: 'Khatri community',
    giStatus: 'yes',
    giNote: 'Jamnagari Bandhani (2016) & Kutch Bandhani (2024)',
    howMade:
      'Cloth is pinched and tied tightly into tiny knots before dyeing, so the bound spots resist the dye and reveal dot clusters when untied.',
    sources: [
      {
        label: 'GI Registry of India (TODO: verify exact certificate URL)',
        url: 'https://ipindia.gov.in/',
        todo: true,
      },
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
      min: 36,
      max: 88,
      step: 4,
      unit: 'px',
      defaultValue: 52,
    },
  ],
  presets: BANDHANI_PRESETS,
  render(opts: StyleOptions, palette: Palette): PatternRenderResult {
    const clusterType = (opts.clusterType as BandhaniClusterType) || 'chaubundi';
    const layout = (opts.layout as BandhaniLayout) || 'half-drop';
    const dotSize = Number(opts.dotSize ?? 3.5);
    const spacing = Number(opts.spacing ?? 52);

    const size = spacing * 2;
    const offsets = getClusterOffsets(clusterType, dotSize);
    const shapes: string[] = [];

    // Ground fill
    shapes.push(`<rect width="${size}" height="${size}" fill="${palette.ground}" />`);

    // Optional Gharchola gold-coloured square grid
    if (layout === 'gharchola') {
      const gold = palette.extra || '#D8A63E';
      const lines = [0, spacing, size];
      for (const pos of lines) {
        shapes.push(
          `<line x1="${pos}" y1="0" x2="${pos}" y2="${size}" stroke="${gold}" stroke-width="2" />`,
        );
        shapes.push(
          `<line x1="0" y1="${pos}" x2="${size}" y2="${pos}" stroke="${gold}" stroke-width="2" />`,
        );
      }
      // Fine inner zari framing lines inside each square
      for (const cx of [0, spacing]) {
        for (const cy of [0, spacing]) {
          shapes.push(
            `<rect x="${cx + 4}" y="${cy + 4}" width="${spacing - 8}" height="${spacing - 8}" fill="none" stroke="${gold}" stroke-width="0.75" opacity="0.7" />`,
          );
        }
      }
    }

    // Cluster centers
    const centers: Point[] = [];
    if (layout === 'half-drop') {
      centers.push(
        { x: spacing * 0.5, y: spacing * 0.5 },
        { x: spacing * 0.5, y: spacing * 1.5 },
        { x: spacing * 1.5, y: 0 },
        { x: spacing * 1.5, y: spacing },
      );
    } else {
      centers.push(
        { x: spacing * 0.5, y: spacing * 0.5 },
        { x: spacing * 1.5, y: spacing * 0.5 },
        { x: spacing * 0.5, y: spacing * 1.5 },
        { x: spacing * 1.5, y: spacing * 1.5 },
      );
    }

    for (const center of centers) {
      offsets.forEach((pt, idx) => {
        const dotX = ((center.x + pt.x) % size + size) % size;
        const dotY = ((center.y + pt.y) % size + size) % size;
        // Alternate center dot accent on Satbundi for traditional visual rhythm
        const fill =
          clusterType === 'satbundi' && idx === 0 ? palette.accent : palette.main;
        shapes.push(
          ...renderWrappedDot(dotX, dotY, dotSize, size, fill, palette.accent),
        );
      });
    }

    return {
      tile: shapes.join(''),
      size,
    };
  },
};
