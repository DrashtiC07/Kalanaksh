import { secureStyle } from '../utils';
import type { Palette, PatternRenderResult, PatternStyle, StyleOptions } from '../types';

export type PatolaMotifFamily =
  | 'chhabdi'
  | 'paan'
  | 'phulwadi'
  | 'ratan-chowk'
  | 'navratna';

export type PatolaMotifSlot = 'none' | 'flower' | 'bird' | 'elephant';

const PATOLA_PRESETS: Palette[] = [
  {
    name: 'Patan Crimson & Indigo',
    ground: '#1E2D4C',
    main: '#F5EFE2',
    accent: '#B93829',
    extra: '#E1AD42',
  },
  {
    name: 'Emerald & Kumkum',
    ground: '#1F4A3B',
    main: '#F7F1E3',
    accent: '#C73E2C',
    extra: '#E6B94D',
  },
  {
    name: 'Saffron & Maroon',
    ground: '#6A1E24',
    main: '#F8F0DF',
    accent: '#E39D34',
    extra: '#2C5E4F',
  },
  {
    name: 'Ivory & Jewel',
    ground: '#F3EBD8',
    main: '#24344D',
    accent: '#A93226',
    extra: '#2D6A4F',
  },
];

function n(val: number): string {
  return Number(val.toFixed(2)).toString();
}

function diamondPoints(cx: number, cy: number, rx: number, ry: number): string {
  return `${n(cx)},${n(cy - ry)} ${n(cx + rx)},${n(cy)} ${n(cx)},${n(cy + ry)} ${n(cx - rx)},${n(cy)}`;
}

function renderMotifSlot(
  slot: PatolaMotifSlot,
  cx: number,
  cy: number,
  r: number,
  palette: Palette,
): string {
  const gold = palette.extra || palette.accent;
  switch (slot) {
    case 'none':
      return `<polygon points="${diamondPoints(cx, cy, r * 0.42, r * 0.42)}" fill="${palette.accent}" />`;
    case 'flower': {
      const petals: string[] = [];
      for (let i = 0; i < 4; i++) {
        const angle = (Math.PI / 2) * i;
        const px = cx + Math.cos(angle) * r * 0.42;
        const py = cy + Math.sin(angle) * r * 0.42;
        petals.push(
          `<circle cx="${n(px)}" cy="${n(py)}" r="${n(r * 0.24)}" fill="${palette.accent}" />`,
        );
      }
      petals.push(
        `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * 0.2)}" fill="${gold}" />`,
      );
      return petals.join('');
    }
    case 'bird': {
      // Stylised geometric bird silhouette from basic shapes
      const s = r * 0.55;
      return [
        `<polygon points="${n(cx - s * 0.6)},${n(cy + s * 0.3)} ${n(cx)},${n(cy - s * 0.35)} ${n(cx + s * 0.65)},${n(cy + s * 0.15)} ${n(cx)},${n(cy + s * 0.45)}" fill="${gold}" />`,
        `<circle cx="${n(cx - s * 0.38)}" cy="${n(cy - s * 0.25)}" r="${n(s * 0.22)}" fill="${palette.main}" />`,
        `<polygon points="${n(cx - s * 0.58)},${n(cy - s * 0.28)} ${n(cx - s * 0.85)},${n(cy - s * 0.18)} ${n(cx - s * 0.58)},${n(cy - s * 0.1)}" fill="${palette.accent}" />`,
      ].join('');
    }
    case 'elephant': {
      // Stylised geometric elephant silhouette from basic rectangles/polygons
      const s = r * 0.55;
      return [
        `<rect x="${n(cx - s * 0.5)}" y="${n(cy - s * 0.35)}" width="${n(s * 0.95)}" height="${n(s * 0.55)}" rx="${n(s * 0.12)}" fill="${palette.accent}" />`,
        `<rect x="${n(cx - s * 0.45)}" y="${n(cy + s * 0.15)}" width="${n(s * 0.22)}" height="${n(s * 0.35)}" fill="${palette.accent}" />`,
        `<rect x="${n(cx + s * 0.18)}" y="${n(cy + s * 0.15)}" width="${n(s * 0.22)}" height="${n(s * 0.35)}" fill="${palette.accent}" />`,
        `<path d="M${n(cx + s * 0.45)} ${n(cy - s * 0.2)} H${n(cx + s * 0.72)} V${n(cy + s * 0.25)}" fill="none" stroke="${gold}" stroke-width="${n(s * 0.18)}" stroke-linecap="square" />`,
        `<circle cx="${n(cx + s * 0.22)}" cy="${n(cy - s * 0.15)}" r="${n(s * 0.08)}" fill="${palette.main}" />`,
      ].join('');
    }
  }
}

