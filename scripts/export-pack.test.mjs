import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

describe('pattern pack exporter', () => {
  it('writes a valid two-craft pack with accurate compressed sizes', () => {
    const temp = mkdtempSync(join(tmpdir(), 'kalanaksh-pack-')), out = join(temp, 'out');
    try {
      execFileSync(process.execPath, ['scripts/export-pack.mjs','--brand','#C2185B','--colourways','2','--crafts','bandhani,patola','--out',out], { cwd: resolve('.') });
      const records = JSON.parse(readFileSync(join(out,'index.json'),'utf8'));
      expect(records).toHaveLength(4); expect(readdirSync(join(out,'tiles'))).toHaveLength(4); expect(readdirSync(out)).toHaveLength(5);
      for (const record of records) {
        const svg = readFileSync(join(out,record.file),'utf8');
        expect(record).toMatchObject({ craft:expect.any(String), name:expect.any(String), region:expect.any(String), tileSize:expect.any(Number), colourway:expect.any(String), colours:expect.any(Object) });
        expect(record.rawBytes).toBe(Buffer.byteLength(svg)); expect(record.gzipBytes).toBe(gzipSync(svg).length); expect(record.large).toBe(record.gzipBytes > 3072);
        execFileSync('python', ['-c','import sys,xml.etree.ElementTree as E; E.parse(sys.argv[1])',join(out,record.file)]);
      }
      expect(readFileSync(join(out,'preview.html'),'utf8')).not.toMatch(/https?:\/\//i);
    } finally { rmSync(temp,{recursive:true,force:true}); }
  }, 30000);
  it('exports the curated list in craft folders', () => {
    const temp = mkdtempSync(join(tmpdir(), 'kalanaksh-curated-')), out = join(temp, 'out');
    try {
      execFileSync(process.execPath, ['scripts/export-pack.mjs','--brand','#C2185B','--curated','2','--out',out], { cwd: resolve('.') });
      const records = JSON.parse(readFileSync(join(out,'index.json'),'utf8'));
      expect(records).toHaveLength(8);
      expect([...new Set(records.map(r => r.craft))]).toEqual(['ajrakh','patola']);
      expect([...new Set(records.map(r => r.colourway))]).toEqual(['Indigo & madder','Turmeric','Kumkum','Deep']);
      for (const record of records) expect(readFileSync(join(out,record.file),'utf8')).toContain('<svg');
    } finally { rmSync(temp,{recursive:true,force:true}); }
  }, 30000);
});

