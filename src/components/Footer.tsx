import { useEffect, useRef, useState } from 'react';
import type { View } from './Header';
import { Logo } from './Logo';
import { PaperGrain } from './motifs';

const BASE = import.meta.env.BASE_URL;

interface FooterProps {
  onOpenStudio: (styleId?: string) => void;
  onNavigate: (view: View) => void;
}

export function Footer({ onOpenStudio, onNavigate }: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const bgParallaxRef = useRef<HTMLDivElement>(null);
  const womanLeanRef = useRef<HTMLDivElement>(null);
  const manLeanRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  // Pause CSS animations when footer is offscreen or tab is hidden
  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 },
    );
    io.observe(el);

    const onVis = () => {
      if (document.hidden) setInView(false);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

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
    <footer
      ref={footerRef}
      className={`heritage-footer ${inView ? '' : 'heritage-footer--paused'}`}
      aria-label="Footer"
    >
      <PaperGrain />

      {/* Top faint jharokha arch silhouette + gold hairline */}
      <div className="heritage-footer__arch-rim" aria-hidden="true" />

      {/* Existing panoramic Garba/Dandiya frieze (enhanced in dark maroon/ink heritage mood) */}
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

        {/* Swaying marigold toran */}
        <svg
          className="heritage-footer__toran"
          viewBox="0 0 1200 44"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 4 Q75 34 150 4 Q225 34 300 4 Q375 34 450 4 Q525 34 600 4 Q675 34 750 4 Q825 34 900 4 Q975 34 1050 4 Q1125 34 1200 4"
            stroke="var(--brass-gold)"
            strokeWidth="1.5"
            opacity="0.7"
          />
          {[75, 225, 375, 525, 675, 825, 975, 1125].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="21" r="4.8" fill="var(--marigold)" />
              <circle cx={cx - 32} cy="15" r="3.4" fill="var(--saffron-ochre)" />
              <circle cx={cx + 32} cy="15" r="3.4" fill="var(--maroon)" />
            </g>
          ))}
        </svg>

        {/* Articulated Garba / Dandiya couple */}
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

      {/* Luxury Dark Editorial Footer Grid */}
      <div className="heritage-footer__content">
        <div className="heritage-footer__brand">
          <div className="heritage-footer__brand-head">
            <Logo size={28} />
            <span className="heritage-footer__brand-name">Taana Baana</span>
          </div>
          <p className="heritage-footer__tagline">
            Seamless geometric patterns inspired by Gujarat’s living textile heritage.
          </p>
        </div>

        <div className="heritage-footer__cols">
          <div className="heritage-footer__col">
            <span className="small-caps">Lineages</span>
            <button type="button" onClick={() => onOpenStudio('patola')}>Patan Patola</button>
            <button type="button" onClick={() => onOpenStudio('bandhani')}>Bandhani</button>
            <button type="button" onClick={() => onOpenStudio('ajrakh')}>Ajrakh</button>
          </div>
          <div className="heritage-footer__col">
            <span className="small-caps">Studio</span>
            <button type="button" onClick={() => onOpenStudio('rogan')}>Rogan Art</button>
            <button type="button" onClick={() => onOpenStudio('soof')}>Soof &amp; Rabari</button>
            <button type="button" onClick={() => onOpenStudio('zari')}>Surat Zari</button>
          </div>
          <div className="heritage-footer__col">
            <span className="small-caps">Archive</span>
            <button type="button" onClick={() => onNavigate('home')}>Pattern Gallery</button>
            <button type="button" onClick={() => onNavigate('credits')}>Artisan Credits</button>
            <a href="https://ipindia.gov.in/" target="_blank" rel="noreferrer">GI Registry</a>
          </div>
        </div>

        <div className="heritage-footer__note">
          <span className="small-caps">Open Source</span>
          <p>Zero external trackers. Pure vector math packaged for web and npm.</p>
        </div>
      </div>

      {/* Bottom Copyright Bar with Tiny Line-Art Lotus */}
      <div className="heritage-footer__bar">
        <span>© 2026 Taana Baana · MIT License</span>
        <svg width="24" height="14" viewBox="0 0 44 24" fill="none" aria-hidden="true">
          <path
            d="M22 20 Q15 16 14 9 Q19 11 22 20 Z M22 20 Q29 16 30 9 Q25 11 22 20 Z M22 20 Q18 11 22 3 Q26 11 22 20 Z"
            stroke="var(--brass-gold)"
            strokeWidth="1.2"
          />
        </svg>
        <span>Honouring the artisans of Gujarat</span>
      </div>
    </footer>
  );
}
