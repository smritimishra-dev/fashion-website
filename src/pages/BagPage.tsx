import { useState } from 'react';
import { Link } from '../components/Link';
import { ProductPhoto } from '../components/ProductPhoto';
import { QuantityPicker } from '../components/QuantityPicker';
import { NOT_SAVED, useToast } from '../components/Toast';
import { formatPrice, getProductPath } from '../data/products';
import { useKeepFocus } from '../hooks/useKeepFocus';
import { usePageTitle } from '../hooks/usePageTitle';
import { bag, changeQuantity, priceLines, removeLine } from '../store/bag';
import type { BagLine } from '../store/bagLine';
import { useSavedValue } from '../store/useSavedValue';
import { changeSmoothly } from '../utils/changeSmoothly';
import styles from './BagPage.module.css';
import { MessagePage } from './MessagePage';

export function BagPage() {
  usePageTitle('Shopping Bag');
  const savedLines = useSavedValue(bag);
  const showToast = useToast();

  const lines = priceLines(savedLines);
  const total = lines.reduce((sum, line) => sum + line.total, 0);
  useKeepFocus(lines.length);

  function save(newLines: readonly BagLine[]) {
    if (!bag.save(newLines)) showToast(NOT_SAVED);
  }

  if (lines.length === 0) {
    return <MessagePage title="Your bag is empty" text="Choose a design and a size to add it here." />;
  }
  return (
    <section className={`section ${styles.page}`}>
      <h1>Shopping Bag</h1>
      <div className={styles.columns}>
        <ul className={styles.lines}>
          {lines.map((line) => (
            <li
              key={`${line.id}/${line.size}`}
              className={styles.line}
              style={{ viewTransitionName: `bag-${line.id}-${line.size}` }}
            >
              <div className={styles.photo}>
                <ProductPhoto product={line.product} isDecorative isPriority />
              </div>
              <div className={styles.text}>
                <h2>
                  <Link to={getProductPath(line.product)} className="line-link">{line.product.name}</Link>
                </h2>
                <p>
                  {line.product.colour}, size {line.size}
                </p>
                <p>{formatPrice(line.product.price)}</p>
                <div className={styles.controls}>
                  <QuantityPicker
                    quantity={line.quantity}
                    label={`Quantity of ${line.product.name}, ${line.product.colour}, size ${line.size}`}
                    onChange={(quantity) =>
                      save(changeQuantity(bag.get(), { id: line.id, size: line.size, quantity }))
                    }
                  />
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`Remove ${line.product.name}, ${line.product.colour}, size ${line.size}`}
                    onClick={() => changeSmoothly(() => save(removeLine(bag.get(), line)))}
                  >
                    Remove
                  </button>
                </div>
              </div>
              <p className={styles.lineTotal}>{formatPrice(line.total)}</p>
            </li>
          ))}
        </ul>
        <OrderSummary total={total} />
      </div>
    </section>
  );
}

function OrderSummary({ total }: { total: number }) {
  const [isDemoNoteOpen, setIsDemoNoteOpen] = useState(false);

  return (
    <div className={styles.summary}>
      <dl>
        <div>
          <dt>Shipping</dt>
          <dd>Complimentary</dd>
        </div>
        <div className={styles.total}>
          <dt>Total</dt>
          <dd>{formatPrice(total)}</dd>
        </div>
      </dl>
      <button type="button" className="button" onClick={() => setIsDemoNoteOpen(true)}>
        Checkout
      </button>
      <p role="status" className={styles.note}>
        {isDemoNoteOpen
          ? 'Checkout is a demo. Nothing was ordered or paid, and your bag is unchanged.'
          : 'Demo store: no payment is taken.'}
      </p>
    </div>
  );
}
