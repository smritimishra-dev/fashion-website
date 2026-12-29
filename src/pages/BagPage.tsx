import { useEffect, useState } from 'react';
import { Link } from '../components/Link';
import { Price } from '../components/Price';
import { ProductPhoto } from '../components/ProductPhoto';
import { QuantityPicker } from '../components/QuantityPicker';
import { NOT_SAVED, useToast } from '../components/Toast';
import { formatPrice, getProductPath } from '../data/products';
import { describeMissing, getShownItems } from '../data/shopCatalogue';
import { useKeepFocus } from '../hooks/useKeepFocus';
import { usePageTitle } from '../hooks/usePageTitle';
import { bag, changeQuantity, countPieces, priceLines, removeLine } from '../store/bag';
import { type BagLine, describeSize } from '../store/bagLine';
import { catalogueStore, useCatalogue } from '../store/useCatalogue';
import { useSavedValue } from '../store/useSavedValue';
import { changeSmoothly } from '../utils/changeSmoothly';
import styles from './BagPage.module.css';
import { MessagePage } from './MessagePage';

export function BagPage() {
  usePageTitle('Shopping Bag');
  const catalogue = useCatalogue();
  const savedLines = getShownItems(catalogue, useSavedValue(bag));
  const showToast = useToast();
  useEffect(() => catalogueStore.showLateAnswerAtOnce(), []);

  const lines = catalogue ? priceLines(catalogue, savedLines) : [];
  const missingCount = countPieces(savedLines) - countPieces(lines);
  const total = lines.reduce((sum, line) => sum + line.total, 0);
  useKeepFocus(savedLines.length);

  function save(newLines: readonly BagLine[]) {
    if (!bag.save(newLines)) showToast(NOT_SAVED);
  }

  if (savedLines.length === 0) {
    return <MessagePage title="Your bag is empty" text="Choose a design and a size to add it here." />;
  }
  if (!catalogue) {
    return (
      <section className={`section ${styles.page}`}>
        <h1>Shopping Bag</h1>
        <p className="visually-hidden">Loading your bag</p>
        <ul className={styles.lines} aria-hidden="true">
          {savedLines.map((line) => (
            <li key={`${line.id}/${line.size}`} className={styles.line}>
              <div className={styles.photo} />
            </li>
          ))}
        </ul>
      </section>
    );
  }
  if (lines.length === 0) {
    return <MessagePage title="Shopping Bag" text={describeMissing(missingCount)} />;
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
              style={{ viewTransitionName: `bag-${line.id}-${line.size.replace(' ', '-')}` }}
            >
              <div className={styles.photo}>
                <ProductPhoto product={line.product} isDecorative isPriority />
              </div>
              <div className={styles.text}>
                <h2>
                  <Link to={getProductPath(line.product)} className="line-link">{line.product.name}</Link>
                </h2>
                <p>
                  {line.product.colour}, {describeSize(line.shownSize)}
                </p>
                <p>
                  <Price product={line.product} />
                </p>
                {line.isSoldOut && <p className={styles.soldOut}>Sold out. It is not part of the total.</p>}
                <div className={styles.controls}>
                  {!line.isSoldOut && (
                    <QuantityPicker
                      quantity={line.quantity}
                      label={`Quantity of ${line.product.name}, ${line.product.colour}, ${describeSize(line.shownSize)}`}
                      onChange={(quantity) =>
                        save(changeQuantity(bag.get(), { id: line.id, size: line.size, quantity }))
                      }
                    />
                  )}
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`Remove ${line.product.name}, ${line.product.colour}, ${describeSize(line.shownSize)}`}
                    onClick={() => changeSmoothly(() => save(removeLine(bag.get(), line)))}
                  >
                    Remove
                  </button>
                </div>
              </div>
              {!line.isSoldOut && <p className={styles.lineTotal}>{formatPrice(line.total)}</p>}
            </li>
          ))}
          {missingCount > 0 && <li>{describeMissing(missingCount)}</li>}
        </ul>
        <OrderSummary total={total} isSoldOut={lines.every((line) => line.isSoldOut)} />
      </div>
    </section>
  );
}

function OrderSummary({ total, isSoldOut }: { total: number; isSoldOut: boolean }) {
  const [isDemoNoteOpen, setIsDemoNoteOpen] = useState(false);
  const demoNote = isDemoNoteOpen
    ? 'Checkout is a demo. Nothing was ordered or paid, and your bag is unchanged.'
    : 'Demo store: no payment is taken.';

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
      <button type="button" className="button" disabled={isSoldOut} onClick={() => setIsDemoNoteOpen(true)}>
        Checkout
      </button>
      <p role="status" className={styles.note}>
        {isSoldOut ? 'Everything in your bag is sold out.' : demoNote}
      </p>
    </div>
  );
}
