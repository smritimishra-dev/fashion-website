import { type ChangeEvent, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { CheckedForm } from '../components/CheckedForm';
import { FormField } from '../components/FormField';
import { useToast } from '../components/Toast';
import { type CatalogueProduct, getPossibleDepartments } from '../data/catalogue';
import { DEPARTMENTS, DEPARTMENT_NAMES, type Department, readDepartment } from '../data/departments';
import { type Sale, getRunningSale } from '../data/offers';
import { COUTURE_TYPES, COUTURE_TYPE_NAMES } from '../data/products';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './admin.module.css';
import { useAdmin } from './adminContext';
import {
  PRODUCT_FIELDS,
  type ProductValues,
  checkProduct,
  makeProductId,
  readPercent,
  readPrice,
  readProductDetails,
} from './forms';
import { PHOTO_TYPES, checkPhoto } from './photos';
import { BackLink, ProductGate } from './ProductGate';
import { useLoad } from './useLoad';
import { useSubmit } from './useSubmit';
import { describeNewPrice } from './wording';

export function AddProductPage() {
  usePageTitle('Add product');
  const { source } = useAdmin();
  const navigate = useNavigate();
  const showToast = useToast();
  const [searchParams] = useSearchParams();

  async function add(values: ProductValues, photo: File | null) {
    const products = await source.listProducts();
    const id = makeProductId(values.name, products.map((product) => product.id));
    const image = photo ? await source.uploadPhoto(id, photo) : null;
    await source.addProduct({ id, ...readProductDetails(values, image) });
    showToast({ text: `${values.name} added. Now count its stock.` });
    await navigate(`/admin/products/${id}/stock`, { replace: true });
  }

  return (
    <div className={styles.narrow}>
      <BackLink />
      <h1>Add a product</h1>
      <p className={styles.intro}>After saving, you count its stock.</p>
      <ProductForm
        department={readDepartment(searchParams.get('department'))}
        submitLabel="Add Product"
        onSave={add}
      />
    </div>
  );
}

export function EditProductPage() {
  usePageTitle('Change product');
  const { source } = useAdmin();
  const navigate = useNavigate();
  const showToast = useToast();

  async function save(product: CatalogueProduct, values: ProductValues, photo: File | null) {
    const image = photo ? await source.uploadPhoto(product.id, photo) : product.image;
    await source.saveProduct(product.id, readProductDetails(values, image));
    showToast({ text: values.shown ? `${values.name} saved.` : `${values.name} saved. It is under Removed, not in the shop.` });
    await navigate('/admin');
  }

  return (
    <ProductGate>
      {(product) => (
        <>
          <h1>{product.name}</h1>
          <ProductForm
            product={product}
            department={product.department}
            submitLabel="Save Product"
            onSave={(values, photo) => save(product, values, photo)}
          />
        </>
      )}
    </ProductGate>
  );
}

interface ProductFormProps {
  /** Empty fields when there is no product yet. */
  product?: CatalogueProduct;
  /** Chosen at first. Null when the admin still has to choose. */
  department: Department | null;
  submitLabel: string;
  onSave: (values: ProductValues, photo: File | null) => Promise<void>;
}

function ProductForm({ product, department: firstDepartment, submitLabel, onSave }: ProductFormProps) {
  const { source } = useAdmin();
  const { submit, isSaving, failure } = useSubmit();
  const [department, setDepartment] = useState(firstDepartment);
  const [priceText, setPriceText] = useState(String(product?.price ?? ''));
  const [discountText, setDiscountText] = useState(String(product?.discount ?? ''));
  const [preview, setPreview] = useState<string | null>(null);
  // A ref, because the form checks the fields before React shows the new photo.
  const photoRef = useRef<File | null>(null);

  // The browser keeps a chosen photo in memory until its address is given back.
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const photo = event.target.files?.[0] ?? null;
    photoRef.current = photo;
    setPreview(photo && !checkPhoto(photo) ? URL.createObjectURL(photo) : null);
  }

  function check(values: ProductValues) {
    const photo = photoRef.current;
    return checkProduct(values, {
      hasPhoto: Boolean(photo ?? product?.image),
      problem: photo ? checkPhoto(photo) : undefined,
    });
  }

  function save(values: ProductValues): boolean {
    void submit(() => onSave(values, photoRef.current));
    return true;
  }

  const departments = product ? getPossibleDepartments(product) : DEPARTMENTS;
  const photoUrl = preview ?? (product?.image ? source.getPhotoUrl(product.image) : null);

  return (
    <CheckedForm
      fields={PRODUCT_FIELDS}
      check={check}
      onSave={save}
      submitLabel={isSaving ? 'Saving…' : submitLabel}
    >
      {(errors) => (
        <>
          <div>
            <FormField name="department" label="Department" error={errors.department}>
              {(control) => (
                <select
                  {...control}
                  value={department ?? ''}
                  onChange={(event) => setDepartment(readDepartment(event.target.value))}
                >
                  {!firstDepartment && <option value="">Choose…</option>}
                  {departments.map((option) => (
                    <option key={option} value={option}>
                      {DEPARTMENT_NAMES[option]}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
            {departments.length < DEPARTMENTS.length && (
              <p className={styles.muted}>
                {department === 'couture'
                  ? 'It stays in Couture, because its stock is kept in S to XXL.'
                  : 'It cannot move to Couture, because its stock is not kept in S to XXL.'}
              </p>
            )}
          </div>
          {department === 'couture' && (
            <FormField name="type" label="Type (optional)">
              {(control) => (
                <select {...control} defaultValue={product?.type ?? ''}>
                  <option value="">No type</option>
                  {COUTURE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {COUTURE_TYPE_NAMES[type]}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
          )}
          <div className={styles.photoField}>
            {photoUrl ? (
              <img src={photoUrl} alt="The photo of this product" className={styles.photo} />
            ) : (
              <span className={styles.photo}>No photo</span>
            )}
            <div>
              <FormField name="photo" label={product?.image ? 'New photo' : 'Photo'} error={errors.photo}>
                {(control) => <input {...control} type="file" accept={PHOTO_TYPES.join(',')} onChange={choosePhoto} />}
              </FormField>
              <p className={styles.muted}>JPG, PNG or WebP, up to 5 MB</p>
            </div>
          </div>
          <FormField name="name" label="Name" error={errors.name}>
            {(control) => <input {...control} type="text" autoComplete="off" defaultValue={product?.name} />}
          </FormField>
          <FormField name="price" label="Price in rupees" error={errors.price}>
            {(control) => (
              <input
                {...control}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={priceText}
                onChange={(event) => setPriceText(event.target.value)}
              />
            )}
          </FormField>
          <div className={styles.withResult}>
            <FormField name="discount" label="Discount in percent (optional)" error={errors.discount}>
              {(control) => (
                <input
                  {...control}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={discountText}
                  onChange={(event) => setDiscountText(event.target.value)}
                />
              )}
            </FormField>
            <NewPrice department={department} priceText={priceText} discountText={discountText.trim()} />
          </div>
          <FormField name="description" label="Description" error={errors.description}>
            {(control) => <textarea {...control} rows={3} defaultValue={product?.description} />}
          </FormField>
          <FormField name="colour" label="Main colour" error={errors.colour}>
            {(control) => <input {...control} type="text" autoComplete="off" defaultValue={product?.colour} />}
          </FormField>
          <FormField name="fabric" label="Material (optional)">
            {(control) => <input {...control} type="text" autoComplete="off" defaultValue={product?.fabric} />}
          </FormField>
          <FormField name="occasion" label="Occasion (optional)">
            {(control) => <input {...control} type="text" autoComplete="off" defaultValue={product?.occasion} />}
          </FormField>
          <fieldset className={styles.choices}>
            <legend>Where customers see it</legend>
            <label>
              <input type="checkbox" name="shown" defaultChecked={!product?.hidden} /> Show in the shop
            </label>
            <label>
              <input type="checkbox" name="newIn" defaultChecked={product?.newIn} /> Also on New In
            </label>
            <label>
              <input type="checkbox" name="signature" defaultChecked={product?.signature} /> On Signature Designs
              instead of Explore
            </label>
          </fieldset>
          <p role="alert" className={styles.failure}>
            {failure}
          </p>
        </>
      )}
    </CheckedForm>
  );
}

interface NewPriceProps {
  department: Department | null;
  priceText: string;
  discountText: string;
}

/** What comes out of the price and the discount while they are typed. */
function NewPrice({ department, priceText, discountText }: NewPriceProps) {
  const { source } = useAdmin();
  const loadSale = useCallback(async () => getRunningSale(await source.getSale(), Date.now()), [source]);
  const { state } = useLoad<Sale | null>(loadSale);
  const sale = state.status === 'ready' ? state.value : null;

  const price = readPrice(priceText);
  const discount = readPercent(discountText);
  const isUseful = price !== null && (discount !== null || discountText === '');
  const text = isUseful ? describeNewPrice({ price, discount, department: department ?? 'couture' }, sale) : null;
  return (
    <output htmlFor="price discount" className={styles.result}>
      {text?.newPrice}
      {text?.saleNote && <span className={styles.muted}>{text.saleNote}</span>}
    </output>
  );
}
