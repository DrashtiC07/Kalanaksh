<script lang="ts">
  import { patternCss, type PatternOptions } from './pattern';
  import type { PatternStyle } from './types';
  export let craft: string | PatternStyle;
  export let palette: PatternOptions['palette'] = undefined;
  export let scale: number = 1;
  export let params: PatternOptions['params'] = undefined;
  $: css = patternCss(craft, { palette, scale, params });
</script>

<div aria-hidden="true" {...$$restProps} style={`${css} ${$$restProps.style ?? ''}`}><slot /></div>
