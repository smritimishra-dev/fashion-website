import { type ReactNode, useCallback, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { useToast } from '../components/Toast';
import type { CatalogueProduct } from '../data/catalogue';
import { DEPARTMENTS, DEPARTMENT_NAMES, type Department, readDepartment } from '../data/departments';
import { type Sale, getRunningSale } from '../data/offers';
import { useKeepFocus } from '../hooks/useKeepFocus';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './admin.module.css';
import { useAdmin } from './adminContext';
import { DeleteQuestion } from './DeleteQuestion';
import { LoadedContent } from './LoadedContent';
import { PriceText } from './PriceText';
import { ProductThumbnail } from './ProductThumbnail';
import { getFailureReason } from './source';
import { useLoad } from './useLoad';
import { FAILURE_TEXTS, describeStock } from './wording';

/** Which products the list shows. It is in the address, so the choice is still there after going back. */
type Filter = Department | 'removed' | null;

function readFilter(searchParams: URLSearchParams): Filter {
  return searchParams.has('removed') ? 'removed' : readDepartment(searchParams.get('department'));
}

function applyFilter(products: readonly CatalogueProduct[], filter: Filter): CatalogueProduct[] {
  if (filter === 'removed') return products.filter((product) => product.hidden);
  return products.filter((product) => !product.hidden && (!filter || product.department === filter));
}

const EMPTY_TEXTS = {
  removed: 'Nothing is removed. A product that you remove from the shop waits here.',
  department: 'There are no products in this department.',
  all: 'There are no products in the shop.',
};

const INTRO = 'Open a name to change the product, or its pieces to count the stock.';
const REMOVED_INTRO = 'Customers do not see these products. Bring one back, or delete it for good.';

export function ProductListPage() {
  usePageTitle('Products');
  const { source } = useAdmin();
  const showToast = useToast();
  const loadList = useCallback(async () => {
    const [products, sale] = await Promise.all([source.listProducts(), source.getSale()]);
    return { products, sale: getRunningSale(sale, Date.now()) };
  }, [source]);
  const { state, setState, retry } = useLoad(loadList);
  const [searchParams] = useSearchParams();
  const filter = readFilter(searchParams);
  const department = filter === 'removed' ? null : filter;

  /** Changes the list on the page after the database has changed. */
  function updateList(change: (products: readonly CatalogueProduct[]) => readonly CatalogueProduct[]): void {
    setState((old) =>
      old.status === 'ready' ? { ...old, value: { ...old.value, products: change(old.value.products) } } : old,
    );
  }

  /** Returns false when it did not work, and then says why. */
  async function setHidden(product: CatalogueProduct, hidden: boolean): Promise<boolean> {
    try {
      await source.setHidden(product.id, hidden);
    } catch (error) {
      showToast({ text: `${product.name}: ${FAILURE_TEXTS[getFailureReason(error)]}` });
      return false;
    }
    updateList((products) => products.map((other) => (other.id === product.id ? { ...other, hidden } : other)));
    return true;
  }

  async function bringBack(product: CatalogueProduct): Promise<void> {
    if (await setHidden(product, false)) showToast({ text: `${product.name} is back in the shop.` });
  }

  async function remove(product: CatalogueProduct): Promise<void> {
    if (!(await setHidden(product, true))) return;
    showToast({
      text: `${product.name} is removed from the shop.`,
      action: { label: 'Undo', run: () => void bringBack(product) },
    });
  }

  /** Fails when nothing was deleted. The question then stays open and says why. */
  async function deleteForGood(product: CatalogueProduct): Promise<void> {
    const { arePhotosDeleted } = await source.deleteProduct(product.id);
    updateList((products) => products.filter((other) => other.id !== product.id));
    showToast({
      text: arePhotosDeleted
        ? `${product.name} is deleted for good.`
        : `${product.name} is deleted. Its photo is still in the storage and can be deleted there.`,
    });
  }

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
              <p className={styles.intro}>{filter === 'removed' ? REMOVED_INTRO : INTRO}</p>
              <ProductFilter chosen={filter} removedCount={applyFilter(products, 'removed').length} />
              <ProductRows
                products={applyFilter(products, filter)}
                sale={sale}
                emptyText={EMPTY_TEXTS[filter === 'removed' ? 'removed' : filter ? 'department' : 'all']}
                renderActions={(product) =>
                  product.hidden ? (
                    <RemovedActions
                      product={product}
                      onBringBack={() => bringBack(product)}
                      onDelete={() => deleteForGood(product)}
                    />
                  ) : (
                    <ActionButton label="Remove" product={product} onPress={() => remove(product)} />
                  )
                }
              />
            </>
          )
        }
      </LoadedContent>
    </>
  );
}

