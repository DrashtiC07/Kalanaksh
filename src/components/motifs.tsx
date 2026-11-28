import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Scalloped / multifoil jharokha arch container with stroke-dashoffset draw-in */
export function ArchFrame({
  children,
  className = '',
  variant = 'jharokha',
}: {
  children: ReactNode;
  className?: string;
  variant?: 'jharokha' | 'arch';
}) {
  return (
    <div className={`arch-frame arch-frame--${variant} ${className}`}>
      <svg
        className="arch-frame__trim"
        viewBox="0 0 200 56"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          className="arch-frame__stroke"
          pathLength={1}
          d="M2 56 V32 Q18 28 32 18 Q48 16 64 8 Q82 8 100 2 Q118 8 136 8 Q152 16 168 18 Q182 28 198 32 V56"
          stroke="var(--gold)"
          strokeWidth="1"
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
        width="40"
        height="22"
        viewBox="0 0 44 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M22 20 Q15 16 14 9 Q19 11 22 20 Z M22 20 Q29 16 30 9 Q25 11 22 20 Z M22 20 Q18 11 22 3 Q26 11 22 20 Z"
          stroke="var(--gold)"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path d="M6 19 Q14 19 22 20 Q30 19 38 19" stroke="var(--gold)" strokeWidth="0.8" opacity="0.6" />
      </svg>
      <span className="jaali-divider__line" />
    </div>
  );
}

/** Ornamental Mughal border corners */
export function MotifCorner() {
  return (
    <span className="motif-corners" aria-hidden="true">
      <svg className="motif-corner motif-corner--tl" width="16" height="16" viewBox="0 0 18 18" fill="none">
        <path d="M1 17 V5 Q1 1 5 1 H17" stroke="var(--gold)" strokeWidth="1" />
      </svg>
      <svg className="motif-corner motif-corner--tr" width="16" height="16" viewBox="0 0 18 18" fill="none">
        <path d="M17 17 V5 Q17 1 13 1 H1" stroke="var(--gold)" strokeWidth="1" />
      </svg>
      <svg className="motif-corner motif-corner--bl" width="16" height="16" viewBox="0 0 18 18" fill="none">
        <path d="M1 1 V13 Q1 17 5 17 H17" stroke="var(--gold)" strokeWidth="1" />
      </svg>
      <svg className="motif-corner motif-corner--br" width="16" height="16" viewBox="0 0 18 18" fill="none">
        <path d="M17 1 V13 Q17 17 13 17 H1" stroke="var(--gold)" strokeWidth="1" />
      </svg>
    </span>
  );
}

/** Subtle CSS noise/grain overlay (6%) */
export function PaperGrain() {
  return <div className="paper-grain" aria-hidden="true" />;
}

/** Animated gold hairline that draws in on scroll */
export function GoldRule({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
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

  return <div ref={ref} className={`gold-rule ${visible ? 'gold-rule--drawn' : ''} ${className}`} aria-hidden="true" />;
}

/** Scroll reveal wrapper (opacity + 8px rise, IntersectionObserver only) */
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${shown ? 'reveal--in' : ''} ${className}`}>
      {children}
    </div>
  );
}
