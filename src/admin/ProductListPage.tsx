import { useCallback } from 'react';
import { Link } from 'react-router';
import type { CatalogueProduct } from '../data/catalogue';
import { formatPrice } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './admin.module.css';
import { useAdmin } from './adminContext';
import { LoadedContent } from './LoadedContent';
import { ProductThumbnail } from './ProductThumbnail';
import { useLoad } from './useLoad';
import { describeStock } from './wording';

export function ProductListPage() {
  usePageTitle('Products');
  const { source } = useAdmin();
  const loadProducts = useCallback(() => source.listProducts(), [source]);
  const { state, retry } = useLoad(loadProducts);

  return (
    <>
      <div className={styles.titleRow}>
        <h1>Products</h1>
        <Link to="/admin/new" className="button">
          Add Product
        </Link>
      </div>
      <LoadedContent state={state} onRetry={retry}>
        {(products) =>
          products.length === 0 ? (
            <p className={styles.intro}>There are no products yet. Add the first one.</p>
          ) : (
            <>
              <p className={styles.intro}>Open a name to change the product, or its pieces to count the stock.</p>
              <ul className={styles.list}>
                {products.map((product) => (
                  <ProductRow key={product.id} product={product} />
                ))}
              </ul>
            </>
          )
        }
      </LoadedContent>
    </>
  );
}

function ProductRow({ product }: { product: CatalogueProduct }) {
  const path = `/admin/products/${product.id}`;
  const stock = describeStock(product.stock);

  return (
    <li className={styles.row}>
      <ProductThumbnail image={product.image} />
      <div>
        <Link to={path} className={styles.name}>
          {product.name}
        </Link>
        <p className={styles.muted}>
          {formatPrice(product.price)}, {product.colour}
        </p>
        {product.hidden && <p className={styles.state}>Hidden in the shop</p>}
      </div>
      <div className={styles.stock}>
        <Link to={`${path}/stock`}>
          <span className="visually-hidden">Stock of {product.name}: </span>
          {stock.total}
        </Link>
        {stock.soldOut && <p className={styles.muted}>{stock.soldOut}</p>}
      </div>
    </li>
  );
}
