import { useRef, useState } from 'react';
import type { PatternStyle } from '../engine/types';
import { craftCollection, loadCraft } from './craftCatalog';
import { PatternThumbnail } from './PatternThumbnail';
import { closeDialog, openDialog } from './dialogMotion';

export function CreditsView() {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef(0);
  const [style, setStyle] = useState<PatternStyle>();
  const [openId, setOpenId] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'error'>();
  const openCraft = (id: string, trigger: HTMLElement) => {
    const current = ++request.current; setOpenId(id); setStyle(undefined); setStatus('loading'); openDialog(dialog.current, trigger);
    void loadCraft(id).then((next) => { if (current === request.current) { setStyle(next); setStatus(undefined); } }, () => { if (current === request.current) setStatus('error'); });
  };
  return (
    <div className="credits-page">
      <header className="credits-masthead"><div className="credits-content credits-masthead__inner">
        <p className="credits-masthead__eyebrow">THE PEOPLE BEHIND THE PATTERNS</p>
        <h1>Craft has a story.</h1>
        <p>These digital patterns draw inspiration from the knowledge, creativity, and living traditions of artisan communities.</p>
      </div></header>
      <section className="credits-content credits-communities" aria-labelledby="communities-title">
        <div className="credits-section-heading"><h2 id="communities-title">Crafts & communities</h2></div>
        <div className="credits-grid">{craftCollection.map((craft) => (
          <button type="button" className="credits-craft" key={craft.id} aria-haspopup="dialog" aria-expanded={openId === craft.id} aria-controls="craft-story-dialog" onClick={(event) => openCraft(craft.id, event.currentTarget)}>
            <PatternThumbnail id={craft.id} className="credits-craft__swatch" eager />
            <span><strong>{craft.name}</strong><small>{craft.technique}</small></span><span aria-hidden="true">+</span>
          </button>
        ))}</div>
      </section>
      <section className="credits-content credits-note"><h2>A note on attribution</h2><p>Kalanaksh creates digital interpretations, not handmade textiles or replicas. GI details and sources are provided for research; unverified status is identified in each craft story.</p><p>Footer artwork is AI-generated illustration.</p><p>Postcard illustrations are AI-assisted and are not part of the npm library.</p><p>Emoji: Microsoft Fluent Emoji (MIT). Fonts: Cormorant Garamond, Noto Serif Gujarati, Shrikhand, Hind Vadodara and Pinyon Script (OFL).</p></section>
      <section className="credits-content credits-note"><h2>Using Kalanaksh? Add a credit</h2><pre><code>{'<a href="https://kalanaksh.vercel.app/"><img src="https://kalanaksh.vercel.app/badge-light.svg" alt="Patterns by Kalanaksh" width="176" height="28"></a>'}</code></pre></section>
      <dialog id="craft-story-dialog" ref={dialog} className="craft-dialog" aria-label="Craft story" onCancel={(event) => { event.preventDefault(); closeDialog(dialog.current); }} onClose={() => setOpenId(null)}>
        <div className="craft-dialog__header"><p className="textile-eyebrow">CRAFT NOTES</p><button type="button" className="btn" onClick={() => closeDialog(dialog.current)}>Close</button></div>
        {status && <p role="status">{status === 'loading' ? 'Loading craft story...' : 'Could not load this craft. Please try again.'}</p>}
        {style && <><PatternThumbnail id={style.id} className="craft-dialog__swatch" eager />
          <p className="craft-dialog__region">{style.craft.region}</p><h2 id="craft-dialog-title">{style.craft.craftName}</h2>
          <p className="craft-dialog__gi">{style.craft.giStatus === 'yes' ? `GI-tagged${style.craft.giNote ? ` - ${style.craft.giNote}` : ''}` : style.craft.giStatus === 'no' ? 'Not GI-tagged' : 'GI status unverified'}</p>
          <h3>Community</h3><p>{style.craft.community}</p><h3>How it is made</h3><p>{style.craft.howMade}</p>
          {style.craft.sources.length > 0 && <><h3>Sources</h3><ul>{style.craft.sources.map(src => <li key={src.url}><a href={src.url} target="_blank" rel="noopener noreferrer">{src.label}</a></li>)}</ul></>}
        </>}
      </dialog>
    </div>
  );
}
