import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

async function fixDirectory(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await fixDirectory(path);
    } else if (entry.name.endsWith('.d.ts')) {
      const source = await readFile(path, 'utf8');
      const fixed = source.replace(/(from\s+['"]|import\(['"])(\.{1,2}\/[^'"]+)(['"])/g,
        (match, prefix, specifier, suffix) => /\.[a-z0-9]+$/i.test(specifier) ? match : `${prefix}${specifier}.js${suffix}`);
      if (source !== fixed) await writeFile(path, fixed);
    }
  }
}

await fixDirectory('dist-lib/types');
