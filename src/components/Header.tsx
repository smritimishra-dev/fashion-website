import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { DEPARTMENTS, DEPARTMENT_NAMES } from '../data/departments';
import type { PageLink } from '../data/navigation';
import { COUTURE_TYPES, COUTURE_TYPE_NAMES, getCouturePath } from '../data/products';
import { bag, countPieces } from '../store/bag';
import { useSavedValue } from '../store/useSavedValue';
import { wishlist } from '../store/wishlist';
import styles from './Header.module.css';
import { Icon, type IconName } from './Icon';

const MENU_LINKS: readonly PageLink[] = [
  { path: '/new-in', label: 'New In' },
  ...COUTURE_TYPES.map((type) => ({ path: getCouturePath(type), label: COUTURE_TYPE_NAMES[type] })),
  { path: '/signature', label: 'Signature' },
  { path: '/book', label: 'Appointment' },
];

const SCROLLED_AFTER_PX = 12;

function useIsScrolled(): boolean {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const update = () => setIsScrolled(window.scrollY > SCROLLED_AFTER_PX);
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
  const isHome = useLocation().pathname === '/';
  const bagCount = countPieces(useSavedValue(bag));
  const wishlistCount = useSavedValue(wishlist).length;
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
    <header
      ref={headerRef}
      className={styles.header}
      // On Home the header starts as white text on the film.
      data-clear={isHome && !isScrolled && !isMenuOpen}
    >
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
      <nav className={styles.departments} aria-label="Departments">
        {DEPARTMENTS.map((department) => (
          <NavLink key={department} to={`/${department}`} onClick={closeMenu}>
            {DEPARTMENT_NAMES[department]}
          </NavLink>
        ))}
      </nav>
      <Link to="/" className={styles.brand} onClick={closeMenu}>
        House of Rekha
      </Link>
      <div className={styles.tools}>
        <CountLink to="/wishlist" label="Wishlist" icon="heart" count={wishlistCount} onClick={closeMenu} />
        <Link to="/account" className={`${styles.tool} ${styles.account}`} aria-label="Account" title="Account">
          <Icon name="user" />
        </Link>
        <CountLink to="/bag" label="Shopping bag" icon="bag" count={bagCount} onClick={closeMenu} />
      </div>
      <nav id="main-navigation" className={styles.menu} data-open={isMenuOpen} aria-label="Main navigation">
        {MENU_LINKS.map((link) => (
          <NavLink key={link.path} to={link.path} onClick={closeMenu}>
            {link.label}
          </NavLink>
        ))}
        <NavLink to="/account" onClick={closeMenu}>
          Account
        </NavLink>
      </nav>
    </header>
  );
}
