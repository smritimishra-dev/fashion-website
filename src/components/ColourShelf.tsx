import { type CSSProperties, useState } from 'react';
import { type Product, getProduct, getProductPath } from '../data/products';
import styles from './ColourShelf.module.css';
import { Link } from './Link';
import { Price } from './Price';
import { ProductPhoto } from './ProductPhoto';

/** From light to dark along the colour circle. "focus" is where the garment is in the photo, from the left. */
const SHELF = [
  { id: 'golden-tissue-anarkali', focus: '56%' },
  { id: 'indo-western-lehenga', focus: '22%' },
  { id: 'plazzo-anarkali', focus: '50%' },
  { id: 'floral-lehenga-red', focus: '46%' },
  { id: 'kurti-sharara', focus: '92%' },
  { id: 'indo-western-ensemble', focus: '50%' },
  { id: 'floral-lehenga-lavender', focus: '50%' },
  { id: 'flow-light-blue', focus: '48%' },
  { id: 'indo-western-set', focus: '42%' },
  { id: 'lehenga-choli', focus: '54%' },
  { id: 'black-printed-anarkali', focus: '50%' },
] as const;

const FIRST_OPEN = 'floral-lehenga-lavender';
const SECOND_CHOICE = 'indo-western-ensemble';

interface ColourShelfProps {
  products: readonly Product[];
  /** The design that the visitor already looks at. */
  exceptId?: string;
}

/** Designs side by side like fabrics on a shelf. The one in use opens and shows its full photo. */
export function ColourShelf({ products, exceptId }: ColourShelfProps) {
  const items = SHELF.flatMap(({ id, focus }) => {
    const product = getProduct(products, id);
    return product && id !== exceptId ? [{ id, focus, product }] : [];
  });
  const [openId, setOpenId] = useState<string | undefined>(
    () => [FIRST_OPEN, SECOND_CHOICE].find((id) => items.some((item) => item.id === id)) ?? items[0]?.id,
  );

  return (
    <ul className={styles.shelf}>
      {items.map(({ id, focus, product }) => (
        <li key={id} data-open={id === openId} style={{ '--focus': focus } as CSSProperties}>
          <Link to={getProductPath(product)} onPointerEnter={() => setOpenId(id)} onFocus={() => setOpenId(id)}>
            <div className={styles.photo}>
              <ProductPhoto product={product} isDecorative />
            </div>
            <div className={styles.text}>
              <p className={styles.colour}>{product.colour}</p>
              <div className={styles.more}>
                <p>{product.name}</p>
                <p className={styles.price}>
                  <Price product={product} />
                </p>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
