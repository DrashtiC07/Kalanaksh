import { Suspense, lazy, useEffect, useState } from 'react';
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
      meta.setAttribute('content', theme === 'dark' ? '#0e1118' : '#f7f7fa');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const openStudio = (styleId = 'bandhani') => {
    setSelectedStyleId(styleId);
    setActiveView('studio');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectView = (view: View) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'instant' });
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
                <div className="panel" style={{ minHeight: '420px' }}>Loading studio…</div>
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

      <Footer />
    </>
  );
}

export default App;
