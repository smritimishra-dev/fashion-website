import { type ReactNode, useCallback, useEffect, useMemo, useRef } from 'react';
import { Link, NavLink, Route, Routes, ScrollRestoration, useLocation } from 'react-router';
import { BrandSymbol } from '../components/BrandSymbol';
import { ToastProvider, useToast } from '../components/Toast';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './admin.module.css';
import { AdminContext } from './adminContext';
import { LoadedContent } from './LoadedContent';
import { LoginPage } from './LoginPage';
import { AddProductPage, EditProductPage } from './ProductFormPages';
import { ProductListPage } from './ProductListPage';
import { SalePage } from './SalePage';
import type { AdminSource, Session } from './source';
import { StockPage } from './StockPage';
import { useLoad } from './useLoad';

export function AdminApp({ source }: { source: AdminSource }) {
  const loadSession = useCallback(() => source.getSession(), [source]);
  const { state, setState, retry } = useLoad<Session | null>(loadSession);
  const setSession = useCallback((session: Session | null) => setState({ status: 'ready', value: session }), [setState]);
  const context = useMemo(() => ({ source, showLogin: () => setSession(null) }), [source, setSession]);
  const session = state.status === 'ready' ? state.value : null;

  return (
    <AdminContext value={context}>
      <ToastProvider>
        {source.sample && <p className={styles.banner}>{source.sample.banner}</p>}
        <AdminHeader source={source} session={session} onSignedOut={() => setSession(null)} />
        <Main view={session?.email ?? ''}>
          <LoadedContent state={state} onRetry={retry}>
            {(loadedSession) => {
              if (!loadedSession) return <LoginPage onSignedIn={setSession} />;
              if (!loadedSession.isAdmin) return <NotAllowed email={loadedSession.email} />;
              return <AdminPages />;
            }}
          </LoadedContent>
        </Main>
        <ScrollRestoration />
      </ToastProvider>
    </AdminContext>
  );
}

function AdminPages() {
  return (
    <Routes>
      <Route index element={<ProductListPage />} />
      <Route path="new" element={<AddProductPage />} />
      <Route path="products/:productId" element={<EditProductPage />} />
      <Route path="products/:productId/stock" element={<StockPage />} />
      <Route path="sale" element={<SalePage />} />
      <Route path="*" element={<UnknownPage />} />
    </Routes>
  );
}

interface AdminHeaderProps {
  source: AdminSource;
  session: Session | null;
  onSignedOut: () => void;
}

function AdminHeader({ source, session, onSignedOut }: AdminHeaderProps) {
  const showToast = useToast();

  async function logOut() {
    try {
      await source.signOut();
      onSignedOut();
    } catch {
      showToast({ text: 'You are still logged in, because the database did not answer. Please try again.' });
    }
  }

  return (
    <header className={styles.header}>
      <Link to="/admin" className={styles.brand}>
        <BrandSymbol isDrawing={false} />
        House of Rekha <span>Admin</span>
      </Link>
      {session?.isAdmin && (
        <nav aria-label="Admin pages" className={styles.pages}>
          <NavLink to="/admin" end className="line-link">
            Products
          </NavLink>
          <NavLink to="/admin/sale" className="line-link">
            Sale
          </NavLink>
        </nav>
      )}
      {session && (
        <button type="button" className={styles.quietButton} onClick={logOut}>
          Log Out
        </button>
      )}
    </header>
  );
}

/** Moves the keyboard focus to the new content when the page or the login changes. */
function Main({ view, children }: { view: string; children: ReactNode }) {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const current = `${view} ${pathname}`;
  const previous = useRef(current);

  useEffect(() => {
    if (previous.current === current) return;
    previous.current = current;
    mainRef.current?.focus({ preventScroll: true });
  }, [current]);

  return (
    <main ref={mainRef} tabIndex={-1} className={styles.page}>
      {children}
    </main>
  );
}

function NotAllowed({ email }: { email: string }) {
  usePageTitle('No admin rights');
  return (
    <>
      <h1>No admin rights</h1>
      <p className={styles.intro}>
        You are logged in as {email}, but this account may not open the admin pages. Log out to use another account.
      </p>
    </>
  );
}

function UnknownPage() {
  usePageTitle('Page not found');
  return (
    <>
      <h1>Page not found</h1>
      <p className={styles.intro}>There is no admin page at this address.</p>
      <Link to="/admin" className="button">
        See All Products
      </Link>
    </>
  );
}
