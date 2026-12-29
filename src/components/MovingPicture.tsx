import type { ReactNode } from 'react';
import { Icon } from './Icon';
import styles from './MovingPicture.module.css';

interface MovingPictureProps {
  /** What the button stops and starts, for example "film". */
  name: string;
  isPlaying: boolean;
  onToggle: () => void;
  children: ReactNode;
}

/** Fills its parent: a film or moving photos, with darker edges and a pause button. */
export function MovingPicture({ name, isPlaying, onToggle, children }: MovingPictureProps) {
  const label = `${isPlaying ? 'Pause' : 'Play'} ${name}`;

  return (
    <div className={styles.picture}>
      {children}
      <button type="button" aria-label={label} title={label} onClick={onToggle}>
        <Icon name={isPlaying ? 'pause' : 'play'} />
      </button>
    </div>
  );
}
