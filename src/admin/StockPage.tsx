import { useNavigate } from 'react-router';
import { CheckedForm } from '../components/CheckedForm';
import { FormField } from '../components/FormField';
import { useToast } from '../components/Toast';
import type { CatalogueProduct } from '../data/catalogue';
import { ONE_SIZE, getSizes } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './admin.module.css';
import { useAdmin } from './adminContext';
import { type StockValues, checkStock, readQuantities } from './forms';
import { ProductGate } from './ProductGate';
import { useSubmit } from './useSubmit';

export function StockPage() {
  usePageTitle('Stock');
  return <ProductGate>{(product) => <StockForm product={product} />}</ProductGate>;
}

function StockForm({ product }: { product: CatalogueProduct }) {
  const { source } = useAdmin();
  const { submit, isSaving, failure } = useSubmit();
  const navigate = useNavigate();
  const showToast = useToast();
  const sizes = getSizes(product.department);
  const isOneSize = sizes.includes(ONE_SIZE);

  function save(values: StockValues): boolean {
    void submit(async () => {
      await source.saveStock(product.id, readQuantities(sizes, values));
      showToast({ text: `Stock of ${product.name} saved.` });
      await navigate('/admin');
    });
    return true;
  }

  return (
    <>
      <h1>Stock of {product.name}</h1>
      <p className={styles.intro}>
        How many pieces{!isOneSize && ' of each size'} are in the shop? 0 means sold out.
        {product.stock?.isSample && ' What you see below is an invented sample, not a real count.'}
      </p>
      <CheckedForm
        fields={sizes}
        check={(values) => checkStock(sizes, values)}
        onSave={save}
        submitLabel={isSaving ? 'Saving…' : 'Save Stock'}
      >
        {(errors) => (
          <>
            <div className={styles.sizes}>
              {sizes.map((size) => (
                // This name becomes an id, and an id cannot have a space.
                <FormField
                  key={size}
                  name={size.replace(' ', '-')}
                  label={isOneSize ? 'Pieces' : size}
                  error={errors[size]}
                >
                  {(control) => (
                    <input
                      {...control}
                      name={size}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      defaultValue={product.stock?.quantities[size]}
                    />
                  )}
                </FormField>
              ))}
            </div>
            <p role="alert" className={styles.failure}>
              {failure}
            </p>
          </>
        )}
      </CheckedForm>
    </>
  );
}
