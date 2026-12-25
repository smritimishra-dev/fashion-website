import { Link } from '../components/Link';
import { PageIntro } from '../components/PageIntro';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './MessagePage.module.css';

interface MessagePageProps {
  title: string;
  text: string;
}

/** A short message with a way back to the shop. */
export function MessagePage({ title, text }: MessagePageProps) {
  usePageTitle(title);

  return (
    <section className={`section ${styles.message}`}>
      <PageIntro title={title} text={text} />
      <Link to="/couture" className="button">
        View couture
      </Link>
    </section>
  );
}
