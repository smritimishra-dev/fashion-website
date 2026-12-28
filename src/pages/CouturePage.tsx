import { useParams } from 'react-router';
import { NavLink } from '../components/Link';
import { PageIntro } from '../components/PageIntro';
import { ProductGrid } from '../components/ProductGrid';
import {
  COUTURE_TYPES,
  COUTURE_TYPE_NAMES,
  type CoutureType,
  PRODUCTS,
  type Product,
  countDesigns,
  getCouturePath,
  getDepartmentProducts,
  getProductsOfType,
  readCoutureType,
} from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import { useCatalogue } from '../store/useCatalogue';
import styles from './CouturePage.module.css';
import { NotFoundPage } from './NotFoundPage';

/** All couture, or only the type in the address. */
export function CouturePage() {
  const { type: typeInPath } = useParams();
  if (!typeInPath) return <CoutureList />;

  const type = readCoutureType(typeInPath);
  return type ? <CoutureList type={type} /> : <NotFoundPage />;
}

function CoutureList({ type }: { type?: CoutureType }) {
  const title = type ? COUTURE_TYPE_NAMES[type] : 'Couture';
  usePageTitle(title);
  const choose = (products: readonly Product[]) =>
    type ? getProductsOfType(products, type) : getDepartmentProducts(products, 'couture');
  const catalogue = useCatalogue();
  const products = catalogue && choose(catalogue.products);

  return (
    <section className="section">
      <PageIntro title={title} text={products ? countDesigns(products.length) : ''} />
      <nav className={styles.types} aria-label="Couture by type">
        <NavLink to={getCouturePath()} className="line-link" end>
          All
        </NavLink>
        {COUTURE_TYPES.map((other) => (
          <NavLink key={other} to={getCouturePath(other)} className="line-link">
            {COUTURE_TYPE_NAMES[other]}
          </NavLink>
        ))}
      </nav>
      <ProductGrid products={products} expectedCount={choose(PRODUCTS).length} isFirstOnPage />
    </section>
  );
}
