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

      {/* Minimal Ornamental Divider */}
      <div className="heritage-divider" aria-hidden="true">
        <span className="heritage-divider__line" />
        <span className="heritage-divider__gem">❖</span>
        <span className="heritage-divider__line" />
      </div>

      {/* Crafts Archive */}
      <section id="crafts-archive" className="crafts-section" aria-label="18 crafts archive">
        <div className="crafts-section__header">
          <div>
            <div className="jharokha-crest" aria-hidden="true">
              <svg viewBox="0 0 36 16" fill="none" stroke="currentColor" strokeWidth="1.4">
                <path d="M2 15 Q9 15 11 9 Q14 3 18 1 Q22 3 25 9 Q27 15 34 15" />
                <circle cx="18" cy="9" r="1.8" fill="currentColor" />
              </svg>
            </div>
            <h2 className="section-title">18 Heritage Crafts</h2>
          </div>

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
