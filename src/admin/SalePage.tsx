import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CheckedForm } from '../components/CheckedForm';
import formStyles from '../components/Form.module.css';
import { FormField } from '../components/FormField';
import { useToast } from '../components/Toast';
import type { CatalogueProduct } from '../data/catalogue';
import { DEPARTMENTS, DEPARTMENT_NAMES } from '../data/departments';
import { toIndianInput } from '../data/indianTime';
import { type Sale, getSaleState } from '../data/offers';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './admin.module.css';
import { useAdmin } from './adminContext';
import { SALE_FIELDS, type SaleValues, checkSale, readSale } from './forms';
import { LoadedContent } from './LoadedContent';
import { useLoad } from './useLoad';
import { useSubmit } from './useSubmit';
import { describeSale } from './wording';

interface SaleView {
  readonly products: readonly CatalogueProduct[];
  readonly sale: Sale | null;
}

export function SalePage() {
  usePageTitle('Sale');
  const { source } = useAdmin();
  const load = useCallback(async (): Promise<SaleView> => {
    const [products, sale] = await Promise.all([source.listProducts(), source.getSale()]);
    return { products, sale };
  }, [source]);
  const { state, setState, retry } = useLoad(load);

  async function reload(): Promise<Sale | null> {
    const value = await load();
    // At once, so the new sentence is there before the focus moves to it.
    flushSync(() => setState({ status: 'ready', value }));
    return value.sale;
  }

  return (
    <div className={styles.narrow}>
      <h1>Sale</h1>
      <LoadedContent state={state} onRetry={retry}>
        {(view) => <SaleContent view={view} reload={reload} />}
      </LoadedContent>
    </div>
  );
}

/** The time, always fresh, so the page says it when a planned sale starts or a running one ends. */
function useNow(): number {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

interface SaleContentProps {
  view: SaleView;
  /** Reads the sale again after a change. */
  reload: () => Promise<Sale | null>;
}

function SaleContent({ view: { products, sale }, reload }: SaleContentProps) {
  const { source } = useAdmin();
  const showToast = useToast();
  const ending = useSubmit();
  const saving = useSubmit();
  const sentenceRef = useRef<HTMLParagraphElement>(null);
  // How much the clock of the database is ahead. Without this a sale that starts now could look planned.
  const [aheadMs, setAheadMs] = useState(0);
  const now = useNow() + aheadMs;
  const state = sale && getSaleState(sale, now);
  const isOpen = state === 'running' || state === 'planned';

  /** The sentence at the top says what is true now, so the focus goes there. */
  function showSentence(): void {
    sentenceRef.current?.focus();
  }

  async function save(values: SaleValues): Promise<void> {
    const newSale = readSale(values);
    await source.saveSale(newSale);
    const saved = await reload();
    if (saved && newSale.startsAt === null) setAheadMs(Math.max(0, saved.startsAt - Date.now() + 1000));
    showSentence();
  }

  async function end(ended: Sale): Promise<void> {
    await source.endSale();
    await reload();
    showSentence();
    showToast({
      text: `${ended.name} ${state === 'planned' ? 'is cancelled' : 'has ended'}.`,
      action: {
        label: 'Undo',
        run: () =>
          void saving.submit(async () => {
            await source.saveSale(ended);
            await reload();
            showSentence();
          }),
      },
    });
  }

  return (
    <>
      <div className={styles.current}>
        <p ref={sentenceRef} tabIndex={-1} className={styles.sentence}>
          {describeSale(sale, products, now)}
        </p>
        {sale && isOpen && (
          <button
            type="button"
            className={`button ${styles.second}`}
            onClick={() => void ending.submit(() => end(sale))}
          >
            {ending.isSaving ? 'Ending…' : state === 'planned' ? 'Cancel Sale' : 'End Sale'}
          </button>
        )}
        <p role="alert" className={styles.failure}>
          {ending.failure}
        </p>
      </div>
      <h2 className={styles.formTitle}>{isOpen ? 'Change the sale' : 'Start a sale'}</h2>
      <SaleForm
        // New fields when another sale is there, but not when a sale only starts or ends by the clock.
        key={JSON.stringify(sale)}
        sale={sale}
        isOpen={isOpen}
        now={now}
        isSaving={saving.isSaving}
        failure={saving.failure}
        onSave={(values) => void saving.submit(() => save(values))}
      />
    </>
  );
}

interface SaleFormProps {
  /** Fills the fields, also with the last sale, so it is easy to repeat. */
  sale: Sale | null;
  isOpen: boolean;
  now: number;
  isSaving: boolean;
  failure: string;
  onSave: (values: SaleValues) => void;
}

/** True when only the date or only the time is there. The browser calls such a field empty. */
function isUnfinished(field: RefObject<HTMLInputElement | null>): boolean {
  return field.current?.validity.badInput ?? false;
}

function SaleForm({ sale, isOpen, now, isSaving, failure, onSave }: SaleFormProps) {
  const startRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLInputElement>(null);

  function check(values: SaleValues) {
    return checkSale(values, now, { startsAt: isUnfinished(startRef), endsAt: isUnfinished(endRef) });
  }

  function save(values: SaleValues): boolean {
    onSave(values);
    return true;
  }

  // The dates of a sale that is over are of no use for the next one.
  const startText = sale && isOpen ? toIndianInput(sale.startsAt) : '';
  const endText = sale?.endsAt && isOpen ? toIndianInput(sale.endsAt) : '';

  return (
    <CheckedForm
      fields={SALE_FIELDS}
      check={check}
      onSave={save}
      submitLabel={isSaving ? 'Saving…' : isOpen ? 'Save Changes' : 'Start Sale'}
    >
      {(errors) => (
        <>
          <FormField name="name" label="Name, as customers see it" error={errors.name}>
            {(control) => (
              <input {...control} type="text" autoComplete="off" placeholder="Festive Sale" defaultValue={sale?.name} />
            )}
          </FormField>
          <FormField name="percent" label="Discount in percent" error={errors.percent}>
            {(control) => (
              <input {...control} type="text" inputMode="numeric" autoComplete="off" defaultValue={sale?.percent} />
            )}
          </FormField>
          <fieldset className={styles.choices} aria-describedby={errors.couture && 'departments-error'}>
            <legend>Departments in the sale</legend>
            {DEPARTMENTS.map((department) => (
              <label key={department}>
                <input
                  type="checkbox"
                  name={department}
                  defaultChecked={!sale || sale.departments.includes(department)}
                />{' '}
                {DEPARTMENT_NAMES[department]}
              </label>
            ))}
            {errors.couture && (
              <p id="departments-error" className={formStyles.error}>
                {errors.couture}
              </p>
            )}
          </fieldset>
          <div className={styles.two}>
            <div>
              <FormField name="startsAt" label="Start (Indian time)" error={errors.startsAt}>
                {(control) => (
                  <input {...control} ref={startRef} type="datetime-local" defaultValue={startText} />
                )}
              </FormField>
              <p className={styles.muted}>Empty: it starts now</p>
            </div>
            <div>
              <FormField name="endsAt" label="End (Indian time, optional)" error={errors.endsAt}>
                {(control) => <input {...control} ref={endRef} type="datetime-local" defaultValue={endText} />}
              </FormField>
              <p className={styles.muted}>Empty: it runs until you end it</p>
            </div>
          </div>
          <p className={styles.muted}>
            A product with a bigger discount of its own keeps that one. The two are never added.
          </p>
          <p role="alert" className={styles.failure}>
            {failure}
          </p>
        </>
      )}
    </CheckedForm>
  );
}
