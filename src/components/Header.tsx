import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { DEPARTMENTS, DEPARTMENT_NAMES, type Department } from '../data/departments';
import { hasPictureStart } from '../data/departmentStarts';
import type { PageLink } from '../data/navigation';
import { getSaleToAnnounce } from '../data/offers';
import { getCouturePath } from '../data/products';
import { getShownItems } from '../data/shopCatalogue';
import { bag, countPieces } from '../store/bag';
import { useCatalogue } from '../store/useCatalogue';
import { useSavedValue } from '../store/useSavedValue';
import { wishlist } from '../store/wishlist';
import { BrandSymbol } from './BrandSymbol';
import styles from './Header.module.css';
import { Icon, type IconName } from './Icon';
import { Link, NavLink } from './Link';
import { SaleLine } from './SaleLine';

const MENU_LINKS: readonly PageLink[] = [
  { path: '/new-in', label: 'New In' },
  { path: getCouturePath(), label: 'Explore' },
  { path: '/signature', label: 'Signature' },
  { path: '/book', label: 'Book' },
  { path: '/contact', label: 'Contact' },
];

const SCROLLED_AFTER_PX = 12;
const HIDDEN_AFTER_PX = 240;
const SMALLEST_MOVE_PX = 8;

interface ScrollState {
  pathname: string;
  isScrolled: boolean;
  isGoingDown: boolean;
  /** Nobody has scrolled on this page yet. */
  isNewPage: boolean;
}

/** The header leaves while the visitor scrolls down and returns with the first move up. */
function useScrollState(pathname: string): ScrollState {
  const newPage: ScrollState = { pathname, isScrolled: false, isGoingDown: false, isNewPage: true };
  const [state, setState] = useState(newPage);

  useEffect(() => {
    // Not zero after Back, which returns to the earlier position.
    let lastY = window.scrollY;
    setState({ pathname, isScrolled: lastY > SCROLLED_AFTER_PX, isGoingDown: false, isNewPage: true });

    const update = () => {
      const y = window.scrollY;
      if (Math.abs(y - lastY) < SMALLEST_MOVE_PX) return;
      const isScrolled = y > SCROLLED_AFTER_PX;
      const isGoingDown = y > lastY && y > HIDDEN_AFTER_PX;
      lastY = y;
      setState((old) =>
        old.isScrolled === isScrolled && old.isGoingDown === isGoingDown && !old.isNewPage
          ? old
          : { pathname, isScrolled, isGoingDown, isNewPage: false },
      );
    };
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [pathname]);

  return state.pathname === pathname ? state : newPage;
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
  // Not when the page opens, only when something is added or removed.
  const [firstCount] = useState(count);

  return (
    <Link
      to={to}
      className={`${styles.tool} ${isWideOnly ? styles.wide : ''}`}
      aria-label={fullLabel}
      title={label}
      onClick={onClick}
    >
      <Icon name={icon} />
      {count > 0 && (
        <span key={count} className={styles.count} data-changed={count !== firstCount}>
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}

export function Header() {
  const { pathname } = useLocation();
  const { isScrolled, isGoingDown, isNewPage } = useScrollState(pathname);
  const [isOpening] = useState(pathname === '/');
  const currentDepartment = getCurrentDepartment(pathname);
  const catalogue = useCatalogue();
  const sale = catalogue && getSaleToAnnounce(catalogue.products, catalogue.sale);
  const bagCount = countPieces(getShownItems(catalogue, useSavedValue(bag)));
  const wishlistCount = getShownItems(catalogue, useSavedValue(wishlist)).length;
  // Starts the counts anew with the first products, because that is not a change by the visitor.
  const countKey = catalogue ? 'shown' : 'waiting';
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
      // White text on the picture, until the visitor scrolls.
      data-clear={hasPictureStart(pathname, catalogue?.products ?? null) && !isScrolled && !isMenuOpen}
      data-away={isGoingDown && !isMenuOpen}
      data-new-page={isNewPage && !isMenuOpen}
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
            className="line-link"
            aria-current={department === currentDepartment ? 'true' : undefined}
            onClick={closeMenu}
          >
            {DEPARTMENT_NAMES[department]}
          </Link>
        ))}
      </nav>
      <Link to="/" className={styles.brand} onClick={closeMenu}>
        <BrandSymbol isDrawing={isOpening} />
        <span>House of Rekha</span>
      </Link>
      <div className={styles.tools}>
        <Link to="/search" className={styles.tool} aria-label="Search" title="Search" onClick={closeMenu}>
          <Icon name="search" />
        </Link>
        <CountLink
          key={`wishlist-${countKey}`}
          to="/wishlist"
          label="Wishlist"
          icon="heart"
          count={wishlistCount}
          isWideOnly
          onClick={closeMenu}
        />
        <Link to="/account" className={`${styles.tool} ${styles.wide}`} aria-label="Account" title="Account">
          <Icon name="user" />
        </Link>
        <CountLink
          key={`bag-${countKey}`}
          to="/bag"
          label="Shopping bag"
          icon="bag"
          count={bagCount}
          onClick={closeMenu}
        />
      </div>
      <nav id="main-navigation" className={styles.menu} data-open={isMenuOpen} aria-label="Main navigation">
        {MENU_LINKS.map((link) => (
          <NavLink key={link.path} to={link.path} className="line-link" onClick={closeMenu}>
            {link.label}
          </NavLink>
        ))}
        <div className={styles.onlyInSmallMenu}>
          <NavLink to="/wishlist" className="line-link" onClick={closeMenu}>
            Wishlist{wishlistCount > 0 && ` (${wishlistCount})`}
          </NavLink>
          <NavLink to="/account" className="line-link" onClick={closeMenu}>
            Account
          </NavLink>
        </div>
      </nav>
      {sale && <SaleLine sale={sale} onClick={closeMenu} />}
    </header>
  );
}
