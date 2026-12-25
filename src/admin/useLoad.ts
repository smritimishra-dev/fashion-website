import { useCallback, useEffect, useState } from 'react';
import { type FailureReason, getFailureReason } from './source';

export type Loaded<Value> =
  | { status: 'loading' }
  | { status: 'failed'; reason: FailureReason }
  | { status: 'ready'; value: Value };

/** Loads when the page opens. "load" has to stay the same function between renders. */
export function useLoad<Value>(load: () => Promise<Value>) {
  const [state, setState] = useState<Loaded<Value>>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // An answer that arrives after the page was left is ignored.
    let isCurrent = true;
    load().then(
      (value) => isCurrent && setState({ status: 'ready', value }),
      (error: unknown) => isCurrent && setState({ status: 'failed', reason: getFailureReason(error) }),
    );
    return () => {
      isCurrent = false;
    };
  }, [load, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);

  return { state, setState, retry };
}
