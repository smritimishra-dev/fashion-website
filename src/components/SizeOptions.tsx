import type { CSSProperties } from 'react';
import type { StockSize } from '../data/products';
import styles from './SizeOptions.module.css';

interface SizeOptionsProps<Option extends StockSize> {
  /** Groups the options. Two rows on one page need two names. */
  name: string;
  legend: string;
  sizes: readonly Option[];
  value: Option | null;
  isSoldOut: (size: Option) => boolean;
  /** True where the row only shows a size and does not buy it. */
  canPickSoldOut?: boolean;
  onChange: (size: Option) => void;
}

/** One row of sizes, of which one can be chosen. */
export function SizeOptions<Option extends StockSize>(props: SizeOptionsProps<Option>) {
  const { name, legend, sizes, value, isSoldOut, canPickSoldOut = false, onChange } = props;
  return (
    <fieldset className={styles.sizes}>
      <legend>{legend}</legend>
      <div className={styles.options}>
        {value && <span className={styles.chosen} style={{ '--index': sizes.indexOf(value) } as CSSProperties} />}
        {sizes.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={name}
              value={option}
              checked={option === value}
              disabled={isSoldOut(option) && !canPickSoldOut}
              onChange={() => onChange(option)}
            />
            <span>
              {option}
              {isSoldOut(option) && <small> Sold out</small>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
