/** Built-in pattern identifiers. */
export type PatternName = "bandhani" | "patola" | "ajrakh" | "bhujodi" | "moti" | "katab" | "zardozi" | "warli" | "sankheda" | "sadeli" | "sodagari" | "sujani" | "lippan" | "tangaliya" | "rabari" | "kathi" | "mashru" | "rogan" | "pachedi" | "soof" | "zari" | "jat" | "khadi" | "batik";

/** Built-in palette preset identifiers. */
export type PaletteName = "kumkum-cream" | "haldi-ivory" | "kutch-indigo" | "gharchola-maroon" | "patan-crimson-indigo" | "emerald-kumkum" | "saffron-maroon" | "ivory-jewel" | "kutch-indigo-madder" | "madder-red-black" | "charcoal-indigo" | "cream-resist-indigo" | "kutch-classic" | "undyed-wool" | "ash-rose" | "original" | "khambhat-chalk" | "kathiawar-sky" | "obsidian-bead" | "ralli-classic" | "mustard-leaf" | "midnight-patch" | "crimson-gold" | "emerald-silver" | "indigo-rose" | "geru-ochre" | "red-mud" | "cowdung-slate" | "maroon-foil" | "vermilion-gold" | "emerald-lacquer" | "rosewood-bone" | "teak-silver" | "ebony-star" | "siam-emerald-ivory" | "saffron-indigo" | "crimson-cream" | "charcoal-sage" | "bharuch-cream-rust" | "ochre-indigo-stitch" | "indigo-quilt-ivory" | "sage-maroon-thread" | "limestone-mirror" | "terracotta-mud-glass" | "desert-dusk-silver" | "ochre-clay-ivory" | "charcoal-dana-white" | "maroon-mustard" | "ivory-terracotta" | "indigo-saffron" | "kutch-red" | "desert-night" | "ivory-dust" | "saffron-sky" | "saurashtra-sun" | "junagadh-stone" | "bhavnagar-cream" | "indigo-step" | "patan-sapphire" | "ahmedabad-rose" | "saffron-cream" | "forest-velvet" | "ivory-stripe" | "nirona-indigo" | "kutch-ochre" | "velvet-black" | "madder-silk" | "sabarmati-crimson" | "midnight-shrine" | "raw-madder" | "alum-ivory" | "sodha-crimson" | "banni-indigo" | "desert-ivory" | "kohl-gold" | "royal-kinkhab" | "emerald-zari" | "midnight-gold" | "ivory-kasab" | "banni-yoke" | "dhaneta-dusk" | "ochre-tribe" | "indigo-yoke" | "raw-kapas" | "indigo-khadi" | "geru-earth" | "charcoal-loom" | "mundra-indigo" | "terracotta-wax" | "forest-resist" | "ochre-crackle";

export type Palette = {
  name?: string;
  ground: string;
  main: string;
  accent: string;
  extra?: string;
};

export type StyleOptions = Record<string, number | string | boolean>;

export interface ControlOption {
  value: string;
  label: string;
}

export type ControlDef =
  | {
      key: string;
      label: string;
      type: 'select';
      options: ControlOption[];
      defaultValue: string;
    }
  | {
      key: string;
      label: string;
      type: 'range';
      min: number;
      max: number;
      step: number;
      unit?: string;
      defaultValue: number;
    }
  | {
      key: string;
      label: string;
      type: 'toggle';
      defaultValue: boolean;
    };

export interface CraftSource {
  label: string;
  url: string;
  todo?: boolean;
}

export interface CraftInfo {
  craftName: string;
  region: string;
  community: string;
  giStatus: 'yes' | 'no' | 'unknown';
  giNote?: string;
  howMade: string;
  sources: CraftSource[];
}

export interface PatternRenderResult {
  /** Inner SVG markup (elements inside <svg viewBox="0 0 size size">) */
  tile: string;
  /** Square tile width and height in SVG user units */
  size: number;
}

export interface PatternStyle {
  id: string;
  name: string;
  shortDesc: string;
  craft: CraftInfo;
  controls: ControlDef[];
  presets: Palette[];
  lockedPalettes?: Palette[];
  supportsClothPreview?: boolean;
  render(opts: StyleOptions, palette: Palette): PatternRenderResult;
}
