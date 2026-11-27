import type { CraftInfo } from '../engine/types';

interface CraftCardProps {
  craft: CraftInfo;
}

export function CraftCard({ craft }: CraftCardProps) {
  const giLabel =
    craft.giStatus === 'yes'
      ? `GI-tagged${craft.giNote ? ` · ${craft.giNote}` : ''}`
      : craft.giStatus === 'no'
        ? 'Not GI-tagged'
        : 'GI status unverified';

  return (
    <section
      className="panel"
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
      aria-label={`About ${craft.craftName}`}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
        <h2 style={{ fontSize: '0.95rem', fontFamily: 'var(--font-sans)', fontWeight: 700, margin: 0 }}>
          About this craft
        </h2>
        <span className="gi-badge">{giLabel}</span>
      </div>

      {/* Key facts */}
      <dl className="craft-dl">
        {[
          ['Craft',     craft.craftName],
          ['Region',    craft.region],
          ['Community', craft.community],
        ].map(([k, v]) => (
          <div key={k} className="craft-dl__row">
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      {/* How-made blurb */}
      <p style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', margin: 0, lineHeight: 1.55 }}>
        {craft.howMade}
      </p>

      {/* Sources */}
      {craft.sources.length > 0 && (
        <p style={{ fontSize: '0.78rem', color: 'var(--ink-tertiary)', margin: 0 }}>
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
