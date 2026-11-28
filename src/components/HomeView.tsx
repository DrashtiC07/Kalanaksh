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
  PaperGrain,
  Reveal,
} from './motifs';

interface HomeViewProps {
  onOpenStudio: (styleId?: string) => void;
  onNavigate: (view: View) => void;
}

type CraftFilter = 'all' | 'kutch' | 'saurashtra' | 'north' | 'central';

const FEATURED_LINEAGES = [
  {
    num: '01',
    id: 'bandhani',
    origin: 'Jamnagar & Kutch · Tie-Resist',
    copy: 'Fingernail-pinched knots dyed in madder and indigo across fine cotton.',
  },
  {
    num: '02',
    id: 'patola',
    origin: 'Patan · Double Ikat Silk',
    copy: 'Warp and weft resist-dyed before weaving so lattices emerge identically on both faces.',
  },
  {
    num: '03',
    id: 'ajrakh',
    origin: 'Ajrakhpur · 16-Stage Resist',
    copy: 'Hand-carved teakwood blocks stamp mineral indigo and madder stars.',
  },
  {
    num: '04',
    id: 'sodagari',
    origin: 'Pethapur · Teak Woodblock',
    copy: 'One block per dye builds floral jaal with hand-registered warmth.',
  },
] as const;

const HERO_WORDS = [
  { text: 'Geometry', italic: false },
  { text: 'woven', italic: true },
  { text: 'in', italic: false },
  { text: 'living', italic: true },
  { text: 'memory.', italic: false },
];

