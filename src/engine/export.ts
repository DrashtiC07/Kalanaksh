export type PngSizePreset = 'square' | 'hd' | 'a4';

export const PNG_PRESETS: Record<
  PngSizePreset,
  { label: string; width: number; height: number }
> = {
  square: { label: '1080 × 1080 (Social)', width: 1080, height: 1080 },
  hd: { label: '1920 × 1080 (Wallpaper)', width: 1920, height: 1080 },
  a4: { label: 'A4 at 300 dpi (2480 × 3508)', width: 2480, height: 3508 },
};

/** Wrap inner SVG tile markup in a standalone, valid SVG document. */
export function tileToSvg(tile: string, size: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${tile}</svg>`;
}

/** Encode an SVG tile as a compact data URI safe for CSS background-image. */
export function tileToDataUri(tile: string, size: number): string {
  const svg = tileToSvg(tile, size)
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')
    .replace(/"/g, "'")
    .trim();
  const compact = svg
    .replace(/#/g, '%23')
    .replace(/</g, '%3C')
    .replace(/>/g, '%3E');
  return `data:image/svg+xml,${compact}`;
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

/** Build a ready-to-paste React component snippet using the taana-baana package. */
export function tileToReactSnippet(
  styleId: string,
  options: Record<string, number | string | boolean>,
  palette: { ground: string; main: string; accent: string; extra?: string },
): string {
  const optsJson = JSON.stringify(options);
  const palJson = JSON.stringify(palette);
  return [
    `import { getStyleById, tileToDataUri } from "taana-baana";`,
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

/** Build a ready-to-paste Vue 3 SFC snippet using the taana-baana package. */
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
    `import { getStyleById, tileToDataUri } from "taana-baana";`,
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

/** Build a ready-to-paste Vanilla JavaScript snippet using the taana-baana package. */
export function tileToJsSnippet(
  styleId: string,
  options: Record<string, number | string | boolean>,
  palette: { ground: string; main: string; accent: string; extra?: string },
): string {
  const optsJson = JSON.stringify(options);
  const palJson = JSON.stringify(palette);
  return [
    `import { getStyleById, tileToDataUri } from "taana-baana";`,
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
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    `  <defs>`,
    `    <pattern id="taana-baana-tile" width="${size}" height="${size}" patternUnits="userSpaceOnUse">`,
    `      ${tile}`,
    `    </pattern>`,
    `  </defs>`,
    `  <rect width="${width}" height="${height}" fill="url(#taana-baana-tile)" />`,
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
  const svg = tileToSvg(tile, size);
  const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await loadImage(svgUrl);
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
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load SVG into image'));
    img.src = src;
  });
}
