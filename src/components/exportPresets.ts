export const EXPORT_PRESETS = {
  '1x': { label: 'Instagram post', width: 1080, height: 1080 },
  phone: { label: 'Phone wallpaper', width: 1170, height: 2532 },
  desktop: { label: 'Desktop wallpaper', width: 1920, height: 1080 },
  story: { label: 'Instagram Story', width: 1080, height: 1920 },
  a6portrait: { label: 'Print A6 portrait · 300 DPI', width: 1240, height: 1748 },
  a6landscape: { label: 'Print A6 landscape · 300 DPI', width: 1748, height: 1240 },
  print: { label: 'Print tile', width: 0, height: 0 },
} as const;
export type ExportPreset = keyof typeof EXPORT_PRESETS;
export const cmToPx = (cm: number) => Math.round(Math.max(0, Number.isFinite(cm) ? cm : 0) * 300 / 2.54);
export const postcardText = (value: string, limit: number) => Array.from(value.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, '')).slice(0, Math.max(0, Math.min(120, Number.isFinite(limit) ? limit : 0))).join('');
export function capCanvas(width: number, height: number, maxArea = 4_000_000) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) throw new Error('Invalid image size');
  const factor = Math.min(1, Math.sqrt(maxArea / (width * height)));
  return { width: Math.max(1, Math.floor(width * factor)), height: Math.max(1, Math.floor(height * factor)), reduced: factor < 1 };
}
export function exportDimensions(preset: ExportPreset, cm: number) {
  const value = EXPORT_PRESETS[preset];
  return capCanvas(preset === 'print' ? cmToPx(cm) : value.width, preset === 'print' ? cmToPx(cm) : value.height);
}
export function contrastInk(background: string) {
  if (!/^#[0-9a-f]{6}$/i.test(background)) throw new Error('Invalid color');
  const channels = [1, 3, 5].map(i => parseInt(background.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  return .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2] > .179 ? '#000000' : '#ffffff';
}
