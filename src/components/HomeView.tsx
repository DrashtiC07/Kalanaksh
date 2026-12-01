import { useMemo, useState } from 'react';
import {
  PATTERN_STYLES,
  getDefaultOptions,
  getStyleById,
  tileToDataUri,
} from '../engine';
import type { View } from './Header';

interface HomeViewProps {
  onOpenStudio: (styleId?: string) => void;
  onNavigate: (view: View) => void;
}

type CraftFilter = 'all' | 'kutch' | 'saurashtra' | 'north' | 'central';

export function HomeView({ onOpenStudio, onNavigate }: HomeViewProps) {
  const [filter, setFilter] = useState<CraftFilter>('all');

  const { primaryBg, primarySize, secondaryBg, secondarySize, craftCards } =
    useMemo(() => {
      const patola = getStyleById('patola');
      const rogan = getStyleById('rogan');

      const pTile = patola.render(getDefaultOptions(patola), patola.presets[0]);
      const rTile = rogan.render(
        { ...getDefaultOptions(rogan), motif: 'rosette' },
        rogan.presets[0],
      );

      const cards = PATTERN_STYLES.map((style) => {
        const preview = style.render(getDefaultOptions(style), style.presets[0]);
        let regionGroup: CraftFilter = 'central';
        const regLower = style.craft.region.toLowerCase();
        if (regLower.includes('kutch')) regionGroup = 'kutch';
        else if (
          regLower.includes('saurashtra') ||
          regLower.includes('surendranagar') ||
          regLower.includes('bhavnagar') ||
          regLower.includes('junagadh')
        )
          regionGroup = 'saurashtra';
        else if (regLower.includes('patan')) regionGroup = 'north';

        return {
          style,
          regionGroup,
          bg: `url("${tileToDataUri(preview.tile, preview.size)}")`,
          tileSize: Math.round(preview.size * 0.72),
        };
      });

      return {
        primaryBg: `url("${tileToDataUri(pTile.tile, pTile.size)}")`,
        primarySize: Math.round(pTile.size * 0.75),
        secondaryBg: `url("${tileToDataUri(rTile.tile, rTile.size)}")`,
        secondarySize: Math.round(rTile.size * 0.75),
        craftCards: cards,
      };
    }, []);

  const filteredCards = useMemo(() => {
    if (filter === 'all') return craftCards;
    return craftCards.filter((c) => c.regionGroup === filter);
  }, [craftCards, filter]);

  return (
    <div className="home-container">
      {/* Minimal Global Hero */}
      <section className="hero" aria-label="Introduction">
        <div className="hero__content">
          <div className="heritage-eyebrow">GUJARAT TEXTILE ARCHIVE</div>

          <h1 className="hero__title">
            Living patterns from the looms of Gujarat.
          </h1>

          <p className="hero__lead">
            Eighteen regional textile and mural geometries in pure vector SVG.
            Customize palettes and export CSS, React, or PNGs.
          </p>

          <div className="hero__actions">
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={() => onOpenStudio('patola')}
            >
              Open Studio
            </button>
          </div>
        </div>

        {/* Clean Tactile Swatch Composition */}
        <div className="hero__visual" aria-hidden="true">
          <div
            className="swatch-polaroid swatch-polaroid--back"
            style={{
              backgroundImage: primaryBg,
              backgroundSize: `${primarySize}px ${primarySize}px`,
            }}
          >
            <span className="washi-tape washi-tape--gold" />
            <span className="polaroid-caption">Patan Patola</span>
          </div>
          <div
            className="swatch-polaroid swatch-polaroid--front"
            style={{
              backgroundImage: secondaryBg,
              backgroundSize: `${secondarySize}px ${secondarySize}px`,
            }}
          >
            <span className="washi-tape washi-tape--terracotta" />
            <span className="polaroid-caption">Nirona Rogan</span>
          </div>
        </div>
      </section>

      {/* Heirloom Pichwai Kamal & Jharokha Motif Strip (Editorial Line & Wash) */}
      <div className="heritage-motif-strip" aria-hidden="true">
        <svg viewBox="0 0 960 72" fill="none" xmlns="http://www.w3.org/2000/svg" className="heritage-motif-strip__svg">
          {/* Fine archival rule */}
          <line x1="40" y1="62" x2="920" y2="62" stroke="var(--border-strong)" strokeWidth="0.9" />
          <circle cx="40" cy="62" r="2" fill="var(--accent)" opacity="0.55" />
          <circle cx="920" cy="62" r="2" fill="var(--accent)" opacity="0.55" />

          {/* Left Haveli Jharokha Silhouette + Lotus Bud */}
          <g transform="translate(210, 14)" stroke="var(--ink-secondary)" strokeWidth="1.1">
            <path d="M6 48 V22 Q10 14 16 14 Q20 7 24 4 Q28 7 32 14 Q38 14 42 22 V48" opacity="0.55" />
            <path d="M12 48 V25 Q18 16 24 12 Q30 16 36 25 V48" stroke="#c99c42" opacity="0.7" />
            <path d="M24 38 Q19 29 24 22 Q29 29 24 38 Z" fill="#d97988" stroke="#8f2430" strokeWidth="0.9" />
          </g>

          {/* Left-Center Pichwai Leaf & Bud */}
          <g transform="translate(335, 32)">
            <path d="M30 28 Q16 26 10 14 Q22 14 30 28 Z" fill="#4f6f58" fillOpacity="0.82" stroke="#2f4836" strokeWidth="0.8" />
            <path d="M30 28 Q34 16 42 12 Q40 24 30 28 Z" fill="#d97988" stroke="#8f2430" strokeWidth="0.8" />
          </g>

          {/* Center Heirloom Pichwai Kamal (Detailed Layered Lotus in Brass Urli) */}
          <g transform="translate(432, 6)">
            {/* Subtle warm gold aura */}
            <circle cx="48" cy="28" r="24" fill="#c99c42" fillOpacity="0.1" />
            {/* Pichwai lotus pads */}
            <path d="M48 48 Q22 48 16 38 Q30 36 48 48 Z" fill="#4f6f58" stroke="#2f4836" strokeWidth="0.9" />
            <path d="M48 48 Q74 48 80 38 Q66 36 48 48 Z" fill="#4f6f58" stroke="#2f4836" strokeWidth="0.9" />
            {/* Outer petals */}
            <path d="M48 44 Q22 39 18 22 Q34 25 48 44 Z" fill="#e8a5b2" stroke="#8f2430" strokeWidth="0.9" />
            <path d="M48 44 Q74 39 78 22 Q62 25 48 44 Z" fill="#e8a5b2" stroke="#8f2430" strokeWidth="0.9" />
            {/* Inner petals */}
            <path d="M48 44 Q30 32 31 14 Q43 22 48 44 Z" fill="#d97988" stroke="#8f2430" strokeWidth="0.9" />
            <path d="M48 44 Q66 32 65 14 Q53 22 48 44 Z" fill="#d97988" stroke="#8f2430" strokeWidth="0.9" />
            {/* Central crown petal */}
            <path d="M48 44 Q37 22 48 6 Q59 22 48 44 Z" fill="#9e2a3b" stroke="#5e1622" strokeWidth="0.9" />
            {/* Gold stamen & veined detail */}
            <circle cx="48" cy="17" r="2" fill="#e0b55c" />
            <path d="M48 44 V19" stroke="#e0b55c" strokeWidth="0.7" opacity="0.7" />
            {/* Brass Urli / Pedestal base */}
            <path d="M32 49 H64 Q60 56 48 56 Q36 56 32 49 Z" fill="#c99c42" stroke="#7d5e22" strokeWidth="0.9" />
          </g>

          {/* Right-Center Pichwai Leaf & Bud */}
          <g transform="translate(565, 32)">
            <path d="M30 28 Q44 26 50 14 Q38 14 30 28 Z" fill="#4f6f58" fillOpacity="0.82" stroke="#2f4836" strokeWidth="0.8" />
            <path d="M30 28 Q26 16 18 12 Q20 24 30 28 Z" fill="#d97988" stroke="#8f2430" strokeWidth="0.8" />
          </g>

          {/* Right Haveli Jharokha Silhouette + Lotus Bud */}
          <g transform="translate(702, 14)" stroke="var(--ink-secondary)" strokeWidth="1.1">
            <path d="M6 48 V22 Q10 14 16 14 Q20 7 24 4 Q28 7 32 14 Q38 14 42 22 V48" opacity="0.55" />
            <path d="M12 48 V25 Q18 16 24 12 Q30 16 36 25 V48" stroke="#c99c42" opacity="0.7" />
            <path d="M24 38 Q19 29 24 22 Q29 29 24 38 Z" fill="#d97988" stroke="#8f2430" strokeWidth="0.9" />
          </g>
        </svg>
      </div>

      {/* Crafts Archive */}
      <section id="crafts-archive" className="crafts-section" aria-label="18 crafts archive">
        <div className="crafts-section__header">
          <h2 className="section-title">18 Heritage Crafts</h2>

          <div className="filter-segmented" role="group" aria-label="Filter crafts by region">
            {(
              [
                ['all', 'All'],
                ['kutch', 'Kutch'],
                ['saurashtra', 'Saurashtra'],
                ['north', 'North Gujarat'],
                ['central', 'Central'],
              ] as [CraftFilter, string][]
            ).map(([fKey, fLabel]) => (
              <button
                key={fKey}
                type="button"
                className={`filter-tab ${filter === fKey ? 'filter-tab--active' : ''}`}
                onClick={() => setFilter(fKey)}
              >
                {fLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="crafts-grid">
          {filteredCards.map(({ style, bg, tileSize }) => (
            <button
              key={style.id}
              type="button"
              className="craft-tile-card craft-tile-card--interactive"
              onMouseEnter={() => { void import('./StudioLayout'); }}
              onFocus={() => { void import('./StudioLayout'); }}
              onTouchStart={() => { void import('./StudioLayout'); }}
              onClick={() => onOpenStudio(style.id)}
            >
              <div className="craft-tile-card__swatch-wrap">
                <div
                  className="craft-tile-card__swatch"
                  style={{
                    backgroundImage: bg,
                    backgroundSize: `${tileSize}px ${tileSize}px`,
                    backgroundRepeat: 'repeat',
                  }}
                />
                {style.craft.giStatus === 'yes' && (
                  <span className="craft-card__gi-pill" title="Geographical Indication Certified">
                    GI
                  </span>
                )}
              </div>

              <div className="craft-tile-card__body">
                <span className="craft-tile-card__region">
                  {style.craft.region.replace(', Gujarat', '')}
                </span>
                <strong className="craft-tile-card__title">{style.name}</strong>
                <p className="craft-tile-card__desc">{style.shortDesc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Ethical Attribution Banner */}
      <section className="promise-band" aria-label="Our ethical promise">
        <div className="promise-band__badge">ETHICAL PLEDGE</div>
        <h2 className="promise-band__quote">
          Inspired by, never imitating. Mathematical projections honouring
          Gujarat’s living artisan communities.
        </h2>
        <button
          type="button"
          className="promise-band__link"
          onClick={() => onNavigate('credits')}
        >
          Artisan credits →
        </button>
      </section>
    </div>
  );
}
