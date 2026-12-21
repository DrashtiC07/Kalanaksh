import { fromBrand as brand, colourways } from '../brand';
import { PATTERN_STYLES, patternCss } from '../index';
import { describe, expect, it } from 'vitest';
import { fromBrand, patternSvg } from '../pattern';
import { crafts } from '../crafts';

describe('package DX', () => {
  it('exports craft metadata for all styles', () => { expect(crafts).toHaveLength(24); expect(crafts[0].credit).toBeTruthy(); });
  it('derives a readable brand palette', () => {
    for (const color of ['#fff', '#000', '#8d293b', '#f4b942']) {
      const p = fromBrand(color);
      const lum = (hex: string) => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126*c[0] + .7152*c[1] + .0722*c[2]; };
      const a = lum(p.ground), b = lum(p.main);
      expect((Math.max(a,b) + .05) / (Math.min(a,b) + .05)).toBeGreaterThanOrEqual(3);
    }
  });
  it('uses CSS variables in inline SVG', () => { expect(patternSvg('bandhani', { palette: 'css-vars' })).toContain('var(--kalanaksh-ground'); });
});

describe('brand subpath', () => {
  it.each(['#abc', '#ABCDEF', '#000', '#fff'])('generates deterministic distinct engine palettes for %s', color => {
    const ways = colourways(color, 12);
    expect(ways).toEqual(colourways(color, 12)); expect(new Set(ways.map(p => p.bg)).size).toBe(12);
    const lum = (v: string) => { const c=[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4); return .2126*c[0]+.7152*c[1]+.0722*c[2]; };
    for (const p of ways) { const a=lum(p.bg), b=lum(p.ink); expect((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toBeGreaterThanOrEqual(4.5); }
  });
  it.each(['abc','12345','#12','__proto__','\u202e#abc','a'.repeat(10000)])('rejects invalid input %s', color => { expect(()=>brand(color)).toThrow(); });
  it('clamps count and supports every craft', () => {
    expect(colourways('#123', 0)).toHaveLength(1); expect(colourways('#123', 99)).toHaveLength(12);
    for (const style of PATTERN_STYLES) { const palette = brand('#987654'); expect(patternCss(style.id, {palette})).toContain('background'); expect(patternSvg(style.id,{palette})).toContain('<svg'); }
  });
});


it.each(['#777777','#fefefe','#010101','#ff0000','#00ff00','#0000ff','#b88f74','#abcdef','#123456','#ffff00'])('generates eight distinct moods for %s', color => {
  const palettes=colourways(color); expect(palettes.map(p=>p.name)).toEqual(['Tonal','Indigo & madder','Turmeric','Bottle green','Kumkum','Deep','Pastel','Neutral accent']);
  expect(new Set(palettes.map(p=>p.bg)).size).toBe(8); expect(palettes).toEqual(colourways(color));
});


const lab = (hex: string) => {
  const [r,g,b] = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255).map(v => v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
  const f = (v: number) => v > .008856 ? Math.cbrt(v) : 7.787*v+16/116;
  const x=f((.4124564*r+.3575761*g+.1804375*b)/.95047), y=f(.2126729*r+.7151522*g+.072175*b), z=f((.0193339*r+.119192*g+.9503041*b)/1.08883);
  return [116*y-16,500*(x-y),200*(y-z)];
};
it.each(['#ff0000','#00ff00','#0000ff','#808080','#fefefe','#010101','#806050','#178b84','#ed8bb0','#c4a329','#162d55','#70283c'])('colour distance for %s', color => {
  const palettes=colourways(color); let accents=Infinity, backgrounds=Infinity;
  for(let i=0;i<palettes.length;i++) for(let j=0;j<i;j++) {
    const distance=(a:string,b:string) => {const x=lab(a),y=lab(b);return Math.hypot(...x.map((v,k)=>v-y[k]));};
    accents=Math.min(accents,distance(palettes[i].accent,palettes[j].accent)); backgrounds=Math.min(backgrounds,distance(palettes[i].bg,palettes[j].bg));
  }
  console.log(color, 'minimum ?E accents', accents.toFixed(2), 'backgrounds', backgrounds.toFixed(2)); expect(accents).toBeGreaterThanOrEqual(8);
});

it.each(['#ff0000','#00ff00','#0000ff','#808080','#fefefe','#010101','#806050','#178b84','#ed8bb0','#c4a329','#162d55','#70283c'])('keeps coloured inks and tonal contrast for %s', color => {
  const palettes=colourways(color);
  const lum=(hex:string)=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
  const ratio=(a:string,b:string)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  for(const p of palettes){const c=[1,3,5].map(i=>parseInt(p.ink.slice(i,i+2),16));expect(new Set(c).size).toBeGreaterThan(1);expect(ratio(p.ink,p.bg)).toBeGreaterThanOrEqual(4.5)}
  expect(ratio(palettes[0].accent,palettes[0].bg)).toBeGreaterThanOrEqual(2.2);
});
