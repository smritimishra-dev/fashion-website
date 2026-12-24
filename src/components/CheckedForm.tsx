import { type ReactNode, type SubmitEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { FormErrors, FormValues } from '../forms/checks';
import styles from './Form.module.css';

interface CheckedFormProps<Field extends string> {
  /** All field names, in the order they appear on the page. */
  fields: readonly Field[];
  check: (values: FormValues<Field>) => FormErrors<Field>;
  /** Returns false when the browser could not save. */
  onSave: (values: FormValues<Field>) => boolean;
  submitLabel: string;
  children: (errors: FormErrors<Field>) => ReactNode;
}

function readValues<Field extends string>(form: HTMLFormElement, fields: readonly Field[]): FormValues<Field> {
  const data = new FormData(form);
  return Object.fromEntries(
    fields.map((field) => [field, String(data.get(field) ?? '').trim()]),
  ) as FormValues<Field>;
}

/** Checks the fields when the form is sent, shows the messages and goes to the first problem. */
export function CheckedForm<Field extends string>({
  fields,
  check,
  onSave,
  submitLabel,
  children,
}: CheckedFormProps<Field>) {
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FormErrors<Field>>({});
  const [isSaveFailed, setIsSaveFailed] = useState(false);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = readValues(form, fields);
    const newErrors = check(values);
    const firstProblem = fields.find((field) => newErrors[field]);

    // The message has to be on the page before the focus moves, so it is read out too.
    flushSync(() => {
      setErrors(newErrors);
      setIsSaveFailed(false);
    });
    if (firstProblem) {
      form.querySelector<HTMLElement>(`[name="${firstProblem}"]`)?.focus();
    } else if (!onSave(values)) {
      setIsSaveFailed(true);
    }
  }

  // Messages go away while the customer corrects them. New ones appear only on submit.
  function updateErrors() {
    if (!formRef.current || Object.keys(errors).length === 0) return;
    const newErrors = check(readValues(formRef.current, fields));
    const remaining = fields.filter((field) => errors[field] && newErrors[field]);
    setErrors(Object.fromEntries(remaining.map((field) => [field, newErrors[field]])) as FormErrors<Field>);
  }

  return (
    // The browser's own messages are off, because every field shows its own message.
    <form ref={formRef} className={styles.form} noValidate onSubmit={submit} onChange={updateErrors}>
      {children(errors)}
      <button type="submit" className={`button ${styles.submit}`}>
        {submitLabel}
      </button>
      <p role="alert" className={styles.error}>
        {isSaveFailed && 'This could not be saved, because your browser does not allow storage.'}
      </p>
    </form>
  );
}
