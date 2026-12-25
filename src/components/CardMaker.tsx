import { useEffect, useRef, useState } from 'react';
import { STICKERS_ENABLED, loadBackFonts, loadCardFonts, loadStickers } from './postcardAssets';
import { craftCollection, loadCraft } from './craftCatalog';
import { getDefaultOptions } from '../engine/utils';
import type { Palette } from '../engine/types';
import { tileToDataUri } from '../engine/export';
import { PAINTED_ART, drawPostcard, gateThumbnail, loadPostcardMotifs, papers, postcardStyles, type PaperName, type PostcardStyle } from './postcardDrawing';
import { EXPORT_PRESETS, exportDimensions, postcardText, type ExportPreset } from './exportPresets';

export default function CardMaker({ tile, size, craft, craftName, region, story, initialPreset, initialCm, accent, palette, onClose }: { tile: string; size: number; craft: string; craftName: string; region: string; story: string; initialPreset: ExportPreset; initialCm: number; accent: string; palette: Palette; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [headline, setHeadline] = useState(''); const [small, setSmall] = useState('');
  const [font, setFont] = useState('classic'); const [position, setPosition] = useState('center');
  const [footer, setFooter] = useState(true); const [preset, setPreset] = useState<ExportPreset>(initialPreset); const [cm, setCm] = useState(initialCm);
  const [tilt, setTilt] = useState(true);
  const [style, setStyle] = useState<PostcardStyle>('Pink Jharokha'); const [paper, setPaper] = useState<PaperName>('Lotus Pink'); const monogram = ''; 
  const [thumbnails, setThumbnails] = useState<Record<string,string>>({});
  useEffect(() => { if (!PAINTED_ART) return; let live=true; void Promise.all([1,2,3,4,5].map(async i => [`gate-${i}`, await gateThumbnail(`gate-${i}`)] as const)).then(entries => { if(live) setThumbnails(Object.fromEntries(entries)); }); return () => { live=false; }; }, []);
  const [frame, setFrame] = useState('auto');
  const [pattern, setPattern] = useState('auto');
  const [patternTile, setPatternTile] = useState({ tile, size });
  const [strength, setStrength] = useState('Rich'); const [seed, setSeed] = useState(722);
  const [stickers, setStickers] = useState('Auto'); const [stickerCount, setStickerCount] = useState<'Off' | 'Few' | 'More'>('Off');
  const [glitter, setGlitter] = useState<'Off' | 'Soft' | 'Rich'>('Soft');
  const preview = useRef<HTMLCanvasElement>(null);
  const [previewSize, setPreviewSize] = useState(720);
  const [status, setStatus] = useState(''); const [busy, setBusy] = useState(false);
  useEffect(() => { const previous = document.activeElement as HTMLElement | null; const old = document.body.style.overflow; document.body.style.overflow = 'hidden'; dialog.current?.showModal(); return () => { document.body.style.overflow = old; previous?.focus(); }; }, []);
  useEffect(() => { if (pattern === 'off') { setPatternTile({ tile, size }); return; } const auto = ({ 'Swatch Stack': 'patola', 'Vector Jharokha': 'ajrakh', 'Pink Jharokha': 'patola', 'Blue Haveli': 'ajrakh', 'Sage Garden': 'bandhani', 'Rajhans': 'patola', 'Golden Corners': 'bhujodi', 'Midnight Lotus': 'ajrakh' } as const)[style]; let cancelled = false; void loadCraft(pattern === 'auto' ? auto : pattern).then(selected => { if (!cancelled) setPatternTile(selected.render(getDefaultOptions(selected), palette)); }).catch(() => {}); return () => { cancelled = true; }; }, [pattern, tile, size, palette, style]);
  const dims = exportDimensions(preset, cm);
  useEffect(() => { const canvas = preview.current; if (!canvas) return; const observer = new ResizeObserver(() => { const width=canvas.getBoundingClientRect().width; if (width) setPreviewSize(Math.min(2200, Math.round(width * Math.min(devicePixelRatio || 1, 2)))); }); observer.observe(canvas); return () => observer.disconnect(); }, []);
  const drawing = { style, paper, headline, small, monogram, region, craftName, story, footer, tilt, position, font, accent, glitter, stickerCount, frame, strength: strength === 'Soft' ? .55 : strength === 'Bold' ? .7 : .62, seed, patternEnabled: pattern !== 'off', back: false };
  useEffect(() => {
    let cancelled = false; const image = new Image(); image.src = tileToDataUri(patternTile.tile, patternTile.size);
    const timer = setTimeout(() => { Promise.all([image.decode(), loadPostcardMotifs(style, frame), loadCardFonts(font, headline + small + craftName + region + story + 'Kalanaksh'), loadStickers(stickerCount === 'Off' ? 'Off' : stickers, headline)]).then(([, motifs, , stickerImages]) => { if (!cancelled && preview.current) drawPostcard(preview.current, image, drawing, motifs, stickerImages); }).catch(() => {}); }, 120);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [patternTile, pattern, style, paper, headline, small, monogram, region, craftName, story, footer, tilt, position, font, accent, glitter, stickers, stickerCount, strength, seed, frame, previewSize, dims.width, dims.height]);
  const save = async (back = false) => {
    setBusy(true);
    try {
      const img = new Image(); img.src = tileToDataUri(patternTile.tile, patternTile.size); await img.decode();
      const canvas = document.createElement('canvas'); canvas.width = dims.width; canvas.height = dims.height;
      const [motifs, , stickerImages] = await Promise.all([back ? {} : loadPostcardMotifs(style, frame), (back ? loadBackFonts(craftName, region, story) : loadCardFonts(font, headline + small)), back ? [] : loadStickers(stickerCount === 'Off' ? 'Off' : stickers, headline)]);
      drawPostcard(canvas, img, { ...drawing, back }, motifs, stickerImages);
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('PNG unavailable')), 'image/png'));
      const file = new File([blob], `${craft}-postcard${back ? '-back' : ''}.png`, { type: 'image/png' });
      if (window.matchMedia('(pointer: coarse)').matches && navigator.share && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
      else { const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = file.name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
      setStatus(dims.reduced ? `Done. Reduced to ${dims.width} × ${dims.height} px.` : 'Done');
    } catch (error) { setStatus(error instanceof Error && error.message.includes('too long') ? error.message : 'Could not export card'); } finally { setBusy(false); }
  };
  return <dialog ref={dialog} className="card-maker" aria-labelledby="card-maker-title" onClose={onClose}>
    <div className="card-maker__header"><h2 id="card-maker-title">Send a postcard</h2><button className="btn" type="button" onClick={() => dialog.current?.close()}>Close</button></div>
    <div className="card-maker__layout"><div className="card-maker__preview"><canvas ref={preview} className="postcard-canvas" width={Math.max(1, Math.round(previewSize * Math.min(1, 2200 / (previewSize * dims.height / dims.width))))} height={Math.max(1, Math.round(previewSize * dims.height / dims.width * Math.min(1, 2200 / (previewSize * dims.height / dims.width))))} aria-label="Postcard preview" /></div><div className="card-maker__controls">
    <div className="postcard-greetings" aria-label="Greeting suggestions">{['Happy Navratri', 'Shubh Deepavali', 'Happy Uttarayan', 'Shubh Vivah', 'Janmashtami', 'Happy Holi', 'Eid Mubarak', 'Happy Birthday', 'Thank you', 'નવરાત્રીની શુભકામનાઓ', 'દિવાળીની શુભકામનાઓ', 'ઉત્તરાયણની શુભકામનાઓ', 'શુભ વિવાહ', 'આભાર'].map(text => <button className="btn" type="button" key={text} onClick={() => setHeadline(text)}>{text}</button>)}</div>
    <label>Headline<input maxLength={60} value={headline} onChange={e => setHeadline(postcardText(e.target.value, 60))} /></label>
    <label>Small line <span>(optional)</span><input maxLength={120} value={small} onChange={e => setSmall(postcardText(e.target.value, 120))} /></label>
    <div className="postcard-greetings" role="group" aria-label="Style">{postcardStyles.map(value => <button className="btn" type="button" key={value} aria-pressed={style === value} onClick={() => { setStyle(value); if (value === 'Rajhans' && !headline) setHeadline('Shubh Vivah'); setPaper(({ 'Swatch Stack': 'Lotus Pink', 'Vector Jharokha': 'Rajhans Ivory', 'Pink Jharokha': 'Lotus Pink', 'Blue Haveli': 'Rajhans Ivory', 'Sage Garden': 'Garden Sage', 'Rajhans': 'Rajhans Ivory', 'Golden Corners': 'Rajhans Ivory', 'Midnight Lotus': 'Lotus Midnight' } as const)[value]); setFont(['Blue Haveli', 'Sage Garden', 'Golden Corners'].includes(value) ? 'festive' : 'classic'); }}>{value}</button>)}</div>
    {PAINTED_ART && <>
    <p>Frame</p><div className="postcard-greetings postcard-frames" role="group" aria-label="Frame"><button className="btn" type="button" aria-pressed={frame === 'auto'} onClick={() => setFrame('auto')}>Auto</button>{[1,2,3,4,5].map(i => <button type="button" key={i} aria-label={`Frame ${i}`} aria-pressed={frame === `gate-${i}`} onClick={() => setFrame(`gate-${i}`)}><img src={thumbnails[`gate-${i}`] || undefined} width="48" height="48" alt="" decoding="async" loading="lazy" /></button>)}</div>
    </>}
    <p>Pattern</p><div className="postcard-greetings" role="group" aria-label="Pattern">{[{ id: 'auto', name: 'Auto' }, { id: 'off', name: 'Off' }, ...craftCollection].map(item => <button className="btn" type="button" key={item.id} aria-pressed={pattern === item.id} onClick={() => setPattern(item.id)}>{item.name}</button>)}</div>
    <p>Pattern strength</p><div className="postcard-greetings" role="group" aria-label="Pattern strength">{['Soft','Rich','Bold'].map(value => <button className="btn" type="button" key={value} aria-pressed={strength === value} onClick={() => setStrength(value)}>{value}</button>)}</div>
    <p>Paper</p><div className="postcard-papers" role="group" aria-label="Paper">{(Object.keys(papers) as PaperName[]).map(value => <button type="button" key={value} aria-pressed={paper === value} onClick={() => setPaper(value)}><span style={{ background: papers[value] }} />{({ 'Lotus Midnight': 'Midnight', 'Garden Sage': 'Sage', 'Lotus Pink': 'Baby Pink', 'Aqua & Marigold': 'Aqua', 'Lilac & Zari': 'Lilac', 'Rani Pink': 'Rani', 'Cloud Dancer': 'Cloud', 'Midnight Zari': 'Navy' } as Partial<Record<PaperName, string>>)[value] ?? value}</button>)}</div>
    {STICKERS_ENABLED && <><p>Stickers</p><div className="postcard-greetings" role="group" aria-label="Stickers">{['Off','Auto','Navratri','Deepavali','Uttarayan','Eid','Vivah','Birthday','Floral'].map(value => <button type="button" className="btn" key={value} aria-pressed={stickers === value} onClick={() => setStickers(value)}>{value}</button>)}</div>
    <p>Sticker count</p><div className="postcard-greetings" role="group" aria-label="Sticker count">{(['Off','Few','More'] as const).map(value => <button type="button" className="btn" key={value} aria-pressed={stickerCount === value} onClick={() => setStickerCount(value)}>{value}</button>)}</div>
    <button type="button" className="btn" onClick={() => setSeed(Math.floor(Math.random()*1000000))}>Shuffle stickers</button></>}
    <p>Glitter</p><div className="postcard-greetings" role="group" aria-label="Glitter">{(['Off','Soft','Rich'] as const).map(value => <button className="btn" type="button" key={value} aria-pressed={glitter === value} onClick={() => setGlitter(value)}>{value}</button>)}</div>
    <button className="btn" type="button" onClick={() => { setSeed(Math.floor(Math.random()*1000000)); setStyle(postcardStyles[Math.floor(Math.random() * postcardStyles.length)]); const names = Object.keys(papers) as PaperName[]; setPaper(names[Math.floor(Math.random() * names.length)]); const greetings = ['Happy Navratri', 'Shubh Deepavali', 'Happy Uttarayan', 'Shubh Vivah', 'Janmashtami', 'Happy Holi', 'Eid Mubarak', 'Happy Birthday', 'Thank you']; setHeadline(greetings[Math.floor(Math.random() * greetings.length)]); }}>Shuffle style</button> <button className="btn" type="button" onClick={() => { setStyle('Pink Jharokha'); setFont('classic'); setPaper('Lotus Pink'); setGlitter('Soft'); }}>Reset</button>
    <p>Font</p><div className="postcard-greetings" role="group" aria-label="Font">{(style === 'Pink Jharokha' || style === 'Rajhans' ? ['classic', 'festive', 'script'] : ['classic', 'festive']).map(value => <button className="btn" type="button" key={value} aria-pressed={font === value} onClick={() => setFont(value)}>{value === "classic" ? "Classic" : value === "festive" ? "Festive" : "Script"}</button>)}</div>
    <label>Position<select value={position} onChange={e => setPosition(e.target.value)}><option value="top">Top</option><option value="center">Center</option><option value="bottom">Bottom</option></select></label>
    <label>Size<select value={preset} onChange={e => setPreset(e.target.value as ExportPreset)}>{Object.entries(EXPORT_PRESETS).map(([key, value]) => <option key={key} value={key}>{value.label}{key !== 'print' ? ` · ${value.width} × ${value.height}` : ''}</option>)}</select></label>
    {preset === 'print' && <label>Print size (cm)<input type="number" min="1" max="100" step="0.1" value={cm} onChange={e => setCm(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} /></label>}
    <p>{dims.width} × {dims.height} px{dims.reduced ? ' · Reduced for this device' : ''}</p>
    <label className="card-maker__toggle"><input type="checkbox" checked={footer} onChange={e => setFooter(e.target.checked)} /> Include website</label>
    <label className="card-maker__toggle"><input type="checkbox" checked={tilt} onChange={e => setTilt(e.target.checked)} /> Tilt swatch</label>
    <button type="button" className="btn" onClick={() => void save()} disabled={busy}>{busy ? 'Preparing…' : status.startsWith('Done') ? '✓ Postcard' : 'Share postcard'}</button> <button type="button" className="btn" onClick={() => void save(true)} disabled={busy}>Export back</button><p role="status" aria-live="polite">{status}</p>
    </div></div>
  </dialog>;
}
