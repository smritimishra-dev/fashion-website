import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { ProductGrid } from '../components/ProductGrid';
import { ProductPhoto } from '../components/ProductPhoto';
import { QuantityPicker } from '../components/QuantityPicker';
import { NOT_SAVED, useToast } from '../components/Toast';
import { WishlistButton } from '../components/WishlistButton';
import { type Product, SIZES, type Size, formatPrice, getProduct, getRelatedProducts } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import { addLine } from '../store/addLine';
import { bag } from '../store/bag';
import { DEFAULT_SIZE } from '../store/bagLine';
import { NotFoundPage } from './NotFoundPage';
import styles from './ProductPage.module.css';

function getCollectionLabel(product: Product): string {
  if (product.signature) return 'Signature Designs';
  return product.newIn ? 'New In' : 'Explore Designs';
}

export function ProductPage() {
  // The address gives only the id. Everything shown comes from the catalogue.
  const product = getProduct(useParams().productId);
  // The key gives every product its own size and quantity choice.
  return product ? <ProductDetails key={product.id} product={product} /> : <NotFoundPage />;
}

function ProductDetails({ product }: { product: Product }) {
  usePageTitle(product.name);

  const details = [
    { label: 'Colour', value: product.colour },
    { label: 'Fabric', value: product.fabric },
    { label: 'Occasion', value: product.occasion },
  ].filter((detail) => detail.value);

  return (
    <div className={styles.page}>
      <article className={styles.frame}>
        <div className={styles.photo}>
          <ProductPhoto product={product} isPriority />
        </div>
        <div className={styles.card}>
          <div className={styles.info}>
            <p className={styles.collection}>{getCollectionLabel(product)}</p>
            <h1>{product.name}</h1>
            <p className={styles.price}>{formatPrice(product.price)}</p>
            <p>{product.description}</p>
            <dl className={styles.details}>
              {details.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <AddToBag product={product} />
        </div>
      </article>
      <section className="section">
        <h2 className={styles.relatedTitle}>You May Also Like</h2>
        <ProductGrid products={getRelatedProducts(product.id, 4)} />
      </section>
    </div>
  );
}

function AddToBag({ product }: { product: Product }) {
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
      <div className={styles.choices}>
        <fieldset className={styles.sizes}>
          <legend>Size</legend>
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
        </fieldset>
        <div>
          <p>Quantity</p>
          <QuantityPicker quantity={quantity} label="Quantity" onChange={setQuantity} />
        </div>
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.action} onClick={addToBag}>
          Add to Bag
        </button>
        <WishlistButton product={product} />
      </div>
      <Link to="/book" className={styles.booking}>
        Book an appointment
      </Link>
    </>
  );
}
