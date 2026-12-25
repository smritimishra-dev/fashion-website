import styles from './admin.module.css';
import { useAdmin } from './adminContext';

/** The name of the product always stands next to it, so the photo itself needs no text. */
export function ProductThumbnail({ image }: { image: string | null }) {
  const { source } = useAdmin();
  return image ? (
    <img src={source.getPhotoUrl(image)} alt="" className={styles.thumbnail} loading="lazy" />
  ) : (
    <span className={styles.thumbnail}>No photo</span>
  );
}
