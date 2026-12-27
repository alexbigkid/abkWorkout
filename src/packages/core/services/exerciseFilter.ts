import type { Category, Exercise } from "../models/domain";

export interface ExerciseFilter {
  /** Part of the name; case and surrounding spaces do not matter. */
  query: string;
  /** An Exercise matches when it has any of these Categories; empty means all. */
  categories: readonly Category[];
}

/** Returns the Exercises whose name contains the query and that have one of the Categories. */
export function filterExercises(exercises: readonly Exercise[], { query, categories }: ExerciseFilter): Exercise[] {
  const needle = query.trim().toLowerCase();
  return exercises.filter(
    (exercise) =>
      exercise.name.toLowerCase().includes(needle) &&
      (categories.length === 0 || exercise.categories.some((category) => categories.includes(category))),
  );
}