export function HomeView({ onOpenStudio, onNavigate }: HomeViewProps) {
  const [filter, setFilter] = useState<CraftFilter>('all');

  const { heroBg, heroSize, lineageTiles, craftCards } = useMemo(() => {
    const patola = getStyleById('patola');
    const pTile = patola.render(getDefaultOptions(patola), patola.presets[0]);

    const lineages = FEATURED_LINEAGES.map((item) => {
      const s = getStyleById(item.id);
      const t = s.render(getDefaultOptions(s), s.presets[0]);
      return {
        ...item,
        style: s,
        bg: `url("${tileToDataUri(t.tile, t.size)}")`,
        tileSize: Math.round(t.size * 0.82),
      };
    });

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
      heroBg: `url("${tileToDataUri(pTile.tile, pTile.size)}")`,
      heroSize: Math.round(pTile.size * 0.9),
      lineageTiles: lineages,
      craftCards: cards,
    };
  }, []);

  const filteredCards = useMemo(() => {
    if (filter === 'all') return craftCards;
    return craftCards.filter((c) => c.regionGroup === filter);
  }, [craftCards, filter]);

  return (
    <div className="home-container">
      {/* Full-bleed Hero (no boxed card) */}
      <section className="hero-full" aria-label="Introduction">
        <div className="hero-full__left">
          <span className="small-caps">Gujarat Textile Archive</span>
          <h1 className="hero-full__title">
            {HERO_WORDS.map((w, i) => (
              <span
                key={w.text}
                className={`hero-word ${w.italic ? 'hero-word--italic' : ''}`}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {w.text}{' '}
              </span>
            ))}
          </h1>
          <p className="hero-full__lead">
            Eighteen regional textile and mural geometries rendered in pure
            vector SVG. Tune palettes and export seamless patterns.
          </p>
          <div className="hero-full__actions">
            <button
              type="button"
              className="btn btn--gold btn--lg"
              onClick={() => onOpenStudio('patola')}
            >
              Open Studio
            </button>
            <a className="quiet-link" href="#crafts-gallery">
              Explore archive
            </a>
          </div>
        </div>

        <div className="hero-full__right" aria-hidden="true">
          <ArchFrame variant="jharokha" className="hero-full__arch">
            <div
              className="hero-full__pattern"
              style={{
                backgroundImage: heroBg,
                backgroundSize: `${heroSize}px ${heroSize}px`,
              }}
            />
            <PaperGrain />
          </ArchFrame>
        </div>
      </section>

      {/* Gold Line-Art Pichwai Kamal & Jharokha Strip */}
      <Reveal className="pichwai-strip">
        <GoldRule />
        <svg viewBox="0 0 960 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="pichwai-strip__svg" aria-hidden="true">
          <g transform="translate(210, 10)" stroke="var(--gold)" strokeWidth="1">
            <path d="M6 48 V22 Q10 14 16 14 Q20 7 24 4 Q28 7 32 14 Q38 14 42 22 V48" opacity="0.65" />
            <path d="M13 48 V25 Q18 17 24 13 Q30 17 35 25 V48" opacity="0.4" />
            <path d="M24 38 Q19 29 24 22 Q29 29 24 38 Z" />
          </g>
          <g transform="translate(335, 26)" stroke="var(--gold)" strokeWidth="1" opacity="0.75">
            <path d="M30 28 Q16 26 10 14 Q22 14 30 28 Z" />
            <path d="M30 28 Q34 16 42 12 Q40 24 30 28 Z" />
          </g>
          <g transform="translate(432, 4)" stroke="var(--gold)" strokeWidth="1.05">
            <path d="M48 48 Q22 48 16 38 Q30 36 48 48 Z" opacity="0.75" />
            <path d="M48 48 Q74 48 80 38 Q66 36 48 48 Z" opacity="0.75" />
            <path d="M48 44 Q22 39 18 22 Q34 25 48 44 Z" />
            <path d="M48 44 Q74 39 78 22 Q62 25 48 44 Z" />
            <path d="M48 44 Q30 32 31 14 Q43 22 48 44 Z" />
            <path d="M48 44 Q66 32 65 14 Q53 22 48 44 Z" />
            <path d="M48 44 Q37 22 48 6 Q59 22 48 44 Z" />
            <circle cx="48" cy="17" r="1.6" />
            <path d="M32 49 H64 Q60 56 48 56 Q36 56 32 49 Z" />
          </g>
          <g transform="translate(565, 26)" stroke="var(--gold)" strokeWidth="1" opacity="0.75">
            <path d="M30 28 Q44 26 50 14 Q38 14 30 28 Z" />
            <path d="M30 28 Q26 16 18 12 Q20 24 30 28 Z" />
          </g>
          <g transform="translate(702, 10)" stroke="var(--gold)" strokeWidth="1">
            <path d="M6 48 V22 Q10 14 16 14 Q20 7 24 4 Q28 7 32 14 Q38 14 42 22 V48" opacity="0.65" />
            <path d="M13 48 V25 Q18 17 24 13 Q30 17 35 25 V48" opacity="0.4" />
            <path d="M24 38 Q19 29 24 22 Q29 29 24 38 Z" />
          </g>
        </svg>
        <GoldRule />
      </Reveal>

      {/* Numbered 01–04 Lineages (hairline dividers + hover slide-in arch preview) */}
      <Reveal>
        <section className="lineages-section" aria-label="Featured textile lineages">
          <span className="small-caps">Four Lineages</span>
          <div className="lineage-list">
            {lineageTiles.map((item) => (
              <button
                key={item.id}
                type="button"
                className="lineage-row"
                onClick={() => onOpenStudio(item.id)}
              >
                <span className="lineage-row__num">{item.num}</span>
                <div className="lineage-row__meta">
                  <span className="small-caps">{item.origin}</span>
                  <strong className="lineage-row__name">{item.style.name}</strong>
                  <p className="lineage-row__copy">{item.copy}</p>
                </div>
                <div className="lineage-row__preview" aria-hidden="true">
                  <div
                    className="lineage-row__swatch"
                    style={{
                      backgroundImage: item.bg,
                      backgroundSize: `${item.tileSize}px ${item.tileSize}px`,
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        </section>
      </Reveal>

      <JaaliDivider label="Pattern Gallery" />

      {/* Uniform 3:4 Pattern Gallery */}
      <Reveal>
        <section id="crafts-gallery" className="crafts-section" aria-label="18 crafts gallery">
          <div className="crafts-section__header">
            <div>
              <span className="small-caps">The Pattern Gallery</span>
              <h2 className="section-title">Eighteen Living Crafts</h2>
            </div>

            <div className="filter-tabs" role="group" aria-label="Filter crafts by region">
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
                  className={`filter-tab-line ${filter === fKey ? 'filter-tab-line--active' : ''}`}
                  onClick={() => setFilter(fKey)}
                >
                  {fLabel}
                </button>
              ))}
            </div>
          </div>

          <div className="gallery-grid">
            {filteredCards.map(({ style, bg, tileSize }) => (
              <button
                key={style.id}
                type="button"
                className="gallery-item"
                onClick={() => onOpenStudio(style.id)}
              >
                <div className="gallery-item__frame">
                  <div
                    className="gallery-item__swatch"
                    style={{
                      backgroundImage: bg,
                      backgroundSize: `${tileSize}px ${tileSize}px`,
                      backgroundRepeat: 'repeat',
                    }}
                  />
                  {style.craft.giStatus === 'yes' && (
                    <span className="gallery-item__gi" title="Geographical Indication Certified">
                      GI
                    </span>
                  )}
                </div>
                <div className="gallery-item__caption">
                  <strong className="gallery-item__title">{style.name}</strong>
                  <span className="gallery-item__region">
                    {style.craft.region.replace(', Gujarat', '')}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Pledge Section: full-width italic quote between gold hairlines */}
      <Reveal>
        <section className="pledge-band" aria-label="Ethical pledge">
          <GoldRule />
          <div className="pledge-band__arches" aria-hidden="true" />
          <div className="pledge-band__inner">
            <span className="small-caps">Ethical Pledge</span>
            <blockquote className="pledge-band__quote">
              “Inspired by, never imitating — mathematical projections honouring
              Gujarat’s living artisan communities.”
            </blockquote>
            <button
              type="button"
              className="quiet-link"
              onClick={() => onNavigate('credits')}
            >
              Read artisan credits →
            </button>
          </div>
          <GoldRule />
        </section>
      </Reveal>
    </div>
  );
}
