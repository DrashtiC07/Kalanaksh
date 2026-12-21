import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

for (const [file, limit] of [['dist-lib/index.js', 1024], ['dist-lib/brand.js', 1600], ...readdirSync('dist-lib/styles').filter((name) => name.endsWith('.js')).map((name) => [`dist-lib/styles/${name}`, 3072])]) {
  const size = gzipSync(readFileSync(file)).length;
  console.log(`${file}: ${size} B gzip (limit ${limit} B)`);
  if (size > limit) process.exitCode = 1;
}
