import { PATTERN_STYLES } from '../engine';

export function CreditsView() {
  return (
    <div className="credits-page">
      <section className="panel credits-hero" aria-label="Acknowledgements">
        <div className="jharokha-crest" aria-hidden="true">
          <svg viewBox="0 0 36 16" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M2 15 Q9 15 11 9 Q14 3 18 1 Q22 3 25 9 Q27 15 34 15" />
            <circle cx="18" cy="9" r="1.8" fill="currentColor" />
          </svg>
        </div>
        <h1 className="credits-hero__title">Artisan Credits &amp; Living Heritage</h1>
        <p className="credits-hero__lead">
          Every pattern in this studio is a mathematical projection inspired by Gujarat’s
          textile traditions—never an imitation of handmade craft, and never a replacement
          for genuine artisan work.
        </p>
        <a
          className="btn btn--outline btn--sm"
          href="https://ipindia.gov.in/"
          target="_blank"
          rel="noreferrer"
        >
          India GI Registry →
        </a>
      </section>

      <section className="credits-grid" aria-label="Craft communities">
        {PATTERN_STYLES.map((style) => (
          <article key={style.id} className="credit-card">
            <div className="credit-card__top">
              <span className="credit-card__region">{style.craft.region}</span>
              {style.craft.giStatus === 'yes' && (
                <span className="gi-badge">GI Certified</span>
              )}
            </div>
            <h2 className="credit-card__title">{style.craft.craftName}</h2>
            <p className="credit-card__community">{style.craft.community}</p>
            <p className="credit-card__how">{style.craft.howMade}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
