import type { Palette } from './types';

/** An engine-compatible brand palette with descriptive aliases. */
export type BrandPalette = Palette & { bg: string; ink: string; tint: string; shade: string };
const hex = (rgb: number[]) => '#' + rgb.map(n => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')).join('');
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v * (1-t) + b[i] * t);
function parse(value: string): number[] {
  if (typeof value !== 'string' || !/^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(value)) {
    const hint = typeof value === 'string' && /^[a-f\d]{3}$|^[a-f\d]{6}$/i.test(value) ? ` Did you mean #${value}?` : typeof value === 'string' && /^#?[a-f\d]{5}$/i.test(value) ? ' Did you mean a 3- or 6-digit hex colour?' : '';
    throw new Error(`Expected a hex colour like #abc or #aabbcc.${hint}`);
  }
  const s = value.slice(1); const full = s.length === 3 ? [...s].map(c => c+c).join('') : s;
  return [0,2,4].map(i => parseInt(full.slice(i,i+2),16));
}
function make(rgb: number[], index: number): BrandPalette {
  const white = [255,255,255], black = [0,0,0];
  const bg = hex(index === 0 ? rgb : mix(rgb, rgb[0] + rgb[1] + rgb[2] > 382 ? black : white, index / 16));
  const c = parse(bg).map(v => { const n=v/255; return n <= .04045 ? n/12.92 : ((n+.055)/1.055)**2.4; });
  const ink = .2126*c[0]+.7152*c[1]+.0722*c[2] > .179 ? '#000000' : '#ffffff';
  const accent = hex(mix(rgb, [rgb[1],rgb[2],rgb[0]], .45));
  return { bg, ink, ground:bg, main:ink, accent, tint:hex(mix(rgb,white,.6)), shade:hex(mix(rgb,black,.5)) };
}
/** Derive a deterministic accessible palette from a hex colour. */
export function fromBrand(value: string): BrandPalette { return make(parse(value), 0); }
/** Produce named print-friendly colour moods from a brand colour. */
export function colourways(value: string, n = 8): BrandPalette[] {
  const rgb = parse(value).map(x => x / 255), max = Math.max(...rgb), min = Math.min(...rgb), d = max - min;
  let h = d === 0 ? 25 : max === rgb[0] ? 60 * ((rgb[1] - rgb[2]) / d % 6) : max === rgb[1] ? 60 * ((rgb[2] - rgb[0]) / d + 2) : 60 * ((rgb[0] - rgb[1]) / d + 4);
  h = (h + 360) % 360;
  const names = ['Tonal','Indigo & madder','Turmeric','Bottle green','Kumkum','Deep','Pastel','Neutral accent','Dusk','Meadow','Sunlit','Twilight'];
  const offsets = [0,180,35,-35,120,0,20,0,210,95,50,275];
  const lights = [.53,.60,.48,.57,.62,.20,.86,.82,.38,.50,.71,.34];
  const sats = [.48,.42,.46,.50,.34,.48,.42,.12,.45,.45,.48,.43];
  const toRgb = (hue: number, sat: number, light: number) => {
    const a = sat * Math.min(light, 1-light);
    return [0,8,4].map(k => { const x=(k+hue/30)%12; return 255*(light-a*Math.max(-1,Math.min(x-3,9-x,1))); });
  };
  const count = Number.isFinite(n) ? Math.max(1,Math.min(12,Math.floor(n))) : 8;
  const used: number[][] = [];
  return Array.from({length:count}, (_,i) => {
    let hue=(h+offsets[i]+360)%360, color=toRgb(hue,sats[i],lights[i]);
    // Avoid visually similar backgrounds, including for achromatic input.
    for(let k=0;k<24 && used.some(v=>Math.hypot(...v.map((c,j)=>c-color[j])) < 42);k++) { hue=(hue+37)%360; color=toRgb(hue,sats[i],lights[i]); }
    if (i >= 1 && i <= 4) {
      const anchors = ['#2B3A67','#D9A21B','#2F5D46','#B3263A'];
      color = mix(mix(parse(anchors[i-1]), rgb.map(v=>v*255), .3), parse('#F4EAD5'), .55);
    }
    used.push(color);
    let p=make(color,0);
    const dark = p.ink === '#000000';
    let ink = hex(toRgb((h+offsets[i]+360)%360,.38,dark ? .12 : .95));
    const bgLum = (v:string) => { const c=parse(v).map(x=>{const n=x/255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4}); return .2126*c[0]+.7152*c[1]+.0722*c[2]; };
    if ((Math.max(bgLum(p.bg),bgLum(ink))+.05)/(Math.min(bgLum(p.bg),bgLum(ink))+.05)<4.5) { ink=dark?'#10070a':'#fffaf4'; for(let j=0;j<20 && (Math.max(bgLum(p.bg),bgLum(ink))+.05)/(Math.min(bgLum(p.bg),bgLum(ink))+.05)<4.5;j++) p=make(mix(parse(p.bg),dark?[255,255,255]:[0,0,0],.04),0); }
    const accent=i===0 ? ink : hex(toRgb((h+i*45)%360,.55,i%2 ? .38 : .58));
    return { ...p, ink, main:ink, name:names[i], accent };
  });
}
