import { Link } from 'react-router';
import { PageIntro } from '../components/PageIntro';
import { usePageTitle } from '../hooks/usePageTitle';

interface MessagePageProps {
  title: string;
  text: string;
}

/** A short message with a way back to the shop. */
export function MessagePage({ title, text }: MessagePageProps) {
  usePageTitle(title);

  return (
    <section className="section">
      <PageIntro title={title} text={text} />
      <div className="section-end">
        <Link to="/explore" className="button">
          Explore Designs
        </Link>
      </div>
    </section>
  );
}
