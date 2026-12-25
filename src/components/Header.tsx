import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { DEPARTMENTS, DEPARTMENT_NAMES, type Department } from '../data/departments';
import type { PageLink } from '../data/navigation';
import { getCouturePath } from '../data/products';
import { bag, countPieces } from '../store/bag';
import { useSavedValue } from '../store/useSavedValue';
import { wishlist } from '../store/wishlist';
import { BrandSymbol } from './BrandSymbol';
import styles from './Header.module.css';
import { Icon, type IconName } from './Icon';

const MENU_LINKS: readonly PageLink[] = [
  { path: '/new-in', label: 'New In' },
  { path: getCouturePath(), label: 'Explore' },
  { path: '/signature', label: 'Signature' },
  { path: '/book', label: 'Book' },
  { path: '/contact', label: 'Contact' },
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

/** Home belongs to couture, the present shop. */
function getCurrentDepartment(pathname: string): Department | undefined {
  if (pathname === '/') return 'couture';
  return DEPARTMENTS.find((department) => pathname.split('/')[1] === department);
}

interface CountLinkProps {
  to: string;
  label: string;
  icon: IconName;
  count: number;
  isWideOnly?: boolean;
  onClick: () => void;
}

function CountLink({ to, label, icon, count, isWideOnly = false, onClick }: CountLinkProps) {
  const fullLabel = count > 0 ? `${label}, ${count} ${count === 1 ? 'item' : 'items'}` : label;
  return (
    <Link
      to={to}
      className={`${styles.tool} ${isWideOnly ? styles.wide : ''}`}
      aria-label={fullLabel}
      title={label}
      onClick={onClick}
    >
      <Icon name={icon} />
      {count > 0 && <span className={styles.count}>{count > 99 ? '99+' : count}</span>}
    </Link>
  );
}

export function Header() {
  const isScrolled = useIsScrolled();
  const { pathname } = useLocation();
  const currentDepartment = getCurrentDepartment(pathname);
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
      data-clear={pathname === '/' && !isScrolled && !isMenuOpen}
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
          <Link
            key={department}
            to={`/${department}`}
            aria-current={department === currentDepartment ? 'true' : undefined}
            onClick={closeMenu}
          >
            {DEPARTMENT_NAMES[department]}
          </Link>
        ))}
      </nav>
      <Link to="/" className={styles.brand} onClick={closeMenu}>
        <BrandSymbol />
        <span>House of Rekha</span>
      </Link>
      <div className={styles.tools}>
        <Link to="/search" className={styles.tool} aria-label="Search" title="Search" onClick={closeMenu}>
          <Icon name="search" />
        </Link>
        <CountLink to="/wishlist" label="Wishlist" icon="heart" count={wishlistCount} isWideOnly onClick={closeMenu} />
        <Link to="/account" className={`${styles.tool} ${styles.wide}`} aria-label="Account" title="Account">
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
        <div className={styles.onlyInSmallMenu}>
          <NavLink to="/wishlist" onClick={closeMenu}>
            Wishlist{wishlistCount > 0 && ` (${wishlistCount})`}
          </NavLink>
          <NavLink to="/account" onClick={closeMenu}>
            Account
          </NavLink>
        </div>
      </nav>
    </header>
  );
}
