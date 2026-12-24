import type { Product } from '../data/products';
import { useSavedList } from '../store/useSavedList';
import { toggleItem, wishlist } from '../store/wishlist';
import { Icon } from './Icon';
import { NOT_SAVED, useToast } from './Toast';
import styles from './WishlistButton.module.css';

export function WishlistButton({ product }: { product: Product }) {
  const items = useSavedList(wishlist);
  const showToast = useToast();
  const isSaved = items.some((item) => item.id === product.id);

  function toggle() {
    if (!wishlist.save(toggleItem(items, product.id))) showToast(NOT_SAVED);
  }

  return (
    <button
      type="button"
      className={styles.button}
      aria-pressed={isSaved}
      aria-label={`Wishlist: ${product.name}, ${product.colour}`}
      onClick={toggle}
    >
      <Icon name="heart" />
    </button>
  );
}
