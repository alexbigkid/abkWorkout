import rawContent from "../data/builtinContent.json";
import type { Exercise, Guide, Timer } from "../models/domain";
import { validateExercise, validateGuide, validateTimer } from "./validation";

export interface BuiltinContent {
  timers: Timer[];
  exercises: Exercise[];
  guides: Guide[];
}

function listOf(data: unknown, key: string): Record<string, unknown>[] {
  const list = (data as Record<string, unknown> | null)?.[key];
  if (!Array.isArray(list)) throw new Error(`Built-in content: "${key}" must be a list`);
  return list as Record<string, unknown>[];
}

/** Flags every item Built-in and collects the validation errors of the list. */
function loadList<T extends { id: string; name: string }>(
  kind: string,
  raw: Record<string, unknown>[],
  validate: (item: T) => string[],
  errors: string[],
): T[] {
  const seen = new Set<string>();
  return raw.map((entry) => {
    const item = { ...entry, origin: "builtin" } as unknown as T;
    const label = `${kind} "${String(item.id)}"`;
    if (typeof item.id !== "string" || item.id === "") errors.push(`${label}: id is required`);
    else if (seen.has(item.id)) errors.push(`${label}: duplicate id`);
    seen.add(item.id);
    try {
      for (const error of validate(item)) errors.push(`${label}: ${error}`);
    } catch (error) {
      // A validator throws a TypeError when a required field is missing, e.g. an entry that is not an object.
      errors.push(`${label}: item has the wrong shape (${error instanceof Error ? error.message : String(error)})`);
    }
    return item;
  });
}

/** Validates the Built-in content file and returns its items flagged Built-in; throws listing every problem. */
export function loadBuiltinContent(data: unknown): BuiltinContent {
  const errors: string[] = [];
  const timers = loadList<Timer>("Timer", listOf(data, "timers"), validateTimer, errors);
  const exercises = loadList<Exercise>("Exercise", listOf(data, "exercises"), validateExercise, errors);
  const guides = loadList<Guide>("Guide", listOf(data, "guides"), validateGuide, errors);

  const timerIds = new Set(timers.map((t) => t.id));
  const exerciseIds = new Set(exercises.map((e) => e.id));
  for (const exercise of exercises) {
    if (exercise.timerId !== undefined && !timerIds.has(exercise.timerId)) {
      errors.push(`Exercise "${exercise.id}": missing Timer "${exercise.timerId}"`);
    }
  }
  for (const guide of guides) {
    for (const id of guide.exerciseIds ?? []) {
      if (!exerciseIds.has(id)) errors.push(`Guide "${guide.id}": missing Exercise "${id}"`);
    }
  }

  if (errors.length > 0) throw new Error(`Invalid Built-in content:\n${errors.join("\n")}`);
  return { timers, exercises, guides };
}

/** The Built-in content shipped with the app, validated when the module loads. */
export const builtinContent: BuiltinContent = loadBuiltinContent(rawContent);
