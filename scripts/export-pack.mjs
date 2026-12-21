import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, relative, isAbsolute, join } from 'node:path';
import { fromBrand, colourways } from '../dist-lib/brand.js';
import { patternSvg, renderPattern } from '../dist-lib/svg.js';
import { crafts } from '../dist-lib/crafts.js';
import { gzipSync } from 'node:zlib';

const usage = 'Usage: node scripts/export-pack.mjs --brand "#C2185B" --colourways 8 --crafts all|bandhani,patola --out pack-out';
try {
  const args = process.argv.slice(2), options = {};
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i];
    if (!['--brand','--colourways','--crafts','--out','--curated'].includes(key) || !args[i+1] || options[key]) throw new Error(usage);
    options[key] = args[i+1];
  }
  const curated = options['--curated'];
  if (!options['--brand'] || !options['--out'] || (curated ? (options['--crafts'] || options['--colourways'] || !/^(?:[1-9]|1[0-2])$/.test(curated)) : (!options['--crafts'] || !options['--colourways']))) throw new Error(usage);
  fromBrand(options['--brand']);
  if (!curated && !/^(?:[1-9]|1[0-2])$/.test(options['--colourways'])) throw new Error('Colourways must be an integer from 1 to 12');
  const hero = ['ajrakh','patola','bandhani','bhujodi','moti','sodagari','lippan','sujani','mashru','rogan','zardozi','sadeli'];
  const requested = curated ? hero.slice(0, Number(curated)) : options['--crafts'] === 'all' ? crafts.map(c => c.id) : options['--crafts'].split(',');
  if (!requested.length || new Set(requested).size !== requested.length || requested.some(id => !crafts.some(c => c.id === id))) throw new Error('Unknown or duplicate craft');
  const root = process.cwd(), out = resolve(root, options['--out']);
  const inside = (parent, child) => { const r=relative(parent,child); return r === '' || (!r.startsWith('..') && !isAbsolute(r)); };
  if (out === root || inside(resolve(root,'src'),out) || inside(resolve(root,'public'),out)) throw new Error('Output must not be the repository root or inside src or public');
  const allPalettes = colourways(options['--brand'], curated ? 8 : Number(options['--colourways']));
  const palettes = curated ? ['Indigo & madder','Turmeric','Kumkum','Deep'].map(name => allPalettes.find(p => p.name === name)) : allPalettes;
  if (palettes.some(p => !p)) throw new Error('Curated colourways unavailable; run npm run build:lib');
  const records = [], files = [];
  for (const id of requested) for (const palette of palettes) {
    const craft = crafts.find(c => c.id === id), { size } = renderPattern(id,{ palette });
    const svg = patternSvg(id,{ palette }).replace(/>\s+</g,'><').trim();
    const slug = palette.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
    const filename = curated ? `${id}/${slug}.svg` : `${id}-${slug}.svg`;
    const rawBytes = Buffer.byteLength(svg), gzipBytes = gzipSync(svg).length;
    files.push([filename,svg]);
    records.push({ rawBytes, gzipBytes, large: gzipBytes > 3072, craft: id, name: craft.name, region: craft.region, attribution: `${craft.credit} (verification: ${craft.verification === 'verified' ? 'verified' : 'unverified'})`, tileSize: size, repeatSizeCm: [10,20], colourway: palette.name, colours: { bg:palette.bg, ink:palette.ink, accent:palette.accent, tint:palette.tint, shade:palette.shade }, file:`tiles/${filename}` });
  }
  await mkdir(out); await mkdir(join(out,'tiles'));
  if (curated) for (const id of requested) await mkdir(join(out,'tiles',id));
  for (const [name,svg] of files) await writeFile(join(out,'tiles',name),svg);
  await writeFile(join(out,'index.json'),JSON.stringify(records,null,2)+'\n');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const sections = requested.map(id => `<section><h2>${esc(crafts.find(c=>c.id===id).name)}</h2><div class="grid">${records.filter(r=>r.craft===id).map(r=>`<figure><div class="proof" style="background-image:url('${esc(r.file)}')"></div><figcaption>${esc(r.colourway)}</figcaption></figure>`).join('')}</div></section>`).join('');
  await writeFile(join(out,'preview.html'),`<!doctype html><html lang="en"><meta charset="utf-8"><title>Pattern pack preview</title><style>body{font:16px system-ui;margin:2rem}.grid{display:flex;flex-wrap:wrap;gap:1rem}figure{margin:0}.proof{width:240px;height:240px;background-size:80px 80px}figcaption{padding:.5rem 0}</style><h1>Pattern pack</h1>${sections}</html>`);
  await writeFile(join(out,'LICENSE-pack.txt'),`LICENSE TEMPLATE — review and complete before sale\nSeller: TODO\nContact: TODO\nPersonal use: TODO\nCommercial use: TODO\nResale or redistribution of raw files: not permitted.\nAttribution: inspired by Gujarat's textile crafts.\n`);
  await writeFile(join(out,'README.txt'),`Pattern pack\n\nOpen preview.html to view the repeating tiles. See index.json for colour and craft information.\nLicense terms are a template and must be completed by the seller.\nInspired by Gujarat's textile crafts.\n`);
  const largest = [...records].sort((a,b) => b.gzipBytes-a.gzipBytes)[0];
  console.log(`Exported ${records.length} tiles; largest ${largest.file}: ${largest.rawBytes} B raw, ${largest.gzipBytes} B gzip`);
} catch (error) { console.error(error.message); process.exitCode = 1; }