function ProductFilter({ chosen, removedCount }: { chosen: Filter; removedCount: number }) {
  return (
    <nav aria-label="Which products" className={styles.filter}>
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
      <Link to="/admin?removed" aria-current={chosen === 'removed' ? 'page' : undefined}>
        Removed{removedCount > 0 && ` (${removedCount})`}
      </Link>
    </nav>
  );
}

interface ProductRowsProps {
  products: readonly CatalogueProduct[];
  sale: Sale | null;
  emptyText: string;
  renderActions: (product: CatalogueProduct) => ReactNode;
}

function ProductRows({ products, sale, emptyText, renderActions }: ProductRowsProps) {
  // The pressed button leaves together with its row.
  useKeepFocus(products.length);
  if (products.length === 0) return <p>{emptyText}</p>;
  return (
    <ul className={styles.list}>
      {products.map((product) => (
        <ProductRow key={product.id} product={product} sale={sale}>
          {renderActions(product)}
        </ProductRow>
      ))}
    </ul>
  );
}

interface ProductRowProps {
  product: CatalogueProduct;
  sale: Sale | null;
  children: ReactNode;
}

function ProductRow({ product, sale, children }: ProductRowProps) {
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
      </div>
      <div className={styles.stock}>
        <Link to={`${path}/stock`}>
          <span className="visually-hidden">Stock of {product.name}: </span>
          {stock.total}
        </Link>
        {stock.soldOut && <p className={styles.muted}>{stock.soldOut}</p>}
      </div>
      <div className={styles.rowActions}>{children}</div>
    </li>
  );
}

interface RemovedActionsProps {
  product: CatalogueProduct;
  onBringBack: () => Promise<void>;
  onDelete: () => Promise<void>;
}

function RemovedActions({ product, onBringBack, onDelete }: RemovedActionsProps) {
  const hasOwnPhoto = product.image !== null && !product.image.startsWith('/assets/');

  return (
    <>
      {product.image ? (
        <ActionButton label="Bring Back" product={product} onPress={onBringBack} />
      ) : (
        <p className={styles.muted}>Needs a photo first</p>
      )}
      <DeleteQuestion what={product.name} label="Delete for Good" onDelete={onDelete}>
        Its stock{hasOwnPhoto && ' and its uploaded photo'} will be deleted too.
      </DeleteQuestion>
    </>
  );
}

interface ActionButtonProps {
  label: string;
  product: CatalogueProduct;
  onPress: () => Promise<void>;
}

/** Waits for the answer of the database, so a second click does nothing. */
function ActionButton({ label, product, onPress }: ActionButtonProps) {
  const [isBusy, setIsBusy] = useState(false);
  const isRunning = useRef(false);

  async function press() {
    if (isRunning.current) return;
    isRunning.current = true;
    setIsBusy(true);
    await onPress();
    isRunning.current = false;
    setIsBusy(false);
  }

  return (
    <button type="button" aria-label={`${label} ${product.name}`} aria-busy={isBusy} onClick={() => void press()}>
      {isBusy ? 'Saving…' : label}
    </button>
  );
}
