import { describe, expect, it } from 'vitest';
import { type PhotoEvent, type PhotoTurns, changeTurns, getIdsToLoad, startTurns } from '../src/components/photoTurns';

const NEXT: PhotoEvent = { type: 'next' };

function loaded(id: string): PhotoEvent {
  return { type: 'loaded', id };
}

function failed(id: string): PhotoEvent {
  return { type: 'failed', id };
}

function play(...events: readonly PhotoEvent[]): PhotoTurns {
  return events.reduce(changeTurns, startTurns(['a', 'b', 'c']));
}

const ALL_LOADED = [loaded('a'), loaded('b'), loaded('c')];

describe('turns of the moving photos', () => {
  it('shows one after the other and starts again', () => {
    expect(play().shownId).toBe('a');
    expect(play(...ALL_LOADED, NEXT)).toMatchObject({ shownId: 'b', leavingId: 'a' });
    expect(play(...ALL_LOADED, NEXT, NEXT, NEXT)).toMatchObject({ shownId: 'a', leavingId: 'c' });
  });

  it('forgets the photo before when the new one has appeared', () => {
    expect(play(...ALL_LOADED, NEXT, { type: 'appeared' })).toMatchObject({ shownId: 'b', leavingId: null });
  });

  it('never shows a photo that has not loaded', () => {
    expect(play(loaded('a'), NEXT)).toMatchObject({ shownId: 'a', leavingId: null });
    expect(play(loaded('a'), loaded('c'), NEXT).shownId).toBe('c');
  });

  it('leaves out a photo that fails', () => {
    expect(play(failed('a')).shownId).toBe('b');
    expect(play(loaded('a'), failed('b'), loaded('c'), NEXT).shownId).toBe('c');
    expect(play(failed('a'), failed('b'), failed('c')).shownId).toBeNull();
  });
});

describe('photos to load', () => {
  it('begins with the first one only', () => {
    expect(getIdsToLoad(play(), true)).toEqual(['a']);
    expect(getIdsToLoad(play(loaded('a')), true)).toEqual(['a', 'b', 'c']);
  });

  it('loads no other photo for a still picture', () => {
    expect(getIdsToLoad(play(loaded('a')), false)).toEqual(['a']);
  });

  it('takes the next one when the first fails', () => {
    expect(getIdsToLoad(play(failed('a')), false)).toEqual(['b']);
  });

  it('keeps what is loaded after a pause', () => {
    expect(getIdsToLoad(play(...ALL_LOADED), false)).toEqual(['a', 'b', 'c']);
  });
});
