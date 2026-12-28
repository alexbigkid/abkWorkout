import type { Timer } from "../models/domain";

/** Returns the Timer to store after an edit: a new Timer gets an id and a Built-in Timer becomes a Custom copy with a new id; `newId` is only called then. */
export function timerToSave(timer: Timer, newId: () => string): Timer {
  if (timer.id === "") return { ...timer, id: newId() };
  return timer.origin === "builtin" ? { ...timer, id: newId(), origin: "custom" } : timer;
}
