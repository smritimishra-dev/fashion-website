import { type CSSProperties, useState } from 'react';
import { type Product, SIZES, type Size } from '../data/products';
import { addLine } from '../store/addLine';
import { bag } from '../store/bag';
import { DEFAULT_SIZE } from '../store/bagLine';
import styles from './BuyBox.module.css';
import { QuantityPicker } from './QuantityPicker';
import { NOT_SAVED, useToast } from './Toast';
import { WishlistButton } from './WishlistButton';

/** Size, quantity and the two things a visitor can do with a design. */
export function BuyBox({ product }: { product: Product }) {
  const [size, setSize] = useState<Size>(DEFAULT_SIZE);
  const [quantity, setQuantity] = useState(1);
  const showToast = useToast();

  function addToBag() {
    const isSaved = bag.save(addLine(bag.get(), { id: product.id, size, quantity }));
    showToast(
      isSaved
        ? { text: `Added to bag: ${product.name}, size ${size}`, link: { to: '/bag', label: 'View bag' } }
        : NOT_SAVED,
    );
  }

  return (
    <>
      <fieldset className={styles.sizes}>
        <legend>Size</legend>
        <div className={styles.options}>
          <span className={styles.chosen} style={{ '--index': SIZES.indexOf(size) } as CSSProperties} />
          {SIZES.map((option) => (
            <label key={option}>
              <input
                type="radio"
                name="size"
                value={option}
                checked={option === size}
                onChange={() => setSize(option)}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className={styles.actions}>
        <QuantityPicker quantity={quantity} label="Quantity" onChange={setQuantity} />
        <button type="button" className={`button ${styles.add}`} onClick={addToBag}>
          Add size {size} to bag
        </button>
      </div>
      <WishlistButton product={product} hasText />
    </>
  );
}
