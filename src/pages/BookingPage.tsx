import { useState } from 'react';
import { CheckedForm } from '../components/CheckedForm';
import { DetailList } from '../components/DetailList';
import styles from '../components/Form.module.css';
import { FormField } from '../components/FormField';
import { PageIntro } from '../components/PageIntro';
import { SavedNotice } from '../components/SavedNotice';
import { OPENING_HOURS } from '../data/shop';
import {
  BOOKING_FIELDS,
  type BookingValues,
  SERVICES,
  bookings,
  checkBooking,
  formatDate,
  formatTime,
  getIndianDay,
  getLastDay,
  getServiceLabel,
  getTimes,
} from '../forms/booking';
import { currentProfile } from '../forms/profile';
import { usePageTitle } from '../hooks/usePageTitle';

export function BookingPage() {
  usePageTitle('Book an Appointment');
  const [saved, setSaved] = useState<BookingValues | null>(null);

  function save(values: BookingValues): boolean {
    const isSaved = bookings.save([...bookings.get(), { ...values, submittedAt: new Date().toISOString() }]);
    if (isSaved) setSaved(values);
    return isSaved;
  }

  return (
    <section className="section">
      <PageIntro title="Book an Appointment" text="Choose a service, a day and a time" />
      <div className={styles.columns}>
        <div className={styles.panel}>
          {saved ? (
            <SavedNotice
              title="Request saved in this browser"
              text="This is a demo store. Nothing was sent, and no appointment has been booked."
              details={[
                { label: 'Name', value: saved.name },
                { label: 'Service', value: getServiceLabel(saved.service) ?? saved.service },
                { label: 'Date', value: formatDate(saved.date) },
                { label: 'Time', value: formatTime(saved.time) },
              ]}
              againLabel="Make Another Request"
              onAgain={() => setSaved(null)}
            />
          ) : (
            <BookingForm onSave={save} />
          )}
        </div>
        <aside className={styles.aside}>
          <h2>Opening Hours</h2>
          <DetailList details={OPENING_HOURS.map(({ days, hours }) => ({ label: days, value: hours }))} />
        </aside>
      </div>
    </section>
  );
}

function BookingForm({ onSave }: { onSave: (values: BookingValues) => boolean }) {
  const [date, setDate] = useState('');
  const profile = currentProfile.get();
  const now = new Date();
  const times = getTimes(date, now);

  return (
    <>
      <p className={styles.note}>
        This is a demo store. Your request is saved only in this browser and is not sent to anyone.
      </p>
      <CheckedForm
        fields={BOOKING_FIELDS}
        check={(values) => checkBooking(values, new Date())}
        onSave={onSave}
        submitLabel="Save Request"
      >
        {(errors) => (
          <>
            <FormField name="name" label="Full name" error={errors.name}>
              {(control) => <input {...control} type="text" autoComplete="name" defaultValue={profile?.name} />}
            </FormField>
            <div className={styles.pair}>
              <FormField name="email" label="Email" error={errors.email}>
                {(control) => <input {...control} type="email" autoComplete="email" defaultValue={profile?.email} />}
              </FormField>
              <FormField name="phone" label="Phone" error={errors.phone}>
                {(control) => <input {...control} type="tel" autoComplete="tel" defaultValue={profile?.phone} />}
              </FormField>
            </div>
            <FormField name="service" label="Service" error={errors.service}>
              {(control) => (
                <select {...control} defaultValue="">
                  <option value="">Choose a service</option>
                  {SERVICES.map(({ value, label }) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </FormField>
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
                    {times.map((time) => (
                      <option key={time} value={time}>
                        {formatTime(time)}
                      </option>
                    ))}
                  </select>
                )}
              </FormField>
            </div>
            <FormField name="notes" label="Notes (optional)">
              {(control) => <textarea {...control} rows={4} />}
            </FormField>
          </>
        )}
      </CheckedForm>
    </>
  );
}
