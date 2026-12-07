import type { Component } from 'svelte';
import type { PatternOptions } from './pattern';
import type { PatternStyle } from './types';
declare const Pattern: Component<PatternOptions & { craft: string | PatternStyle; style?: string; class?: string } & Record<string, unknown>>;
export default Pattern;
