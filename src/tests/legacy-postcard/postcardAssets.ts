export const STICKERS_ENABLED = false;
export const stickersAllowed = () => STICKERS_ENABLED;
const fontDefs = [
  ['Cormorant Garamond','cormorant-garamond','latin',[600,700],'italic'], ['Rasa','rasa','latin',[500,700],'normal'], ['Rasa','rasa','gujarati',[500,700],'normal'], ['Shrikhand','shrikhand','latin',[400],'normal'], ['Kumar One','kumar-one','gujarati',[400],'normal'], ['Kumar One','kumar-one','latin',[400],'normal'], ['Great Vibes','great-vibes','latin',[400],'normal'], ['Pinyon Script','pinyon-script','latin',[400],'normal'],
] as const;
let registered = false;
export async function loadCardFonts(font: string, text: string) {
  if (!registered) { for (const [family,file,subset,weights,style] of fontDefs) for (const weight of weights) { const url = `${import.meta.env.BASE_URL}postcard/fonts/${file}-${subset}-${weight}-${style}.woff2`; document.fonts.add(new FontFace(family, `url("${url}")`, { weight: String(weight), style, unicodeRange: subset === 'gujarati' ? 'U+0A80-0AFF' : 'U+0000-024F' })); } registered = true; }
  const latin = font === 'festive' ? '400 100px Shrikhand' : font === 'script' ? '400 100px "Great Vibes"' : 'italic 600 100px "Cormorant Garamond"';
  const gujarati = font === 'festive' ? '400 100px "Kumar One"' : '500 100px Rasa';
  await Promise.all([document.fonts.load(latin, text || 'Hello'), document.fonts.load(gujarati, text || 'Hello')]);
}
export async function loadBackFonts(name: string, region: string, story: string) {
  await loadCardFonts('classic', name + region + story + 'KALANAKSH kalanaksh.vercel.app');
  await loadCardFonts('script', name);
  await Promise.all([document.fonts.load('italic 600 65px "Cormorant Garamond"', name), document.fonts.load('500 30px Rasa', story + name + region), document.fonts.load('italic 600 22px "Cormorant Garamond"', 'KALANAKSH kalanaksh.vercel.app')]);
}
const cache = new Map<string,Promise<HTMLImageElement | null>>();
export async function loadStickers(selection: string, greeting: string) {
  if (!stickersAllowed() || selection === 'Off' || /holi/i.test(greeting)) return [];
  const sets: Record<string,string[]> = { Navratri:['diya-lamp','cherry-blossom','sparkles'], Deepavali:['diya-lamp','sparkles','lotus'], Uttarayan:['kite','sun-with-face'], Eid:['crescent-moon','star','sparkles'], Vivah:['lotus','swan','blossom'], Birthday:['sparkles','cherry-blossom','blossom'], Floral:['lotus','cherry-blossom','hibiscus','blossom','leaf-fluttering-in-wind'] };
  const auto = /navratri/i.test(greeting) ? 'Navratri' : /deepavali/i.test(greeting) ? 'Deepavali' : /uttarayan/i.test(greeting) ? 'Uttarayan' : /eid/i.test(greeting) ? 'Eid' : /vivah/i.test(greeting) ? 'Vivah' : /birthday/i.test(greeting) ? 'Birthday' : 'Floral';
  const picks = sets[selection === 'Auto' ? auto : selection] ?? sets.Floral;
  const images = await Promise.all(picks.map(name => { if (!cache.has(name)) { const image = new Image(); image.src = `${import.meta.env.BASE_URL}postcard/emoji/emoji-${name}.svg`; cache.set(name, image.decode().then(() => image).catch(() => null)); } return cache.get(name)!; }));
  return images.filter((image): image is HTMLImageElement => image !== null);
}
