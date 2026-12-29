import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { AppointmentDesk } from '../data/appointments';
import { type OwnAnswers, ownAppointments, updateOwn } from '../forms/ownAppointments';
import { useSavedValue } from '../store/useSavedValue';
import { onReturn } from '../utils/onReturn';

/** Coming back to the tab sends more than one event, and one question is enough for all of them. */
const SHORTEST_PAUSE_MS = 1000;

const NO_ANSWERS: OwnAnswers = new Map();

/**
 * The requests of this browser and what the database says about them. It asks when the page opens and
 * when the visitor comes back to the tab. When there is no answer, the old ones are gone too: a status that
 * may be wrong by now is worse than none.
 */
export function useOwnAppointments(desk: AppointmentDesk) {
  const requests = useSavedValue(ownAppointments);
  const [answers, setAnswers] = useState(NO_ANSWERS);
  const [isFailed, setIsFailed] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const lastAsk = useRef({ number: 0, at: 0 });

  /** The page shows the answer when this is over, so the focus can move to it. */
  const refresh = useCallback(async (): Promise<void> => {
    const secrets = ownAppointments.get().map(({ secret }) => secret);
    if (secrets.length === 0) return;
    const number = lastAsk.current.number + 1;
    lastAsk.current = { number, at: Date.now() };
    setIsAsking(true);
    const found = await desk.getOwn(secrets).catch(() => null);
    // A slow answer must not take the place of a newer one.
    if (number !== lastAsk.current.number) return;

    const newAnswers: OwnAnswers = new Map(found?.map((answer, index) => [secrets[index] ?? '', answer]));
    flushSync(() => {
      setAnswers(newAnswers);
      setIsFailed(!found);
      setIsAsking(false);
    });
    const saved = ownAppointments.get();
    const updated = updateOwn(saved, newAnswers);
    if (JSON.stringify(updated) !== JSON.stringify(saved)) ownAppointments.save(updated);
  }, [desk]);

  // At the start, and when another tab sent a new request.
  const isAnyUnknown = requests.some(({ secret }) => !answers.has(secret));
  useEffect(() => {
    if (isAnyUnknown) void refresh();
  }, [isAnyUnknown, requests.length, refresh]);

  useEffect(
    () =>
      onReturn(() => {
        if (Date.now() - lastAsk.current.at >= SHORTEST_PAUSE_MS) void refresh();
      }),
    [refresh],
  );

  return { requests, answers, isFailed, isAsking, refresh };
}
