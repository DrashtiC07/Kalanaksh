/**
 * Animated Gujarat Heritage Footer:
 * - Panoramic background showcasing distinct Gujarat architectural & craft heritage
 *   (Adalaj stepwell arches, Kutch Lippan mirror diamonds, Sidi Saiyyed Jaali, Modhera Torana).
 * - Foreground: 1 Man (Kediyu & Paghdi) & 1 Woman (Chaniya Choli & Odhni) playing Garba/Dandiya,
 *   using nested <g> wrappers so SVG translate() never conflicts with CSS keyframe transforms.
 */
export function Footer() {
  return (
    <footer className="heritage-footer" aria-label="Site footer">
      <div className="heritage-footer__scene" aria-hidden="true">
        <svg
          className="heritage-footer__svg"
          viewBox="0 0 1200 185"
          preserveAspectRatio="xMidYMax slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* 1. Left: Adalaj / Rani ki Vav Stepwell Arches */}
          <g stroke="currentColor" strokeWidth="1.2" opacity="0.16">
            <path d="M30 176 V92 Q85 42 140 92 V176 M140 176 V92 Q195 42 250 92 V176" />
            <circle cx="85" cy="72" r="10" />
            <circle cx="195" cy="72" r="10" />
            <line x1="20" y1="54" x2="260" y2="54" strokeDasharray="3 5" />
          </g>

          {/* 2. Center-Left: Kutch Bhunga & Lippan Mirror Diamonds */}
          <g stroke="var(--gold-accent)" strokeWidth="1.2" opacity="0.24">
            <polygon points="340,68 375,103 340,138 305,103" />
            <polygon points="340,80 363,103 340,126 317,103" />
            <circle cx="340" cy="103" r="5" fill="var(--gold-accent)" />
            <polygon points="415,82 440,107 415,132 390,107" />
            <circle cx="415" cy="107" r="3.5" fill="var(--accent)" stroke="none" />
          </g>

          {/* 3. Center: Sidi Saiyyed Jaali (Ahmedabad Tree-of-Life Arch) */}
          <g stroke="currentColor" strokeWidth="1.2" opacity="0.18">
            <path d="M520 176 V88 Q600 22 680 88 V176" />
            <path d="M600 176 V84 M600 128 Q572 104 552 110 M600 120 Q628 96 648 104 M600 100 Q580 76 565 80 M600 96 Q620 72 635 78" />
            <circle cx="552" cy="110" r="3" fill="currentColor" />
            <circle cx="648" cy="104" r="3" fill="currentColor" />
            <circle cx="600" cy="64" r="4" fill="var(--gold-accent)" stroke="none" />
          </g>

          {/* 4. Center-Right: Patan Patola / Ajrakh Star Lattice */}
          <g stroke="var(--accent)" strokeWidth="1.1" opacity="0.2">
            <rect x="755" y="84" width="44" height="44" />
            <rect x="755" y="84" width="44" height="44" transform="rotate(45 777 106)" />
            <circle cx="777" cy="106" r="5" fill="var(--gold-accent)" stroke="none" />
            <polygon points="845,86 865,106 845,126 825,106" />
          </g>

          {/* 5. Right: Modhera Sun Temple Torana & Steps */}
          <g stroke="currentColor" strokeWidth="1.2" opacity="0.17">
            <path d="M940 176 V76 M1120 176 V76 M940 76 Q1030 28 1120 76" />
            <path d="M960 176 V92 Q1030 48 1100 92 V176" />
            <circle cx="1030" cy="48" r="7" stroke="var(--gold-accent)" />
            <line x1="930" y1="158" x2="1130" y2="158" />
            <line x1="920" y1="167" x2="1140" y2="167" />
          </g>

          {/* Hanging Marigold Toran */}
          <g className="hf-toran" stroke="var(--gold-accent)" strokeWidth="1.2" opacity="0.5">
            <path d="M80 14 Q210 42 340 14 Q470 42 600 14 Q730 42 860 14 Q990 42 1120 14" />
            {[210, 470, 730, 990].map((cx) => (
              <circle key={cx} cx={cx} cy="29" r="3" fill="var(--accent)" stroke="none" />
            ))}
          </g>

          {/* Ground Horizon */}
          <line x1="0" y1="176" x2="1200" y2="176" stroke="currentColor" strokeWidth="1.5" opacity="0.22" />

          {/* ── FOREGROUND DANCERS: 1 Woman + 1 Man playing Garba/Dandiya ── */}

          {/* Woman in Chaniya Choli & Odhni (Outer group positions, Inner group animates) */}
          <g transform="translate(505, 76)">
            <g className="hf-dancer-woman">
              {/* Head & flowing Odhni */}
              <circle cx="26" cy="14" r="6.8" fill="var(--ink-primary)" />
              <path d="M19 14 Q6 24 4 46" stroke="var(--gold-accent)" strokeWidth="2.6" strokeLinecap="round" />
              {/* Choli */}
              <path d="M21 23 L31 23 L29 44 L23 44 Z" fill="var(--accent)" />
              {/* Animated Garba Arms */}
              <g className="hf-arms-woman">
                <path d="M21 26 Q9 18 12 6" stroke="var(--ink-primary)" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M31 26 Q43 18 40 6" stroke="var(--ink-primary)" strokeWidth="2.4" strokeLinecap="round" />
                {/* Dandiya / Manjira accent */}
                <line x1="12" y1="6" x2="4" y2="14" stroke="var(--gold-accent)" strokeWidth="2" strokeLinecap="round" />
                <line x1="40" y1="6" x2="48" y2="14" stroke="var(--gold-accent)" strokeWidth="2" strokeLinecap="round" />
              </g>
              {/* Swirling Chaniya Skirt */}
              <g className="hf-skirt">
                <path d="M23 44 L4 89 Q26 95 48 89 L29 44 Z" fill="var(--accent)" opacity="0.94" />
                <path d="M7 82 Q26 88 45 82" stroke="var(--gold-accent)" strokeWidth="2.2" />
                <path d="M12 68 Q26 73 40 68" stroke="var(--gold-accent)" strokeWidth="1" opacity="0.7" />
              </g>
              {/* Feet */}
              <path d="M20 90 L16 100 M32 90 L36 100" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          </g>

          {/* Man in Kediyu & Paghdi (Outer group positions, Inner group animates) */}
          <g transform="translate(635, 74)">
            <g className="hf-dancer-man">
              {/* Paghdi (Turban) & Head */}
              <circle cx="24" cy="15" r="6.8" fill="var(--ink-primary)" />
              <path d="M15 11 Q24 1 33 11 Q24 14 15 11 Z" fill="var(--gold-accent)" />
              <path d="M32 9 L37 16" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
              {/* Flared Kediyu */}
              <path d="M18 24 L30 24 L38 58 Q24 63 10 58 Z" fill="var(--indigo-accent, #1d2d44)" />
              <path d="M12 53 Q24 58 36 53" stroke="var(--gold-accent)" strokeWidth="1.8" />
              {/* Animated Dandiya Arms */}
              <g className="hf-arms-man">
                <path d="M18 27 L5 18" stroke="var(--ink-primary)" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M30 27 L43 34" stroke="var(--ink-primary)" strokeWidth="2.4" strokeLinecap="round" />
                <line x1="5" y1="18" x2="1" y2="4" stroke="var(--gold-accent)" strokeWidth="2" strokeLinecap="round" />
                <line x1="43" y1="34" x2="49" y2="20" stroke="var(--gold-accent)" strokeWidth="2" strokeLinecap="round" />
              </g>
              {/* Chorani / Dhoti Legs */}
              <path d="M19 59 L13 102 M29 59 L36 102" stroke="var(--ink-primary)" strokeWidth="2.6" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      </div>

      <div className="heritage-footer__bar">
        <span>Taana Baana · Gujarat Textile Heritage</span>
        <span>Pure vector geometry · MIT License</span>
      </div>
    </footer>
  );
}
