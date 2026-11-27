export type Theme = 'light' | 'dark';
export type View = 'studio' | 'credits';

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
        <div className="site-brand">
          <h1 className="site-brand__title">Taana Baana</h1>
          <span className="site-brand__subtitle">
            Seamless pattern studio inspired by Gujarat&apos;s textile crafts
          </span>
        </div>

        <nav className="site-nav" aria-label="Primary">
          <button
            type="button"
            className={`btn ${activeView === 'studio' ? 'btn--active' : ''}`}
            onClick={() => onSelectView('studio')}
            aria-current={activeView === 'studio' ? 'page' : undefined}
          >
            Studio
          </button>
          <button
            type="button"
            className={`btn ${activeView === 'credits' ? 'btn--active' : ''}`}
            onClick={() => onSelectView('credits')}
            aria-current={activeView === 'credits' ? 'page' : undefined}
          >
            Credits
          </button>
          <button
            type="button"
            className="btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
          >
            {theme === 'light' ? 'Dark theme' : 'Light theme'}
          </button>
        </nav>
      </div>
    </header>
  );
}
