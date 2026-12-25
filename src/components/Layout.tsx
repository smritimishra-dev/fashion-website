import { useEffect, useRef } from 'react';
import { Navigate, Outlet, ScrollRestoration, useLocation } from 'react-router';
import { getPathForLegacyUrl } from '../data/legacyPaths';
import { DesignSwitch } from './DesignSwitch';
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

export function Layout() {
  const { pathname, search } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const previousPathname = useRef(pathname);

  // After a page change, keyboard and screen reader users start at the new content.
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  const newPath = getPathForLegacyUrl(pathname, search);
  if (newPath) return <Navigate to={newPath} replace />;

  return (
    <ToastProvider>
      <DesignSwitch />
      <Header />
      <main ref={mainRef} tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration storageKey={SCROLL_STORAGE_KEY} />
    </ToastProvider>
  );
}
