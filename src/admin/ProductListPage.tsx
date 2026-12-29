import { useCallback } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { CatalogueProduct } from '../data/catalogue';
import { DEPARTMENTS, DEPARTMENT_NAMES, type Department, readDepartment } from '../data/departments';
import { type Sale, getRunningSale } from '../data/offers';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './admin.module.css';
import { useAdmin } from './adminContext';
import { LoadedContent } from './LoadedContent';
import { PriceText } from './PriceText';
import { ProductThumbnail } from './ProductThumbnail';
import { useLoad } from './useLoad';
import { describeStock } from './wording';

export function ProductListPage() {
  usePageTitle('Products');
  const { source } = useAdmin();
  const loadList = useCallback(async () => {
    const [products, sale] = await Promise.all([source.listProducts(), source.getSale()]);
    return { products, sale: getRunningSale(sale, Date.now()) };
  }, [source]);
  const { state, retry } = useLoad(loadList);
  // In the address, so the choice is still there after going back.
  const [searchParams] = useSearchParams();
  const department = readDepartment(searchParams.get('department'));

  return (
    <>
      <div className={styles.titleRow}>
        <h1>Products</h1>
        <Link to={department ? `/admin/new?department=${department}` : '/admin/new'} className="button">
          Add Product
        </Link>
      </div>
      <LoadedContent state={state} onRetry={retry}>
        {({ products, sale }) =>
          products.length === 0 ? (
            <p className={styles.intro}>There are no products yet. Add the first one.</p>
          ) : (
            <>
              <p className={styles.intro}>Open a name to change the product, or its pieces to count the stock.</p>
              <DepartmentFilter chosen={department} />
              <ProductRows
                products={products.filter((product) => !department || product.department === department)}
                sale={sale}
              />
            </>
          )
        }
      </LoadedContent>
    </>
  );
}

function DepartmentFilter({ chosen }: { chosen: Department | null }) {
  return (
    <nav aria-label="Departments" className={styles.filter}>
      <Link to="/admin" aria-current={chosen ? undefined : 'page'}>
        All
      </Link>
      {DEPARTMENTS.map((department) => (
        <Link
          key={department}
          to={`/admin?department=${department}`}
          aria-current={department === chosen ? 'page' : undefined}
        >
          {DEPARTMENT_NAMES[department]}
        </Link>
      ))}
    </nav>
  );
}

function ProductRows({ products, sale }: { products: readonly CatalogueProduct[]; sale: Sale | null }) {
  if (products.length === 0) return <p>There are no products in this department yet.</p>;
  return (
    <ul className={styles.list}>
      {products.map((product) => (
        <ProductRow key={product.id} product={product} sale={sale} />
      ))}
    </ul>
  );
}

function ProductRow({ product, sale }: { product: CatalogueProduct; sale: Sale | null }) {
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
          {DEPARTMENT_NAMES[product.department]}, <PriceText product={product} sale={sale} />, {product.colour}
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
