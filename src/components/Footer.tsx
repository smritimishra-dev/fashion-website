import { NavLink } from 'react-router';
import { FOOTER_GROUPS } from '../data/navigation';
import styles from './Footer.module.css';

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
                  <NavLink to={link.path} end>
                    {link.label}
                  </NavLink>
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
