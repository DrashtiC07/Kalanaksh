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
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}
        >
          <Logo size={28} />
          <span className="site-brand__title">Taana Baana</span>
        </button>

        <nav className="site-nav" aria-label="Primary">
          <button
            type="button"
            className={`nav-link ${activeView === 'home' ? 'nav-link--active' : ''}`}
            onClick={() => onSelectView('home')}
            aria-current={activeView === 'home' ? 'page' : undefined}
          >
            Home
          </button>
          <button
            type="button"
            className={`nav-link ${activeView === 'studio' ? 'nav-link--active' : ''}`}
            onClick={() => onSelectView('studio')}
            aria-current={activeView === 'studio' ? 'page' : undefined}
          >
            Studio
          </button>
          <button
            type="button"
            className={`nav-link ${activeView === 'credits' ? 'nav-link--active' : ''}`}
            onClick={() => onSelectView('credits')}
            aria-current={activeView === 'credits' ? 'page' : undefined}
          >
            Credits
          </button>
          <button
            type="button"
            className="btn btn--sm"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            {theme === 'light' ? 'Dark theme' : 'Light theme'}
          </button>
          <button
            type="button"
            className="btn btn--dark btn--sm"
            onClick={() => onSelectView('studio')}
          >
            Open the studio
          </button>
        </nav>
      </div>
    </header>
  );
}
