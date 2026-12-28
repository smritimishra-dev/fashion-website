import { useSearchParams } from 'react-router';
import { PageIntro } from '../components/PageIntro';
import { ProductGrid } from '../components/ProductGrid';
import { countDesigns, searchProducts } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import { useCatalogue } from '../store/useCatalogue';
import styles from './SearchPage.module.css';

function getMessage(query: string, count: number): string {
  if (!query) return 'For example: red, organza or saree';
  if (count === 0) return `Nothing found for “${query}”. Try a colour, a material or a type such as saree.`;
  return countDesigns(count);
}

/** The words are in the address, so a search can be shared and Back returns to it. */
export function SearchPage() {
  usePageTitle('Search');
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const catalogue = useCatalogue();
  const products = catalogue && searchProducts(catalogue.products, query);

  return (
    <section className="section">
      <PageIntro title="Search" text="Name, colour, material or department" />
      <search className={styles.search}>
        <label htmlFor="search-field" className="visually-hidden">
          Search our designs
        </label>
        <input
          id="search-field"
          type="search"
          autoComplete="off"
          data-first-focus
          value={query}
          onChange={(event) => {
            const text = event.target.value;
            setSearchParams(text ? { q: text } : {}, { replace: true, preventScrollReset: true });
          }}
        />
        <p role="status">{products && getMessage(query.trim(), products.length)}</p>
      </search>
      <ProductGrid products={products} expectedCount={0} isFirstOnPage />
    </section>
  );
}
