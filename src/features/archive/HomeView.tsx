import { useEffect, useRef, useState } from 'react';
import { PatternThumbnail } from '../../components/PatternThumbnail';
import { InstallBox } from './InstallBox';
import { craftCollection, getLoadedCraft, loadCraft } from '../../shared/craftCatalog';
import { tileToDataUri } from '../../engine/export';
import { getDefaultOptions } from '../../engine/utils';
import type { PatternStyle } from '../../engine/types';

let heroEntered = false;
let swatchInteracted = false;
const swatches = ['patola', 'bandhani', 'ajrakh', 'bhujodi'] as const;
export function nextDeck(deck: number[], choice: number | 'next' | 'previous'): number[] {
  if (choice === 'next' || choice === deck[0]) return [...deck.slice(1), deck[0]];
  if (choice === 'previous') return [deck[deck.length - 1], ...deck.slice(0, -1)];
  return deck.includes(choice) ? [choice, ...deck.filter((item) => item !== choice)] : deck;
}
export const swatchIndex = (index: number, key: string) => key === 'ArrowRight' || key === 'ArrowDown' ? (index + 1) % 4 : key === 'ArrowLeft' || key === 'ArrowUp' ? (index + 3) % 4 : key === 'Home' ? 0 : key === 'End' ? 3 : index;
export const swatchCode = (id: string, name: string) => `patternCss("${id}", { palette: "${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}" })`;
export const shouldRotate = (reduced: boolean, hidden: boolean, paused: boolean) => !reduced && !hidden && !paused;

interface HomeViewProps { onOpenStudio: (styleId?: string) => void; }

