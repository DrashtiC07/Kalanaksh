import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { CreditsView } from './components/CreditsView';
import { Footer } from './components/Footer';
import { Header, type Theme, type View } from './components/Header';
import { HomeView } from './components/HomeView';

const StudioLayout = lazy(() => import('./components/StudioLayout'));

export function App() {
  const [theme, setTheme] = useState<Theme>('light');
  const [activeView, setActiveView] = useState<View>('home');
  const [selectedStyleId, setSelectedStyleId] = useState<string>('bandhani');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#0E0B09' : '#F4EDE0');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const openStudio = useCallback((styleId = 'bandhani') => {
    setSelectedStyleId(styleId);
    setActiveView('studio');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleSelectView = useCallback((view: View) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>

      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        activeView={activeView}
        onSelectView={handleSelectView}
      />

      <main id="main-content" className="page-main">
        {activeView === 'home' && (
          <HomeView onOpenStudio={openStudio} onNavigate={handleSelectView} />
        )}
        {activeView === 'studio' && (
          <Suspense
            fallback={
              <div className="studio-skeleton" role="status" aria-label="Loading studio">
                <div className="studio-skeleton__panel" />
                <div className="studio-skeleton__canvas" />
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

      <Footer onOpenStudio={openStudio} onNavigate={handleSelectView} />
    </>
  );
}

export default App;
