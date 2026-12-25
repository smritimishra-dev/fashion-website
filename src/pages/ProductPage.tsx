import { useParams } from 'react-router';
import { type Product, getProduct } from '../data/products';
import { useDesign } from '../hooks/useDesign';
import { usePageTitle } from '../hooks/usePageTitle';
import { NotFoundPage } from './NotFoundPage';
import { ProductPageA } from './ProductPageA';
import { ProductPageB } from './ProductPageB';
import { ProductPageNow } from './ProductPageNow';

const PRODUCT_PAGES = { now: ProductPageNow, a: ProductPageA, b: ProductPageB };

export function ProductPage() {
  // The address gives only the id. Everything shown comes from the catalogue.
  const product = getProduct(useParams().productId);
  // The key gives every product its own size and quantity choice.
  return product ? <ProductDetails key={product.id} product={product} /> : <NotFoundPage />;
}

function ProductDetails({ product }: { product: Product }) {
  usePageTitle(product.name);
  const Page = PRODUCT_PAGES[useDesign()];
  return <Page product={product} />;
}
