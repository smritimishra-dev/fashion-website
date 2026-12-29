import { describe, expect, it } from 'vitest';
import { isNewArrival } from '../src/utils/arrival';

const FIRST_PAGE = {
  navigationType: 'POP',
  hasGoneThroughHistory: false,
  loadType: 'navigate',
  scrollY: 0,
} as const;

describe('when the opening plays', () => {
  it('plays for an address and for a reload at the top', () => {
    expect(isNewArrival(FIRST_PAGE)).toBe(true);
    expect(isNewArrival({ ...FIRST_PAGE, loadType: 'reload' })).toBe(true);
  });

  it('plays for a link, also after Back and from the middle of a page', () => {
    expect(isNewArrival({ ...FIRST_PAGE, navigationType: 'PUSH', hasGoneThroughHistory: true, scrollY: 900 })).toBe(true);
    expect(isNewArrival({ ...FIRST_PAGE, navigationType: 'REPLACE' })).toBe(true);
  });

  it('does not play for Back and Forward', () => {
    expect(isNewArrival({ ...FIRST_PAGE, hasGoneThroughHistory: true })).toBe(false);
    expect(isNewArrival({ ...FIRST_PAGE, loadType: 'back_forward' })).toBe(false);
  });

  it('does not cover a place in the middle of the page', () => {
    expect(isNewArrival({ ...FIRST_PAGE, loadType: 'reload', scrollY: 400 })).toBe(false);
  });
});
