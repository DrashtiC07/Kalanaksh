import { useEffect, useState } from 'react';
import { Logo } from './Logo';

export type Theme = 'light' | 'dark';
export type View = 'home' | 'studio' | 'letters' | 'credits';

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  activeView: View;
  onSelectView: (view: View) => void;
  onPrefetch?: (view: View) => void;
}

export function Header({
  theme,
  onToggleTheme,
  activeView,
  onSelectView,
  onPrefetch,
}: HeaderProps) {
  const [themeHidden, setThemeHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const next = window.scrollY;
      if (window.matchMedia('(max-width: 640px)').matches && Math.abs(next - last) > 4) setThemeHidden(next > last && next > 80);
      else if (next < 80) setThemeHidden(false);
      last = next;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <button
          type="button"
          className="site-brand"
          onClick={() => onSelectView('home')}
          aria-label="Kalanaksh Studio"
        >
          <Logo size={30} />
          <div className="site-brand__text">
            <span className="site-brand__title">Kalanaksh<span className="site-brand__suffix"> Studio</span></span>
            <span className="site-brand__sub">Gujarat Textile Studio</span>
          </div>
        </button>

        <nav className="site-nav" aria-label="Primary navigation">
          <div className={`nav-segmented nav-segmented--${activeView}`}>
            <button
              type="button"
              className={`nav-tab ${activeView === 'home' ? 'nav-tab--active' : ''}`}
              onClick={() => onSelectView('home')}
              aria-current={activeView === 'home' ? 'page' : undefined}
            >
              Archive
            </button>
            <button
              type="button"
              className={`nav-tab ${activeView === 'studio' ? 'nav-tab--active' : ''}`}
              onClick={() => onSelectView('studio')}
              onMouseEnter={() => onPrefetch?.('studio')} onFocus={() => onPrefetch?.('studio')} onTouchStart={() => onPrefetch?.('studio')}
              aria-current={activeView === 'studio' ? 'page' : undefined}
            >
              Studio
            </button>
            <button
              type="button"
              className={`nav-tab ${activeView === 'letters' ? 'nav-tab--active' : ''}`}
              onClick={() => onSelectView('letters')}
              onMouseEnter={() => onPrefetch?.('letters')} onFocus={() => onPrefetch?.('letters')} onTouchStart={() => onPrefetch?.('letters')}
              aria-current={activeView === 'letters' ? 'page' : undefined}
            >
              Post
            </button>
            <button type="button" className={`nav-tab ${activeView === 'credits' ? 'nav-tab--active' : ''}`}
              onClick={() => onSelectView('credits')}
              onMouseEnter={() => onPrefetch?.('credits')} onFocus={() => onPrefetch?.('credits')} onTouchStart={() => onPrefetch?.('credits')}
              aria-current={activeView === 'credits' ? 'page' : undefined}
            >
              Credits
            </button>
          </div>

          <button
            type="button"
            className={`theme-btn${themeHidden ? ' theme-btn--hidden' : ''}`}
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            aria-pressed={theme === 'dark'}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            {theme === 'light' ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
