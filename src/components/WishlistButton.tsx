import type { Product } from '../data/products';
import { useSavedValue } from '../store/useSavedValue';
import { toggleItem, wishlist } from '../store/wishlist';
import { Icon } from './Icon';
import { NOT_SAVED, useToast } from './Toast';
import styles from './WishlistButton.module.css';

interface WishlistButtonProps {
  product: Product;
  /** Shows the state in words next to the heart. */
  hasText?: boolean;
}

export function WishlistButton({ product, hasText = false }: WishlistButtonProps) {
  const items = useSavedValue(wishlist);
  const showToast = useToast();
  const isSaved = items.some((item) => item.id === product.id);

  function toggle() {
    if (!wishlist.save(toggleItem(items, product.id))) showToast(NOT_SAVED);
  }

  if (hasText) {
    return (
      <button type="button" className={styles.textButton} data-saved={isSaved} onClick={toggle}>
        <Icon name="heart" />
        {isSaved ? 'Saved in your wishlist' : 'Save to wishlist'}
      </button>
    );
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
