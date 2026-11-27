import { useMemo } from 'react';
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

export function HomeView({ onOpenStudio, onNavigate }: HomeViewProps) {
  // Memoize static preview tiles once so theme toggles never re-run SVG encoding
  const { primaryBg, primarySize, secondaryBg, secondarySize, craftCards } =
    useMemo(() => {
      const patola = getStyleById('patola');
      const bandhani = getStyleById('bandhani');

      const pTile = patola.render(getDefaultOptions(patola), patola.presets[0]);
      const sTile = bandhani.render(
        {
          ...getDefaultOptions(bandhani),
          clusterType: 'satbundi',
          layout: 'gharchola',
        },
        bandhani.presets[1],
      );

      const cards = PATTERN_STYLES.map((style) => {
        const preview = style.render(getDefaultOptions(style), style.presets[0]);
        return {
          style,
          bg: `url("${tileToDataUri(preview.tile, preview.size)}")`,
          tileSize: Math.round(preview.size * 0.72),
        };
      });

      return {
        primaryBg: `url("${tileToDataUri(pTile.tile, pTile.size)}")`,
        primarySize: Math.round(pTile.size * 0.75),
        secondaryBg: `url("${tileToDataUri(sTile.tile, sTile.size)}")`,
        secondarySize: Math.round(sTile.size * 0.75),
        craftCards: cards,
      };
    }, []);

  return (
    <div>
      <section className="hero" aria-label="Introduction">
        <div>
          <div className="status-pill">
            <span className="status-pill__dot" aria-hidden="true" />
            <span>Free, offline-ready pattern studio</span>
          </div>
          <h1 className="hero__title">Patterns from the cloth of Gujarat.</h1>
          <p className="hero__lead">
            Pick a craft, pick your colours, and copy a seamless pattern for
            your site, poster or scrapbook. Free, with credit to the crafts that
            inspired it.
          </p>
          <div className="hero__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onOpenStudio('bandhani')}
            >
              Make a pattern
            </button>
            <a className="btn" href="#five-crafts">
              Read about the crafts
            </a>
          </div>
          <div className="hero__tags" aria-label="Available crafts">
            {PATTERN_STYLES.map((style) => (
              <button
                key={style.id}
                type="button"
                className="btn btn--sm"
                onClick={() => onOpenStudio(style.id)}
              >
                {style.name}
              </button>
            ))}
          </div>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div
            className="swatch-polaroid swatch-polaroid--back"
            style={{
              backgroundImage: primaryBg,
              backgroundSize: `${primarySize}px ${primarySize}px`,
            }}
          >
            <span className="washi-tape" />
          </div>
          <div
            className="swatch-polaroid swatch-polaroid--front"
            style={{
              backgroundImage: secondaryBg,
              backgroundSize: `${secondarySize}px ${secondarySize}px`,
            }}
          />
          <div className="editorial-stamp">Inspired by, not handmade</div>
        </div>
      </section>

      <section id="five-crafts" className="crafts-section" aria-label="Five crafts">
        <h2>Five crafts, one studio</h2>
        <p className="crafts-section__sub">
          Each style comes with a short note on where the craft is from.
        </p>

        <div className="crafts-grid">
          {craftCards.map(({ style, bg, tileSize }) => (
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
              />
              {/* Card meta */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', paddingTop: '0.1rem' }}>
                <span className="craft-tile-card__region">{style.craft.region}</span>
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', lineHeight: 1.2, color: 'var(--ink-primary)' }}>
                  {style.name}
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', lineHeight: 1.4 }}>
                  {style.shortDesc}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="promise-band" aria-label="Our promise">
        <div className="promise-band__eyebrow">Our promise</div>
        <p className="promise-band__quote">
          Inspired by, never imitating. Every pattern says what it is: a simple
          geometric pattern, not a handmade textile.
        </p>
        <button
          type="button"
          className="promise-band__link"
          onClick={() => onNavigate('credits')}
        >
          See who to thank →
        </button>
      </section>
    </div>
  );
}
