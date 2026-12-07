import { PATTERN_STYLES } from './index';
import { patternCss } from './pattern';

/** Tailwind CSS v3 plugin generating background utilities for all patterns. */
export default function kalanaksh({ addUtilities }: { addUtilities: (utilities: Record<string, Record<string, string>>) => void }) {
  const utilities: Record<string, Record<string, string>> = {};
  for (const pattern of PATTERN_STYLES) {
    const declarations: Record<string, string> = {};
    for (const line of patternCss(pattern, { variables: true }).split('\n')) {
      const separator = line.indexOf(':');
      if (separator !== -1) declarations[line.slice(0, separator)] = line.slice(separator + 1).trim().replace(/;$/, '');
    }
    utilities[`.bg-kalanaksh-${pattern.id}`] = declarations;
  }
  addUtilities(utilities);
}
