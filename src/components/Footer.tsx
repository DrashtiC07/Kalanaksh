/**
 * Custom animated heritage footer featuring a minimalist panoramic frieze of
 * Gujarat stepwell arches and Garba/Raas folk dancers in traditional poshak.
 * Pure inline SVG + GPU-accelerated CSS animations (~3KB, zero network requests).
 */
export function Footer() {
  return (
    <footer className="heritage-footer" aria-label="Site footer">
      <div className="heritage-footer__scene" aria-hidden="true">
        <svg
          className="heritage-footer__svg"
          viewBox="0 0 1200 180"
          preserveAspectRatio="xMidYMax slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background architectural stepwell / jharokha arches (subtle) */}
          <g className="hf-arches" stroke="currentColor" strokeWidth="1.2" opacity="0.16">
            <path d="M0 180 V95 Q60 45 120 95 V180 M120 180 V95 Q180 45 240 95 V180 M240 180 V95 Q300 45 360 95 V180 M360 180 V95 Q420 45 480 95 V180 M480 180 V95 Q540 45 600 95 V180 M600 180 V95 Q660 45 720 95 V180 M720 180 V95 Q780 45 840 95 V180 M840 180 V95 Q900 45 960 95 V180 M960 180 V95 Q1020 45 1080 95 V180 M1080 180 V95 Q1140 45 1200 95 V180" />
            {/* Decorative stepwell horizontal frieze */}
            <line x1="0" y1="68" x2="1200" y2="68" strokeDasharray="4 6" />
          </g>

          {/* Hanging Toran / Marigold Festoon */}
          <g className="hf-toran" stroke="var(--gold-accent)" strokeWidth="1.2" opacity="0.55">
            <path d="M60 12 Q150 42 240 12 Q330 42 420 12 Q510 42 600 12 Q690 42 780 12 Q870 42 960 12 Q1050 42 1140 12" />
            {[150, 330, 510, 690, 870, 1050].map((cx) => (
              <circle key={cx} cx={cx} cy="30" r="3" fill="var(--accent)" stroke="none" />
            ))}
          </g>

          {/* Ground horizon */}
          <line x1="0" y1="172" x2="1200" y2="172" stroke="currentColor" strokeWidth="1.5" opacity="0.22" />

          {/* Dancer 1: Woman in Chaniya Choli (left) */}
          <g className="hf-dancer hf-dancer--1" transform="translate(260, 74)">
            {/* Head + Dupatta / Odhni */}
            <circle cx="24" cy="14" r="6.5" fill="var(--ink-primary)" />
            <path d="M18 14 Q8 22 6 42" stroke="var(--gold-accent)" strokeWidth="2.5" strokeLinecap="round" />
            {/* Torso (Choli) */}
            <path d="M19 23 L29 23 L27 42 L21 42 Z" fill="var(--accent)" />
            {/* Raised graceful arms holding dandiya/clapping */}
            <path d="M20 25 Q10 18 13 8" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M28 25 Q38 18 35 8" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            {/* Swirling Chaniya (flared skirt) */}
            <path className="hf-skirt" d="M21 42 L6 86 Q24 92 42 86 L27 42 Z" fill="var(--accent)" opacity="0.92" />
            <path className="hf-skirt" d="M8 80 Q24 85 40 80" stroke="var(--gold-accent)" strokeWidth="2" />
            {/* Feet */}
            <path d="M18 88 L15 98 M30 88 L33 98" stroke="var(--ink-primary)" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Dancer 2: Man in Kediyu & Paghdi (center-left) */}
          <g className="hf-dancer hf-dancer--2" transform="translate(450, 72)">
            {/* Paghdi (Turban) & Head */}
            <circle cx="24" cy="15" r="6.5" fill="var(--ink-primary)" />
            <path d="M16 11 Q24 2 32 11 Q24 14 16 11 Z" fill="var(--gold-accent)" />
            {/* Flared Kediyu */}
            <path d="M18 23 L30 23 L37 56 Q24 60 11 56 Z" fill="var(--indigo-accent, #1d2d44)" />
            <path d="M13 52 Q24 56 35 52" stroke="var(--gold-accent)" strokeWidth="1.6" />
            {/* Arms with Dandiya sticks */}
            <path d="M18 26 L6 34" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M30 26 L42 18" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="6" y1="34" x2="2" y2="20" stroke="var(--gold-accent)" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="42" y1="18" x2="48" y2="5" stroke="var(--gold-accent)" strokeWidth="1.8" strokeLinecap="round" />
            {/* Dhoti / Chorani legs */}
            <path d="M19 57 L14 98 M29 57 L35 98" stroke="var(--ink-primary)" strokeWidth="2.6" strokeLinecap="round" />
          </g>

          {/* Dancer 3: Woman in Chaniya Choli (center-right) */}
          <g className="hf-dancer hf-dancer--3" transform="translate(690, 74)">
            <circle cx="24" cy="14" r="6.5" fill="var(--ink-primary)" />
            <path d="M30 14 Q40 24 42 44" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M19 23 L29 23 L27 42 L21 42 Z" fill="var(--gold-accent)" />
            <path d="M20 25 Q8 28 7 16" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M28 25 Q40 28 41 16" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            <path className="hf-skirt" d="M21 42 L5 86 Q24 92 43 86 L27 42 Z" fill="var(--indigo-accent, #1d2d44)" />
            <path className="hf-skirt" d="M7 80 Q24 85 41 80" stroke="var(--gold-accent)" strokeWidth="2" />
            <path d="M18 88 L15 98 M30 88 L33 98" stroke="var(--ink-primary)" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Dancer 4: Man in Kediyu & Paghdi (right) */}
          <g className="hf-dancer hf-dancer--4" transform="translate(880, 72)">
            <circle cx="24" cy="15" r="6.5" fill="var(--ink-primary)" />
            <path d="M16 11 Q24 2 32 11 Q24 14 16 11 Z" fill="var(--accent)" />
            <path d="M18 23 L30 23 L37 56 Q24 60 11 56 Z" fill="var(--accent)" />
            <path d="M13 52 Q24 56 35 52" stroke="var(--gold-accent)" strokeWidth="1.6" />
            <path d="M18 26 L7 18" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M30 26 L42 34" stroke="var(--ink-primary)" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="7" y1="18" x2="2" y2="5" stroke="var(--gold-accent)" strokeWidth="1.8" strokeLinecap="round" />
            <line x1="42" y1="34" x2="46" y2="20" stroke="var(--gold-accent)" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M19 57 L14 98 M29 57 L35 98" stroke="var(--ink-primary)" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      <div className="heritage-footer__bar">
        <span>Taana Baana · Crafted for Gujarat’s living textile heritage</span>
        <span>Pure vector geometry · MIT License</span>
      </div>
    </footer>
  );
}
