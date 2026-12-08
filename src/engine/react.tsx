import { useMemo, type HTMLAttributes } from 'react';
import { renderPattern, type PatternOptions } from './pattern';
import { tileToDataUri } from './export';
import type { PatternStyle } from './types';

export interface PatternProps extends HTMLAttributes<HTMLDivElement>, PatternOptions {
  craft: string | PatternStyle;
}

export function Pattern({ craft, style, palette, scale, params, ...attributes }: PatternProps) {
  const background = useMemo(() => {
    const { tile, size } = renderPattern(craft, { palette, scale, params });
    return {
      backgroundImage: `url("${tileToDataUri(tile, size)}")`,
      backgroundSize: `${size * (scale ?? 1)}px`,
      backgroundRepeat: 'repeat',
    };
  }, [craft, palette, scale, params]);
  return <div aria-hidden="true" {...attributes} style={{ ...background, ...style }} />;
}
