import { type ReactNode, useId, useRef } from 'react';
import styles from './admin.module.css';
import { useSubmit } from './useSubmit';

interface DeleteQuestionProps {
  /** What is deleted, by its name, for example "Silk Saree" or "the request of Asha Sample". */
  what: string;
  /** The text of the button that opens the question. */
  label: string;
  className?: string | undefined;
  /** What goes with it. The question adds that there is no way back. */
  children?: ReactNode;
  /** Fails when nothing was deleted. */
  onDelete: () => Promise<void>;
}

/** The only step in the admin that cannot be undone, so it asks first and says the name. */
export function DeleteQuestion({ what, label, className, children, onDelete }: DeleteQuestionProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { submit, isSaving, failure } = useSubmit();

  return (
    <>
      <button
        type="button"
        className={className}
        aria-haspopup="dialog"
        aria-label={`Delete ${what} for good`}
        onClick={() => dialogRef.current?.showModal()}
      >
        {label}
      </button>
      <dialog ref={dialogRef} className={styles.question} aria-labelledby={titleId}>
        <h2 id={titleId}>Delete {what} for good?</h2>
        <p>{children} This cannot be undone.</p>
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
