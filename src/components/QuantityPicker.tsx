import { MAX_QUANTITY } from '../store/bagLine';
import styles from './QuantityPicker.module.css';

interface QuantityPickerProps {
  quantity: number;
  /** Names the product for screen readers when a page has several pickers. */
  label: string;
  onChange: (quantity: number) => void;
}

export function QuantityPicker({ quantity, label, onChange }: QuantityPickerProps) {
  return (
    <div className={styles.picker} role="group" aria-label={label}>
      <button type="button" aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => onChange(quantity - 1)}>
        −
      </button>
      <output>{quantity}</output>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={quantity >= MAX_QUANTITY}
        onClick={() => onChange(quantity + 1)}
      >
        +
      </button>
    </div>
  );
}