function renderFamilyCell(
  family: PatolaMotifFamily,
  cx: number,
  cy: number,
  half: number,
  palette: Palette,
): string {
  const gold = palette.extra || palette.accent;
  const shapes: string[] = [];

  // Outer stepped-look double-ikat diamond frame
  shapes.push(
    `<polygon points="${diamondPoints(cx, cy, half * 0.88, half * 0.88)}" fill="none" stroke="${palette.main}" stroke-width="1.4" />`,
  );

  switch (family) {
    case 'chhabdi':
      shapes.push(
        `<polygon points="${diamondPoints(cx, cy, half * 0.64, half * 0.64)}" fill="none" stroke="${gold}" stroke-width="1.2" stroke-dasharray="3 2" />`,
      );
      break;
    case 'paan':
      // Four betel-leaf diamonds pointing outward
      for (const [dx, dy] of [
        [0, -half * 0.48],
        [half * 0.48, 0],
        [0, half * 0.48],
        [-half * 0.48, 0],
      ]) {
        shapes.push(
          `<polygon points="${diamondPoints(cx + dx, cy + dy, half * 0.18, half * 0.18)}" fill="${palette.accent}" />`,
        );
      }
      break;
    case 'phulwadi':
      shapes.push(
        `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(half * 0.54)}" fill="none" stroke="${gold}" stroke-width="1.1" stroke-dasharray="2 2.5" />`,
      );
      break;
    case 'ratan-chowk':
      shapes.push(
        `<rect x="${n(cx - half * 0.42)}" y="${n(cy - half * 0.42)}" width="${n(half * 0.84)}" height="${n(half * 0.84)}" fill="none" stroke="${gold}" stroke-width="1.2" />`,
      );
      break;
    case 'navratna': {
      // 3x3 jewel grid inside the diamond
      const step = half * 0.24;
      for (let gx = -1; gx <= 1; gx++) {
        for (let gy = -1; gy <= 1; gy++) {
          shapes.push(
            `<rect x="${n(cx + gx * step - 2)}" y="${n(cy + gy * step - 2)}" width="4" height="4" fill="${(gx + gy) % 2 === 0 ? gold : palette.accent}" />`,
          );
        }
      }
      break;
    }
  }

  return shapes.join('');
}

export const patolaStyle: PatternStyle = secureStyle({
  id: 'patola',
  name: 'Patola',
  shortDesc: 'Inspired by Diamond lattices: Chhabdi, Paan, Phulwadi, Ratan Chowk, Navratna.',
  craft: {
    craftName: 'Patan Patola (Double-Ikat)',
    region: 'Patan, Gujarat',
    community: 'Salvi weaving families',
    giStatus: 'yes',
    giNote: 'Patan Patola',

    howMade:
      'Both warp and weft silk threads are tie-dyed in precise colour sections before weaving, so the geometric pattern emerges on both faces of the cloth.',
    sources: [
      { label: 'Patan Patola · Application 232 · Certificate 195', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/232' },
    ],
  },
  controls: [
    {
      key: 'motifFamily',
      label: 'Motif family',
      type: 'select',
      defaultValue: 'chhabdi',
      options: [
        { value: 'chhabdi', label: 'Chhabdi (basket)' },
        { value: 'paan', label: 'Paan (leaf)' },
        { value: 'phulwadi', label: 'Phulwadi (floral)' },
        { value: 'ratan-chowk', label: 'Ratan Chowk' },
        { value: 'navratna', label: 'Navratna (9-square)' },
      ],
    },
    {
      key: 'motifSlot',
      label: 'Motif slot',
      type: 'select',
      defaultValue: 'flower',
      options: [
        { value: 'none', label: 'Diamond only' },
        { value: 'flower', label: 'Flower' },
        { value: 'bird', label: 'Bird' },
        { value: 'elephant', label: 'Elephant' },
      ],
    },
    {
      key: 'latticeSize',
      label: 'Lattice spacing',
      type: 'range',
      min: 52,
      max: 96,
      step: 4,
      unit: 'px',
      defaultValue: 68,
    },
  ],
  presets: PATOLA_PRESETS,
  render(opts: StyleOptions, palette: Palette): PatternRenderResult {
    const family = (opts.motifFamily as PatolaMotifFamily) || 'chhabdi';
    const motifSlot = (opts.motifSlot as PatolaMotifSlot) || 'flower';
    const cell = Number(opts.latticeSize ?? 68);
    const size = cell * 2;
    const half = cell * 0.5;
    const gold = palette.extra || palette.accent;

    const shapes: string[] = [];
    shapes.push(`<rect width="${size}" height="${size}" fill="${palette.ground}" />`);

    // Continuous diagonal lattice lines across the 2x2 tile (guaranteed 4-edge seamless)
    const latticePaths = [
      `M0 0 L${size} ${size}`,
      `M${cell} 0 L${size} ${cell}`,
      `M0 ${cell} L${cell} ${size}`,
      `M${size} 0 L0 ${size}`,
      `M${cell} 0 L0 ${cell}`,
      `M${size} ${cell} L${cell} ${size}`,
    ];
    shapes.push(
      `<path d="${latticePaths.join(' ')}" stroke="${gold}" stroke-width="2" opacity="0.85" />`,
    );
    shapes.push(
      `<path d="${latticePaths.join(' ')}" stroke="${palette.main}" stroke-width="0.9" stroke-dasharray="3 3" />`,
    );

    // Four lattice cells: alternating motif slot on (0,0) and (1,1)
    const cells = [
      { cx: half, cy: half, hasSlot: true },
      { cx: cell + half, cy: half, hasSlot: false },
      { cx: half, cy: cell + half, hasSlot: false },
      { cx: cell + half, cy: cell + half, hasSlot: true },
    ];

    for (const c of cells) {
      shapes.push(renderFamilyCell(family, c.cx, c.cy, half, palette));
      if (c.hasSlot) {
        shapes.push(renderMotifSlot(motifSlot, c.cx, c.cy, half * 0.72, palette));
      } else if (family !== 'navratna') {
        shapes.push(
          `<polygon points="${diamondPoints(c.cx, c.cy, half * 0.25, half * 0.25)}" fill="${palette.main}" opacity="0.85" />`,
        );
      }
    }

    // Corner intersection dots (drawn on all 4 edges + center for seamless wrap)
    const intersections = [
      [0, 0],
      [cell, 0],
      [size, 0],
      [0, cell],
      [cell, cell],
      [size, cell],
      [0, size],
      [cell, size],
      [size, size],
    ];
    for (const [ix, iy] of intersections) {
      shapes.push(
        `<circle cx="${ix}" cy="${iy}" r="3.2" fill="${palette.accent}" stroke="${palette.main}" stroke-width="1" />`,
      );
    }

    return {
      tile: shapes.join(''),
      size,
    };
  },
});
