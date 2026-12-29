import { DepartmentStart } from '../components/DepartmentStart';
import { Link } from '../components/Link';
import { PageIntro } from '../components/PageIntro';
import { ProductGrid } from '../components/ProductGrid';
import { DEPARTMENT_NAMES, type Department } from '../data/departments';
import { getStartPhotos } from '../data/departmentStarts';
import { countDesigns, getDepartmentProducts } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import { useCatalogue } from '../store/useCatalogue';
import styles from './DepartmentPage.module.css';

/** The designs of a department, or an honest message while there are none. */
export function DepartmentPage({ department }: { department: Department }) {
  const name = DEPARTMENT_NAMES[department];
  const catalogue = useCatalogue();
  usePageTitle(name);

  // Whether there are any designs is not known yet, so nothing is promised.
  if (!catalogue) {
    return (
      <section className={`section ${styles.empty}`}>
        <PageIntro title={name} text="" />
      </section>
    );
  }
  const products = getDepartmentProducts(catalogue.products, department);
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
  const photos = getStartPhotos(products, department);
  if (photos.length > 0) {
    return <DepartmentStart key={department} department={department} photos={photos} products={products} />;
  }
  return (
    <section className="section">
      <PageIntro title={name} text={countDesigns(products.length)} />
      <ProductGrid products={products} expectedCount={0} isFirstOnPage />
    </section>
  );
}
