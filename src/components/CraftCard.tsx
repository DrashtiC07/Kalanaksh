import { memo } from 'react';
import type { CraftInfo } from '../engine/types';
import { MotifCorner } from './motifs';

interface CraftCardProps {
  craft: CraftInfo;
}

export const CraftCard = memo(function CraftCard({ craft }: CraftCardProps) {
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
      <MotifCorner />
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-2)' }}>
        <h2 style={{ fontSize: 'var(--text-lg)', fontFamily: 'var(--font-serif)', fontWeight: 500, margin: 0 }}>
          About this craft
        </h2>
        <span className="gi-badge">{giLabel}</span>
      </div>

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

      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)', margin: 0, lineHeight: 1.6, maxWidth: '60ch' }}>
        {craft.howMade}
      </p>

      {craft.sources.length > 0 && (
        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-tertiary)', margin: 0 }}>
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
});
