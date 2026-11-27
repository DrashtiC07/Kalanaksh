import {
  PATTERN_STYLES,
  getDefaultOptions,
  tileToDataUri,
} from '../engine';
import type { View } from './Header';

interface HomeViewProps {
  onOpenStudio: (styleId?: string) => void;
  onNavigate: (view: View) => void;
}

const UPCOMING_CRAFTS = [
  { id: 'patola', name: 'Patola', region: 'Patan, Gujarat', desc: 'Diamond lattices: Chhabdi, Paan, Phulwadi, Ratan Chowk.', phase: 'Phase 3' },
  { id: 'ajrakh', name: 'Ajrakh', region: 'Kutch, Gujarat', desc: 'Trefoil, star, jaal and borders in indigo, red and cream.', phase: 'Phase 3' },
  { id: 'sodagari', name: 'Sodagari', region: 'Ahmedabad, Gujarat', desc: 'Floral jaal built in layers, one block per colour.', phase: 'Phase 4' },
  { id: 'sujani', name: 'Sujani', region: 'Bharuch, Gujarat', desc: 'Interlocking geometry with a stitched-line texture.', phase: 'Phase 4' },
];

export function HomeView({ onOpenStudio, onNavigate }: HomeViewProps) {
  const bandhani = PATTERN_STYLES[0];
  const primaryTile = bandhani.render(
    getDefaultOptions(bandhani),
    bandhani.presets[0],
  );
  const secondaryTile = bandhani.render(
    { ...getDefaultOptions(bandhani), clusterType: 'satbundi', layout: 'gharchola' },
    bandhani.presets[1],
  );

  const primaryBg = `url("${tileToDataUri(primaryTile.tile, primaryTile.size)}")`;
  const secondaryBg = `url("${tileToDataUri(secondaryTile.tile, secondaryTile.size)}")`;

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
          <div className="hero__tags" aria-label="Available and upcoming crafts">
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
            {UPCOMING_CRAFTS.map((c) => (
              <span
                key={c.id}
                className="btn btn--sm"
                style={{ opacity: 0.65, cursor: 'default' }}
              >
                {c.name} ({c.phase})
              </span>
            ))}
          </div>
        </div>

        <div className="hero__visual" aria-hidden="true">
          <div
            className="swatch-polaroid swatch-polaroid--back"
            style={{
              backgroundImage: primaryBg,
              backgroundSize: `${primaryTile.size}px ${primaryTile.size}px`,
            }}
          >
            <span className="washi-tape" />
          </div>
          <div
            className="swatch-polaroid swatch-polaroid--front"
            style={{
              backgroundImage: secondaryBg,
              backgroundSize: `${secondaryTile.size}px ${secondaryTile.size}px`,
            }}
          />
          <div className="editorial-stamp">
            Inspired by, not handmade
          </div>
        </div>
      </section>

      <section id="five-crafts" className="crafts-section" aria-label="Five crafts">
        <h2>Five crafts, one studio</h2>
        <p className="crafts-section__sub">
          Each style comes with a short note on where the craft is from.
        </p>

        <div className="crafts-grid">
          {PATTERN_STYLES.map((style) => {
            const preview = style.render(getDefaultOptions(style), style.presets[0]);
            const bg = `url("${tileToDataUri(preview.tile, preview.size)}")`;
            return (
              <button
                key={style.id}
                type="button"
                className="craft-tile-card craft-tile-card--interactive"
                onClick={() => onOpenStudio(style.id)}
              >
                <div
                  className="craft-tile-card__swatch"
                  style={{
                    backgroundImage: bg,
                    backgroundSize: `${preview.size * 0.75}px ${preview.size * 0.75}px`,
                  }}
                />
                <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem' }}>
                  {style.name}
                </strong>
                <span className="craft-tile-card__region">{style.craft.region}</span>
                <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                  {style.shortDesc}
                </span>
              </button>
            );
          })}

          {UPCOMING_CRAFTS.map((craft) => (
            <div key={craft.id} className="craft-tile-card" aria-label={`${craft.name} (${craft.phase})`}>
              <div className="craft-tile-card__swatch">
                <span>Coming in {craft.phase}</span>
              </div>
              <strong style={{ fontFamily: 'var(--font-serif)', fontSize: '1.05rem' }}>
                {craft.name}
              </strong>
              <span className="craft-tile-card__region">{craft.region}</span>
              <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                {craft.desc}
              </span>
            </div>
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
