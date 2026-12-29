// Which of the moving photos is on the screen.

export interface PhotoTurns {
  readonly ids: readonly string[];
  readonly loadedIds: ReadonlySet<string>;
  /** Null when no photo could load. */
  readonly shownId: string | null;
  /** The photo before, under the one that appears. */
  readonly leavingId: string | null;
}

export type PhotoEvent =
  | { readonly type: 'loaded' | 'failed'; readonly id: string }
  | { readonly type: 'next' | 'appeared' };

export function startTurns(ids: readonly string[]): PhotoTurns {
  return { ids, loadedIds: new Set(), shownId: ids[0] ?? null, leavingId: null };
}

/** The next photo that is ready to be shown, or null. */
function getNextId({ ids, loadedIds, shownId }: PhotoTurns): string | null {
  const position = ids.findIndex((id) => id === shownId);
  const following = [...ids.slice(position + 1), ...ids.slice(0, Math.max(position, 0))];
  return following.find((id) => loadedIds.has(id)) ?? null;
}

export function changeTurns(turns: PhotoTurns, event: PhotoEvent): PhotoTurns {
  switch (event.type) {
    case 'loaded':
      return { ...turns, loadedIds: new Set([...turns.loadedIds, event.id]) };
    case 'failed': {
      const ids = turns.ids.filter((id) => id !== event.id);
      if (turns.shownId !== event.id) return { ...turns, ids };
      return { ...turns, ids, shownId: getNextId(turns) ?? ids[0] ?? null, leavingId: null };
    }
    case 'next': {
      const nextId = getNextId(turns);
      return nextId ? { ...turns, shownId: nextId, leavingId: turns.shownId } : turns;
    }
    case 'appeared':
      return { ...turns, leavingId: null };
  }
}

/** The first photo loads at once. The others wait for it, and for a visitor who sees them move. */
export function getIdsToLoad({ ids, loadedIds, shownId }: PhotoTurns, isPlaying: boolean): string[] {
  const isShownLoaded = shownId !== null && loadedIds.has(shownId);
  return ids.filter((id) => id === shownId || loadedIds.has(id) || (isPlaying && isShownLoaded));
}
