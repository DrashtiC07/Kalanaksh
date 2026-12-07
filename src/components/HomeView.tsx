import { useEffect, useState } from 'react';
import { PatternThumbnail } from './PatternThumbnail';
import { InstallBox } from './InstallBox';

let heroEntered = false;

interface HomeViewProps { onOpenStudio: (styleId?: string) => void; }

export function HomeView({ onOpenStudio }: HomeViewProps) {
  const [enter] = useState(() => !heroEntered);
  useEffect(() => { heroEntered = true; }, []);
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
        <figure className="textile-hero__piece">
          <PatternThumbnail id="patola" className="textile-hero__print" scale={1.15} eager />
          <figcaption><span>Patan Patola</span><span>Inspired by double ikat</span></figcaption>
        </figure>
      </section>
    </div>
  );
}
