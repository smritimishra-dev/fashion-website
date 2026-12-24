import { useState } from 'react';
import { CheckedForm } from '../components/CheckedForm';
import { DetailList } from '../components/DetailList';
import styles from '../components/Form.module.css';
import { FormField } from '../components/FormField';
import { PageIntro } from '../components/PageIntro';
import { SavedNotice } from '../components/SavedNotice';
import { CONTACT_DETAILS, OPENING_HOURS } from '../data/shop';
import { CONTACT_FIELDS, type ContactValues, checkContact, contactMessages } from '../forms/contact';
import { currentProfile } from '../forms/profile';
import { usePageTitle } from '../hooks/usePageTitle';

export function ContactPage() {
  usePageTitle('Contact');
  const [saved, setSaved] = useState<ContactValues | null>(null);

  function save(values: ContactValues): boolean {
    const isSaved = contactMessages.save([
      ...contactMessages.get(),
      { ...values, submittedAt: new Date().toISOString() },
    ]);
    if (isSaved) setSaved(values);
    return isSaved;
  }

  return (
    <section className="section">
      <PageIntro title="Contact Us" text="Questions about a design, a fitting or an order" />
      <div className={styles.columns}>
        <div className={styles.panel}>
          {saved ? (
            <SavedNotice
              title="Message saved in this browser"
              text="This is a demo store. Nothing was sent, and nobody will reply."
              details={[
                { label: 'Name', value: saved.name },
                { label: 'Subject', value: saved.subject },
              ]}
              againLabel="Write Another Message"
              onAgain={() => setSaved(null)}
            />
          ) : (
            <ContactForm onSave={save} />
          )}
        </div>
        <aside className={styles.aside}>
          <h2>Get in Touch</h2>
          <p className={styles.note}>Sample contact details for this demo store.</p>
          <DetailList
            details={[...CONTACT_DETAILS, ...OPENING_HOURS.map(({ days, hours }) => ({ label: days, value: hours }))]}
          />
        </aside>
      </div>
    </section>
  );
}

function ContactForm({ onSave }: { onSave: (values: ContactValues) => boolean }) {
  const profile = currentProfile.get();

  return (
    <>
      <p className={styles.note}>
        This is a demo store. Your message is saved only in this browser and is not sent to anyone.
      </p>
      <CheckedForm fields={CONTACT_FIELDS} check={checkContact} onSave={onSave} submitLabel="Save Message">
        {(errors) => (
          <>
            <FormField name="name" label="Full name" error={errors.name}>
              {(control) => <input {...control} type="text" autoComplete="name" defaultValue={profile?.name} />}
            </FormField>
            <FormField name="email" label="Email" error={errors.email}>
              {(control) => <input {...control} type="email" autoComplete="email" defaultValue={profile?.email} />}
            </FormField>
            <FormField name="subject" label="Subject" error={errors.subject}>
              {(control) => <input {...control} type="text" />}
            </FormField>
            <FormField name="message" label="Message" error={errors.message}>
              {(control) => <textarea {...control} rows={5} />}
            </FormField>
          </>
        )}
      </CheckedForm>
    </>
  );
}
