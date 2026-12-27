import type { KeyValueStorage } from "@abkworkout/platform";
import type { Exercise, Guide, Origin, Timer } from "../models/domain";
import { validateExercise, validateGuide, validateTimer } from "../services/validation";

type Log = (message: string) => void;

export interface CustomRepository<T extends { id: string }> {
  list(): Promise<T[]>;
  get(id: string): Promise<T | undefined>;
  /** Creates the item, or updates the one with the same id. */
  save(item: T): Promise<void>;
  remove(id: string): Promise<void>;
}

const KEYS = {
  timers: "custom.timers",
  exercises: "custom.exercises",
  guides: "custom.guides",
  favorites: "favorites",
} as const;

async function readRaw(storage: KeyValueStorage, key: string, log: Log): Promise<unknown[]> {
  const text = await storage.getItem(key);
  if (text === null) return [];
  try {
    const parsed: unknown = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed;
    log(`${key}: stored data is not a list, ignored`);
  } catch {
    log(`${key}: stored data is not valid JSON, ignored`);
  }
  return [];
}

const CUSTOM: Origin = "custom";

/** Runs the tasks one after the other, so overlapping read-modify-write calls cannot lose an update. */
function createQueue(): <R>(task: () => Promise<R>) => Promise<R> {
  let tail: Promise<unknown> = Promise.resolve();
  return (task) => {
    const result = tail.then(task);
    tail = result.catch(() => undefined);
    return result;
  };
}

function writeRaw(storage: KeyValueStorage, key: string, items: unknown[]): Promise<void> {
  return storage.setItem(key, JSON.stringify(items));
}

function createRepository<T extends { id: string; origin: Origin }>(
  storage: KeyValueStorage,
  key: string,
  validate: (item: T) => string[],
  log: Log,
): CustomRepository<T> {
  const enqueue = createQueue();

  function errorsOf(item: T): string[] {
    try {
      return validate(item);
    } catch {
      return ["item has the wrong shape"];
    }
  }

  async function list(): Promise<T[]> {
    const valid: T[] = [];
    for (const raw of await readRaw(storage, key, log)) {
      const item = raw as T;
      const errors = errorsOf(item);
      if (errors.length === 0) valid.push(item);
      else log(`${key}: skipped a stored item: ${errors.join("; ")}`);
    }
    return valid;
  }

  return {
    list,
    async get(id) {
      return (await list()).find((item) => item.id === id);
    },
    async save(item) {
      const errors = errorsOf(item);
      if (item.origin !== CUSTOM) errors.push("only a Custom item can be stored");
      if (errors.length > 0) throw new Error(errors.join("; "));
      await enqueue(async () => {
        // Work on the raw list so a stored item that fails validation is kept, not lost.
        const raw = await readRaw(storage, key, log);
        const index = raw.findIndex((r) => (r as { id?: unknown } | null)?.id === item.id);
        if (index === -1) raw.push(item);
        else raw[index] = item;
        await writeRaw(storage, key, raw);
      });
    },
    remove(id) {
      return enqueue(async () => {
        const raw = await readRaw(storage, key, log);
        await writeRaw(
          storage,
          key,
          raw.filter((r) => (r as { id?: unknown } | null)?.id !== id),
        );
      });
    },
  };
}

export const createTimerRepository = (storage: KeyValueStorage, log: Log) =>
  createRepository<Timer>(storage, KEYS.timers, validateTimer, log);

export const createExerciseRepository = (storage: KeyValueStorage, log: Log) =>
  createRepository<Exercise>(storage, KEYS.exercises, validateExercise, log);

export const createGuideRepository = (storage: KeyValueStorage, log: Log) =>
  createRepository<Guide>(storage, KEYS.guides, validateGuide, log);

export interface FavoritesRepository {
  list(): Promise<string[]>;
  add(id: string): Promise<void>;
  remove(id: string): Promise<void>;
}

/** Favorites are the ids of Timers, Exercises and Guides the user marked. */
export function createFavoritesRepository(storage: KeyValueStorage, log: Log): FavoritesRepository {
  async function list(): Promise<string[]> {
    const raw = await readRaw(storage, KEYS.favorites, log);
    return raw.filter((id): id is string => typeof id === "string");
  }

  const enqueue = createQueue();

  return {
    list,
    add(id) {
      return enqueue(async () => {
        const ids = await list();
        if (!ids.includes(id)) await writeRaw(storage, KEYS.favorites, [...ids, id]);
      });
    },
    remove(id) {
      return enqueue(async () => {
        const ids = await list();
        if (ids.includes(id)) {
          await writeRaw(
            storage,
            KEYS.favorites,
            ids.filter((favorite) => favorite !== id),
          );
        }
      });
    },
  };
}
