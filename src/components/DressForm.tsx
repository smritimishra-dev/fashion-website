import { type Measurements, PLACES, type Place } from '../data/sizeFinder';
import styles from './DressForm.module.css';

const MIDDLE = 100;
const FOOT = 258;
/** A usual body for the drawing. All other values change it a little. */
const DRAWN: Readonly<Record<Place | 'height', { value: number; halfWidth: number }>> = {
  height: { value: 160, halfWidth: 0 },
  bust: { value: 88, halfWidth: 35 },
  waist: { value: 72, halfWidth: 23 },
  hips: { value: 96, halfWidth: 38 },
};
/** Less than the real difference, so the form keeps calm lines at every value. */
const SHOWN_DIFFERENCE = 0.75;

function getHalfWidth(place: Place, cm: number): number {
  const { value, halfWidth } = DRAWN[place];
  return halfWidth * (1 + SHOWN_DIFFERENCE * (cm / value - 1));
}

type Point = readonly [halfWidth: number, y: number];

/** From point to point with soft curves that run straight down through every point. */
function drawSide(points: readonly Point[], side: 1 | -1): string {
  return points
    .slice(1)
    .map(([width, y], index) => {
      const [lastWidth, lastY] = points[index]!;
      const middleY = (lastY + y) / 2;
      const x = MIDDLE + side * width;
      return `C${MIDDLE + side * lastWidth} ${middleY} ${x} ${middleY} ${x} ${y}`;
    })
    .join('');
}

interface DressFormProps {
  measurements: Measurements;
  heightCm: number;
  /** How far the piece stands off the body at each place, counted in sizes. Nothing is worn when it is missing. */
  room?: Readonly<Record<Place, number>>;
}

/** A tailor's form in thin lines. Decoration only: the text next to it says the same. */
export function DressForm({ measurements, heightCm, room }: DressFormProps) {
  const stretch = 1 + 0.4 * (heightCm / DRAWN.height.value - 1);
  const getY = (y: number) => FOOT - (FOOT - y) * stretch;

  const widths = PLACES.map((place) => getHalfWidth(place, measurements[place]));
  const [bust = 0, waist = 0, hips = 0] = widths;
  const rows = [getY(98), getY(142), getY(186)] as const;
  const shoulder = 30 + (bust - 35) * 0.4;
  const sides: readonly Point[] = [
    [shoulder - 3, getY(68)],
    [bust, rows[0]],
    [waist, rows[1]],
    [hips, rows[2]],
    [hips * 0.9, getY(212)],
  ];
  const neck = getY(34);
  const [, hem] = sides.at(-1)!;
  const drawHalf = (side: 1 | -1) => {
    const x = (width: number) => MIDDLE + side * width;
    return (
      `M${MIDDLE} ${neck}H${x(9)}C${x(9)} ${getY(46)} ${x(14)} ${getY(49)} ${x(shoulder)} ${getY(54)}` +
      `C${x(shoulder + 3)} ${getY(58)} ${x(shoulder - 3)} ${getY(62)} ${x(shoulder - 3)} ${getY(68)}` +
      `${drawSide(sides, side)}Q${x(hips * 0.45)} ${hem + 7} ${MIDDLE} ${hem + 7}`
    );
  };

  const garment: readonly Point[] | undefined =
    room && PLACES.map((place, index) => [widths[index]! + Math.max(2, 7 + 4 * room[place]), rows[index]!]);

  return (
    <svg className={styles.form} viewBox="28 2 144 262" aria-hidden="true">
      <path d={`M${MIDDLE} ${hem + 7}V${FOOT - 7}M${MIDDLE - 26} ${FOOT}Q${MIDDLE} ${FOOT - 14} ${MIDDLE + 26} ${FOOT}`} />
      <path className={styles.body} d={drawHalf(1)} />
      <path className={styles.body} d={drawHalf(-1)} />
      <ellipse cx={MIDDLE} cy={neck - 3} rx="9" ry="3" />
      {rows.map((y, index) => (
        <path
          key={PLACES[index]}
          className={styles.tape}
          d={`M${MIDDLE - widths[index]!} ${y}Q${MIDDLE} ${y + 9} ${MIDDLE + widths[index]!} ${y}`}
        />
      ))}
      {garment &&
        ([1, -1] as const).map((side) => {
          const [chest, , skirt] = garment;
          const points: readonly Point[] = [...garment, [skirt![0] + 6, FOOT - 20]];
          return (
            <path
              key={side}
              className={styles.garment}
              d={`M${MIDDLE + side * chest![0]} ${chest![1]}${drawSide(points, side)}`}
            />
          );
        })}
    </svg>
  );
}
