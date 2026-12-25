import { Link } from 'react-router';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './admin.module.css';

export function NotConnectedPage() {
  usePageTitle('Admin');
  return (
    <main className={styles.page}>
      <h1>Admin is not connected yet</h1>
      <p className={styles.intro}>There is no database for products and stock. The shop works without it.</p>
      <Link to="/" className="button">
        Go to the Shop
      </Link>
    </main>
  );
}
