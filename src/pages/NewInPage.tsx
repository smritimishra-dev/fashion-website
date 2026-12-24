import { PageIntro } from '../components/PageIntro';
import { ProductGrid } from '../components/ProductGrid';
import { getCollection } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';

export function NewInPage() {
  usePageTitle('New In');

  return (
    <section className="section">
      <PageIntro title="New In" text="Our newest arrivals" />
      <ProductGrid products={getCollection('new-in')} isFirstOnPage />
    </section>
  );
}
