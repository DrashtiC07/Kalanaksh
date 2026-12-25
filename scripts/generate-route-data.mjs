import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const source = readFileSync('src/engine/crafts.ts', 'utf8');
const match = source.match(/export const crafts = (\[[\s\S]*?\]) as const;/);
if (!match) throw new Error('Could not read craft catalog');
const crafts = JSON.parse(match[1]);
const routes = crafts.map(({ name }) => ({ name }));
const output = `${JSON.stringify(routes, null, 2)}\n`;
const target = resolve('scripts/route-data.json');
if (process.argv.includes('--check')) {
  let current = ''; try { current = readFileSync(target, 'utf8'); } catch { /* Report missing generated data. */ }
  if (current !== output) { console.error('Route data is stale. Run npm run gen:routes.'); process.exitCode = 1; }
  else console.log('Route data is current.');
} else { writeFileSync(target, output); console.log(`Generated ${routes.length} craft names for Credits.`); }
