import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { MAIN_LINKS } from '../data/navigation';
import styles from './Header.module.css';
import { Icon } from './Icon';
import { SiteLink } from './SiteLink';

const SHRINK_AFTER_PX = 12;

function useIsScrolled(): boolean {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > SHRINK_AFTER_PX);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return isScrolled;
}

export function Header() {
  const isScrolled = useIsScrolled();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    if (!isMenuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    const closeWhenOutside = (event: Event) => {
      if (!headerRef.current?.contains(event.target as Node)) setIsMenuOpen(false);
    };

    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeWhenOutside);
    document.addEventListener('focusin', closeWhenOutside);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeWhenOutside);
      document.removeEventListener('focusin', closeWhenOutside);
    };
  }, [isMenuOpen]);

  return (
    <header ref={headerRef} className={styles.header} data-scrolled={isScrolled}>
      <div className={styles.top}>
        <Link to="/" className={styles.brand} onClick={closeMenu}>
          House of Rekha
        </Link>
        <div className={styles.tools}>
          <a href="/wishlist.html" className={styles.tool} aria-label="Wishlist" title="Wishlist">
            <Icon name="heart" />
          </a>
          <a href="/account.html" className={styles.tool} aria-label="Account" title="Account">
            <Icon name="user" />
          </a>
          <a href="/bag.html" className={styles.tool} aria-label="Shopping bag" title="Shopping bag">
            <Icon name="bag" />
          </a>
          <button
            ref={menuButtonRef}
            type="button"
            className={`${styles.tool} ${styles.menuButton}`}
            aria-label="Menu"
            aria-expanded={isMenuOpen}
            aria-controls="main-navigation"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <Icon name={isMenuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
      <nav id="main-navigation" className={styles.nav} data-open={isMenuOpen} aria-label="Main navigation">
        {MAIN_LINKS.map((link) => (
          <SiteLink key={link.path} link={link} onClick={closeMenu} />
        ))}
      </nav>
    </header>
  );
}
