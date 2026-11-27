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

const GUJARATI_CRAFT_NAMES: Record<string, string> = {
  bandhani: 'બાંધણી',
  patola: 'પટોળા',
  ajrakh: 'અજરખ',
  sodagari: 'સોદાગરી',
  sujani: 'સુજની',
  lippan: 'લીંપણ કામ',
  tangaliya: 'તાંગલિયા',
  rabari: 'રબારી ભરત',
  kathi: 'કાઠી ભરત',
  mashru: 'મશરૂ વણાટ',
  rogan: 'રોગન કળા',
  pachedi: 'માતાની પછેડી',
};

const CRAFT_TECHNIQUES: Record<string, string> = {
  bandhani: 'Plangi Tie-Dye',
  patola: 'Double-Ikat Silk',
  ajrakh: '16-Stage Resist Print',
  sodagari: 'Teak Block Print',
  sujani: 'Quilted Double Weave',
  lippan: 'Mud & Mirror Mural',
  tangaliya: 'Dana Dot Weave',
  rabari: 'Pastoral Needlework',
  kathi: 'Satin-Stitch Geometry',
  mashru: 'Silk-Cotton Satin',
  rogan: 'Castor Stylus Paint',
  pachedi: 'Sacred Kalamkari',
};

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
        else if (
          regLower.includes('saurashtra') ||
          regLower.includes('surendranagar') ||
          regLower.includes('bhavnagar') ||
          regLower.includes('junagadh')
        )
          regionGroup = 'saurashtra';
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
          {/* Heritage Ribbon Eyebrow */}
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
              Open Pattern Studio →
            </button>
            <a className="btn btn--outline btn--lg" href="#crafts-archive">
              Browse 12 Crafts ↓
            </a>
          </div>

          {/* Quick style pill selector */}
          <div className="hero__craft-pills" aria-label="Quick pick craft">
            <span className="hero__pills-label">Living Mastercrafts:</span>
            {['patola', 'bandhani', 'ajrakh', 'rogan', 'pachedi', 'lippan'].map((id) => {
              const s = getStyleById(id);
              return (
                <button
                  key={s.id}
                  type="button"
                  className="quick-pill"
                  onClick={() => onOpenStudio(s.id)}
                >
                  <span className="quick-pill__guj">{GUJARATI_CRAFT_NAMES[s.id]}</span>
                  <span>{s.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Swatch Polaroid Composition with Kraft Tag & Indian Post Stamp */}
        <div className="hero__visual" aria-hidden="true">
          {/* Back Polaroid Card with Kraft Swatch Tag */}
          <div
            className="swatch-polaroid swatch-polaroid--back"
            style={{
              backgroundImage: primaryBg,
              backgroundSize: `${primarySize}px ${primarySize}px`,
            }}
          >
            <span className="washi-tape washi-tape--gold" />
            {/* Textile Mill Swatch Tag */}
            <div className="kraft-swatch-tag">
              <span className="kraft-swatch-tag__hole" />
              <span className="kraft-swatch-tag__num">NO. 1947</span>
              <span className="kraft-swatch-tag__text">PATAN · SILK</span>
            </div>
            <span className="polaroid-caption">Patan Patola · પટોળા</span>
          </div>

          {/* Front Polaroid Card */}
          <div
            className="swatch-polaroid swatch-polaroid--front"
            style={{
              backgroundImage: secondaryBg,
              backgroundSize: `${secondarySize}px ${secondarySize}px`,
            }}
          >
            <span className="washi-tape washi-tape--terracotta" />
            <span className="polaroid-caption">Nirona Rogan · રોગન કળા</span>
          </div>

          {/* Vintage Indian Postage Stamp with Postmark */}
          <div className="vintage-post-stamp" title="Commemorating 12 mastercrafts of Gujarat">
            <div className="vintage-post-stamp__inner">
              <div className="vintage-post-stamp__top">
                <span>INDIA</span>
                <span>૨૫ પ.</span>
              </div>
              <div className="vintage-post-stamp__icon">🪡</div>
              <div className="vintage-post-stamp__bottom">
                <span>ગુજરાત</span>
                <span>CRAFTS</span>
              </div>
            </div>
            {/* Postal cancellation wavy stamp */}
            <div className="postal-cancellation">
              <svg width="74" height="42" viewBox="0 0 74 42" fill="none">
                <path d="M 0 10 Q 18 2 37 10 T 74 10" stroke="currentColor" strokeWidth="1.2" opacity="0.6"/>
                <path d="M 0 21 Q 18 13 37 21 T 74 21" stroke="currentColor" strokeWidth="1.2" opacity="0.6"/>
                <path d="M 0 32 Q 18 24 37 32 T 74 32" stroke="currentColor" strokeWidth="1.2" opacity="0.6"/>
                <circle cx="24" cy="21" r="16" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 2" opacity="0.5"/>
              </svg>
            </div>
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
            <div className="section-eyebrow">
              <span>THE ARCHIVE</span>
              <span className="eyebrow-divider">/</span>
              <span>સંગ્રહ</span>
            </div>
            <h2 className="section-title">Twelve crafts, one creative studio</h2>
            <p className="crafts-section__sub">
              Every pattern is calculated from first principles without images or external fonts.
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
                {style.craft.giStatus === 'yes' ? (
                  <span className="craft-card__gi-pill" title="Government of India Geographical Indication Certified">
                    GI TAGGED
                  </span>
                ) : (
                  <span className="craft-card__technique-pill">
                    {CRAFT_TECHNIQUES[style.id] ?? 'Heritage Weave'}
                  </span>
                )}
              </div>

              {/* Card metadata */}
              <div className="craft-tile-card__body">
                <div className="craft-tile-card__region-row">
                  <span className="region-icon">📍</span>
                  <span className="craft-tile-card__region">{style.craft.region}</span>
                </div>
                <div className="craft-tile-card__title-row">
                  <strong className="craft-tile-card__title">
                    {style.name}
                  </strong>
                  <span className="craft-tile-card__gujarati">
                    {GUJARATI_CRAFT_NAMES[style.id] ?? ''}
                  </span>
                </div>
                <p className="craft-tile-card__desc">
                  {style.shortDesc}
                </p>
                <div className="craft-tile-card__footer">
                  <span className="craft-tile-card__open">
                    Customize in Studio
                    <span className="open-arrow">→</span>
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Cultural Pledge & Ethical Attribution Banner */}
      <section className="promise-band" aria-label="Our ethical promise">
        <div className="promise-band__header">
          <div className="promise-band__badge">ETHICAL ATTRIBUTION PLEDGE</div>
          <span className="promise-band__symbol">❖</span>
        </div>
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
