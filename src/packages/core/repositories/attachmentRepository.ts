import type { KeyValueStorage } from "@abkworkout/platform";
import type { Exercise } from "../models/domain";

/** Exercise id to the id of its attached Timer; `null` means the Timer was removed from the Exercise. */
export type Attachments = Record<string, string | null>;

export interface AttachmentRepository {
  load(): Promise<Attachments>;
  attach(exerciseId: string, timerId: string): Promise<void>;
  detach(exerciseId: string): Promise<void>;
}

const KEY = "exercise.timers";

const isAttachments = (value: unknown): value is Attachments =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  Object.values(value).every((id) => id === null || typeof id === "string");

/** Stores which Timer is attached to which Exercise, so Built-in Exercises can have one too. */
export function createAttachmentRepository(storage: KeyValueStorage, log: (message: string) => void): AttachmentRepository {
  async function load(): Promise<Attachments> {
    const text = await storage.getItem(KEY);
    if (text === null) return {};
    try {
      const parsed: unknown = JSON.parse(text);
      if (isAttachments(parsed)) return parsed;
    } catch {
      // Falls through to the log below.
    }
    log(`${KEY}: stored data is not an attachment map, ignored`);
    return {};
  }

  async function set(exerciseId: string, timerId: string | null): Promise<void> {
    await storage.setItem(KEY, JSON.stringify({ ...(await load()), [exerciseId]: timerId }));
  }

  return {
    load,
    attach: (exerciseId, timerId) => set(exerciseId, timerId),
    detach: (exerciseId) => set(exerciseId, null),
  };
}

/** Returns the Exercises with the attached Timer of each applied; an attachment wins over the Timer the Exercise ships with. */
export function applyAttachments(exercises: readonly Exercise[], attachments: Attachments): Exercise[] {
  return exercises.map((exercise) => {
    if (!(exercise.id in attachments)) return exercise;
    return { ...exercise, timerId: attachments[exercise.id] ?? undefined };
  });
}
