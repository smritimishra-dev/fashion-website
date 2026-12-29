import { type ReactNode, type RefObject, useId } from 'react';
import styles from './Question.module.css';

interface QuestionProps {
  /** Opens and closes the question. */
  dialogRef: RefObject<HTMLDialogElement | null>;
  title: string;
  children: ReactNode;
  /** The button that changes nothing. */
  noLabel: string;
  yesLabel: string;
  onYes: () => void;
}

/** Asks before a step that is hard to take back. Escape means no. */
export function Question({ dialogRef, title, children, noLabel, yesLabel, onYes }: QuestionProps) {
  const titleId = useId();
  return (
    <dialog ref={dialogRef} className={styles.question} aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
      <div>
        {/* First, so it has the focus and Enter does no harm. */}
        <button type="button" className="button" onClick={() => dialogRef.current?.close()}>
          {noLabel}
        </button>
        <button type="button" className={`button ${styles.yes}`} onClick={onYes}>
          {yesLabel}
        </button>
      </div>
    </dialog>
  );
}
