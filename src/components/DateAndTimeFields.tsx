import { useState } from 'react';
import type { FormErrors } from '../forms/checks';
import { type TakenTimes, formatTime, getIndianDay, getLastDay, getTimes, toTakenTime } from '../forms/booking';
import styles from './Form.module.css';
import { FormField } from './FormField';

interface DateAndTimeFieldsProps {
  errors: FormErrors<'date' | 'time'>;
  taken: TakenTimes;
}

/** The fields "date" and "time" of an appointment. Only times that are still ahead can be chosen. */
export function DateAndTimeFields({ errors, taken }: DateAndTimeFieldsProps) {
  const [date, setDate] = useState('');
  const now = new Date();
  const times = getTimes(date, now);

  return (
    <div className={styles.pair}>
      <FormField name="date" label="Date" error={errors.date}>
        {(control) => (
          <input
            {...control}
            type="date"
            min={getIndianDay(now)}
            max={getLastDay(now)}
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        )}
      </FormField>
      <FormField name="time" label="Time in Mumbai" error={errors.time}>
        {(control) => (
          // The times depend on the day, so another day starts a new choice.
          <select {...control} key={date} defaultValue="" disabled={times.length === 0}>
            <option value="">{times.length > 0 ? 'Choose a time' : 'Choose a date first'}</option>
            {times.map((time) => {
              const isTaken = taken.has(toTakenTime(date, time));
              return (
                <option key={time} value={time} disabled={isTaken}>
                  {formatTime(time)}
                  {isTaken && ' (taken)'}
                </option>
              );
            })}
          </select>
        )}
      </FormField>
    </div>
  );
}
