import { Link } from '../components/Link';
import { PageIntro } from '../components/PageIntro';
import { ProductGrid } from '../components/ProductGrid';
import { DEPARTMENT_NAMES, type Department } from '../data/departments';
import { getDepartmentProducts } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './DepartmentPage.module.css';

/** The designs of a department, or an honest message while there are none. */
export function DepartmentPage({ department }: { department: Department }) {
  const name = DEPARTMENT_NAMES[department];
  const products = getDepartmentProducts(department);
  usePageTitle(name);

  if (products.length === 0) {
    return (
      <section className={`section ${styles.empty}`}>
        <PageIntro
          title={name}
          text="The first pieces are being prepared, so there is nothing to buy here yet. In a styling appointment we can talk about your outfit."
        />
        <Link to="/book" className="button">
          Book an appointment
        </Link>
        <Link to="/couture" className="text-link">
          View couture
        </Link>
      </section>
    );
  }
  return (
    <section className="section">
      <PageIntro title={name} text={products.length === 1 ? '1 design' : `${products.length} designs`} />
      <ProductGrid products={products} isFirstOnPage />
    </section>
  );
}
