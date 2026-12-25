import { type ReactNode, useCallback } from 'react';
import { Link, useParams } from 'react-router';
import type { CatalogueProduct } from '../data/catalogue';
import styles from './admin.module.css';
import { useAdmin } from './adminContext';
import { LoadedContent } from './LoadedContent';
import { useLoad } from './useLoad';

/** Loads the product of the address and shows the page for it. */
export function ProductGate({ children }: { children: (product: CatalogueProduct) => ReactNode }) {
  const { productId = '' } = useParams();
  // A new key starts again with "Loading" instead of showing the previous product.
  return (
    <LoadedProduct key={productId} productId={productId}>
      {children}
    </LoadedProduct>
  );
}

interface LoadedProductProps {
  productId: string;
  children: (product: CatalogueProduct) => ReactNode;
}

function LoadedProduct({ productId, children }: LoadedProductProps) {
  const { source } = useAdmin();
  const loadProduct = useCallback(() => source.getProduct(productId), [source, productId]);
  const { state, retry } = useLoad(loadProduct);

  return (
    <div className={styles.narrow}>
      <BackLink />
      <LoadedContent state={state} onRetry={retry}>
        {(product) =>
          product ? (
            children(product)
          ) : (
            <>
              <h1>Product not found</h1>
              <p className={styles.intro}>There is no product at this address.</p>
            </>
          )
        }
      </LoadedContent>
    </div>
  );
}

export function BackLink() {
  return (
    <Link to="/admin" className={styles.back}>
      All products
    </Link>
  );
}
