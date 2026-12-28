import { type MouseEvent, useEffect, useRef, useState } from 'react';
import { SIZES, type Size } from '../data/products';
import {
  type Measurements,
  PLACES,
  type Place,
  type Suggestion,
  estimateMeasurements,
  getFit,
  suggestSize,
} from '../data/sizeFinder';
import type { UnitSystem } from '../data/units';
import { useSavedValue } from '../store/useSavedValue';
import { yourSize } from '../store/yourSize';
import { DressForm } from './DressForm';
import { Icon } from './Icon';
import { Link } from './Link';
import { MeasureSlider } from './MeasureSlider';
import styles from './SizeFinder.module.css';
import { SizeOptions } from './SizeOptions';
import { NOT_SAVED, useToast } from './Toast';

const PLACE_NAMES: Readonly<Record<Place, string>> = { bust: 'Bust', waist: 'Waist', hips: 'Hips' };

/** Wide enough that nobody reaches the end soon. In centimetres and kilograms. */
const RANGES = {
  height: [130, 200],
  weight: [35, 150],
  bust: [66, 150],
  waist: [50, 140],
  hips: [74, 160],
} as const;

const WAYS = { body: 'Height and weight', exact: 'Exact measurements' } as const;
type Way = keyof typeof WAYS;

const CLOSEST = [
  { value: null, label: 'Evenly' },
  ...PLACES.map((place) => ({ value: place, label: PLACE_NAMES[place] })),
];

function describeSuggestion(suggestion: Suggestion): string {
  if (suggestion.kind === 'outside') return 'Let us measure you';
  if (suggestion.kind === 'between') return `Between ${suggestion.smaller} and ${suggestion.larger}`;
  return `Suggested size ${suggestion.size}`;
}

interface SizeFinderProps {
  className: string;
  isSoldOut: (size: Size) => boolean;
  onChoose: (size: Size) => void;
}

