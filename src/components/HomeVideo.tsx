import { useEffect, useRef, useState } from 'react';
import { useCanAutoplay } from '../hooks/useCanAutoplay';
import styles from './HomeVideo.module.css';

/** Plays by itself only when the visitor accepts motion and data use. */
export function HomeVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canAutoplay = useCanAutoplay();
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!canAutoplay) {
      video.pause();
      return;
    }
    video.play().catch((error: DOMException) => {
      // AbortError only means that the page was left before the video started.
      if (error.name !== 'AbortError') setIsBlocked(true);
    });
  }, [canAutoplay]);

  return (
    <div className={styles.frame}>
      <video
        ref={videoRef}
        src="/assets/main1.mp4"
        width={1900}
        height={1000}
        muted
        loop
        playsInline
        preload="metadata"
        controls={!canAutoplay || isBlocked}
        aria-label="House of Rekha designs worn by models"
      />
    </div>
  );
}
