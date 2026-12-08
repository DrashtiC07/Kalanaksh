import { useEffect, useState } from 'react';
import { PatternThumbnail } from './PatternThumbnail';
import { InstallBox } from './InstallBox';
import { craftCollection, loadCraft } from './craftCatalog';
import { tileToDataUri } from '../engine/export';
import { getDefaultOptions } from '../engine/utils';
import type { PatternStyle } from '../engine/types';

let heroEntered = false;
const swatches = ['patola', 'bandhani', 'ajrakh', 'bhujodi'] as const;
export const swatchIndex = (index: number, key: string) => key === 'ArrowRight' || key === 'ArrowDown' ? (index + 1) % 4 : key === 'ArrowLeft' || key === 'ArrowUp' ? (index + 3) % 4 : key === 'Home' ? 0 : key === 'End' ? 3 : index;
export const swatchCode = (id: string, name: string) => `patternCss("${id}", { palette: "${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}" })`;
export const shouldRotate = (reduced: boolean, hidden: boolean, paused: boolean) => !reduced && !hidden && !paused;

interface HomeViewProps { onOpenStudio: (styleId?: string) => void; }

export function HomeView({ onOpenStudio }: HomeViewProps) {
  const [enter] = useState(() => !heroEntered);
  const [active, setActive] = useState(0);
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [style, setStyle] = useState<PatternStyle>();
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState('');
  useEffect(() => { heroEntered = true; }, []);
  useEffect(() => { let live = true; setStyle(undefined); setPaletteIndex(0); void loadCraft(swatches[active]).then((value) => { if (live) setStyle(value); }).catch(() => {}); return () => { live = false; }; }, [active]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => { if (shouldRotate(media.matches, document.hidden, paused)) setActive((value) => (value + 1) % 4); }, 6000);
    return () => window.clearInterval(timer);
  }, [paused]);
  useEffect(() => { if (!copied) return; const timer = window.setTimeout(() => setCopied(''), 1500); return () => window.clearTimeout(timer); }, [copied]);
  const palettes = style?.lockedPalettes ?? style?.presets ?? [];
  const palette = palettes[paletteIndex];
  const tile = style && palette ? style.render(getDefaultOptions(style), palette) : undefined;
  const code = palette?.name ? swatchCode(swatches[active], palette.name) : '';
  return (
    <div className="heritage-home">
      <section className={`textile-hero${enter ? ' textile-hero--enter' : ''}`} aria-labelledby="textile-hero-title">
        <div className="textile-hero__copy">
          <p className="textile-hero__eyebrow">Gujarat / Craft / Design</p>
          <h1 id="textile-hero-title">Tradition, <em>reimagined.</em></h1>
          <p className="textile-hero__lead">Explore the patterns of Gujarat and make something of your own.</p>
          <div className="textile-actions">
            <button type="button" className="btn textile-button" onClick={() => onOpenStudio()}>Explore the studio</button>
          </div>
          <InstallBox />
        </div>
        <div className="swatch-book" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
          <div className="swatch-book__stack" role="tablist" aria-label="Choose a pattern" onKeyDown={(event) => { const next = swatchIndex(active, event.key); if (next !== active) { event.preventDefault(); setActive(next); event.currentTarget.querySelectorAll<HTMLButtonElement>('[role=tab]')[next]?.focus(); } }}>
            {swatches.map((id, index) => <button key={id} type="button" role="tab" aria-selected={active === index} tabIndex={active === index ? 0 : -1} aria-label={craftCollection.find((item) => item.id === id)?.name} className="swatch-book__swatch" data-position={(index - active + 4) % 4} onClick={() => setActive(index)}>
              <PatternThumbnail id={id} className="swatch-book__texture" eager />
              {active === index && tile && <span className="swatch-book__texture swatch-book__live" style={{ backgroundImage: `url("${tileToDataUri(tile.tile, tile.size)}")`, backgroundSize: `${tile.size}px`, backgroundColor: palette?.ground }} aria-hidden="true" />}
            </button>)}
            <div className="swatch-book__label"><strong>{style?.name ?? craftCollection.find((item) => item.id === swatches[active])?.name}</strong><span>{style?.craft.region ?? 'Gujarat'}</span></div>
          </div>
          <div className="swatch-book__tools">
            <div className="swatch-book__palettes" role="group" aria-label="Choose a palette">{palettes.slice(0, 4).map((item, index) => <button key={item.name ?? index} type="button" aria-label={item.name ?? `Palette ${index + 1}`} aria-pressed={index === paletteIndex} onClick={() => setPaletteIndex(index)}><span style={{ background: `linear-gradient(90deg, ${item.ground} 50%, ${item.main} 50%)` }} /></button>)}</div>
            <div className="swatch-book__code"><code>{code || 'Loading pattern…'}</code><button type="button" aria-label="Copy pattern code" disabled={!code} onClick={() => { void navigator.clipboard.writeText(code).then(() => setCopied('Copied'), () => setCopied('Copy failed')); }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button><span className="swatch-book__status" aria-live="polite">{copied}</span></div>
          </div>
        </div>
      </section>
      <div className="archive-marquee" aria-label="Explore patterns"><div className="archive-marquee__track">{[0, 1].map((copy) => <div className="archive-marquee__group" key={copy} aria-hidden={copy === 1}>{craftCollection.map((craft) => <button key={craft.id} type="button" tabIndex={copy ? -1 : 0} title={craft.name} aria-label={`Open ${craft.name} in Studio`} onClick={() => onOpenStudio(craft.id)}><PatternThumbnail id={craft.id} className="archive-marquee__tile" /><span>{craft.name}</span></button>)}</div>)}</div></div>
    </div>
  );
}
