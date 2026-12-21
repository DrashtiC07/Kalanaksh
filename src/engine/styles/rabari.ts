import { secureStyle } from '../utils';
/**
 * Rabari — geometric embroidery of the Rabari community (Kutch & Saurashtra).
 * Characterised by rows of triangles, chevrons, and mirrored diamond petal clusters
 * with abhla (mirror) accents at intersections.
 * TODO(verify): regional attributions via Gujarat Craft Documentation Centre.
 */
import type { CraftInfo, Palette, PatternStyle } from '../types';

export type RabariMotif = 'chevron' | 'diamond' | 'triangle-row' | 'petal';

const craft: CraftInfo = {
  craftName: 'Rabari Embroidery',
  region: 'Kutch & Saurashtra, Gujarat',
  community: 'Rabari pastoral communities',
  howMade:
    'Chain stitch and satin stitch worked with wool or silk threads on cotton or camel-cloth. ' +
    'Mirror (abhla) discs are couched onto geometric clusters. ' +
    'Each clan uses distinct motif arrangements.',
  giStatus: 'unknown',
  giNote: 'Application stage · Examination',

  sources: [
    { label: 'Rabari Embroidery of Kuchchh · Application 1231', url: 'https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/1231' },
  ],
};

const presets: Palette[] = [
  { name: 'Kutch Red',    ground: '#B93224', main: '#F5EFE2', accent: '#DEB84E', extra: '#1E2D4C' },
  { name: 'Desert Night', ground: '#1A1830', main: '#E8D8A0', accent: '#C4472A', extra: '#6B8E6B' },
  { name: 'Ivory Dust',   ground: '#F2EDE1', main: '#8B2020', accent: '#D4A843', extra: '#5A6B45' },
  { name: 'Saffron Sky',  ground: '#E8842C', main: '#FAF4E8', accent: '#1E3060', extra: '#8B2020' },
];

function chevron(cx: number, cy: number, w: number, h: number, col: string, sw: number): string {
  const hh = h / 2;
  return `<polyline points="${cx - w / 2},${cy + hh} ${cx},${cy - hh} ${cx + w / 2},${cy + hh}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function mirror(cx: number, cy: number, r: number, fill: string, ring: string): string {
  return (
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.5}" fill="${ring}" opacity="0.9"/>`
  );
}

function triangle(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, fill: string): string {
  return `<polygon points="${x1},${y1} ${x2},${y2} ${x3},${y3}" fill="${fill}"/>`;
}

function renderRabari(opts: Record<string, number | string | boolean>, palette: Palette): { tile: string; size: number } {
  const motif = (opts.motif as RabariMotif) ?? 'chevron';
  const scale = Math.round((opts.scale as number) ?? 80);
  const size = Math.round(scale * 1.6);
  const { ground, main, accent } = palette;
  const mirrorCol = palette.extra ?? accent;

  const parts: string[] = [`<rect width="${size}" height="${size}" fill="${ground}"/>`];

  if (motif === 'chevron') {
    const rows = 4;
    const rh = size / rows;
    for (let r = 0; r < rows; r++) {
      const cy = r * rh + rh / 2;
      const cols = 3;
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * (size / cols);
        parts.push(chevron(cx, cy, rh * 0.7, rh * 0.5, main, 1.4));
        parts.push(chevron(cx, cy, rh * 0.4, rh * 0.28, accent, 0.8));
        // Mirror dot at peak
        parts.push(mirror(cx, cy - rh * 0.25, 2.5, main, mirrorCol));
      }
      // Row separator line
      parts.push(`<line x1="0" y1="${r * rh}" x2="${size}" y2="${r * rh}" stroke="${main}" stroke-width="0.4" opacity="0.3"/>`);
    }

  } else if (motif === 'diamond') {
    const step = size / 4;
    for (let r = 0; r <= 4; r++) {
      for (let c = 0; c <= 4; c++) {
        const cx = c * step;
        const cy = r * step;
        const s = step * 0.38;
        parts.push(`<polygon points="${cx},${cy - s} ${cx + s},${cy} ${cx},${cy + s} ${cx - s},${cy}" fill="none" stroke="${main}" stroke-width="1.1"/>`);
        parts.push(`<polygon points="${cx},${cy - s * 0.55} ${cx + s * 0.55},${cy} ${cx},${cy + s * 0.55} ${cx - s * 0.55},${cy}" fill="${accent}" opacity="0.85"/>`);
        parts.push(mirror(cx, cy, 1.8, mirrorCol, main));
      }
    }
    // Fill centres
    const hs = step / 2;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const cx = c * step + hs;
        const cy = r * step + hs;
        parts.push(`<circle cx="${cx}" cy="${cy}" r="${hs * 0.18}" fill="${main}" opacity="0.4"/>`);
      }
    }

  } else if (motif === 'triangle-row') {
    const rows = 5;
    const rh = size / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = r * rh;
      const y1 = y0 + rh;
      const cols = Math.round(size / (rh * 0.65));
      const tw = size / cols;
      for (let c = 0; c < cols; c++) {
        const x0 = c * tw;
        const xm = x0 + tw / 2;
        // Alternate up / down
        if ((r + c) % 2 === 0) {
          parts.push(triangle(x0, y1, xm, y0, x0 + tw, y1, accent));
          parts.push(triangle(x0 + tw * 0.1, y1 - rh * 0.08, xm, y0 + rh * 0.18, x0 + tw * 0.9, y1 - rh * 0.08, main));
        } else {
          parts.push(triangle(x0, y0, x0 + tw, y0, xm, y1, main));
          parts.push(triangle(x0 + tw * 0.1, y0 + rh * 0.08, x0 + tw * 0.9, y0 + rh * 0.08, xm, y1 - rh * 0.18, accent));
        }
        // Mirror at triangle centre
        parts.push(mirror(xm, (y0 + y1) / 2, 2, mirrorCol, ground));
      }
    }

  } else { // petal
    const step = size / 3;
    const offsets: [number, number][] = [[0.5, 0.5], [1, 0], [0, 1], [1, 1], [0, 0]];
    for (const [rc, cc] of offsets) {
      const cx = cc * step * (offsets.indexOf([rc, cc]) % 2 === 0 ? 1 : 1.5);
      const cy = rc * step;
      const r = step * 0.3;
      // 8-petal rosette
      for (let a = 0; a < 8; a++) {
        const ang = (a * Math.PI) / 4;
        const px = cx + Math.cos(ang) * r;
        const py = cy + Math.sin(ang) * r;
        const col = a % 2 === 0 ? accent : main;
        parts.push(`<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * 0.4).toFixed(1)}" ry="${(r * 0.2).toFixed(1)}" transform="rotate(${((a * 45) + 90).toFixed(0)},${px.toFixed(1)},${py.toFixed(1)})" fill="${col}" opacity="0.9"/>`);
      }
      parts.push(mirror(cx, cy, 3.5, mirrorCol, ground));
    }
  }

  return { tile: parts.join(''), size };
}

export const rabariStyle: PatternStyle = secureStyle({
  id: 'rabari',
  name: 'Rabari',
  shortDesc: 'Inspired by Pastoral embroidery with chevrons, mirrors, and triangle rows.',
  craft,
  presets,
  supportsClothPreview: false,
  controls: [
    {
      key: 'motif',
      label: 'Motif',
      type: 'select',
      defaultValue: 'chevron',
      options: [
        { label: 'Chevron',      value: 'chevron' },
        { label: 'Diamond',      value: 'diamond' },
        { label: 'Triangle row', value: 'triangle-row' },
        { label: 'Petal',        value: 'petal' },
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
  render: renderRabari,
});
