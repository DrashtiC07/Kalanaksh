import { memo } from 'react';
import type { CraftInfo } from '../engine/types';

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
    <section className="about-block" aria-label={`About ${craft.craftName}`}>
      <div className="about-block__head">
        <h2 className="about-block__title">About this craft</h2>
        <span className="gi-badge">{giLabel}</span>
      </div>

      <dl className="craft-dl">
        {[
          ['Craft', craft.craftName],
          ['Region', craft.region],
          ['Community', craft.community],
        ].map(([k, v]) => (
          <div key={k} className="craft-dl__row">
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <p className="about-block__copy">{craft.howMade}</p>

      {craft.sources.length > 0 && (
        <p className="about-block__sources">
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
