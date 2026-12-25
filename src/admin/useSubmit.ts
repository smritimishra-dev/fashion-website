import { useRef, useState } from 'react';
import { getFailureReason } from './source';
import { FAILURE_TEXTS } from './wording';

/** Runs one save at a time and keeps the message when it fails. */
export function useSubmit() {
  const isRunning = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [failure, setFailure] = useState('');

  async function submit(save: () => Promise<void>): Promise<void> {
    // A second click while the first one is still being saved does nothing.
    if (isRunning.current) return;
    isRunning.current = true;
    setIsSaving(true);
    setFailure('');
    try {
      await save();
    } catch (error) {
      setFailure(FAILURE_TEXTS[getFailureReason(error)]);
    } finally {
      isRunning.current = false;
      setIsSaving(false);
    }
  }

  return { submit, isSaving, failure };
}
