export function CreditsView() {
  return (
    <div style={{ display: 'grid', gap: '1.5rem', maxWidth: '860px', margin: '0 auto' }}>
      <section className="panel" aria-label="Acknowledgements">
        <div className="section-eyebrow">ETHICAL ATTRIBUTION</div>
        <h1>Credits &amp; Living Heritage</h1>
        <p style={{ color: 'var(--ink-secondary)', maxWidth: '65ch', lineHeight: 1.65 }}>
          Original generative interpretations of living crafts, not reproductions.
          GI-registered crafts belong to their communities.
        </p>
        <p style={{ color: 'var(--ink-tertiary)', fontSize: '0.84rem' }}>
          Research: Dastkari Haat Samiti, Gujarat Tourism, Development Commissioner (Handicrafts).
        </p>

        <h2 style={{ fontSize: '1.2rem', marginTop: '1.5rem', marginBottom: '0.75rem' }}>
          Living artisan communities we honour
        </h2>
        <ul style={{ color: 'var(--ink-secondary)', paddingLeft: '1.25rem', lineHeight: 1.8 }}>
          <li>
            <strong>Bandhani (Jamnagar &amp; Kutch):</strong> Khatri master dyers and bandhani makers of Kutch and Saurashtra (GI Tagged).
          </li>
          <li>
            <strong>Patola (Patan):</strong> Salvi weaving families of Patan, practicing double-ikat silk weaving for over 800 years (GI Tagged).
          </li>
          <li>
            <strong>Ajrakh (Ajrakhpur &amp; Dhamadka, Kutch):</strong> Khatri natural dyers and 16-stage resist block printers (GI Tagged).
          </li>
          <li>
            <strong>Rogan Painting (Nirona, Kutch):</strong> Khatri artisan families practicing castor-oil stylus painting (GI Tagged).
          </li>
          <li>
            <strong>Mata ni Pachedi (Ahmedabad):</strong> Vaghari community artists painting sacred narrative canopies on the Sabarmati banks (GI Tagged).
          </li>
          <li>
            <strong>Tangaliya (Surendranagar):</strong> Dangasia weavers crafting dana dots into geometric motifs on pit looms (GI Tagged).
          </li>
          <li>
            <strong>Sujani (Bharuch):</strong> Women weavers and quilters of Bharuch creating padded double-cloth weaves.
          </li>
          <li>
            <strong>Lippan Kaam (Banni, Kutch):</strong> Mutwa, Rabari and Meghwal women shaping mud-and-mirror wall murals.
          </li>
          <li>
            <strong>Rabari Embroidery (Kutch &amp; Saurashtra):</strong> Nomadic Rabari pastoralist needleworkers using mirrors and triangle chevrons.
          </li>
          <li>
            <strong>Kathi Embroidery (Saurashtra):</strong> Kathi Darbar needleworkers crafting bold satin-stitch geometric squares.
          </li>
          <li>
            <strong>Mashru Weave (Patan &amp; Ahmedabad):</strong> Khatri and Momna weavers producing silk-cotton striped satin cloth.
          </li>
          <li>
            <strong>Sodagari Block Print (Pethapur):</strong> Pethapur woodblock carvers and block printers of North Gujarat.
          </li>
        </ul>
      </section>

      <section className="panel" aria-label="Geographical Indication and artisan links">
        <h2 style={{ fontSize: '1.15rem' }}>
          Geographical Indications &amp; Supporting Authentic Craft
        </h2>
        <p style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
          When buying physical textiles, always seek genuine GI certification marks and purchase directly
          from certified cooperatives and artisan families.
        </p>
        <ul style={{ color: 'var(--ink-secondary)', paddingLeft: '1.25rem', lineHeight: 1.8 }}>
          <li>
            <a href="https://ipindia.gov.in/" target="_blank" rel="noreferrer">
              Intellectual Property India — Geographical Indications Registry
            </a>
          </li>
          <li>
            {/* TODO(verify): Replace with verified Kutch & Saurashtra artisan cooperative URLs */}
            <strong>TODO(verify):</strong> Add verified link for Jamnagar Bandhani, Ajrakhpur Vikas Sangathan, and Nirona Rogan collectives.
          </li>
          <li>
            {/* TODO(verify): Replace with verified Patan Patola Salvi museum/cooperative URL */}
            <strong>TODO(verify):</strong> Add verified links for Patan Patola National Awardee Salvi family museum.
          </li>
          <li>
            {/* TODO(verify): Replace with verified Tangaliya and Sujani weaver cooperative links */}
            <strong>TODO(verify):</strong> Add verified links for Surendranagar Tangaliya and Bharuch Sujani societies.
          </li>
        </ul>
      </section>
    </div>
  );
}
