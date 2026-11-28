import { useEffect, useRef } from 'react';

const BASE = import.meta.env.BASE_URL;

export function Footer() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const bgParallaxRef = useRef<HTMLDivElement>(null);
  const womanLeanRef = useRef<HTMLDivElement>(null);
  const manLeanRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    let targetX = 0;
    let currentX = 0;
    let rafId = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      if (bgParallaxRef.current) {
        bgParallaxRef.current.style.transform = `translate3d(${(-currentX * 18).toFixed(2)}px, 0, 0)`;
      }
      if (womanLeanRef.current) {
        const wOffset = currentX > 0 ? -currentX * 16 : -currentX * 10;
        const wTilt = -currentX * 5.5;
        womanLeanRef.current.style.transform = `translate3d(${wOffset.toFixed(2)}px, 0, 0) rotate(${wTilt.toFixed(2)}deg)`;
      }
      if (manLeanRef.current) {
        const mOffset = currentX < 0 ? -currentX * 16 : -currentX * 10;
        const mTilt = -currentX * 5.5;
        manLeanRef.current.style.transform = `translate3d(${mOffset.toFixed(2)}px, 0, 0) rotate(${mTilt.toFixed(2)}deg)`;
      }
      if (Math.abs(targetX - currentX) > 0.002) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = scene.getBoundingClientRect();
      const norm = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      targetX = Math.max(-1, Math.min(1, norm));
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      targetX = 0;
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    scene.addEventListener('pointermove', onMove, { passive: true });
    scene.addEventListener('pointerleave', onLeave);
    return () => {
      scene.removeEventListener('pointermove', onMove);
      scene.removeEventListener('pointerleave', onLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <footer className="heritage-footer" aria-label="Footer">
      <div className="heritage-footer__scene" ref={sceneRef}>
        {/* Seamless horizontal parallax drift background */}
        <div className="heritage-footer__bg-parallax" ref={bgParallaxRef} aria-hidden="true">
          <div className="heritage-footer__bg-track">
          <img
            src={`${BASE}assets/footer-bg.webp`}
            alt=""
            width={2172}
            height={724}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="heritage-footer__bg-img"
          />
          <img
            src={`${BASE}assets/footer-bg.webp`}
            alt=""
            width={2172}
            height={724}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="heritage-footer__bg-img"
          />
          </div>
        </div>

        {/* Top edge: gently swaying marigold toran */}
        <svg
          className="heritage-footer__toran"
          viewBox="0 0 1200 44"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 4 Q75 34 150 4 Q225 34 300 4 Q375 34 450 4 Q525 34 600 4 Q675 34 750 4 Q825 34 900 4 Q975 34 1050 4 Q1125 34 1200 4"
            stroke="#1b5e63"
            strokeWidth="2"
            opacity="0.75"
          />
          {[75, 225, 375, 525, 675, 825, 975, 1125].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="21" r="5.5" fill="#f59e0b" />
              <circle cx={cx - 32} cy="15" r="4" fill="#d97724" />
              <circle cx={cx + 32} cy="15" r="4" fill="#8c241b" />
            </g>
          ))}
        </svg>

        {/* Foreground: Garba / Dandiya couple with articulated upper/lower body motion */}
        <div className="heritage-footer__stage">
          <div className="heritage-footer__lean" ref={womanLeanRef}>
            <div className="heritage-footer__dancer-wrap heritage-footer__dancer-wrap--woman">
              <img
                src={`${BASE}assets/garba-woman.webp`}
                alt="Gujarati Garba dancer in chaniya choli"
                width={423}
                height={522}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="heritage-footer__dancer heritage-footer__dancer--lower"
              />
              <img
                src={`${BASE}assets/garba-woman.webp`}
                alt=""
                aria-hidden="true"
                width={423}
                height={522}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="heritage-footer__dancer heritage-footer__dancer--upper-w"
              />
            </div>
          </div>
          <div className="heritage-footer__lean" ref={manLeanRef}>
            <div className="heritage-footer__dancer-wrap heritage-footer__dancer-wrap--man">
              <img
                src={`${BASE}assets/garba-man.webp`}
                alt="Gujarati Garba dancer in kediyu and paghdi"
                width={334}
                height={504}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="heritage-footer__dancer heritage-footer__dancer--lower-m"
              />
              <img
                src={`${BASE}assets/garba-man.webp`}
                alt=""
                aria-hidden="true"
                width={334}
                height={504}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="heritage-footer__dancer heritage-footer__dancer--upper-m"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="heritage-footer__bar">
        <span>© 2026 Taana Baana · MIT License</span>
      </div>
    </footer>
  );
}
