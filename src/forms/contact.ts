import { createSavedValue } from '../store/savedValue';
import { type FormErrors, type FormValues, checkEmail, checkText, collectErrors } from './checks';

export const CONTACT_FIELDS = ['name', 'email', 'subject', 'message'] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];
export type ContactValues = FormValues<ContactField>;

export function checkContact(values: ContactValues): FormErrors<ContactField> {
  return collectErrors<ContactField>({
    name: checkText(values.name, 'Enter your name.'),
    email: checkEmail(values.email),
    subject: checkText(values.subject, 'Enter a subject.'),
    message: checkText(values.message, 'Write your message.'),
  });
}

// Only new messages are added, so older entries stay as they were saved.
export const contactMessages = createSavedValue<readonly unknown[]>('contactMessages', (saved) =>
  Array.isArray(saved) ? saved : [],
);
