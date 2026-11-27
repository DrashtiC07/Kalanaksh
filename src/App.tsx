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

      <Footer />
    </>
  );
}

export default App;
