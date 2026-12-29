import { type ReactNode, useId } from 'react';
import styles from './PictureStart.module.css';

interface PictureStartProps {
  title: string;
  /** Fills the whole start. */
  picture: ReactNode;
  /** The title and the button appear one after the other. */
  isOpening: boolean;
  /** One link or button below the title. */
  children: ReactNode;
}

/** The full-screen start of a page, under the clear header. See hasPictureStart. */
export function PictureStart({ title, picture, isOpening, children }: PictureStartProps) {
  const titleId = useId();

  return (
    <section className={styles.start} aria-labelledby={titleId}>
      {picture}
      <div className={styles.message} data-opening={isOpening}>
        <h1 id={titleId}>{title}</h1>
        {children}
      </div>
    </section>
  );
}
