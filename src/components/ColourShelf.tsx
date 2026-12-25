import { type CSSProperties, useState } from 'react';
import { Link } from 'react-router';
import { formatPrice, getProduct, getProductPath } from '../data/products';
import styles from './ColourShelf.module.css';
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

interface ColourShelfProps {
  /** The design that the visitor already looks at. */
  exceptId?: string;
  isFirstOnPage?: boolean;
}

/** Designs side by side like fabrics on a shelf. The one in use opens and shows its full photo. */
export function ColourShelf({ exceptId, isFirstOnPage = false }: ColourShelfProps) {
  const items = SHELF.filter((item) => item.id !== exceptId);
  const [openId, setOpenId] = useState<string>(FIRST_OPEN === exceptId ? 'indo-western-ensemble' : FIRST_OPEN);

  return (
    <ul className={styles.shelf}>
      {items.map(({ id, focus }) => {
        const product = getProduct(id);
        if (!product) return null;
        return (
          <li key={id} data-open={id === openId} style={{ '--focus': focus } as CSSProperties}>
            <Link to={getProductPath(product)} onPointerEnter={() => setOpenId(id)} onFocus={() => setOpenId(id)}>
              <div className={styles.photo}>
                <ProductPhoto product={product} isDecorative isPriority={isFirstOnPage} />
              </div>
              <div className={styles.text}>
                <p className={styles.colour}>{product.colour}</p>
                <div className={styles.more}>
                  <p>{product.name}</p>
                  <p className={styles.price}>{formatPrice(product.price)}</p>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
