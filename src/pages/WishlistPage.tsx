import { ProductGrid } from '../components/ProductGrid';
import { PageIntro } from '../components/PageIntro';
import { getProduct } from '../data/products';
import { describeMissing, getShownItems } from '../data/shopCatalogue';
import { useKeepFocus } from '../hooks/useKeepFocus';
import { usePageTitle } from '../hooks/usePageTitle';
import { useCatalogue } from '../store/useCatalogue';
import { useSavedValue } from '../store/useSavedValue';
import { wishlist } from '../store/wishlist';
import { MessagePage } from './MessagePage';

export function WishlistPage() {
  usePageTitle('Wishlist');
  const catalogue = useCatalogue();
  const items = getShownItems(catalogue, useSavedValue(wishlist));
  const products = catalogue && items.flatMap((item) => getProduct(catalogue.products, item.id) ?? []);
  const missingCount = products ? items.length - products.length : 0;
  useKeepFocus(items.length);

  if (items.length === 0) {
    return <MessagePage title="Your wishlist is empty" text="Tap the heart on a design to save it here." />;
  }
  return (
    <section className="section">
      <PageIntro
        title="Your Wishlist"
        text={missingCount > 0 ? describeMissing(missingCount) : 'Saved in this browser'}
      />
      <ProductGrid products={products} expectedCount={items.length} isFirstOnPage isWishlist />
    </section>
  );
}
