import { defineComponent, h, type PropType } from 'vue';
import { patternCss, type PatternOptions } from './pattern';
import type { Palette, PatternStyle, StyleOptions } from './types';

export const Pattern = defineComponent({
  name: 'Pattern',
  props: {
    craft: { type: [String, Object] as PropType<string | PatternStyle>, required: true },
    palette: [String, Object] as PropType<string | Palette>,
    scale: Number,
    params: Object as PropType<StyleOptions>,
  },
  setup(props) {
    return () => h('div', { 'aria-hidden': 'true', style: patternCss(props.craft, { palette: props.palette, scale: props.scale, params: props.params } as PatternOptions) });
  },
});
