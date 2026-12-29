import { useEffect, useReducer, useState } from 'react';
import type { StartPhoto } from '../data/departmentStarts';
import { useCanAutoplay } from '../hooks/useCanAutoplay';
import styles from './MovingPhotos.module.css';
import { MovingPicture } from './MovingPicture';
import { markWhileLoading } from './ProductPhoto';
import { changeTurns, getIdsToLoad, startTurns } from './photoTurns';

const TIME_PER_PHOTO_MS = 5000;

interface MovingPhotosProps {
  photos: readonly StartPhoto[];
  /** Waits, a little larger, until the photos can be seen. */
  isCovered: boolean;
}

/** Fills its parent. The photos follow each other. Decoration only: the designs are also in the grid below. */
export function MovingPhotos({ photos, isCovered }: MovingPhotosProps) {
  const canAutoplay = useCanAutoplay();
  // Null until the visitor uses the button.
  const [choice, setChoice] = useState<boolean | null>(null);
  const isPlaying = choice ?? canAutoplay;
  const [turns, dispatch] = useReducer(
    changeTurns,
    photos.map(({ product }) => product.id),
    startTurns,
  );
  const { shownId, leavingId, loadedIds } = turns;
  const isMoving = isPlaying && !isCovered && shownId !== null && loadedIds.has(shownId);

  // The time starts again with every photo.
  useEffect(() => {
    if (!isMoving) return;
    const timer = setInterval(() => dispatch({ type: 'next' }), TIME_PER_PHOTO_MS);
    return () => clearInterval(timer);
  }, [isMoving, shownId]);

  const idsToLoad = getIdsToLoad(turns, isPlaying);

  return (
    <MovingPicture name="photos" isPlaying={isPlaying} onToggle={() => setChoice(!isPlaying)}>
      <div className={styles.photos} data-playing={isMoving} data-covered={isCovered}>
        {photos
          .filter(({ product }) => idsToLoad.includes(product.id))
          .map(({ product: { id, image }, position }) => (
            <img
              key={id}
              ref={markWhileLoading}
              className={styles.photo}
              style={{ objectPosition: position }}
              src={image}
              alt=""
              fetchPriority={id === shownId ? 'high' : 'low'}
              data-turn={id === shownId ? 'shown' : id === leavingId ? 'leaving' : 'waiting'}
              onLoad={(event) => {
                delete event.currentTarget.dataset.loading;
                dispatch({ type: 'loaded', id });
              }}
              onError={() => dispatch({ type: 'failed', id })}
              onTransitionEnd={() => id === shownId && dispatch({ type: 'appeared' })}
            />
          ))}
      </div>
    </MovingPicture>
  );
}
