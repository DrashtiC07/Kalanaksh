import { authority, giSummary } from './craftReferences';
import { useEffect, useRef, useState } from 'react';
import type { PatternStyle } from '../../engine/types';
import { CraftMap } from './CraftMap';
import { craftCollection, regions, loadCraft } from '../../shared/craftCatalog';
import { PatternThumbnail } from '../../components/PatternThumbnail';
import { closeDialog, openDialog } from '../../shared/dialogMotion';

import type { Theme } from '../../components/Header';
import './creditNotes.css';

export function CreditsView({ theme = 'light' }: { theme?: Theme }) {
  const [region,select]=useState<typeof regions[number]>();
  const visible=region ? craftCollection.filter(c=>c.regions.includes(region)) : craftCollection;
  const [copyStatus, setCopyStatus] = useState('');
  useEffect(() => { setCopyStatus(''); }, [theme]);
  useEffect(() => {
    if (copyStatus !== 'Copied') return;
    const timer = window.setTimeout(() => setCopyStatus(''), 1500);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);
  const snippet = useRef<HTMLDetailsElement>(null);
  const badge = 'badge-' + theme + '.svg';
  const badgeHtml = `<a href="https://kalanaksh.vercel.app/">
  <img src="https://kalanaksh.vercel.app/${badge}"
       alt="Patterns by Kalanaksh" width="176" height="28">
</a>`;
  async function copyBadge() {
    try {
      await navigator.clipboard.writeText(badgeHtml);
      setCopyStatus('Copied');
    } catch {
      if (snippet.current) {
        snippet.current.open = true;
        snippet.current.querySelector('code')?.focus();
      }
      setCopyStatus('Select the HTML below to copy it manually.');
    }
  }
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef(0);
  const [style, setStyle] = useState<PatternStyle>();
  const gi = style && giSummary(style.craft);
  const [openId, setOpenId] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'error'>();
  const openCraft = (id: string, trigger: HTMLElement) => {
    const current = ++request.current; setOpenId(id); setStyle(undefined); setStatus('loading'); openDialog(dialog.current, trigger);
    void loadCraft(id).then((next) => { if (current === request.current) { setStyle(next); setStatus(undefined); } }, () => { if (current === request.current) setStatus('error'); });
  };
  return (
    <div className="credits-page">
      <header className="credits-masthead"><div className="credits-content credits-masthead__inner">
        <div><p className="credits-masthead__eyebrow">THE PEOPLE BEHIND THE PATTERNS</p>
        <h1>Craft has a story.</h1>
        <p>These digital patterns draw inspiration from the knowledge, creativity, and living traditions of artisan communities.</p>
        </div>
        <div className="atlas-controls">
          <div aria-live="polite" aria-atomic="true">
            <strong>{region ?? 'Gujarat'}</strong>
            <span>{visible.length} crafts</span>
          </div>
          {region ? <button type="button" className="atlas-reset" onClick={()=>select(undefined)} aria-controls="craft-results">
            <svg width="16" height="16" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.5" fill="none" aria-hidden="true">
              <rect x="2" y="2" width="6" height="6" rx="1"/><rect x="12" y="2" width="6" height="6" rx="1"/>
              <rect x="2" y="12" width="6" height="6" rx="1"/><rect x="12" y="12" width="6" height="6" rx="1"/>
            </svg>
            All regions
          </button> : <span>Pick a region on the map</span>}
        </div>
        <CraftMap region={region} select={select}/>
      </div></header>
      <section className="credits-content credits-communities" aria-labelledby="communities-title">
        <div className="credits-section-heading"><h2 id="communities-title">{region ? "Crafts of "+region : "Crafts & communities"}</h2></div>
        <div className="credits-grid" id="craft-results">{visible.map((craft) => (
          <button type="button" className="credits-craft" key={craft.id} aria-haspopup="dialog" aria-expanded={openId === craft.id} aria-controls="craft-story-dialog" onClick={(event) => openCraft(craft.id, event.currentTarget)}>
            <PatternThumbnail id={craft.id} className="credits-craft__swatch" eager />
            <span><strong>{craft.name}</strong><small>{craft.technique}</small></span><span aria-hidden="true">+</span>
          </button>
        ))}</div>
      </section>
      <div className="credits-content credits-colophon">
        <section aria-labelledby="attribution-heading">
          <h2 id="attribution-heading">A note on attribution</h2>
          <p>Kalanaksh is open source. <a href="https://github.com/DrashtiC07/Kalanaksh">Explore on GitHub</a></p>
          <p>Gujarat’s textile traditions inspire these digital patterns. Each story links to official references. A geographical indication (GI) applies to the named regional product. Our digital designs carry no GI certification.</p>
          <dl>
            <dt>Illustration</dt>
            <dd>The footer artwork is AI-generated.</dd>
            <dt>Typography</dt>
            <dd>Kalanaksh Letters uses Great Vibes, Cormorant Garamond and Rasa under the SIL Open Font License.</dd>
          </dl>
        </section>
        <section id="privacy" aria-labelledby="privacy-heading">
          <h2 id="privacy-heading">Privacy</h2>
          <p>Creating a link encrypts your letter in this browser. Upstash stores the encrypted copy for up to 365 days. Anyone with the full link can read it. Keep it private.</p>
          <p>New links have a separate revocation key in this browser’s local storage. Reopen the letter here to revoke it. Clearing or blocking storage removes that option. Revocation cannot erase saved copies or older letters embedded directly in links.</p>
          <p>Vercel handles site requests. We use temporary counters keyed by a hash of your IP address to limit traffic. Upstash keeps an aggregate visit count. This tab remembers whether it has counted a visit. Preferences and saved palettes stay in your browser.</p>
          <a href="https://github.com/DrashtiC07/Kalanaksh/security/advisories/new">Report a security issue</a>
        </section>
        <section aria-labelledby="badge-heading">
          <h2 id="badge-heading">Credit Kalanaksh</h2>
          <p>Copy the badge HTML and paste it on your site where you’d like the credit to appear.</p>
          <div className="badge-sample" data-tone={theme}>
            <PatternThumbnail id="patola" className="badge-weave" scale={.42}/>
            <img src={import.meta.env.BASE_URL+badge} alt="Patterns by Kalanaksh" width="176" height="28"/>
          </div>
          <div className="badge-tools">
            <button className="badge-copy" type="button" onClick={copyBadge}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                {copyStatus==='Copied' ? <path d="m3 10 5 5 9-10"/> : <><rect x="7" y="7" width="11" height="11" rx="2"/><path d="M4 13H3a1 1 0 0 1-1-1V4a2 2 0 0 1 2-2h8a1 1 0 0 1 1 1v1"/></>}
              </svg>
              {copyStatus==='Copied'?'Copied':'Copy HTML'}
            </button>
          </div>
          <span role="status" className={copyStatus==='Copied'?'badge-announcement':undefined}>{copyStatus}</span>
          <details ref={snippet}>
            <summary>View HTML</summary>
            <pre><code tabIndex={0}>{badgeHtml}</code></pre>
          </details>
        </section>
      </div>
      <dialog id="craft-story-dialog" ref={dialog} className="craft-dialog" aria-label="Craft story" onCancel={(event) => { event.preventDefault(); closeDialog(dialog.current); }} onClose={() => setOpenId(null)}>
        <div className="craft-dialog__header"><p className="textile-eyebrow">CRAFT NOTES</p><button type="button" className="btn" onClick={() => closeDialog(dialog.current)}>Close</button></div>
        {status && <p role="status">{status === 'loading' ? 'Loading craft story...' : 'Could not load this craft. Please try again.'}</p>}
        {style && <><PatternThumbnail id={style.id} className="craft-dialog__swatch" eager />
          <p className="craft-dialog__region">{style.craft.region}</p><h2 id="craft-dialog-title">{style.craft.craftName}</h2>
          {gi && <div className="registry-note"><strong>{gi.title}</strong>{gi.detail}</div>}
          <h3>Community</h3><p>{style.craft.community}</p><h3>How it is made</h3><p>{style.craft.howMade}</p>
          <h3>Official references</h3>
          <ul className="registry-links">{style.craft.sources.map(src => {
            const publisher = authority(src.url);
            return publisher && <li key={src.url}>
              <a href={src.url} target="_blank" rel="noopener noreferrer">
                <span><strong>{publisher}</strong>{src.label}</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg>
              </a>
            </li>;
          })}</ul>
        </>}
      </dialog>
    </div>
  );
}
