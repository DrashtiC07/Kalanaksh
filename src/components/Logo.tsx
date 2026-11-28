/** Taana Baana logo — Gujarati diamond motif with inner grid and corner dots */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      {/* Background */}
      <rect width="64" height="64" rx="15" fill="var(--footer-bg)" />

      {/* Outer gold frame */}
      <rect
        x="5" y="5" width="54" height="54" rx="11"
        stroke="var(--gold)" strokeWidth="1.5" opacity="0.7"
      />

      {/* Subtle inner cross grid lines */}
      <line x1="32" y1="8"  x2="32" y2="56" stroke="var(--gold)" strokeWidth="0.6" opacity="0.25" />
      <line x1="8"  y1="32" x2="56" y2="32" stroke="var(--gold)" strokeWidth="0.6" opacity="0.25" />

      {/* Outer diamond outline */}
      <polygon
        points="32,10 54,32 32,54 10,32"
        stroke="var(--on-maroon)"
        strokeWidth="2.2"
        opacity="0.9"
      />

      {/* Inner diamond — maroon fill */}
      <polygon
        points="32,20 44,32 32,44 20,32"
        fill="var(--maroon)"
        stroke="var(--gold)"
        strokeWidth="1.6"
      />

      {/* Inner diamond inner ring */}
      <polygon
        points="32,24 40,32 32,40 24,32"
        fill="none"
        stroke="var(--on-maroon)"
        strokeWidth="0.9"
        strokeDasharray="2.5 2"
        opacity="0.5"
      />

      {/* Centre circle */}
      <circle cx="32" cy="32" r="4" fill="var(--on-maroon)" />
      <circle cx="32" cy="32" r="2" fill="var(--gold)" />

      {/* Corner diamond tips */}
      <circle cx="32" cy="10" r="2.2" fill="var(--gold)" />
      <circle cx="54" cy="32" r="2.2" fill="var(--gold)" />
      <circle cx="32" cy="54" r="2.2" fill="var(--gold)" />
      <circle cx="10" cy="32" r="2.2" fill="var(--gold)" />

      {/* Corner triangle accents */}
      <polygon points="32,10 38,20 26,20" fill="var(--gold)" opacity="0.35" />
      <polygon points="54,32 44,38 44,26" fill="var(--gold)" opacity="0.35" />
      <polygon points="32,54 26,44 38,44" fill="var(--gold)" opacity="0.35" />
      <polygon points="10,32 20,26 20,38" fill="var(--gold)" opacity="0.35" />
    </svg>
  );
}
