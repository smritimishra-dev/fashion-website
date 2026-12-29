import { useEffect, useLayoutEffect, useRef } from 'react';
import { Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { getPathForLegacyUrl } from '../data/legacyPaths';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { catalogueStore, useCatalogue } from '../store/useCatalogue';
import { catchEarlyClicks } from '../utils/catchEarlyClicks';
import { Footer } from './Footer';
import { Header } from './Header';
import { ToastProvider } from './Toast';

const SCROLL_STORAGE_KEY = 'scroll-positions';

// A page opened from an address or a normal link starts at the top. Saved positions
// are only for Back, Forward and Reload. Without this, React Router would reuse the
// position of the last page that was opened with a full load.
function forgetScrollPositionsOnNewVisit(): void {
  const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (navigation?.type !== 'navigate') return;
  try {
    sessionStorage.removeItem(SCROLL_STORAGE_KEY);
  } catch {
    // The browser blocks storage, so nothing was saved either.
  }
}

forgetScrollPositionsOnNewVisit();

/** From another tab, another window or a locked phone. */
function askAgainOnReturn(): () => void {
  const comeBack = () => {
    if (document.visibilityState === 'visible') catalogueStore.comeBack();
  };
  document.addEventListener('visibilitychange', comeBack);
  window.addEventListener('focus', comeBack);
  return () => {
    document.removeEventListener('visibilitychange', comeBack);
    window.removeEventListener('focus', comeBack);
  };
}

export function Layout() {
  const { pathname, search } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const previousPathname = useRef(pathname);
  const isReady = useCatalogue() !== null;
  // Before the new page is painted.
  useLayoutEffect(catalogueStore.openPage, [pathname]);
  useEffect(askAgainOnReturn, []);
  useScrollReveal(mainRef, pathname, isReady);
  useEffect(catchEarlyClicks, []);

  // After a page change, keyboard and screen reader users start at the new content,
  // or at the field that the page is about.
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    const field = mainRef.current?.querySelector<HTMLElement>('[data-first-focus]');
    (field ?? mainRef.current)?.focus({ preventScroll: true });
  }, [pathname]);

  const newPath = getPathForLegacyUrl(pathname, search);
  if (newPath) return <Navigate to={newPath} replace />;

  return (
    <ToastProvider>
      <Header />
      <main ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration storageKey={SCROLL_STORAGE_KEY} />
    </ToastProvider>
  );
}
