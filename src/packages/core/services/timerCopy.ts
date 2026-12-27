import type { Timer } from "../models/domain";

/** Returns the Timer to store after an edit: a Built-in Timer becomes a Custom copy with the new id. */
export function timerToSave(timer: Timer, newId: string): Timer {
  return timer.origin === "builtin" ? { ...timer, id: newId, origin: "custom" } : timer;
}
