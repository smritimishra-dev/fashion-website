import { type ReactNode, useRef } from 'react';
import { Question } from '../components/Question';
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
      <Question
        dialogRef={dialogRef}
        title={`Delete ${what} for good?`}
        noLabel="Keep It"
        yesLabel={isSaving ? 'Deleting…' : 'Delete for Good'}
        onYes={() => void submit(onDelete)}
      >
        <p>{children} This cannot be undone.</p>
        <p role="alert" className={styles.failure}>
          {failure}
        </p>
      </Question>
    </>
  );
}
