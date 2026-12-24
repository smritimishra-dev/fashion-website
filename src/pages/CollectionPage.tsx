import { PageIntro } from '../components/PageIntro';
import { ProductGrid } from '../components/ProductGrid';
import { getCollection } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';

export function CollectionPage() {
  usePageTitle('Explore Designs');
  const products = getCollection('explore');

  return (
    <section className="section">
      <PageIntro title="Explore Designs" text={`${products.length} designs for weddings, festivals and parties`} />
      <ProductGrid products={products} isFirstOnPage />
    </section>
  );
}
