import { describe, expect, it } from 'vitest';
import { getDefaultOptions, tileToCss, tileToSvg } from '../index';
import {
  bandhaniStyle,
  type BandhaniClusterType,
  type BandhaniLayout,
} from '../styles/bandhani';

function extractCircles(svgTile: string): Array<{ cx: number; cy: number; r: number }> {
  const matches = svgTile.matchAll(/<circle\s+cx="([^"]+)"\s+cy="([^"]+)"\s+r="([^"]+)"/g);
  const result: Array<{ cx: number; cy: number; r: number }> = [];
  for (const m of matches) {
    result.push({
      cx: Number(m[1]),
      cy: Number(m[2]),
      r: Number(m[3]),
    });
  }
  return result;
}

describe('Bandhani seamless tile engine', () => {
  const clusters: BandhaniClusterType[] = ['ekdali', 'trikunti', 'chaubundi', 'satbundi'];
  const layouts: BandhaniLayout[] = ['grid', 'half-drop', 'gharchola'];

  it('renders valid SVG and CSS for all cluster types and layouts', () => {
    const palette = bandhaniStyle.presets[0];
    for (const clusterType of clusters) {
      for (const layout of layouts) {
        const opts = {
          ...getDefaultOptions(bandhaniStyle),
          clusterType,
          layout,
        };
        const { tile, size } = bandhaniStyle.render(opts, palette);
        expect(size).toBeGreaterThan(0);
        expect(tile).toContain(`<rect width="${size}" height="${size}"`);

        const svg = tileToSvg(tile, size);
        expect(svg).toContain(`viewBox="0 0 ${size} ${size}"`);

        const css = tileToCss(tile, size);
        expect(css).toContain('background-image: url("data:image/svg+xml;utf8,');
        expect(css).toContain(`background-size: ${size}px ${size}px;`);
      }
    }
  });

  it('wraps edge-adjacent dots onto opposite edges for seamless 2x2 tiling', () => {
    const palette = bandhaniStyle.presets[0];
    // In half-drop layout, one cluster sits at y = 0 (top/bottom seam)
    const { tile, size } = bandhaniStyle.render(
      {
        clusterType: 'chaubundi',
        layout: 'half-drop',
        dotSize: 4,
        spacing: 52,
      },
      palette,
    );

    const circles = extractCircles(tile);
    const margin = 4 + 2;

    // Any dot near y=0 (within margin) must have a matching wrapped copy near y=size
    const topEdgeDots = circles.filter((c) => c.cy < margin);
    expect(topEdgeDots.length).toBeGreaterThan(0);

    for (const dot of topEdgeDots) {
      const hasOppositeMatch = circles.some(
        (other) =>
          Math.abs(other.cx - dot.cx) < 0.05 &&
          Math.abs(other.cy - (dot.cy + size)) < 0.05 &&
          Math.abs(other.r - dot.r) < 0.05,
      );
      expect(hasOppositeMatch).toBe(true);
    }
  });
});
