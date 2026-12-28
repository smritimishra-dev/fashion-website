import { PageIntro } from '../components/PageIntro';
import { ProductGrid } from '../components/ProductGrid';
import { PRODUCTS, getCollection } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import { useCatalogue } from '../store/useCatalogue';

export function NewInPage() {
  usePageTitle('New In');
  const catalogue = useCatalogue();
  const products = catalogue && getCollection(catalogue.products, 'new-in');

  return (
    <section className="section">
      <PageIntro title="New In" text={products?.length === 0 ? 'Nothing new at the moment' : 'Our newest arrivals'} />
      <ProductGrid
        products={products}
        expectedCount={getCollection(PRODUCTS, 'new-in').length}
        isFirstOnPage
      />
    </section>
  );
}
