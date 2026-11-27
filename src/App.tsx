import { useEffect, useState } from 'react';
import { Header, type Theme, type View } from './components/Header';
import { StudioLayout } from './components/StudioLayout';

export function App() {
  const [theme, setTheme] = useState<Theme>('light');
  const [activeView, setActiveView] = useState<View>('studio');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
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

      <main id="main-content" className="studio-main">
        {activeView === 'studio' ? (
          <StudioLayout />
        ) : (
          <section className="panel" aria-label="Credits">
            <h2 className="panel__heading">Credits</h2>
            <p className="placeholder-box">
              Community acknowledgements, GI registry links, and artisan
              support resources will be built in Phase 5.
            </p>
          </section>
        )}
      </main>
    </>
  );
}

export default App;
