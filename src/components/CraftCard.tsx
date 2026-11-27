import type { CraftInfo } from '../engine/types';

interface CraftCardProps {
  craft: CraftInfo;
}

export function CraftCard({ craft }: CraftCardProps) {
  const giText =
    craft.giStatus === 'yes'
      ? `GI-tagged${craft.giNote ? ` (${craft.giNote})` : ''}`
      : craft.giStatus === 'no'
        ? 'Not GI-tagged'
        : 'GI status unverified';

  return (
    <section className="panel" aria-label={`About ${craft.craftName}`}>
      <h2 style={{ fontSize: '1.05rem', marginBottom: '0.6rem' }}>
        About this craft
      </h2>
      <dl className="craft-dl">
        <div className="craft-dl__row">
          <dt>Craft:</dt>
          <dd>{craft.craftName}</dd>
        </div>
        <div className="craft-dl__row">
          <dt>Region:</dt>
          <dd>{craft.region}</dd>
        </div>
        <div className="craft-dl__row">
          <dt>Community:</dt>
          <dd>{craft.community}</dd>
        </div>
        <div className="craft-dl__row">
          <dt>Recognition:</dt>
          <dd>
            <span className="gi-badge">{giText}</span>
          </dd>
        </div>
      </dl>
      <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', marginTop: '0.75rem' }}>
        {craft.howMade}
      </p>
      {craft.sources.length > 0 && (
        <p style={{ fontSize: '0.8rem', margin: 0 }}>
          Sources:{' '}
          {craft.sources.map((src, i) => (
            <span key={src.url}>
              {i > 0 && ' · '}
              <a href={src.url} target="_blank" rel="noreferrer">
                {src.label}
              </a>
            </span>
          ))}
        </p>
      )}
    </section>
  );
}
