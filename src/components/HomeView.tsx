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

  // Memoize static preview tiles once so theme toggles never re-run SVG encoding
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
        else if (regLower.includes('saurashtra') || regLower.includes('surendranagar') || regLower.includes('bhavnagar') || regLower.includes('junagadh')) regionGroup = 'saurashtra';
        else if (regLower.includes('patan')) regionGroup = 'north';
        else regionGroup = 'central';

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
      {/* Hero Section */}
      <section className="hero" aria-label="Introduction">
        <div className="hero__content">
          {/* Indian Heritage Eyebrow */}
          <div className="heritage-eyebrow">
            <span className="heritage-eyebrow__ornament">❖</span>
            <span>ગુર્જર વસ્ત્ર શિલ્પ · GUJARAT TEXTILE ARCHIVE</span>
            <span className="heritage-eyebrow__ornament">❖</span>
          </div>

          <h1 className="hero__title">
            Patterns from the living looms of Gujarat.
          </h1>

          <p className="hero__lead">
            Explore 12 timeless textile and mural traditions. Select your craft,
            fine-tune geometric parameters, and export mathematical, zero-dependency
            seamless SVGs and CSS background patterns.
          </p>

          <div className="hero__actions">
            <button
              type="button"
              className="btn btn--primary btn--lg"
              onClick={() => onOpenStudio('bandhani')}
            >
              Open Pattern Studio
            </button>
            <a className="btn btn--outline btn--lg" href="#crafts-archive">
              Browse 12 Crafts ↓
            </a>
          </div>

          {/* Quick style pill selector */}
          <div className="hero__craft-pills" aria-label="Quick pick craft">
            <span className="hero__pills-label">Featured:</span>
            {['patola', 'bandhani', 'ajrakh', 'rogan', 'pachedi'].map((id) => {
              const s = getStyleById(id);
              return (
                <button
                  key={s.id}
                  type="button"
                  className="quick-pill"
                  onClick={() => onOpenStudio(s.id)}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Swatch Polaroid Composition */}
        <div className="hero__visual" aria-hidden="true">
          <div
            className="swatch-polaroid swatch-polaroid--back"
            style={{
              backgroundImage: primaryBg,
              backgroundSize: `${primarySize}px ${primarySize}px`,
            }}
          >
            <span className="washi-tape" />
            <span className="polaroid-caption">Patan Patola · Double Ikat</span>
          </div>
          <div
            className="swatch-polaroid swatch-polaroid--front"
            style={{
              backgroundImage: secondaryBg,
              backgroundSize: `${secondarySize}px ${secondarySize}px`,
            }}
          >
            <span className="polaroid-caption">Nirona Rogan · Castor Oil</span>
          </div>

          {/* Authentic wax seal stamp */}
          <div className="heritage-seal">
            <svg viewBox="0 0 100 100" className="heritage-seal__svg" aria-hidden="true">
              <path
                id="curve"
                d="M 20 50 A 30 30 0 1 1 80 50 A 30 30 0 1 1 20 50"
                fill="none"
              />
              <text className="heritage-seal__text">
                <textPath href="#curve">
                  · GUJARAT HERITAGE · CRAFTED WITH MATH ·
                </textPath>
              </text>
            </svg>
            <div className="heritage-seal__center">
              <span>૧૨</span>
              <small>CRAFTS</small>
            </div>
          </div>
        </div>
      </section>

      {/* Crafts Archive Section */}
      <section id="crafts-archive" className="crafts-section" aria-label="12 crafts archive">
        <div className="crafts-section__header">
          <div>
            <div className="section-eyebrow">THE ARCHIVE</div>
            <h2 className="section-title">Twelve crafts, one creative studio</h2>
            <p className="crafts-section__sub">
              Each craft is mathematically generated with respect for its ancestral geometry.
            </p>
          </div>

          {/* Region / Category Filter Bar */}
          <div className="filter-segmented" role="group" aria-label="Filter crafts by region">
            {(
              [
                ['all', 'All (12)'],
                ['kutch', 'Kutch'],
                ['saurashtra', 'Saurashtra'],
                ['north', 'North Gujarat'],
                ['central', 'Central Gujarat'],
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

        {/* 12 Crafts Grid */}
        <div className="crafts-grid">
          {filteredCards.map(({ style, bg, tileSize }) => (
            <button
              key={style.id}
              type="button"
              className="craft-tile-card craft-tile-card--interactive"
              onClick={() => onOpenStudio(style.id)}
            >
              {/* Pattern preview swatch */}
              <div
                className="craft-tile-card__swatch"
                style={{
                  backgroundImage: bg,
                  backgroundSize: `${tileSize}px ${tileSize}px`,
                  backgroundRepeat: 'repeat',
                }}
              >
                {style.craft.giStatus === 'yes' && (
                  <span className="craft-card__gi-pill" title="Geographical Indication Tagged">
                    GI TAGGED
                  </span>
                )}
              </div>

              {/* Card metadata */}
              <div className="craft-tile-card__body">
                <div className="craft-tile-card__region-row">
                  <span className="region-icon">📍</span>
                  <span className="craft-tile-card__region">{style.craft.region}</span>
                </div>
                <strong className="craft-tile-card__title">
                  {style.name}
                </strong>
                <p className="craft-tile-card__desc">
                  {style.shortDesc}
                </p>
                <div className="craft-tile-card__footer">
                  <span className="craft-tile-card__open">Customize & Export →</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Cultural Pledge & Ethical Attribution Banner */}
      <section className="promise-band" aria-label="Our ethical promise">
        <div className="promise-band__badge">ETHICAL PROMISE</div>
        <h2 className="promise-band__quote">
          Inspired by, never imitating. Every pattern is a pure mathematical
          projection celebrating Gujarat’s living artisan communities.
        </h2>
        <p className="promise-band__sub">
          We do not claim our software creates handmade textiles. We celebrate the master
          weavers, dyers, and needleworkers whose centuries of geometric intuition inspire us.
        </p>
        <button
          type="button"
          className="promise-band__link"
          onClick={() => onNavigate('credits')}
        >
          Read the full artisan credit & research notes →
        </button>
      </section>
    </div>
  );
}
