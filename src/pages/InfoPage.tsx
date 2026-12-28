import { DetailList } from '../components/DetailList';
import { Link } from '../components/Link';
import { PageIntro } from '../components/PageIntro';
import type { InfoContent, InfoSection } from '../data/infoPages';
import { usePageTitle } from '../hooks/usePageTitle';
import styles from './InfoPage.module.css';

interface InfoPageProps {
  title: string;
  content: InfoContent;
}

/** The one layout of all footer pages. Their text is in src/data/infoPages.ts. */
export function InfoPage({ title, content }: InfoPageProps) {
  usePageTitle(title);

  return (
    <section className="section">
      <PageIntro title={title} text={content.intro} />
      <div className={styles.page}>
        {content.isFolded ? (
          <Questions sections={content.sections} />
        ) : (
          content.sections.map((section) => (
            <section key={section.heading} className={styles.part}>
              <h2>{section.heading}</h2>
              <SectionText section={section} />
            </section>
          ))
        )}
        <ul className={styles.next}>
          {content.next.map(({ path, label }) => (
            <li key={path}>
              <Link to={path} className="text-link">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Questions({ sections }: { sections: readonly InfoSection[] }) {
  return (
    <div className={styles.questions}>
      {sections.map((section) => (
        <details key={section.heading}>
          <summary>
            <h2>{section.heading}</h2>
          </summary>
          <SectionText section={section} />
        </details>
      ))}
    </div>
  );
}

function SectionText({ section }: { section: InfoSection }) {
  return (
    <div className={styles.text}>
      {section.paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {section.details && <DetailList details={section.details} />}
    </div>
  );
}
