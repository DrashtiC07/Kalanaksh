/** Multicolor Gujarati soft-maximalist lotus & bandhani medallion logo */
export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      {/* Soft ivory medallion */}
      <rect width="64" height="64" rx="16" fill="#FAF7F2" />
      <rect x="2.5" y="2.5" width="59" height="59" rx="14" stroke="#246A73" strokeWidth="1.4" opacity="0.35" />

      {/* Outer Bandhani bindu dots */}
      <circle cx="32" cy="7.5" r="2" fill="#E5A93B" />
      <circle cx="56.5" cy="32" r="2" fill="#E5A93B" />
      <circle cx="32" cy="56.5" r="2" fill="#E5A93B" />
      <circle cx="7.5" cy="32" r="2" fill="#E5A93B" />
      <circle cx="14.5" cy="14.5" r="1.6" fill="#C9425B" opacity="0.8" />
      <circle cx="49.5" cy="14.5" r="1.6" fill="#246A73" opacity="0.8" />
      <circle cx="49.5" cy="49.5" r="1.6" fill="#C9425B" opacity="0.8" />
      <circle cx="14.5" cy="49.5" r="1.6" fill="#246A73" opacity="0.8" />

      {/* 8-petal Gujarati lotus */}
      <ellipse cx="32" cy="16" rx="4.6" ry="8.5" fill="#C9425B" opacity="0.9" />
      <ellipse cx="32" cy="48" rx="4.6" ry="8.5" fill="#C9425B" opacity="0.9" />
      <ellipse cx="16" cy="32" rx="8.5" ry="4.6" fill="#246A73" opacity="0.9" />
      <ellipse cx="48" cy="32" rx="8.5" ry="4.6" fill="#246A73" opacity="0.9" />

      <ellipse cx="20.7" cy="20.7" rx="4" ry="7.2" transform="rotate(-45 20.7 20.7)" fill="#E5A93B" opacity="0.9" />
      <ellipse cx="43.3" cy="20.7" rx="4" ry="7.2" transform="rotate(45 43.3 20.7)" fill="#E5A93B" opacity="0.9" />
      <ellipse cx="20.7" cy="43.3" rx="4" ry="7.2" transform="rotate(45 20.7 43.3)" fill="#E5A93B" opacity="0.9" />
      <ellipse cx="43.3" cy="43.3" rx="4" ry="7.2" transform="rotate(-45 43.3 43.3)" fill="#E5A93B" opacity="0.9" />

      {/* Center Patola Indigo Diamond + Mirror Bindu */}
      <polygon points="32,20 44,32 32,44 20,32" fill="#172136" stroke="#FAF7F2" strokeWidth="1.5" />
      <circle cx="32" cy="32" r="4.8" fill="#FAF7F2" />
      <circle cx="32" cy="32" r="2.4" fill="#C9425B" />
    </svg>
  );
}
