import { useMemo, useState } from 'react';
import {
  PATTERN_STYLES,
  getDefaultOptions,
  getStyleById,
  tileToDataUri,
} from '../engine';
import type { View } from './Header';
import {
  ArchFrame,
  GoldRule,
  JaaliDivider,
  MotifCorner,
  PaperGrain,
} from './motifs';

interface HomeViewProps {
  onOpenStudio: (styleId?: string) => void;
  onNavigate: (view: View) => void;
}

type CraftFilter = 'all' | 'kutch' | 'saurashtra' | 'north' | 'central';

const FEATURED_EDITORIAL = [
  {
    id: 'bandhani',
    eyebrow: 'Jamnagar & Kutch · Tie-Resist',
    accent: 'var(--maroon)',
    blurb:
      'Thousands of fingernail-pinched knots dyed in madder and indigo, leaving delicate rhythmic rings across fine cotton.',
  },
  {
    id: 'patola',
    eyebrow: 'Patan · Double Ikat Silk',
    accent: 'var(--brass-gold)',
    blurb:
      'Both warp and weft threads are resist-dyed before weaving so geometric lattices emerge identically on both sides.',
  },
  {
    id: 'ajrakh',
    eyebrow: 'Ajrakhpur · 16-Stage Block Print',
    accent: 'var(--saffron-ochre)',
    blurb:
      'Carved teakwood blocks stamp lime-and-gum resist in symmetrical stars, washed and dyed in mineral indigo and madder.',
  },
  {
    id: 'sodagari',
    eyebrow: 'Pethapur · Carved Woodblock',
    accent: 'var(--sage)',
    blurb:
      'One block per mineral colour builds crisp floral jaal across sun-bleached cloth with subtle hand-registered warmth.',
  },
] as const;

