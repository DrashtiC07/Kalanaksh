import { optimizeSvg } from './utils';

export type PngSizePreset = '1x' | '2x' | '4k';
export type SnippetTab = 'css' | 'react' | 'vue' | 'svelte' | 'js';

export const PNG_PRESETS: Record<
  PngSizePreset,
  { label: string; width: number; height: number }
> = {
  '1x': { label: '1x (1080 × 1080)', width: 1080, height: 1080 },
  '2x': { label: '2x (2160 × 2160)', width: 2160, height: 2160 },
  '4k': { label: '4K (3840 × 2160)', width: 3840, height: 2160 },
};

const uriCache = new Map<string, string>();

function validateSize(size: number): void {
  if (typeof size !== 'number' || !Number.isFinite(size) || size <= 0 || size > 16384) throw new Error('Invalid SVG dimension');
}

function validateTile(tile: string): void {
  if (typeof tile !== 'string' || tile.length > 1_000_000 || /<!|<\?|<\s*\/?\s*(?:script|foreignObject|iframe|object|embed|image|a|use|style|animate|set)\b|\bon\w+\s*=|(?:href|src|style)\s*=|javascript\s*:|url\s*\(/i.test(tile)) throw new Error('Unsafe SVG tile');
}

/** Wrap inner SVG tile markup in a standalone, valid SVG document. */
export function tileToSvg(tile: string, size: number): string {
  validateTile(tile);
  validateSize(size);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${tile}</svg>`;
}

/** Encode an SVG tile as a minimal, unescaped-bracket data URI cached in memory. */
export function tileToDataUri(tile: string, size: number): string {
  const key = `${size}:${tile}`;
  const hit = uriCache.get(key);
  if (hit) return hit;

  const compact = optimizeSvg(tileToSvg(tile, size))
    .replace(/%/g, '%25')
    .replace(/#/g, '%23')
    .replace(/\r?\n/g, ' ');
  const uri = `data:image/svg+xml,${compact}`;
  if (uriCache.size > 200) uriCache.clear();
  uriCache.set(key, uri);
  return uri;
}

/** Generate framework or CSS snippet for any style, omitting default params. */
export function genSnippet(
  tab: SnippetTab,
  styleId: string,
  tile: string,
  size: number,
  params: Record<string, number | string | boolean>,
  palette: { name?: string; ground: string; main: string; accent: string; extra?: string },
  defaults?: Record<string, number | string | boolean>,
): string {
  if (tab === 'css') return tileToCss(tile, size);

  const changed = Object.fromEntries(Object.entries(params).filter(([key, value]) => !defaults || defaults[key] !== value));
  const colors = { ground: palette.ground, main: palette.main, accent: palette.accent, ...(palette.extra ? { extra: palette.extra } : {}) };
  const preset = palette.name && palette.name !== 'Custom' && !/^Saved \d+$/.test(palette.name)
    ? palette.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    : undefined;
  const selection = preset ?? colors;
  const json = JSON.stringify(selection);
  const parameters = Object.keys(changed).length ? JSON.stringify(changed) : undefined;
  const reactProps = `craft="${styleId}" palette={${json}}${parameters ? ` params={${parameters}}` : ''}`;
  const vueProps = `craft="${styleId}" :palette='${json}'${parameters ? ` :params='${parameters}'` : ''}`;
  if (tab === 'react') {
    return `import { Pattern } from "kalanaksh/react";\n\nexport default function Example() {\n  return <Pattern ${reactProps} />;\n}`;
  }
  if (tab === 'vue') {
    return `<script setup>\nimport { Pattern } from "kalanaksh/vue";\n</script>\n\n<template>\n  <Pattern ${vueProps} />\n</template>`;
  }
  if (tab === 'svelte') {
    return `<script>\n  import Pattern from "kalanaksh/svelte";\n</script>\n\n<Pattern ${reactProps} />`;
  }
  return `import { patternCss } from "kalanaksh/css";\n\nconst css = patternCss("${styleId}", { palette: ${json}${parameters ? `, params: ${parameters}` : ''} });\ndocument.body.style.cssText = css;`;
}

/** Build a ready-to-paste CSS snippet for repeating the tile as a background. */
export function tileToCss(tile: string, size: number): string {
  const uri = tileToDataUri(tile, size);
  return [
    `background-image: url("${uri}");`,
    `background-size: ${size}px ${size}px;`,
    `background-repeat: repeat;`,
  ].join('\n');
}

/** Build a ready-to-paste React component snippet using the kalanaksh package. */
export function tileToReactSnippet(
  styleId: string,
  options: Record<string, number | string | boolean>,
  palette: { ground: string; main: string; accent: string; extra?: string },
): string {
  const optsJson = JSON.stringify(options);
  const palJson = JSON.stringify(palette);
  return [
    `import { getStyleById, tileToDataUri } from "kalanaksh";`,
    ``,
    `export function PatternBox() {`,
    `  const style = getStyleById("${styleId}");`,
    `  const { tile, size } = style.render(${optsJson}, ${palJson});`,
    `  return (`,
    `    <div`,
    `      style={{`,
    `        backgroundImage: \`url("\${tileToDataUri(tile, size)}")\`,`,
    `        backgroundSize: \`\${size}px \${size}px\`,`,
    `        backgroundRepeat: "repeat",`,
    `      }}`,
    `    />`,
    `  );`,
    `}`,
  ].join('\n');
}

/** Build a ready-to-paste Vue 3 SFC snippet using the kalanaksh package. */
export function tileToVueSnippet(
  styleId: string,
  options: Record<string, number | string | boolean>,
  palette: { ground: string; main: string; accent: string; extra?: string },
): string {
  const optsJson = JSON.stringify(options);
  const palJson = JSON.stringify(palette);
  return [
    `<script setup>`,
    `import { computed } from "vue";`,
    `import { getStyleById, tileToDataUri } from "kalanaksh";`,
    ``,
    `const patternStyle = computed(() => {`,
    `  const { tile, size } = getStyleById("${styleId}").render(${optsJson}, ${palJson});`,
    `  return {`,
    `    backgroundImage: \`url("\${tileToDataUri(tile, size)}")\`,`,
    `    backgroundSize: \`\${size}px \${size}px\`,`,
    `    backgroundRepeat: "repeat",`,
    `  };`,
    `});`,
    `</script>`,
    ``,
    `<template>`,
    `  <div :style="patternStyle" />`,
    `</template>`,
  ].join('\n');
}

/** Build a ready-to-paste Vanilla JavaScript snippet using the kalanaksh package. */
export function tileToJsSnippet(
  styleId: string,
  options: Record<string, number | string | boolean>,
  palette: { ground: string; main: string; accent: string; extra?: string },
): string {
  const optsJson = JSON.stringify(options);
  const palJson = JSON.stringify(palette);
  return [
    `import { getStyleById, tileToDataUri } from "kalanaksh";`,
    ``,
    `const { tile, size } = getStyleById("${styleId}").render(${optsJson}, ${palJson});`,
    ``,
    `const el = document.querySelector("#pattern-bg");`,
    `el.style.backgroundImage = \`url("\${tileToDataUri(tile, size)}")\`;`,
    `el.style.backgroundSize = \`\${size}px \${size}px\`;`,
    `el.style.backgroundRepeat = "repeat";`,
  ].join('\n');
}

/** Build a full-page repeating SVG document at target dimensions using <pattern>. */
export function tileToPatternSvg(
  tile: string,
  size: number,
  width = size * 4,
  height = size * 4,
): string {
  validateTile(tile);
  validateSize(size);
  validateSize(width);
  validateSize(height);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `  <defs>`,
    `    <pattern id="kalanaksh-tile" width="${size}" height="${size}" patternUnits="userSpaceOnUse">`,
    `      ${tile}`,
    `    </pattern>`,
    `  </defs>`,
    `  <rect width="${width}" height="${height}" fill="url(#kalanaksh-tile)" />`,
    `</svg>`,
  ].join('\n');
}

/** Trigger a browser file download for an SVG string. */
export function downloadSvg(filename: string, svgContent: string): void {
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Render the seamless tile onto an offscreen canvas and download as PNG. */
export async function downloadPng(
  filename: string,
  tile: string,
  size: number,
  targetWidth: number,
  targetHeight: number,
): Promise<void> {
  validateSize(targetWidth);
  validateSize(targetHeight);
  const img = await loadImage(tileToDataUri(tile, size));
  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire 2D canvas context');
  }

  const pattern = ctx.createPattern(img, 'repeat');
  if (!pattern) {
    throw new Error('Could not create canvas pattern');
  }

  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, targetWidth, targetHeight);

  const pngBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG encoding failed'));
    }, 'image/png');
  });

  const pngUrl = URL.createObjectURL(pngBlob);
  const link = document.createElement('a');
  link.href = pngUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(pngUrl);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load SVG into image'));
    img.src = src;
  });
}
