import { Logo } from './Logo';

export type Theme = 'light' | 'dark';
export type View = 'home' | 'studio' | 'credits';

interface HeaderProps {
  theme: Theme;
  onToggleTheme: () => void;
  activeView: View;
  onSelectView: (view: View) => void;
}

export function Header({
  theme,
  onToggleTheme,
  activeView,
  onSelectView,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <button
          type="button"
          className="site-brand"
          onClick={() => onSelectView('home')}
          aria-label="Taana Baana home"
        >
          <Logo size={30} />
          <div className="site-brand__text">
            <span className="site-brand__title">Taana Baana</span>
            <span className="site-brand__sub">Gujarat Textile Studio</span>
          </div>
        </button>

        <nav className="site-nav" aria-label="Primary navigation">
          <div className="nav-segmented" role="tablist">
            <button
              type="button"
              role="tab"
              className={`nav-tab ${activeView === 'home' ? 'nav-tab--active' : ''}`}
              onClick={() => onSelectView('home')}
              aria-selected={activeView === 'home'}
            >
              Archive
            </button>
            <button
              type="button"
              role="tab"
              className={`nav-tab ${activeView === 'studio' ? 'nav-tab--active' : ''}`}
              onClick={() => onSelectView('studio')}
              aria-selected={activeView === 'studio'}
            >
              Studio
            </button>
            <button
              type="button"
              role="tab"
              className={`nav-tab ${activeView === 'credits' ? 'nav-tab--active' : ''}`}
              onClick={() => onSelectView('credits')}
              aria-selected={activeView === 'credits'}
            >
              Credits
            </button>
          </div>

          <button
            type="button"
            className="theme-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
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
