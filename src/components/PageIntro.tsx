import styles from './PageIntro.module.css';

interface PageIntroProps {
  title: string;
  /** Its line stays free while the text is empty. */
  text: string;
}

export function PageIntro({ title, text }: PageIntroProps) {
  return (
    <div className={styles.intro}>
      <h1>{title}</h1>
      <p>{text || '\u00a0'}</p>
    </div>
  );
}