export function HomeView({ onOpenStudio }: HomeViewProps) {
  const [enter] = useState(() => !heroEntered);
  const [deck, setDeck] = useState([0, 1, 2, 3]);
  const active = deck[0];
  const [manual, setManual] = useState(swatchInteracted);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const skipClick = useRef(false);
  const [paletteIndex, setPaletteIndex] = useState(0);
  const [style, setStyle] = useState<PatternStyle | undefined>(() => getLoadedCraft(swatches[active]));
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState('');
  const bookRef = useRef<HTMLDivElement>(null);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const [bookVisible, setBookVisible] = useState(false);
  const [marqueeVisible, setMarqueeVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const [marqueeReady, setMarqueeReady] = useState(false);
  useEffect(() => { heroEntered = true; }, []);
  useEffect(() => {
    const id = swatches[active];
    const cached = getLoadedCraft(id);
    setStyle(cached);
    setPaletteIndex(0);
    if (cached) return;
    let live = true;
    void loadCraft(id).then(value => { if (live) setStyle(value); }).catch(() => {});
    return () => { live = false; };
  }, [active]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const timer = window.setInterval(() => { if (shouldRotate(media.matches, document.hidden, paused || !bookVisible || manual)) setDeck((value) => nextDeck(value, 'next')); }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, bookVisible, manual]);
  useEffect(() => {
    const update = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    if (typeof IntersectionObserver === 'undefined') { setBookVisible(true); setMarqueeVisible(true); return () => document.removeEventListener('visibilitychange', update); }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.target === bookRef.current) setBookVisible(entry.isIntersecting); if (entry.target === marqueeRef.current) setMarqueeVisible(entry.isIntersecting); }));
    if (bookRef.current) observer.observe(bookRef.current);
    if (marqueeRef.current) observer.observe(marqueeRef.current);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);
  useEffect(() => { if ('requestIdleCallback' in window) { const id = window.requestIdleCallback(() => setMarqueeReady(true), { timeout: 3000 }); return () => window.cancelIdleCallback(id); } const id = setTimeout(() => setMarqueeReady(true), 1500); return () => clearTimeout(id); }, []);
  useEffect(() => { if (!copied) return; const timer = window.setTimeout(() => setCopied(''), 1500); return () => window.clearTimeout(timer); }, [copied]);
  const palettes = style?.lockedPalettes ?? style?.presets ?? [];
  const palette = palettes[paletteIndex];
  const tile = style && palette ? style.render(getDefaultOptions(style), palette) : undefined;
  const code = palette?.name ? swatchCode(swatches[active], palette.name) : '';
  const choose = (choice: number | 'next' | 'previous') => { swatchInteracted = true; setManual(true); setPaletteIndex(0); setDeck((value) => nextDeck(value, choice)); };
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
        <div ref={bookRef} className="swatch-book" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
          <div className="swatch-book__stack" aria-label="Choose a pattern">
            {swatches.map((id, index) => <button key={id} type="button" aria-label={active === index ? `Show next pattern: ${craftCollection.find((item) => item.id === swatches[deck[1]])?.name}` : `Show ${craftCollection.find((item) => item.id === id)?.name}`} className="swatch-book__swatch" data-position={deck.indexOf(index)} onClick={(event) => { if (skipClick.current) { skipClick.current = false; return; } choose(index); if (event.detail === 0) requestAnimationFrame(() => bookRef.current?.querySelector<HTMLButtonElement>('[data-position="0"]')?.focus()); }} onKeyDown={(event) => { if (active === index && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) { event.preventDefault(); choose(event.key === 'ArrowRight' ? 'next' : 'previous'); requestAnimationFrame(() => bookRef.current?.querySelector<HTMLButtonElement>('[data-position="0"]')?.focus()); } }} onPointerDown={(event) => { if (active === index && event.pointerType === 'touch') touchStart.current = { x: event.clientX, y: event.clientY }; }} onPointerMove={(event) => { const start = touchStart.current; if (!start || active !== index) return; const dx = event.clientX - start.x; if (Math.abs(dx) > Math.abs(event.clientY - start.y)) { event.currentTarget.style.translate = `${Math.max(-24, Math.min(24, dx * .35))}px 0`; } }} onPointerUp={(event) => { const start = touchStart.current; touchStart.current = null; event.currentTarget.style.translate = ''; if (!start) return; const dx = event.clientX - start.x; if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(event.clientY - start.y)) { skipClick.current = true; choose(dx < 0 ? 'next' : 'previous'); window.setTimeout(() => { skipClick.current = false; }, 350); } }} onPointerCancel={(event) => { touchStart.current = null; event.currentTarget.style.translate = ''; }}>
              <PatternThumbnail id={id} className="swatch-book__texture" eager />
              {active === index && tile && <span className="swatch-book__texture swatch-book__live" style={{ backgroundImage: `url("${tileToDataUri(tile.tile, tile.size)}")`, backgroundSize: `${tile.size}px`, backgroundColor: palette?.ground }} aria-hidden="true" />}
            </button>)}
            <div className="swatch-book__label"><strong>{style?.name ?? craftCollection.find((item) => item.id === swatches[active])?.name}</strong><span>{style?.craft.region ?? 'Gujarat'}</span></div>
            <span className="sr-only" aria-live="polite">{craftCollection.find((item) => item.id === swatches[active])?.name}</span>
          </div>
          <div className="swatch-book__tools">
            <div className="swatch-book__palettes" role="group" aria-label="Choose a palette">{palettes.slice(0, 4).map((item, index) => <button key={item.name ?? index} type="button" aria-label={item.name ?? `Palette ${index + 1}`} aria-pressed={index === paletteIndex} onClick={() => { swatchInteracted = true; setManual(true); setPaletteIndex(index); }}><span style={{ background: `linear-gradient(90deg, ${item.ground} 50%, ${item.main} 50%)` }} /></button>)}</div>
            <div className="swatch-book__code"><code>{code || 'Loading pattern…'}</code><button type="button" aria-label="Copy code" disabled={!code} onClick={() => { swatchInteracted = true; setManual(true); void navigator.clipboard.writeText(code).then(() => setCopied('Copied'), () => setCopied('Copy failed')); }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">{copied === 'Copied' ? <path d="m5 12 4 4 10-10"/> : <><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></>}</svg></button><span className="sr-only" aria-live="polite">{copied}</span></div>
          </div>
        </div>
      </section>
      <div ref={marqueeRef} className={`archive-marquee${!marqueeVisible || !pageVisible ? ' archive-marquee--paused' : ''}`} aria-label="Explore patterns"><div className="archive-marquee__track">{[0, 1].map((copy) => <div className="archive-marquee__group" key={copy} aria-hidden={copy === 1}>{craftCollection.map((craft) => <button key={craft.id} type="button" tabIndex={copy ? -1 : 0} title={craft.name} aria-label={`Open ${craft.name} in Studio`} onClick={() => onOpenStudio(craft.id)}><PatternThumbnail id={craft.id} className="archive-marquee__tile" eager={marqueeReady} /><span>{craft.name}</span></button>)}</div>)}</div></div>
    </div>
  );
}
