import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Scalloped / multifoil jharokha arch container */
export function ArchFrame({
  children,
  className = '',
  variant = 'jharokha',
}: {
  children: ReactNode;
  className?: string;
  variant?: 'jharokha' | 'scallop';
}) {
  return (
    <div className={`arch-frame arch-frame--${variant} ${className}`}>
      <svg
        className="arch-frame__trim"
        viewBox="0 0 200 44"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M2 44 V26 Q18 24 30 16 Q46 14 62 7 Q82 7 100 2 Q118 7 138 7 Q154 14 170 16 Q182 24 198 26 V44"
          stroke="var(--brass-gold)"
          strokeWidth="1.2"
          opacity="0.55"
        />
      </svg>
      {children}
    </div>
  );
}

/** Thin gold section divider with hand-drawn lotus line art */
export function JaaliDivider({ label }: { label?: string }) {
  return (
    <div className="jaali-divider" role="separator" aria-label={label}>
      <span className="jaali-divider__line" />
      <svg
        className="jaali-divider__lotus"
        width="44"
        height="24"
        viewBox="0 0 44 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22 20 Q15 16 14 9 Q19 11 22 20 Z M22 20 Q29 16 30 9 Q25 11 22 20 Z M22 20 Q18 11 22 3 Q26 11 22 20 Z"
          stroke="var(--brass-gold)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
        <path
          d="M6 19 Q14 19 22 20 Q30 19 38 19"
          stroke="var(--brass-gold)"
          strokeWidth="0.9"
          opacity="0.6"
        />
      </svg>
      <span className="jaali-divider__line" />
    </div>
  );
}

/** Ornamental Mughal border corners for cards and panels */
export function MotifCorner() {
  return (
    <span className="motif-corners" aria-hidden="true">
      <svg className="motif-corner motif-corner--tl" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M1 17 V5 Q1 1 5 1 H17 M1 9 Q5 9 9 1" stroke="var(--brass-gold)" strokeWidth="1" />
      </svg>
      <svg className="motif-corner motif-corner--tr" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M17 17 V5 Q17 1 13 1 H1 M17 9 Q13 9 9 1" stroke="var(--brass-gold)" strokeWidth="1" />
      </svg>
      <svg className="motif-corner motif-corner--bl" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M1 1 V13 Q1 17 5 17 H17 M1 9 Q5 9 9 17" stroke="var(--brass-gold)" strokeWidth="1" />
      </svg>
      <svg className="motif-corner motif-corner--br" width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M17 1 V13 Q17 17 13 17 H1 M17 9 Q13 9 9 17" stroke="var(--brass-gold)" strokeWidth="1" />
      </svg>
    </span>
  );
}

/** Subtle CSS noise/grain + faint block-print overlay */
export function PaperGrain() {
  return <div className="paper-grain" aria-hidden="true" />;
}

/** Animated gold hairline that draws in on scroll */
export function GoldRule({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`gold-rule ${visible ? 'gold-rule--drawn' : ''} ${className}`}
      aria-hidden="true"
    />
  );
}
