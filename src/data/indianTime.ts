// The shop is in India, so sales and appointments follow Indian time, wherever the reader is.

const TIME_ZONE = 'Asia/Kolkata';
/** India has one time zone and no summer time. */
const OFFSET = '+05:30';
const OFFSET_MS = 5.5 * 60 * 60 * 1000;

const days = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, day: 'numeric', month: 'long', year: 'numeric' });
const times = new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, hour: 'numeric', minute: '2-digit' });

/** For example "5 January 2027, 11:59 PM". */
export function formatIndianTime(time: number): string {
  return `${days.format(time)}, ${times.format(time)}`;
}

/** What a field for date and time needs: 2027-01-05T23:59. */
export function toIndianInput(time: number): string {
  return new Date(time + OFFSET_MS).toISOString().slice(0, 16);
}

/** Null when the text is not a real date with a time. */
export function readIndianInput(text: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text)) return null;
  const time = Date.parse(`${text}:00${OFFSET}`);
  // Some browsers turn the 31st of February into a day in March.
  return !Number.isNaN(time) && toIndianInput(time) === text ? time : null;
}
