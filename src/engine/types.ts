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
