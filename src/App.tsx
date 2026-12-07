import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { Footer } from './components/Footer';
import { Header, type Theme, type View } from './components/Header';
import { HomeView } from './components/HomeView';
import { craftCollection, loadCraft } from './components/craftCatalog';
import { updatePageMetadata } from './siteMetadata';

const loadStudio = () => import('./components/StudioLayout');
const StudioLayout = lazy(loadStudio);
const preloadStudio = (styleId: string) => {
  void loadStudio().catch(() => {});
  void loadCraft(styleId).catch(() => {});
};
const CreditsView = lazy(() => import('./components/CreditsView').then((module) => ({ default: module.CreditsView }))); 

class StudioLoadBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="panel studio-load">
        <p role="alert">Studio could not load.</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>Reload page</button>
      </div>
    );
  }
}

export function App() {
  const [theme, setTheme] = useState<Theme>('light');
  const initialCraft = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('craft');
  const sharedCraft = craftCollection.some((craft) => craft.id === initialCraft) ? initialCraft : null;
  const [activeView, setActiveView] = useState<View>(() => {
    const path = window.location.pathname.replace(/\/+$/, '').split('/').pop();
    return path === 'credits' ? 'credits' : path === 'studio' || sharedCraft ? 'studio' : 'home';
  });
  const [selectedStyleId, setSelectedStyleId] = useState<string>(() => sharedCraft ?? 'bandhani');

  const navigate = (view: View) => {
    const url = new URL(window.location.href);
    url.pathname = `${import.meta.env.BASE_URL}${view === 'home' ? '' : `${view}/`}`;
    if (view !== 'studio') { url.searchParams.delete('craft'); url.searchParams.delete('params'); url.searchParams.delete('palette'); }
    window.history.pushState(null, '', url);
    setActiveView(view);
  };
  useEffect(() => { updatePageMetadata(activeView); }, [activeView]);
  useEffect(() => {
    const onPopState = () => {
      const part = window.location.pathname.replace(/\/+$/, '').split('/').pop();
      const craft = new URLSearchParams(window.location.search).get('craft');
      if (craft && craftCollection.some((item) => item.id === craft)) setSelectedStyleId(craft);
      setActiveView(part === 'credits' ? 'credits' : part === 'studio' || craft ? 'studio' : 'home');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const mainRef = useRef<HTMLElement>(null);
  const previousView = useRef(activeView);

  useEffect(() => {
    if (previousView.current !== activeView) mainRef.current?.focus({ preventScroll: true });
    previousView.current = activeView;
  }, [activeView]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(() => preloadStudio('bandhani'), { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => preloadStudio('bandhani'), 1500);
    return () => clearTimeout(id);
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const openStudio = (styleId = 'bandhani') => {
    preloadStudio(styleId);
    setSelectedStyleId(styleId);
    navigate('studio');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSelectView = (view: View) => {
    if (view === 'studio') preloadStudio(selectedStyleId);
    navigate(view);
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

      <main id="main-content" className={activeView === 'credits' ? 'page-main page-main--credits' : 'page-main'} ref={mainRef} tabIndex={-1}>
        {activeView === 'home' && (
          <HomeView onOpenStudio={openStudio} />
        )}
        {activeView === 'studio' && (
          <StudioLoadBoundary>
            <Suspense
              fallback={
                <div className="panel studio-load" role="status">
                  Loading studioâ€¦
                </div>
              }
            >
              <StudioLayout
                key={selectedStyleId}
                initialStyleId={selectedStyleId}
              />
            </Suspense>
          </StudioLoadBoundary>
        )}
        {activeView === 'credits' && <Suspense fallback={<div className="panel studio-load" role="status">Loading credits...</div>}><CreditsView /></Suspense>}
      </main>

      <Footer />
    </>
  );
}

export default App;

