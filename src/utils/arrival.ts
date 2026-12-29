export interface Arrival {
  /** As the router names it. It says "POP" for Back and Forward, but also for the first page of a visit. */
  readonly navigationType: 'POP' | 'PUSH' | 'REPLACE';
  readonly hasGoneThroughHistory: boolean;
  /** How the browser loaded the site. */
  readonly loadType: string | undefined;
  readonly scrollY: number;
}

/** True for a link or an address. Back, Forward and a reload in the middle of the page return to a known place. */
export function isNewArrival({ navigationType, hasGoneThroughHistory, loadType, scrollY }: Arrival): boolean {
  if (navigationType !== 'POP') return true;
  return !hasGoneThroughHistory && loadType !== 'back_forward' && scrollY === 0;
}
