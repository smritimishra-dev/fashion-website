import { Navigate, createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { INFO_CONTENT } from './data/infoPages';
import { INFO_PAGES } from './data/navigation';
import { AccountPage } from './pages/AccountPage';
import { BagPage } from './pages/BagPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { CouturePage } from './pages/CouturePage';
import { DepartmentPage } from './pages/DepartmentPage';
import { ErrorPage } from './pages/ErrorPage';
import { HomePage } from './pages/HomePage';
import { InfoPage } from './pages/InfoPage';
import { MessagePage } from './pages/MessagePage';
import { NewInPage } from './pages/NewInPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductPage } from './pages/ProductPage';
import { SearchPage } from './pages/SearchPage';
import { SignaturePage } from './pages/SignaturePage';
import { WishlistPage } from './pages/WishlistPage';

export const router = createBrowserRouter([
  {
    // Loaded only when somebody opens it, so visitors of the shop never download it.
    path: '/admin/*',
    lazy: () => import('./admin/adminRoute').then(({ loadAdminRoute }) => loadAdminRoute()),
    hydrateFallbackElement: <p className="section">Loading…</p>,
    errorElement: <ErrorPage />,
  },
  {
    element: <Layout />,
    children: [
      {
        // Keeps the header and footer when a page fails.
        errorElement: <ErrorPage />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/couture/:type?', element: <CouturePage /> },
          { path: '/jewellery', element: <DepartmentPage department="jewellery" /> },
          { path: '/accessories', element: <DepartmentPage department="accessories" /> },
          // The earlier address of the couture page.
          { path: '/explore', element: <Navigate to="/couture" replace /> },
          { path: '/new-in', element: <NewInPage /> },
          { path: '/signature', element: <SignaturePage /> },
          { path: '/search', element: <SearchPage /> },
          { path: '/products/:productId', element: <ProductPage /> },
          { path: '/bag', element: <BagPage /> },
          { path: '/wishlist', element: <WishlistPage /> },
          { path: '/account', element: <AccountPage /> },
          { path: '/book', element: <BookingPage /> },
          { path: '/contact', element: <ContactPage /> },
          ...INFO_PAGES.map(({ path, label }) => {
            const content = INFO_CONTENT[path];
            return {
              path,
              element: content ? (
                <InfoPage title={label} content={content} />
              ) : (
                <MessagePage title={label} text="We are still writing this page." />
              ),
            };
          }),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
