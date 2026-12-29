import type { Exercise } from "../models/domain";
import type { CustomRepository } from "../repositories/customRepository";

/** Counts the Exercises that refer to the Timer. */
export function timerUseCount(timerId: string, exercises: readonly Exercise[]): number {
  return exercises.filter((exercise) => exercise.timerId === timerId).length;
}

/** Deletes the Timer; throws "Used by N Exercises" and deletes nothing while Exercises still use it. */
export async function deleteTimer(
  timers: Pick<CustomRepository<{ id: string }>, "remove">,
  exercises: readonly Exercise[],
  timerId: string,
): Promise<void> {
  const used = timerUseCount(timerId, exercises);
  if (used > 0) throw new Error(`Used by ${used} Exercises`);
  await timers.remove(timerId);
}
