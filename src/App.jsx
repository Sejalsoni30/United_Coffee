import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from './components/layout/ErrorBoundary';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { Loader } from './components/layout/Loader';
import { FilmGrain } from './components/ui/FilmGrain';
import { StructuredData } from './components/seo/StructuredData';
import { HomePage } from './pages/HomePage';
import { FlavorPage } from './pages/FlavorPage';
import { BenefitsPage } from './pages/BenefitsPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useDeviceTier } from './hooks/useDeviceTier';
import { useLenisScroll } from './hooks/useLenisScroll';
import { hasWebGLSupport } from './components/canvas/webglSupport';
import { SEASONAL_FLAVORS, findFlavorBySlug } from './data/content';
import { stripBase, withBase } from './utils/paths';

const SharedCanvas = lazy(() =>
  import('./components/canvas/SharedCanvas').then((m) => ({
    default: m.SharedCanvas,
  }))
);

export default function App() {
  const containerRef = useRef(null);
  const [path, setPath] = useState(() => stripBase(window.location.pathname));
  const [sceneReady, setSceneReady] = useState(false);
  const [ready, setReady] = useState(false);
  const [canvasActive, setCanvasActive] = useState(false);
  const [webglSupported] = useState(() => hasWebGLSupport());

  const reducedMotion = useReducedMotion();
  const tier = useDeviceTier();

  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handleLoaderReady = useCallback(() => setReady(true), []);

  useLenisScroll({ disabled: reducedMotion });

  useEffect(() => {
    const onPopState = () => setPath(stripBase(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (nextPath) => {
      const clean = stripBase(nextPath);
      if (clean !== path) {
        window.history.pushState({}, '', withBase(clean));
        setPath(clean);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [path]
  );

  const handleTryInBrewBar = useCallback(
    (drinkId) => {
      if (path !== '/' && path !== '') {
        window.history.pushState({}, '', withBase('/'));
        setPath('/');
      }
      window.setTimeout(() => {
        if (drinkId) {
          window.dispatchEvent(
            new CustomEvent('united:select-drink', { detail: { drinkId } })
          );
        }
        document.querySelector('#brew')?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
    },
    [path]
  );

  const handleExploreProcess = useCallback(() => {
    if (path !== '/' && path !== '') {
      window.history.pushState({}, '', withBase('/'));
      setPath('/');
    }
    window.setTimeout(() => {
      document.querySelector('#process')?.scrollIntoView({ behavior: 'smooth' });
    }, 90);
  }, [path]);

  const normalizedPath = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
  const isHome = normalizedPath === '/' || normalizedPath === '';

  const renderPage = () => {
    if (isHome) {
      return (
        <HomePage
          appReady={ready}
          onSceneReady={handleSceneReady}
          webglSupported={webglSupported}
          particleScale={tier.particleScale}
          reducedMotion={reducedMotion}
          onCanvasActiveChange={setCanvasActive}
        />
      );
    }

    if (normalizedPath === '/benefits') {
      return (
        <BenefitsPage
          onNavigate={navigate}
          onExploreProcess={handleExploreProcess}
        />
      );
    }

    if (normalizedPath === '/privacy') {
      return <PrivacyPage onNavigate={navigate} />;
    }

    if (normalizedPath === '/flavors') {
      return (
        <FlavorPage
          onNavigate={navigate}
          onTryInBrewBar={handleTryInBrewBar}
        />
      );
    }

    if (normalizedPath.startsWith('/seasons/')) {
      const seasonId = normalizedPath.slice('/seasons/'.length);
      if (SEASONAL_FLAVORS.some((s) => s.id === seasonId)) {
        return (
          <FlavorPage
            seasonId={seasonId}
            onNavigate={navigate}
            onTryInBrewBar={handleTryInBrewBar}
          />
        );
      }
    }

    if (normalizedPath.startsWith('/flavors/')) {
      const slug = normalizedPath.slice('/flavors/'.length);
      if (findFlavorBySlug(slug)) {
        return (
          <FlavorPage
            slug={slug}
            onNavigate={navigate}
            onTryInBrewBar={handleTryInBrewBar}
          />
        );
      }
    }

    return <NotFoundPage onNavigate={navigate} />;
  };

  return (
    <ErrorBoundary>
      <StructuredData />
      <div
        ref={containerRef}
        className="relative min-h-screen bg-espresso text-cream"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-crema focus:px-5 focus:py-2.5 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-editorial focus:text-espresso"
        >
          Skip to main content
        </a>

        <Loader sceneReady={isHome ? sceneReady : true} onReady={handleLoaderReady} />
        <FilmGrain />
        <Navbar currentPath={normalizedPath} onNavigate={navigate} />

        {/* Single shared WebGL context for Process, Brew, and Origins views */}
        {isHome && webglSupported && (
          <ErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <SharedCanvas
                eventSource={containerRef}
                dpr={tier.dpr}
                active={canvasActive}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {renderPage()}
        <Footer currentPath={normalizedPath} onNavigate={navigate} />
      </div>
    </ErrorBoundary>
  );
}
