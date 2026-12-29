import { useId, useRef } from 'react';
import type { CatalogueProduct } from '../data/catalogue';
import styles from './admin.module.css';
import { useSubmit } from './useSubmit';

interface DeleteQuestionProps {
  product: CatalogueProduct;
  /** Fails when nothing was deleted. */
  onDelete: () => Promise<void>;
}

/** The only step in the admin that cannot be undone, so it asks first and names the product. */
export function DeleteQuestion({ product, onDelete }: DeleteQuestionProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { submit, isSaving, failure } = useSubmit();
  const hasOwnPhoto = product.image !== null && !product.image.startsWith('/assets/');

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`Delete ${product.name} for good`}
        onClick={() => dialogRef.current?.showModal()}
      >
        Delete for Good
      </button>
      <dialog ref={dialogRef} className={styles.question} aria-labelledby={titleId}>
        <h2 id={titleId}>Delete {product.name} for good?</h2>
        <p>
          Its stock{hasOwnPhoto && ' and its uploaded photo'} will be deleted too. This cannot be undone.
        </p>
        <p role="alert" className={styles.failure}>
          {failure}
        </p>
        <div>
          {/* First, so it has the focus and Enter does no harm. */}
          <button type="button" className="button" onClick={() => dialogRef.current?.close()}>
            Keep It
          </button>
          <button type="button" className={`button ${styles.second}`} onClick={() => void submit(onDelete)}>
            {isSaving ? 'Deleting…' : 'Delete for Good'}
          </button>
        </div>
      </dialog>
    </>
  );
}
