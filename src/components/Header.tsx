import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { MAIN_LINKS } from '../data/navigation';
import { bag, countPieces } from '../store/bag';
import { useSavedList } from '../store/useSavedList';
import { wishlist } from '../store/wishlist';
import styles from './Header.module.css';
import { Icon, type IconName } from './Icon';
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

interface CountLinkProps {
  to: string;
  label: string;
  icon: IconName;
  count: number;
  onClick: () => void;
}

function CountLink({ to, label, icon, count, onClick }: CountLinkProps) {
  const fullLabel = count > 0 ? `${label}, ${count} ${count === 1 ? 'item' : 'items'}` : label;
  return (
    <Link to={to} className={styles.tool} aria-label={fullLabel} title={label} onClick={onClick}>
      <Icon name={icon} />
      {count > 0 && <span className={styles.count}>{count > 99 ? '99+' : count}</span>}
    </Link>
  );
}

export function Header() {
  const isScrolled = useIsScrolled();
  const bagCount = countPieces(useSavedList(bag));
  const wishlistCount = useSavedList(wishlist).length;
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
          <CountLink to="/wishlist" label="Wishlist" icon="heart" count={wishlistCount} onClick={closeMenu} />
          <a href="/account.html" className={styles.tool} aria-label="Account" title="Account">
            <Icon name="user" />
          </a>
          <CountLink to="/bag" label="Shopping bag" icon="bag" count={bagCount} onClick={closeMenu} />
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
