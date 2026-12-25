import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { INFO_PAGES } from './data/navigation';
import { AccountPage } from './pages/AccountPage';
import { BagPage } from './pages/BagPage';
import { BookingPage } from './pages/BookingPage';
import { CollectionPage } from './pages/CollectionPage';
import { ContactPage } from './pages/ContactPage';
import { ErrorPage } from './pages/ErrorPage';
import { HomePage } from './pages/HomePage';
import { InfoPage } from './pages/InfoPage';
import { NewInPage } from './pages/NewInPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProductPage } from './pages/ProductPage';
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
          { path: '/explore', element: <CollectionPage /> },
          { path: '/new-in', element: <NewInPage /> },
          { path: '/signature', element: <SignaturePage /> },
          { path: '/products/:productId', element: <ProductPage /> },
          { path: '/bag', element: <BagPage /> },
          { path: '/wishlist', element: <WishlistPage /> },
          { path: '/account', element: <AccountPage /> },
          { path: '/book', element: <BookingPage /> },
          { path: '/contact', element: <ContactPage /> },
          ...INFO_PAGES.map(({ path, label }) => ({ path, element: <InfoPage title={label} /> })),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]);
