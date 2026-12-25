import { useParams } from 'react-router';
import { NavLink } from '../components/Link';
import { PageIntro } from '../components/PageIntro';
import { ProductGrid } from '../components/ProductGrid';
import {
  COUTURE_TYPES,
  COUTURE_TYPE_NAMES,
  type Product,
  getCouturePath,
  getDepartmentProducts,
  getProductsOfType,
} from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './CouturePage.module.css';
import { NotFoundPage } from './NotFoundPage';

/** All couture, or only the type in the address. */
export function CouturePage() {
  const { type: typeInPath } = useParams();
  if (!typeInPath) return <CoutureList title="Couture" products={getDepartmentProducts('couture')} />;

  const type = COUTURE_TYPES.find((known) => known === typeInPath);
  if (!type) return <NotFoundPage />;
  return <CoutureList title={COUTURE_TYPE_NAMES[type]} products={getProductsOfType(type)} />;
}

function CoutureList({ title, products }: { title: string; products: readonly Product[] }) {
  usePageTitle(title);

  return (
    <section className="section">
      <PageIntro title={title} text={`${products.length} designs`} />
      <nav className={styles.types} aria-label="Couture by type">
        <NavLink to={getCouturePath()} className="line-link" end>
          All
        </NavLink>
        {COUTURE_TYPES.map((type) => (
          <NavLink key={type} to={getCouturePath(type)} className="line-link">
            {COUTURE_TYPE_NAMES[type]}
          </NavLink>
        ))}
      </nav>
      <ProductGrid products={products} isFirstOnPage />
    </section>
  );
}