/** The link on the product page and the panel it opens: first the measurements, then how each size sits. */
export function SizeFinder({ className, isSoldOut, onChoose }: SizeFinderProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const savedSize = useSavedValue(yourSize);
  const showToast = useToast();

  const [system, setSystem] = useState<UnitSystem>('metric');
  const [way, setWay] = useState<Way>('body');
  const [height, setHeight] = useState(160);
  const [weight, setWeight] = useState(58);
  const [closest, setClosest] = useState<Place | null>(null);
  const [exact, setExact] = useState<Measurements>({ bust: 88, waist: 72, hips: 96 });
  /** The size whose fit is shown. Null while the visitor still enters measurements. */
  const [shownSize, setShownSize] = useState<Size | null>(null);

  const measurements = way === 'exact' ? exact : estimateMeasurements(height, weight, closest);
  const suggestion = suggestSize(measurements);

  // The pressed button is gone after a step, so the focus goes to the top of the new one.
  const step = shownSize ? 'fit' : 'measure';
  const lastStep = useRef(step);
  useEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    if (dialogRef.current?.open) titleRef.current?.focus();
  }, [step]);

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) event.currentTarget.close();
  }

  function choose(size: Size) {
    if (!yourSize.save(size)) showToast(NOT_SAVED);
    if (!isSoldOut(size)) onChoose(size);
    dialogRef.current?.close();
  }

  function deleteSavedSize() {
    if (!yourSize.save(null)) showToast(NOT_SAVED);
    titleRef.current?.focus();
  }

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={() => dialogRef.current?.showModal()}>
        {savedSize ? `Your size: ${savedSize}` : 'Find my size'}
      </button>
      <dialog
        ref={dialogRef}
        className={styles.panel}
        aria-labelledby="size-finder-title"
        onClick={closeOnBackdrop}
        onClose={() => setShownSize(null)}
      >
        <div className={styles.content}>
          <header className={styles.header}>
            <h2 id="size-finder-title" ref={titleRef} tabIndex={-1}>
              {shownSize ? 'How it sits' : 'Find my size'}
            </h2>
            <button type="button" aria-label="Close" onClick={() => dialogRef.current?.close()}>
              <Icon name="close" />
            </button>
          </header>
          {shownSize && suggestion.kind !== 'outside' ? (
            <FitStep
              size={shownSize}
              suggestion={suggestion}
              measurements={measurements}
              height={height}
              isSoldOut={isSoldOut}
              onShow={setShownSize}
              onBack={() => setShownSize(null)}
              onChoose={choose}
            />
          ) : (
            <>
              <div className={styles.scroller}>
                <Choice
                  name="size-finder-way"
                  legend="What do you know?"
                  isLegendHidden
                  options={Object.entries(WAYS).map(([value, label]) => ({ value: value as Way, label }))}
                  value={way}
                  onChange={setWay}
                />
                <div className={styles.stage}>
                  <DressForm measurements={measurements} heightCm={height} />
                  <SuggestedSize suggestion={suggestion} />
                </div>
                <div className={styles.fields}>
                  {way === 'body' ? (
                    <>
                      <MeasureSlider
                        label="Height"
                        quantity="height"
                        system={system}
                        value={height}
                        range={RANGES.height}
                        onChange={setHeight}
                      />
                      <MeasureSlider
                        label="Weight"
                        quantity="weight"
                        system={system}
                        value={weight}
                        range={RANGES.weight}
                        onChange={setWeight}
                      />
                    </>
                  ) : (
                    PLACES.map((place) => (
                      <MeasureSlider
                        key={place}
                        label={PLACE_NAMES[place]}
                        quantity="girth"
                        system={system}
                        value={exact[place]}
                        range={RANGES[place]}
                        onChange={(value) => setExact({ ...exact, [place]: value })}
                      />
                    ))
                  )}
                </div>
                {way === 'body' && (
                  <Choice
                    name="size-finder-closest"
                    legend="Where do clothes sit closest on you?"
                    options={CLOSEST}
                    value={closest}
                    onChange={setClosest}
                  />
                )}
                <button
                  type="button"
                  className={`text-link ${styles.plain}`}
                  onClick={() => setSystem(system === 'metric' ? 'imperial' : 'metric')}
                >
                  {system === 'metric' ? 'Use feet and pounds' : 'Use centimetres and kilograms'}
                </button>
                <p className={styles.note}>
                  {way === 'body'
                    ? 'This is an estimate. Exact measurements give a better one.'
                    : 'Measure around the body, with the tape level and not tight.'}{' '}
                  Nothing you enter here is sent or saved.
                </p>
                {savedSize && (
                  <p className={styles.saved}>
                    Your size {savedSize} is saved in this browser.
                    <button type="button" className={`text-link ${styles.plain}`} onClick={deleteSavedSize}>
                      Delete
                    </button>
                  </p>
                )}
              </div>
              <footer className={styles.footer}>
                {suggestion.kind === 'outside' ? (
                  <Link to="/book" className="button">
                    Book an appointment
                  </Link>
                ) : (
                  <button type="button" className="button" onClick={() => setShownSize(suggestion.size)}>
                    See how it sits
                  </button>
                )}
              </footer>
              <p role="status" className="visually-hidden">
                {describeSuggestion(suggestion)}
              </p>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}

/** The live answer next to the form. */
function SuggestedSize({ suggestion }: { suggestion: Suggestion }) {
  if (suggestion.kind === 'outside') {
    return (
      <div className={styles.answer}>
        <p className={styles.kind}>Let us measure you</p>
        <p>This is outside our sizes S to XXL. We would like to take your measurements in person.</p>
      </div>
    );
  }
  const isBetween = suggestion.kind === 'between';
  return (
    <div className={styles.answer}>
      <p>{isBetween ? 'Between two sizes' : 'Suggested size'}</p>
      <p className={styles.letter}>{isBetween ? `${suggestion.smaller} – ${suggestion.larger}` : suggestion.size}</p>
    </div>
  );
}

interface FitStepProps {
  size: Size;
  suggestion: Exclude<Suggestion, { kind: 'outside' }>;
  measurements: Measurements;
  height: number;
  isSoldOut: (size: Size) => boolean;
  onShow: (size: Size) => void;
  onBack: () => void;
  onChoose: (size: Size) => void;
}

/** Every size can be looked at. Only one that is not sold out is chosen on the page. */
function FitStep({ size, suggestion, measurements, height, isSoldOut, onShow, onBack, onChoose }: FitStepProps) {
  const fits = PLACES.map((place) => ({ place, ...getFit(size, place, measurements[place]) }));
  const room = Object.fromEntries(fits.map(({ place, distance }) => [place, distance])) as Record<Place, number>;

  return (
    <>
      <div className={styles.scroller}>
        <p>
          {suggestion.kind === 'between'
            ? `You are between ${suggestion.smaller} and ${suggestion.larger}. ${suggestion.smaller} sits closer, ${suggestion.larger} has more room.`
            : `We suggest size ${suggestion.size}. Look at the others if you like it closer or with more room.`}
        </p>
        <SizeOptions
          name="size-finder-size"
          legend="Size"
          sizes={SIZES}
          value={size}
          isSoldOut={isSoldOut}
          canPickSoldOut
          onChange={onShow}
        />
        <div className={styles.stage}>
          <DressForm measurements={measurements} heightCm={height} room={room} />
          <dl className={styles.fits}>
            {fits.map(({ place, distance, word }) => (
              <div key={place}>
                <dt>{PLACE_NAMES[place]}</dt>
                <dd>{word}</dd>
                <dd aria-hidden="true" className={styles.scale}>
                  <span style={{ transform: `translateX(${Math.max(-2, Math.min(2, distance)) * 25}%)` }} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <p className={styles.note}>
          This is an estimate from a sample size chart. An appointment gives your exact measurements.{' '}
          <Link to="/book">Book an appointment</Link>
        </p>
        <button type="button" className={`text-link ${styles.plain}`} onClick={onBack}>
          Change measurements
        </button>
      </div>
      <footer className={styles.footer}>
        {isSoldOut(size) && <p>Size {size} is sold out in this design. We can remember it for the others.</p>}
        <button type="button" className="button" onClick={() => onChoose(size)}>
          {isSoldOut(size) ? `Remember size ${size}` : `Choose size ${size}`}
        </button>
        <p className={styles.note}>Only this size is saved, in this browser.</p>
      </footer>
      <p role="status" className="visually-hidden">
        Size {size}: {fits.map(({ place, word }) => `${place} ${word}`).join(', ')}
        {isSoldOut(size) && '. Sold out'}
      </p>
    </>
  );
}

interface ChoiceProps<Value> {
  name: string;
  legend: string;
  isLegendHidden?: boolean;
  options: readonly { readonly value: Value; readonly label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}

/** A few words in a row, of which one is chosen. */
function Choice<Value extends string | null>(props: ChoiceProps<Value>) {
  const { name, legend, isLegendHidden, options, value, onChange } = props;
  return (
    <fieldset className={styles.choice}>
      <legend className={isLegendHidden ? 'visually-hidden' : undefined}>{legend}</legend>
      <div>
        {options.map((option) => (
          <label key={option.label}>
            <input type="radio" name={name} checked={option.value === value} onChange={() => onChange(option.value)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
