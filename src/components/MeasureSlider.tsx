import { type CSSProperties, useId } from 'react';
import {
  type Quantity,
  type UnitSystem,
  formatShown,
  fromShown,
  getStep,
  speakShown,
  toShown,
} from '../data/units';
import styles from './MeasureSlider.module.css';

interface MeasureSliderProps {
  label: string;
  quantity: Quantity;
  system: UnitSystem;
  /** Centimetres or kilograms, like "range". */
  value: number;
  range: readonly [min: number, max: number];
  onChange: (value: number) => void;
}

/** A value that can be dragged, or changed one step at a time with the buttons and arrow keys. */
export function MeasureSlider({ label, quantity, system, value, range, onChange }: MeasureSliderProps) {
  const id = useId();
  const [min, max] = range.map((end) => toShown(system, quantity, end)) as [number, number];
  const step = getStep(system, quantity);
  const shown = toShown(system, quantity, value);
  const change = (next: number) => onChange(fromShown(system, quantity, next));

  return (
    <div className={styles.slider}>
      <div className={styles.head}>
        <label htmlFor={id}>{label}</label>
        <span aria-hidden="true">{formatShown(system, quantity, shown)}</span>
      </div>
      <div className={styles.row}>
        <button type="button" aria-label={`Decrease ${label.toLowerCase()}`} disabled={shown <= min} onClick={() => change(shown - step)}>
          −
        </button>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={shown}
          aria-valuetext={speakShown(system, quantity, shown)}
          style={{ '--filled': (shown - min) / (max - min) } as CSSProperties}
          onChange={(event) => change(event.target.valueAsNumber)}
        />
        <button type="button" aria-label={`Increase ${label.toLowerCase()}`} disabled={shown >= max} onClick={() => change(shown + step)}>
          +
        </button>
      </div>
    </div>
  );
}
