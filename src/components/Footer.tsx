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

        {/* Denser 2-string swaying marigold toran using <defs> + <use> */}
        <svg
          className="heritage-footer__toran"
          viewBox="0 0 1200 48"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <g id="marigold-unit">
              <circle cx="0" cy="0" r="5" fill="#f59e0b" />
              <circle cx="-14" cy="-2" r="3.8" fill="#ea580c" />
              <circle cx="14" cy="-2" r="3.8" fill="#d97706" />
              <circle cx="-7" cy="2" r="2.2" fill="#15803d" />
              <circle cx="7" cy="2" r="2.2" fill="#15803d" />
            </g>
          </defs>
          <g className="hf-toran-s1">
            <path
              d="M0 4 Q75 32 150 4 Q225 32 300 4 Q375 32 450 4 Q525 32 600 4 Q675 32 750 4 Q825 32 900 4 Q975 32 1050 4 Q1125 32 1200 4"
              stroke="#15803d"
              strokeWidth="1.6"
              opacity="0.75"
            />
            {[75, 225, 375, 525, 675, 825, 975, 1125].map((cx) => (
              <use key={cx} href="#marigold-unit" x={cx} y="19" />
            ))}
          </g>
          <g className="hf-toran-s2">
            <path
              d="M0 10 Q75 40 150 10 Q225 40 300 10 Q375 40 450 10 Q525 40 600 10 Q675 40 750 10 Q825 40 900 10 Q975 40 1050 10 Q1125 40 1200 10"
              stroke="#166534"
              strokeWidth="1.2"
              opacity="0.65"
            />
            {[150, 300, 450, 600, 750, 900, 1050].map((cx) => (
              <use key={cx} href="#marigold-unit" x={cx} y="16" />
            ))}
          </g>
        </svg>

        <div className="heritage-footer__stage">
          <div className="heritage-footer__lean" ref={womanLeanRef}>
            <div className="heritage-footer__shadow" aria-hidden="true" />
            <div className="heritage-footer__dancer-wrap heritage-footer__dancer-wrap--woman">
              <img
                src={`${BASE}assets/garba-woman.webp`}
                alt="Gujarati Garba dancer in chaniya choli"
                width={846}
                height={1044}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="heritage-footer__dancer heritage-footer__dancer--lower"
              />
              <img
                src={`${BASE}assets/garba-woman.webp`}
                alt=""
                aria-hidden="true"
                width={846}
                height={1044}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="heritage-footer__dancer heritage-footer__dancer--upper-w"
              />
            </div>
          </div>
          <div className="heritage-footer__lean" ref={manLeanRef}>
            <div className="heritage-footer__shadow" aria-hidden="true" />
            <div className="heritage-footer__dancer-wrap heritage-footer__dancer-wrap--man">
              <img
                src={`${BASE}assets/garba-man.webp`}
                alt="Gujarati Garba dancer in kediyu and paghdi"
                width={684}
                height={1084}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="heritage-footer__dancer heritage-footer__dancer--lower-m"
              />
              <img
                src={`${BASE}assets/garba-man.webp`}
                alt=""
                aria-hidden="true"
                width={684}
                height={1084}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="heritage-footer__dancer heritage-footer__dancer--upper-m"
              />
            </div>
          </div>
        </div>

        <span className="heritage-footer__copyright">© 2026 Taana Baana · MIT License</span>
      </div>
    </footer>
  );
}
