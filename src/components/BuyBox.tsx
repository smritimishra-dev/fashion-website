import { useState } from 'react';
import { ONE_SIZE, type Product, type StockSize, getDepartment, getSizes } from '../data/products';
import { type ShopCatalogue, isSizeSoldOut, isSoldOut } from '../data/shopCatalogue';
import { addLine } from '../store/addLine';
import { bag } from '../store/bag';
import { describeSize } from '../store/bagLine';
import { useSavedValue } from '../store/useSavedValue';
import { getSelectedSize, yourSize } from '../store/yourSize';
import styles from './BuyBox.module.css';
import { QuantityPicker } from './QuantityPicker';
import { SizeFinder } from './SizeFinder';
import { SizeOptions } from './SizeOptions';
import { NOT_SAVED, useToast } from './Toast';

interface BuyBoxProps {
  product: Product;
  catalogue: ShopCatalogue;
}

function getButtonText(size: StockSize | null, canBuy: boolean): string {
  if (!canBuy) return 'Sold out';
  if (!size) return 'Choose a size';
  return size === ONE_SIZE ? 'Add to bag' : `Add size ${size} to bag`;
}

/** Size, quantity and the button. */
export function BuyBox({ product, catalogue }: BuyBoxProps) {
  const savedSize = useSavedValue(yourSize);
  /** Null until the visitor chooses a size here. */
  const [wantedSize, setWantedSize] = useState<StockSize | null>(null);
  const sizes = getSizes(getDepartment(product));
  const size = getSelectedSize(catalogue, product, wantedSize, savedSize);
  const isYourSizeSoldOut = savedSize !== null && isSizeSoldOut(catalogue, product, savedSize);
  const canBuy = !isSoldOut(catalogue, product);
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
        <div className={styles.sizes}>
          <SizeFinder
            className={`text-link ${styles.finder}`}
            isSoldOut={(option) => isSizeSoldOut(catalogue, product, option)}
            onChoose={setWantedSize}
          />
          <SizeOptions
            name="size"
            legend="Size"
            sizes={sizes}
            value={size}
            isSoldOut={(option) => isSizeSoldOut(catalogue, product, option)}
            onChange={setWantedSize}
          />
          {isYourSizeSoldOut && <p className={styles.note}>Your size {savedSize} is sold out in this design.</p>}
        </div>
      )}
      <div className={styles.actions}>
        {canBuy && <QuantityPicker quantity={quantity} label="Quantity" onChange={setQuantity} />}
        <button type="button" className={`button ${styles.add}`} disabled={!size} onClick={addToBag}>
          {getButtonText(size, canBuy)}
        </button>
      </div>
    </>
  );
}
