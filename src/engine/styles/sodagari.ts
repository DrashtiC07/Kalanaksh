import { secureStyle } from '../utils';
import type { Palette, PatternRenderResult, PatternStyle, StyleOptions } from '../types';

const SODAGARI_PRESETS: Palette[] = [
  {
    name: 'Siam Emerald & Ivory',
    ground: '#F5EFE2',
    main: '#1D4D3E',
    accent: '#B33B27',
    extra: '#D89B34',
  },
  {
    name: 'Saffron & Indigo',
    ground: '#F8F1E1',
    main: '#1E3150',
    accent: '#D67B24',
    extra: '#7A271E',
  },
  {
    name: 'Crimson & Cream',
    ground: '#7C2323',
    main: '#F7F0E2',
    accent: '#E0A842',
    extra: '#244A3D',
  },
  {
    name: 'Charcoal & Sage',
    ground: '#232625',
    main: '#EBF0E8',
    accent: '#C96645',
    extra: '#7EA189',
  },
];

function n(val: number): string {
  return Number(val.toFixed(2)).toString();
}

export const sodagariStyle: PatternStyle = secureStyle({
  id: 'sodagari',
  name: 'Sodagari',
  shortDesc: 'Inspired by Floral jaal built in layers, one block per colour.',
  craft: {
    craftName: 'Ahmedabad Sodagari Block Print',
    region: 'Ahmedabad, Gujarat',
    community: 'Ahmedabad block-printing artisans (TODO: verify community name)',
    giStatus: 'unknown',

    howMade:
      'Intricately carved teakwood blocks print cotton cloth in sequential layers—outline block, filler block, and background shade.',
    sources: [
      {
        label: 'GI Registry of India (GI 2023 — TODO: verify exact certificate URL)',
        url: 'https://ipindia.gov.in/',
        todo: true,
      },
    ],
  },
  controls: [
    {
      key: 'layerCount',
      label: 'Block layers',
      type: 'range',
      min: 1,
      max: 3,
      step: 1,
      defaultValue: 3,
    },
    {
      key: 'misregistration',
      label: 'Hand-printed shift (max 1px)',
      type: 'toggle',
      defaultValue: false,
    },
    {
      key: 'scale',
      label: 'Block scale',
      type: 'range',
      min: 64,
      max: 104,
      step: 8,
      unit: 'px',
      defaultValue: 80,
    },
  ],
  presets: SODAGARI_PRESETS,
  render(opts: StyleOptions, palette: Palette): PatternRenderResult {
    const layerCount = Math.min(3, Math.max(1, Number(opts.layerCount ?? 3)));
    const misreg = Boolean(opts.misregistration ?? false);
    const size = Number(opts.scale ?? 80);
    const half = size * 0.5;
    const gold = palette.extra || palette.accent;

    // Optional subtle hand-printed block shift (capped at <= 1px)
    const ox2 = misreg ? 0.8 : 0;
    const oy2 = misreg ? -0.6 : 0;
    const ox3 = misreg ? -0.5 : 0;
    const oy3 = misreg ? 0.7 : 0;

    const shapes: string[] = [];
    shapes.push(`<rect width="${size}" height="${size}" fill="${palette.ground}" />`);

    // Layer 3: Background block (fine stippled jali mesh)
    if (layerCount >= 3) {
      const step = size / 4;
      for (let gx = 0; gx < 4; gx++) {
        for (let gy = 0; gy < 4; gy++) {
          const px = (gx + 0.5) * step + ox3;
          const py = (gy + 0.5) * step + oy3;
          shapes.push(
            `<circle cx="${n(px)}" cy="${n(py)}" r="1.15" fill="${gold}" opacity="0.55" />`,
          );
        }
      }
    }

    // Layer 2: Filler block (petal fills + Tumpal-inspired corner triangles)
    if (layerCount >= 2) {
      const petalR = size * 0.13;
      const dist = size * 0.2;
      for (let i = 0; i < 4; i++) {
        const angle = (Math.PI / 2) * i;
        const px = half + Math.cos(angle) * dist + ox2;
        const py = half + Math.sin(angle) * dist + oy2;
        shapes.push(
          `<circle cx="${n(px)}" cy="${n(py)}" r="${n(petalR)}" fill="${palette.accent}" opacity="0.88" />`,
        );
      }
      // Corner filler diamonds (wrapped across all 4 corners)
      const cSize = size * 0.14;
      for (const [cx, cy] of [
        [0, 0],
        [size, 0],
        [0, size],
        [size, size],
      ]) {
        const x = cx + ox2;
        const y = cy + oy2;
        shapes.push(
          `<polygon points="${n(x)},${n(y - cSize)} ${n(x + cSize)},${n(y)} ${n(x)},${n(y + cSize)} ${n(x - cSize)},${n(y)}" fill="${gold}" opacity="0.85" />`,
        );
      }
    }

    // Layer 1: Outline block (Mughal jali lattice + floral rosette outlines)
    const lattice = [
      `M0 ${n(half)} L${n(half)} 0 L${size} ${n(half)} L${n(half)} ${size} Z`,
      `M0 0 L${size} ${size}`,
      `M${size} 0 L0 ${size}`,
    ];
    shapes.push(
      `<path d="${lattice.join(' ')}" fill="none" stroke="${palette.main}" stroke-width="1.35" opacity="0.85" />`,
    );

    const outlineDist = size * 0.2;
    const outlineR = size * 0.13;
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI / 2) * i;
      const px = half + Math.cos(angle) * outlineDist;
      const py = half + Math.sin(angle) * outlineDist;
      shapes.push(
        `<circle cx="${n(px)}" cy="${n(py)}" r="${n(outlineR)}" fill="none" stroke="${palette.main}" stroke-width="1.3" />`,
      );
    }
    shapes.push(
      `<circle cx="${n(half)}" cy="${n(half)}" r="${n(size * 0.1)}" fill="${palette.main}" />`,
    );
    shapes.push(
      `<circle cx="${n(half)}" cy="${n(half)}" r="${n(size * 0.045)}" fill="${palette.ground}" />`,
    );

    return {
      tile: shapes.join(''),
      size,
    };
  },
});
