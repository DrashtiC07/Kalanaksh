import { Suspense, lazy, useEffect, useState } from 'react';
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
        {activeView === 'credits' && (
          <section className="panel" aria-label="Credits">
            <h2>Credits</h2>
            <p style={{ color: 'var(--ink-secondary)' }}>
              Community acknowledgements, GI registry links, and artisan
              support resources will be built in Phase 5.
            </p>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <span>Free to use. Made with care for the crafts of Gujarat.</span>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button
            type="button"
            className="nav-link"
            onClick={() => setActiveView('credits')}
          >
            Credits
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => openStudio('bandhani')}
          >
            Studio
          </button>
        </div>
      </footer>
    </>
  );
}

export default App;
