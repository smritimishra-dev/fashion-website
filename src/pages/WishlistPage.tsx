import { ProductGrid } from '../components/ProductGrid';
import { PageIntro } from '../components/PageIntro';
import { getProduct } from '../data/products';
import { useKeepFocus } from '../hooks/useKeepFocus';
import { usePageTitle } from '../hooks/usePageTitle';
import { useSavedValue } from '../store/useSavedValue';
import { wishlist } from '../store/wishlist';
import { MessagePage } from './MessagePage';

export function WishlistPage() {
  usePageTitle('Wishlist');
  const products = useSavedValue(wishlist)
    .map((item) => getProduct(item.id))
    .filter((product) => product !== null);
  useKeepFocus(products.length);

  if (products.length === 0) {
    return <MessagePage title="Your wishlist is empty" text="Tap the heart on a design to save it here." />;
  }
  return (
    <section className="section">
      <PageIntro title="Your Wishlist" text="Saved in this browser" />
      <ProductGrid products={products} isFirstOnPage isWishlist />
    </section>
  );
}
