import type { CSSProperties } from 'react';
import type { CraftInfo } from '../../engine/types';

interface CraftCardProps {
  craft: CraftInfo;
  detail: CSSProperties;
}

export function CraftCard({ craft, detail }: CraftCardProps) {
  const giLabel =
    craft.giStatus === 'yes'
      ? `GI-tagged${craft.giNote ? ` · ${craft.giNote}` : ''}`
      : craft.giStatus === 'no'
        ? 'Not GI-tagged'
        : 'GI status unverified';

  return (
    <section
      className="panel studio-craft-story"
      aria-label={`About ${craft.craftName}`}
    >
      <figure className="studio-craft-story__figure">
        <div style={detail} aria-hidden="true" />
        <figcaption>Pattern detail · 1.5× scale</figcaption>
      </figure>
      <div className="studio-craft-story__body">
        <div className="studio-craft-story__heading">
          <h2>
            How {craft.craftName} is made
          </h2>
          <span className="gi-badge">{giLabel}</span>
        </div>

        <dl className="craft-dl">
          <div className="craft-dl__row">
            <dt>Community</dt>
            <dd>{craft.community}</dd>
          </div>
        </dl>

        {/* How-made blurb */}
        <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', margin: 0, lineHeight: 1.55 }}>
          {craft.howMade}
        </p>

        {/* Sources */}
        {craft.sources.length > 0 && (
          <p style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', margin: 0 }}>
            Sources:{' '}
            {craft.sources.map((src, i) => (
              <span key={src.url}>
                {i > 0 && ' · '}
                <a href={src.url} target="_blank" rel="noopener noreferrer">
                  {src.label}
                </a>
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}
