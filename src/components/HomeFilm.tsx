import { useEffect, useRef, useState } from 'react';
import { useCanAutoplay } from '../hooks/useCanAutoplay';
import styles from './HomeFilm.module.css';
import { Icon } from './Icon';

function useIsPageLoaded(): boolean {
  const [isLoaded, setIsLoaded] = useState(document.readyState === 'complete');

  useEffect(() => {
    if (isLoaded) return;
    const update = () => setIsLoaded(true);
    window.addEventListener('load', update);
    return () => window.removeEventListener('load', update);
  }, [isLoaded]);

  return isLoaded;
}

/** Fills its parent. A still picture comes first, the film loads after the rest of the page. */
export function HomeFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isPageLoaded = useIsPageLoaded();
  const canAutoplay = useCanAutoplay();
  // Null until the visitor uses the button, or the browser refuses to start the film.
  const [choice, setChoice] = useState<boolean | null>(null);
  const isPlaying = choice ?? canAutoplay;
  const label = isPlaying ? 'Pause film' : 'Play film';

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!isPlaying) {
      video.pause();
      return;
    }
    if (!isPageLoaded) return;
    video.play().catch((error: DOMException) => {
      // AbortError only means that the film was stopped before it started.
      if (error.name !== 'AbortError') setChoice(false);
    });
  }, [isPageLoaded, isPlaying]);

  return (
    <div className={styles.film}>
      <video
        ref={videoRef}
        src="/assets/home-film.mp4"
        poster="/assets/home-film.jpg"
        muted
        loop
        playsInline
        preload="none"
        aria-label="Fashion film without sound"
      />
      <button type="button" aria-label={label} title={label} onClick={() => setChoice(!isPlaying)}>
        <Icon name={isPlaying ? 'pause' : 'play'} />
      </button>
    </div>
  );
}
