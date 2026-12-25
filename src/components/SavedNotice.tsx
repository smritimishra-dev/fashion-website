import { useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { focusMain } from '../utils/focusMain';
import { DetailList, type Detail } from './DetailList';
import styles from './Form.module.css';

interface SavedNoticeProps {
  title: string;
  text: string;
  details: readonly Detail[];
  againLabel: string;
  onAgain: () => void;
}

/** Takes the place of a form after it was saved. */
export function SavedNotice({ title, text, details, againLabel, onAgain }: SavedNoticeProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => titleRef.current?.focus(), []);

  function startAgain() {
    flushSync(onAgain);
    focusMain();
  }

  return (
    <div className={styles.saved}>
      <h2 ref={titleRef} tabIndex={-1} className={styles.focusTarget}>
        {title}
      </h2>
      <p className={styles.note}>{text}</p>
      <DetailList details={details} />
      <button type="button" className={`button ${styles.submit}`} onClick={startAgain}>
        {againLabel}
      </button>
    </div>
  );
}
