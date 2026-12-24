import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { Icon } from './Icon';
import styles from './Slideshow.module.css';

const SLIDE_MS = 6000;

export interface Slide {
  title: string;
  text: string;
  image: string;
  linkLabel: string;
  linkTo: string;
}

interface SlideshowProps {
  label: string;
  slides: readonly Slide[];
}

export function Slideshow({ label, slides }: SlideshowProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [current, setCurrent] = useState(0);
  const [isStopped, setIsStopped] = useState(false);
  const [isInUse, setIsInUse] = useState(false);

  const isPlaying = !isStopped && !prefersReducedMotion;
  const show = (index: number) => setCurrent((index + slides.length) % slides.length);

  // "current" is a dependency, so every slide gets its full time after a manual change.
  useEffect(() => {
    if (!isPlaying || isInUse) return;
    const timer = setTimeout(() => setCurrent((current + 1) % slides.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [current, isInUse, isPlaying, slides.length]);

  return (
    <section
      className={styles.slideshow}
      aria-label={label}
      aria-roledescription="carousel"
      onMouseEnter={() => setIsInUse(true)}
      onMouseLeave={() => setIsInUse(false)}
      onFocus={() => setIsInUse(true)}
      onBlur={() => setIsInUse(false)}
    >
      {slides.map((slide, index) => (
        // Hidden slides are inert: no clicks, no keyboard focus, not read out.
        <div key={slide.title} className={styles.slide} data-active={index === current} inert={index !== current}>
          <img src={slide.image} alt="" loading="lazy" />
          <div className={styles.text}>
            <h2>{slide.title}</h2>
            <p>{slide.text}</p>
            <Link to={slide.linkTo} className="button button-light">
              {slide.linkLabel}
            </Link>
          </div>
        </div>
      ))}

      <div className={styles.controls}>
        <button type="button" aria-label="Previous slide" onClick={() => show(current - 1)}>
          <Icon name="previous" />
        </button>
        <span aria-live={isPlaying ? 'off' : 'polite'}>
          <span className="visually-hidden">Slide </span>
          {current + 1} / {slides.length}
        </span>
        <button type="button" aria-label="Next slide" onClick={() => show(current + 1)}>
          <Icon name="next" />
        </button>
        {!prefersReducedMotion && (
          <button
            type="button"
            aria-label={isStopped ? 'Play slideshow' : 'Pause slideshow'}
            onClick={() => setIsStopped(!isStopped)}
          >
            <Icon name={isStopped ? 'play' : 'pause'} />
          </button>
        )}
      </div>
    </section>
  );
}
