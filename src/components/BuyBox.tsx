import { type CSSProperties, useState } from 'react';
import { ONE_SIZE, type Product, type StockSize, getDepartment, getSizes } from '../data/products';
import { type ShopCatalogue, chooseSize, isSizeSoldOut } from '../data/shopCatalogue';
import { addLine } from '../store/addLine';
import { bag } from '../store/bag';
import { DEFAULT_SIZE, describeSize } from '../store/bagLine';
import styles from './BuyBox.module.css';
import { QuantityPicker } from './QuantityPicker';
import { NOT_SAVED, useToast } from './Toast';

interface BuyBoxProps {
  product: Product;
  catalogue: ShopCatalogue;
}

/** Size, quantity and the button. */
export function BuyBox({ product, catalogue }: BuyBoxProps) {
  const [wantedSize, setWantedSize] = useState<StockSize>(DEFAULT_SIZE);
  const sizes = getSizes(getDepartment(product));
  const size = chooseSize(catalogue, product, wantedSize);
  const [quantity, setQuantity] = useState(1);
  const showToast = useToast();

  function addToBag() {
    if (!size) return;
    const isSaved = bag.save(addLine(bag.get(), { id: product.id, size, quantity }));
    showToast(
      isSaved
        ? { text: `Added to bag: ${product.name}, ${describeSize(size)}`, link: { to: '/bag', label: 'View bag' } }
        : NOT_SAVED,
    );
  }

  return (
    <>
      {sizes.includes(ONE_SIZE) ? (
        <p>{ONE_SIZE}</p>
      ) : (
        <fieldset className={styles.sizes}>
          <legend>Size</legend>
          <div className={styles.options}>
            {size && <span className={styles.chosen} style={{ '--index': sizes.indexOf(size) } as CSSProperties} />}
            {sizes.map((option) => {
              const isSoldOut = isSizeSoldOut(catalogue, product, option);
              return (
                <label key={option}>
                  <input
                    type="radio"
                    name="size"
                    value={option}
                    checked={option === size}
                    disabled={isSoldOut}
                    onChange={() => setWantedSize(option)}
                  />
                  <span>
                    {option}
                    {isSoldOut && <small> Sold out</small>}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}
      <div className={styles.actions}>
        {size && <QuantityPicker quantity={quantity} label="Quantity" onChange={setQuantity} />}
        <button type="button" className={`button ${styles.add}`} disabled={!size} onClick={addToBag}>
          {size ? (size === ONE_SIZE ? 'Add to bag' : `Add size ${size} to bag`) : 'Sold out'}
        </button>
      </div>
    </>
  );
}
