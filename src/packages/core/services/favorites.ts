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
  const timers = new Map(content.timers.map((item) => [item.id, item]));
  const exercises = new Map(content.exercises.map((item) => [item.id, item]));
  const guides = new Map(content.guides.map((item) => [item.id, item]));
  const found: FavoriteItem[] = [];
  for (const id of ids) {
    const timer = timers.get(id);
    const exercise = exercises.get(id);
    const guide = guides.get(id);
    if (timer) found.push({ kind: "timer", item: timer });
    else if (exercise) found.push({ kind: "exercise", item: exercise });
    else if (guide) found.push({ kind: "guide", item: guide });
  }
  return found;
}
