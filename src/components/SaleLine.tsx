import { type Sale, describeSaleScope } from '../data/offers';
import { Link } from './Link';
import styles from './SaleLine.module.css';

/** One slim line below the menu, on every page of the shop while a sale runs. */
export function SaleLine({ sale, onClick }: { sale: Sale; onClick: () => void }) {
  return (
    <Link to="/sale" className={styles.line} onClick={onClick}>
      <span>{sale.name}</span>{' '}
      <span>
        {sale.percent}% off {describeSaleScope(sale)}
      </span>
    </Link>
  );
}
