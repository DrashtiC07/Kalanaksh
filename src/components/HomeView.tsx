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

      {/* Sun-kissed Indian Heritage Motif Strip (Kamal, Hathi, Marigold & Peacock) */}
      <div className="heritage-motif-strip" aria-hidden="true">
        <svg viewBox="0 0 960 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="heritage-motif-strip__svg">
          <line x1="0" y1="54" x2="960" y2="54" stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 4" />

          {/* Left Royal Hathi (Elephant) facing right */}
          <g transform="translate(150, 10)">
            {/* Body & Head */}
            <path d="M14 34 Q14 14 34 14 L46 14 Q56 14 58 24 Q60 32 66 30 Q68 35 62 37 Q54 38 52 30 L52 44 H45 V34 H37 V44 H30 V34 H22 V44 H16 V34 Z" fill="#59b5e6" />
            {/* Ear */}
            <ellipse cx="44" cy="22" rx="5.5" ry="7" fill="#3b94c7" />
            {/* Colorful Jhul (Saddlecloth) */}
            <path d="M20 17 Q32 13 40 17 L39 30 Q30 33 21 30 Z" fill="#b8293d" />
            <path d="M22 20 Q30 18 38 20" stroke="#f4b942" strokeWidth="2" />
            <circle cx="30" cy="25" r="2" fill="#f4b942" />
            {/* Crown & Tusk */}
            <path d="M47 13 L50 8 L53 13 Z" fill="#f4b942" />
            <path d="M56 27 Q62 29 63 25" stroke="#fff9eb" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="51" cy="20" r="1.2" fill="#161b26" />
          </g>

          {/* Mint & Marigold Leaves (Left-Center) */}
          <g transform="translate(295, 20)">
            <ellipse cx="14" cy="18" rx="10" ry="5" transform="rotate(-25 14 18)" fill="#4fb396" />
            <ellipse cx="34" cy="18" rx="10" ry="5" transform="rotate(25 34 18)" fill="#4fb396" />
            <circle cx="24" cy="12" r="7" fill="#f4b942" />
            <circle cx="24" cy="12" r="3" fill="#b8293d" />
          </g>

          {/* Center Blooming Pink Kamal (Lotus) & Sun */}
          <g transform="translate(432, 4)">
            {/* Sun-kissed halo */}
            <circle cx="48" cy="26" r="22" fill="#fde68a" fillOpacity="0.45" />
            {/* Mint pads */}
            <ellipse cx="22" cy="44" rx="14" ry="5" fill="#4fb396" />
            <ellipse cx="74" cy="44" rx="14" ry="5" fill="#4fb396" />
            {/* Outer petals */}
            <path d="M48 44 Q24 40 22 22 Q36 26 48 44 Z" fill="#f497ad" />
            <path d="M48 44 Q72 40 74 22 Q60 26 48 44 Z" fill="#f497ad" />
            {/* Mid petals */}
            <path d="M48 44 Q32 32 34 14 Q44 22 48 44 Z" fill="#e85d7e" />
            <path d="M48 44 Q64 32 62 14 Q52 22 48 44 Z" fill="#e85d7e" />
            {/* Center petal */}
            <path d="M48 44 Q38 24 48 8 Q58 24 48 44 Z" fill="#b8293d" />
            <circle cx="48" cy="18" r="2.2" fill="#f4b942" />
          </g>

          {/* Mint & Sky Blue Floral (Right-Center) */}
          <g transform="translate(615, 20)">
            <ellipse cx="14" cy="18" rx="10" ry="5" transform="rotate(-25 14 18)" fill="#4fb396" />
            <ellipse cx="34" cy="18" rx="10" ry="5" transform="rotate(25 34 18)" fill="#4fb396" />
            <circle cx="24" cy="12" r="7" fill="#59b5e6" />
            <circle cx="24" cy="12" r="3" fill="#f497ad" />
          </g>

          {/* Right Royal Hathi (Elephant) facing left */}
          <g transform="translate(740, 10) scale(-1, 1) translate(-72, 0)">
            <path d="M14 34 Q14 14 34 14 L46 14 Q56 14 58 24 Q60 32 66 30 Q68 35 62 37 Q54 38 52 30 L52 44 H45 V34 H37 V44 H30 V34 H22 V44 H16 V34 Z" fill="#59b5e6" />
            <ellipse cx="44" cy="22" rx="5.5" ry="7" fill="#3b94c7" />
            <path d="M20 17 Q32 13 40 17 L39 30 Q30 33 21 30 Z" fill="#b8293d" />
            <path d="M22 20 Q30 18 38 20" stroke="#f4b942" strokeWidth="2" />
            <circle cx="30" cy="25" r="2" fill="#f4b942" />
            <path d="M47 13 L50 8 L53 13 Z" fill="#f4b942" />
            <path d="M56 27 Q62 29 63 25" stroke="#fff9eb" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="51" cy="20" r="1.2" fill="#161b26" />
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
