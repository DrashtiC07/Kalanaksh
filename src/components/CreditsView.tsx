export function CreditsView() {
  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <section className="panel" aria-label="Acknowledgements">
        <h1>Credits &amp; Craft Attribution</h1>
        <p style={{ color: 'var(--ink-secondary)', maxWidth: '65ch' }}>
          Taana Baana is free to use. Every pattern in this studio is a simple
          geometric pattern inspired by Gujarat&apos;s textile traditions—never a
          handmade textile and never a replacement for artisan work.
        </p>

        <h2 style={{ fontSize: '1.15rem', marginTop: '1.25rem' }}>
          Craft communities we acknowledge
        </h2>
        <ul style={{ color: 'var(--ink-secondary)', paddingLeft: '1.25rem', lineHeight: 1.7 }}>
          <li>
            <strong>Bandhani (Jamnagar &amp; Kutch):</strong> Khatri dyers and
            bandhani makers of Kutch and Saurashtra.
          </li>
          <li>
            <strong>Patola (Patan):</strong> Salvi weaving families of Patan,
            Gujarat.
          </li>
          <li>
            <strong>Ajrakh (Kutch):</strong> Khatri block printers and natural
            dyers of Kutch.
          </li>
          <li>
            <strong>Sodagari (Ahmedabad):</strong> Ahmedabad hand-block printing
            artisans.
          </li>
          <li>
            <strong>Sujani (Bharuch):</strong> Women weavers and quilters of
            Bharuch, Gujarat.
          </li>
        </ul>
      </section>

      <section className="panel" aria-label="Geographical Indication and artisan links">
        <h2 style={{ fontSize: '1.15rem' }}>
          GI Registry &amp; Support Genuine Artisans
        </h2>
        <ul style={{ color: 'var(--ink-secondary)', paddingLeft: '1.25rem', lineHeight: 1.8 }}>
          <li>
            <a href="https://ipindia.gov.in/" target="_blank" rel="noreferrer">
              Intellectual Property India — Geographical Indications Registry
            </a>
          </li>
          <li>
            {/* TODO(verify): Replace with verified artisan cooperative URLs */}
            <strong>TODO(verify):</strong> Add verified link for Jamnagari /
            Kutch Bandhani artisan collectives.
          </li>
          <li>
            {/* TODO(verify): Replace with verified Patan Patola Salvi museum/cooperative URL */}
            <strong>TODO(verify):</strong> Add verified link for Patan Patola
            Salvi weaving families / museum.
          </li>
          <li>
            {/* TODO(verify): Replace with verified Ajrakhpur Vikas Sangathan URL */}
            <strong>TODO(verify):</strong> Add verified link for Ajrakhpur
            Vikas Sangathan (Kutch Ajrakh GI holder).
          </li>
          <li>
            {/* TODO(verify): Replace with verified Ahmedabad Sodagari & Bharuch Sujani artisan links */}
            <strong>TODO(verify):</strong> Add verified links for Ahmedabad
            Sodagari &amp; Bharuch Sujani artisan groups.
          </li>
        </ul>
      </section>
    </div>
  );
}
