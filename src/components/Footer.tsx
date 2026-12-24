import { FOOTER_GROUPS } from '../data/navigation';
import styles from './Footer.module.css';
import { SiteLink } from './SiteLink';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.groups}>
        {FOOTER_GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2>{group.title}</h2>
            <ul>
              {group.links.map((link) => (
                <li key={link.path}>
                  <SiteLink link={link} />
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className={styles.note}>© House of Rekha. A demo store: no order or payment is taken.</p>
    </footer>
  );
}
