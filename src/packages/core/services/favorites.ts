import type { Exercise, Guide, Timer } from "../models/domain";

export type FavoriteItem =
  | { kind: "timer"; item: Timer }
  | { kind: "exercise"; item: Exercise }
  | { kind: "guide"; item: Guide };

interface Content {
  timers: readonly Timer[];
  exercises: readonly Exercise[];
  guides: readonly Guide[];
}

/** Resolves the Favorite ids to their items, in the order they were marked; an id without an item is left out. */
export function listFavorites(ids: readonly string[], content: Content): FavoriteItem[] {
  const found: FavoriteItem[] = [];
  for (const id of ids) {
    const timer = content.timers.find((item) => item.id === id);
    const exercise = content.exercises.find((item) => item.id === id);
    const guide = content.guides.find((item) => item.id === id);
    if (timer) found.push({ kind: "timer", item: timer });
    else if (exercise) found.push({ kind: "exercise", item: exercise });
    else if (guide) found.push({ kind: "guide", item: guide });
  }
  return found;
}
