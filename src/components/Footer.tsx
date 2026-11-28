import { useEffect, useRef, useState } from 'react';
import type { View } from './Header';
import { Logo } from './Logo';

const BASE = import.meta.env.BASE_URL;

interface FooterProps {
  onOpenStudio: (styleId?: string) => void;
  onNavigate: (view: View) => void;
}

export function Footer({ onOpenStudio, onNavigate }: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const womanLeanRef = useRef<HTMLDivElement>(null);
  const manLeanRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = footerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 },
    );
    io.observe(el);

    const onVis = () => {
      setInView(!document.hidden);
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
      if (womanLeanRef.current) {
        const wOffset = currentX > 0 ? -currentX * 14 : -currentX * 8;
        womanLeanRef.current.style.transform = `translate3d(${wOffset.toFixed(2)}px, 0, 0) rotate(${(-currentX * 4.5).toFixed(2)}deg)`;
      }
      if (manLeanRef.current) {
        const mOffset = currentX < 0 ? -currentX * 14 : -currentX * 8;
        manLeanRef.current.style.transform = `translate3d(${mOffset.toFixed(2)}px, 0, 0) rotate(${(-currentX * 4.5).toFixed(2)}deg)`;
      }
      if (Math.abs(targetX - currentX) > 0.002) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = scene.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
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
      {/* Single panoramic Garba strip (no vertical seam) + 35% dark overlay */}
      <div className="heritage-footer__scene" ref={sceneRef}>
        <img
          src={`${BASE}assets/footer-bg.webp`}
          alt=""
          width={2172}
          height={724}
          loading="lazy"
          decoding="async"
          draggable={false}
          aria-hidden="true"
          className="heritage-footer__bg-single"
        />
        <div className="heritage-footer__scrim" aria-hidden="true" />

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

      {/* 4-Column Dark Footer */}
      <div className="heritage-footer__content">
        <div className="heritage-footer__brand">
          <div className="heritage-footer__brand-head">
            <Logo size={26} />
            <span className="heritage-footer__brand-name">Taana Baana</span>
          </div>
          <p className="heritage-footer__tagline">
            Seamless geometric patterns inspired by Gujarat’s living textile heritage.
          </p>
        </div>

        <div className="heritage-footer__col">
          <span className="heritage-footer__heading">Lineages</span>
          <button type="button" onClick={() => onOpenStudio('patola')}>Patan Patola</button>
          <button type="button" onClick={() => onOpenStudio('bandhani')}>Bandhani</button>
          <button type="button" onClick={() => onOpenStudio('ajrakh')}>Ajrakh</button>
          <button type="button" onClick={() => onOpenStudio('rogan')}>Rogan Art</button>
        </div>

        <div className="heritage-footer__col">
          <span className="heritage-footer__heading">Studio</span>
          <button type="button" onClick={() => onOpenStudio('soof')}>Soof &amp; Rabari</button>
          <button type="button" onClick={() => onOpenStudio('zari')}>Surat Zari</button>
          <button type="button" onClick={() => onOpenStudio('lippan')}>Lippan Kaam</button>
          <button type="button" onClick={() => onOpenStudio('tangaliya')}>Tangaliya</button>
        </div>

        <div className="heritage-footer__col">
          <span className="heritage-footer__heading">Archive</span>
          <button type="button" onClick={() => onNavigate('home')}>Pattern Gallery</button>
          <button type="button" onClick={() => onNavigate('credits')}>Artisan Credits</button>
          <a href="https://ipindia.gov.in/" target="_blank" rel="noreferrer">GI Registry</a>
        </div>
      </div>

      {/* Bottom Copyright Bar with Tiny Lotus */}
      <div className="heritage-footer__bar">
        <span>© 2026 Taana Baana · MIT License</span>
        <svg width="24" height="14" viewBox="0 0 44 24" fill="none" aria-hidden="true">
          <path
            d="M22 20 Q15 16 14 9 Q19 11 22 20 Z M22 20 Q29 16 30 9 Q25 11 22 20 Z M22 20 Q18 11 22 3 Q26 11 22 20 Z"
            stroke="var(--gold)"
            strokeWidth="1.1"
          />
        </svg>
        <span>Pure vector geometry</span>
      </div>
    </footer>
  );
}