export function HomeView({ onOpenStudio, onNavigate }: HomeViewProps) {
  const [filter, setFilter] = useState<CraftFilter>('all');

  const { heroBg, heroSize, featuredTiles, craftCards } = useMemo(() => {
    const patola = getStyleById('patola');
    const pTile = patola.render(getDefaultOptions(patola), patola.presets[0]);

    const featured = FEATURED_EDITORIAL.map((item) => {
      const s = getStyleById(item.id);
      const t = s.render(getDefaultOptions(s), s.presets[0]);
      return {
        ...item,
        style: s,
        bg: `url("${tileToDataUri(t.tile, t.size)}")`,
        tileSize: Math.round(t.size * 0.85),
      };
    });

    const cards = PATTERN_STYLES.map((style, idx) => {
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

      // Varied masonry heights for gallery rhythm
      const heights = [175, 225, 195, 240, 185, 210];
      return {
        style,
        regionGroup,
        bg: `url("${tileToDataUri(preview.tile, preview.size)}")`,
        tileSize: Math.round(preview.size * 0.72),
        height: heights[idx % heights.length],
      };
    });

    return {
      heroBg: `url("${tileToDataUri(pTile.tile, pTile.size)}")`,
      heroSize: Math.round(pTile.size * 0.9),
      featuredTiles: featured,
      craftCards: cards,
    };
  }, []);

  const filteredCards = useMemo(() => {
    if (filter === 'all') return craftCards;
    return craftCards.filter((c) => c.regionGroup === filter);
  }, [craftCards, filter]);

  return (
    <div className="home-container page-enter">
      {/* 1. Dark Ink / Maroon Luxury Haveli Hero */}
      <section className="heritage-hero" aria-label="Introduction">
        <PaperGrain />
        <div className="heritage-hero__grid">
          <div className="heritage-hero__copy">
            <span className="small-caps">Gujarat Living Textile Archive</span>
            <h1 className="heritage-hero__title">
              Geometry woven in memory, brass &amp; madder.
            </h1>
            <p className="heritage-hero__lead">
              Eighteen regional crafts rendered as pure vector geometry. Tune natural
              dye palettes and export seamless patterns for print and web.
            </p>
            <div className="heritage-hero__actions">
              <button
                type="button"
                className="btn btn--gold btn--lg"
                onClick={() => onOpenStudio('patola')}
              >
                Enter the Studio
              </button>
              <a className="quiet-link" href="#crafts-gallery">
                Explore eighteen crafts
              </a>
            </div>
          </div>

          <div className="heritage-hero__visual" aria-hidden="true">
            <ArchFrame variant="jharokha" className="heritage-hero__arch">
              <div
                className="heritage-hero__pattern"
                style={{
                  backgroundImage: heroBg,
                  backgroundSize: `${heroSize}px ${heroSize}px`,
                }}
              />
              <span className="heritage-hero__caption">Patan Double Ikat · Patola</span>
            </ArchFrame>
          </div>
        </div>
      </section>

      {/* Restyled Hand-Drawn Brass/Gold Pichwai Kamal & Jharokha Strip */}
      <div className="pichwai-strip" aria-hidden="true">
        <GoldRule />
        <svg viewBox="0 0 960 68" fill="none" xmlns="http://www.w3.org/2000/svg" className="pichwai-strip__svg">
          {/* Left Haveli Jharokha Line Art */}
          <g transform="translate(210, 12)" stroke="var(--brass-gold)" strokeWidth="1.1">
            <path d="M6 48 V22 Q10 14 16 14 Q20 7 24 4 Q28 7 32 14 Q38 14 42 22 V48" opacity="0.65" />
            <path d="M13 48 V25 Q18 17 24 13 Q30 17 35 25 V48" opacity="0.4" />
            <path d="M24 38 Q19 29 24 22 Q29 29 24 38 Z" stroke="var(--sage)" />
          </g>

          {/* Left Pichwai Lotus Bud */}
          <g transform="translate(335, 28)" stroke="var(--sage)" strokeWidth="1.1">
            <path d="M30 28 Q16 26 10 14 Q22 14 30 28 Z" />
            <path d="M30 28 Q34 16 42 12 Q40 24 30 28 Z" stroke="var(--brass-gold)" />
          </g>

          {/* Center Heirloom Pichwai Kamal in Brass Urli (Hand-drawn line art) */}
          <g transform="translate(432, 4)">
            <path d="M48 48 Q22 48 16 38 Q30 36 48 48 Z" stroke="var(--sage)" strokeWidth="1.15" />
            <path d="M48 48 Q74 48 80 38 Q66 36 48 48 Z" stroke="var(--sage)" strokeWidth="1.15" />
            <path d="M48 44 Q22 39 18 22 Q34 25 48 44 Z" stroke="var(--brass-gold)" strokeWidth="1.15" />
            <path d="M48 44 Q74 39 78 22 Q62 25 48 44 Z" stroke="var(--brass-gold)" strokeWidth="1.15" />
            <path d="M48 44 Q30 32 31 14 Q43 22 48 44 Z" stroke="var(--brass-gold)" strokeWidth="1.15" />
            <path d="M48 44 Q66 32 65 14 Q53 22 48 44 Z" stroke="var(--brass-gold)" strokeWidth="1.15" />
            <path d="M48 44 Q37 22 48 6 Q59 22 48 44 Z" stroke="var(--brass-highlight)" strokeWidth="1.2" />
            <circle cx="48" cy="17" r="1.8" stroke="var(--brass-highlight)" strokeWidth="1" />
            <path d="M32 49 H64 Q60 56 48 56 Q36 56 32 49 Z" stroke="var(--brass-gold)" strokeWidth="1.15" />
          </g>

          {/* Right Pichwai Lotus Bud */}
          <g transform="translate(565, 28)" stroke="var(--sage)" strokeWidth="1.1">
            <path d="M30 28 Q44 26 50 14 Q38 14 30 28 Z" />
            <path d="M30 28 Q26 16 18 12 Q20 24 30 28 Z" stroke="var(--brass-gold)" />
          </g>

          {/* Right Haveli Jharokha Line Art */}
          <g transform="translate(702, 12)" stroke="var(--brass-gold)" strokeWidth="1.1">
            <path d="M6 48 V22 Q10 14 16 14 Q20 7 24 4 Q28 7 32 14 Q38 14 42 22 V48" opacity="0.65" />
            <path d="M13 48 V25 Q18 17 24 13 Q30 17 35 25 V48" opacity="0.4" />
            <path d="M24 38 Q19 29 24 22 Q29 29 24 38 Z" stroke="var(--sage)" />
          </g>
        </svg>
        <GoldRule />
      </div>

      {/* 2. Editorial Alternating Craft Feature Rows */}
      <section className="editorial-section" aria-label="Featured textile lineages">
        <div className="editorial-section__head">
          <span className="small-caps">Four Lineages</span>
          <h2 className="section-title">Crafted by hand, studied in geometry</h2>
        </div>

        <div className="editorial-rows">
          {featuredTiles.map((item, idx) => (
            <article
              key={item.id}
              className={`editorial-row ${idx % 2 === 1 ? 'editorial-row--reverse' : ''}`}
            >
              <div className="editorial-row__media">
                <ArchFrame variant="scallop">
                  <div
                    className="editorial-row__swatch"
                    style={{
                      backgroundImage: item.bg,
                      backgroundSize: `${item.tileSize}px ${item.tileSize}px`,
                    }}
                  />
                </ArchFrame>
              </div>
              <div className="editorial-row__body">
                <span className="small-caps" style={{ color: item.accent }}>
                  {item.eyebrow}
                </span>
                <h3 className="editorial-row__title">{item.style.name}</h3>
                <p className="editorial-row__copy">{item.blurb}</p>
                <button
                  type="button"
                  className="quiet-link"
                  onClick={() => onOpenStudio(item.id)}
                >
                  Open {item.style.name} in studio →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <JaaliDivider label="Pattern Gallery" />

      {/* 3. Masonry Pattern Gallery (All 18 Crafts) */}
      <section id="crafts-gallery" className="crafts-section" aria-label="18 crafts gallery">
        <div className="crafts-section__header">
          <div>
            <span className="small-caps">The Pattern Gallery</span>
            <h2 className="section-title">Eighteen Living Crafts</h2>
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

        <div className="masonry-gallery">
          {filteredCards.map(({ style, bg, tileSize, height }) => (
            <button
              key={style.id}
              type="button"
              className="masonry-card"
              onClick={() => onOpenStudio(style.id)}
            >
              <MotifCorner />
              <div className="masonry-card__media" style={{ height: `${height}px` }}>
                <div
                  className="masonry-card__swatch"
                  style={{
                    backgroundImage: bg,
                    backgroundSize: `${tileSize}px ${tileSize}px`,
                    backgroundRepeat: 'repeat',
                  }}
                />
                {style.craft.giStatus === 'yes' && (
                  <span className="masonry-card__gi" title="Geographical Indication Certified">
                    GI
                  </span>
                )}
              </div>

              <div className="masonry-card__meta">
                <span className="small-caps">
                  {style.craft.region.replace(', Gujarat', '')}
                </span>
                <strong className="masonry-card__title">{style.name}</strong>
                <p className="masonry-card__desc">{style.shortDesc}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Full-Width Story / Quote Band */}
      <section className="story-band" aria-label="Ethical pledge">
        <PaperGrain />
        <div className="story-band__arches" aria-hidden="true" />
        <div className="story-band__inner">
          <span className="small-caps">Our Ethical Pledge</span>
          <blockquote className="story-band__quote">
            “Inspired by, never imitating — mathematical projections honouring the
            master weavers, dyers, and needleworkers of Gujarat.”
          </blockquote>
          <button
            type="button"
            className="quiet-link quiet-link--gold"
            onClick={() => onNavigate('credits')}
          >
            Read artisan credits &amp; GI lineage →
          </button>
        </div>
      </section>
    </div>
  );
}
