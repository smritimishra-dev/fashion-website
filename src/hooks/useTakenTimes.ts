import { useCallback, useEffect, useState } from 'react';
import type { AppointmentDesk } from '../data/appointments';
import { NOTHING_TAKEN } from '../forms/booking';

/** The taken times and a function that asks for them again. */
export function useTakenTimes(desk: AppointmentDesk) {
  const [taken, setTaken] = useState(NOTHING_TAKEN);

  // Without an answer all times stay open. The database checks the time again anyway.
  const loadTaken = useCallback(() => {
    desk.getTakenTimes().then(setTaken, () => undefined);
  }, [desk]);
  useEffect(loadTaken, [loadTaken]);

  return [taken, loadTaken] as const;
}
