import { Suspense, lazy, useEffect, useState } from 'react';
import { CreditsView } from './components/CreditsView';
import { Header, type Theme, type View } from './components/Header';
import { HomeView } from './components/HomeView';

const StudioLayout = lazy(() => import('./components/StudioLayout'));

export function App() {
  const [theme, setTheme] = useState<Theme>('light');
  const [activeView, setActiveView] = useState<View>('home');
  const [selectedStyleId, setSelectedStyleId] = useState<string>('bandhani');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const openStudio = (styleId = 'bandhani') => {
    setSelectedStyleId(styleId);
    setActiveView('studio');
  };

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        activeView={activeView}
        onSelectView={setActiveView}
      />

      <main id="main-content" className="page-main">
        {activeView === 'home' && (
          <HomeView onOpenStudio={openStudio} onNavigate={setActiveView} />
        )}
        {activeView === 'studio' && (
          <Suspense
            fallback={
              <div className="panel" role="status">
                Loading studio…
              </div>
            }
          >
            <StudioLayout
              key={selectedStyleId}
              initialStyleId={selectedStyleId}
            />
          </Suspense>
        )}
        {activeView === 'credits' && <CreditsView />}
      </main>

      <footer className="site-footer">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          <span style={{ fontWeight: 600, color: 'var(--ink-primary)' }}>
            Taana Baana (તાણા બાણા) · Living Textile Archive of Gujarat
          </span>
          <span style={{ fontSize: '0.76rem', color: 'var(--ink-tertiary)' }}>
            Sabarmati Banks · 23.0225° N, 72.5714° E · Pure Mathematical Vector Geometry · MIT License
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            type="button"
            className="nav-link"
            onClick={() => setActiveView('home')}
          >
            Home
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => openStudio('bandhani')}
          >
            Studio
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => setActiveView('credits')}
          >
            Credits &amp; Ethics
          </button>
        </div>
      </footer>
    </>
  );
}

export default App;
