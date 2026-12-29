import { PageIntro } from '../components/PageIntro';
import { ProductGrid } from '../components/ProductGrid';
import { formatIndianTime } from '../data/indianTime';
import { type Sale, describeSaleScope, getReducedProducts } from '../data/offers';
import { usePageTitle } from '../hooks/usePageTitle';
import { useCatalogue } from '../store/useCatalogue';
import { MessagePage } from './MessagePage';

function describe(sale: Sale | null): string {
  if (!sale) return 'Pieces with a reduced price';
  const what = `${sale.percent}% off ${describeSaleScope(sale)}`;
  return sale.endsAt === null ? what : `${what} until ${formatIndianTime(sale.endsAt)}, Indian time`;
}

/** Every piece with a reduced price, from the sale or with a discount of its own. */
export function SalePage() {
  const catalogue = useCatalogue();
  const sale = catalogue?.sale ?? null;
  const products = catalogue && getReducedProducts(catalogue.products, sale);
  const title = sale?.name ?? 'Sale';
  usePageTitle(title);

  if (products?.length === 0) {
    return <MessagePage title="No sale at the moment" text="All pieces have their normal price." />;
  }
  return (
    <section className="section">
      <PageIntro title={title} text={products ? describe(sale) : ''} />
      <ProductGrid products={products} expectedCount={4} isFirstOnPage />
    </section>
  );
}
