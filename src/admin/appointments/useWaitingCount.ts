import { useEffect, useState } from 'react';
import { useLocation, useMatch } from 'react-router';
import type { AppointmentSource } from './source';

/**
 * How many customers wait for an answer, for the header. It counts again on every admin page,
 * except on the Appointments page: that one has the whole list and sets the number itself.
 */
export function useWaitingCount(source: AppointmentSource, isAdmin: boolean) {
  const [count, setCount] = useState(0);
  const { pathname } = useLocation();
  const isOnPage = useMatch('/admin/appointments') !== null;

  useEffect(() => {
    if (!isAdmin || isOnPage) return;
    let isCurrent = true;
    // Without an answer the last number stays. The other admin pages work without it.
    source.countWaiting().then(
      (waitingCount) => isCurrent && setCount(waitingCount),
      () => undefined,
    );
    return () => {
      isCurrent = false;
    };
  }, [source, isAdmin, isOnPage, pathname]);

  return [count, setCount] as const;
}
